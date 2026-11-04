/**
 * @file docs/standards/tsdoc.md — fails the run when a TSDoc comment breaks the registry.
 */

import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { parse as parseYaml } from "yaml";

const root = process.cwd();
const errors: string[] = [];

type TagSpec = {
  tag: string;
  status: string;
  applies_to?: string;
  reason?: string;
};

type DuplicateRule = {
  tag: string;
  scope: "file" | "block";
  key?: "name" | "type" | "target";
  reason: string;
};

type ParsedTag = {
  name: string;
  body: string;
  key: string;
};

type Context = "file" | "function" | "property" | "declaration";

const registry = loadRegistry();
const customTags = loadCustomTags();

const treeSrc = readSrcRoot();
const sourceRoots = [treeSrc, "scripts", "tests"];
const sourceExt = new Set([
  ".ts",
  ".tsx",
  ".mts",
  ".cts",
  ".js",
  ".mjs",
  ".cjs",
]);

for (const dir of sourceRoots) {
  for (const file of walk(path.join(root, dir))) {
    if (sourceExt.has(path.extname(file))) checkSource(file);
  }
}

checkRelatedBacklinks();

if (errors.length > 0) {
  for (const error of errors) process.stderr.write(`${error}\n`);
  process.exit(1);
}

function readSrcRoot(): string {
  const parsed: unknown = JSON.parse(
    fs.readFileSync(path.join(root, "project.config.json"), "utf8"),
  );
  if (typeof parsed !== "object" || parsed === null || !("src" in parsed)) {
    throw new Error("project.config.json is missing src");
  }
  const src = parsed.src;
  if (typeof src !== "string")
    throw new Error("project.config.json src is not a string");
  return src;
}

function loadRegistry(): {
  tags: Map<string, TagSpec>;
  duplicates: DuplicateRule[];
} {
  const file = path.join(root, "docs/schemas/tsdoc-tags.yaml");
  const parsed = parseYaml(fs.readFileSync(file, "utf8")) as {
    tags: TagSpec[];
    duplicate_rules?: DuplicateRule[];
  };
  const tags = new Map<string, TagSpec>();
  for (const tag of parsed.tags) tags.set(tag.tag, tag);
  return { tags, duplicates: parsed.duplicate_rules ?? [] };
}

function loadCustomTags(): Set<string> {
  const file = path.join(root, "tsdoc.json");
  if (!fs.existsSync(file)) return new Set();
  const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as {
    tagDefinitions?: { tagName: string }[];
  };
  return new Set((parsed.tagDefinitions ?? []).map((item) => item.tagName));
}

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

function rel(file: string): string {
  return path.relative(root, file).split(path.sep).join("/");
}

function fail(
  file: string,
  index: number,
  text: string,
  message: string,
): void {
  const line = text.slice(0, Math.max(index, 0)).split("\n").length;
  const item = `${rel(file)}:${String(line)} ${message}`;
  if (errors.includes(item)) return;
  errors.push(item);
}

function checkSource(file: string): void {
  const text = fs.readFileSync(file, "utf8");
  const opening = text.match(/^\s*\/\*\*[\s\S]*?\*\//);
  const fileTags = opening ? parseTags(opening[0]) : [];
  if (!opening) fail(file, 0, text, "missing @file");
  else {
    checkFileTag(file, text, fileTags);
    checkTagList(file, 0, text, fileTags, "file");
  }
  const allFileTags = commentsIn(text).flatMap((comment) =>
    parseTags(comment.raw).filter((tag) => tag.name === "@file"),
  );
  checkDuplicates(file, 0, text, allFileTags, "file");
  for (const comment of commentsIn(text)) {
    for (const tag of parseTags(comment.raw)) {
      const spec = registry.tags.get(tag.name);
      if (!spec)
        fail(file, comment.index, text, `unregistered tag ${tag.name}`);
      else if (spec.status === "forbidden")
        fail(file, comment.index, text, `forbidden tag ${tag.name}`);
      if (tag.name === "@ts-expect-error") {
        if (!rel(file).startsWith("tests/"))
          fail(
            file,
            comment.index,
            text,
            "@ts-expect-error is allowed only in tests",
          );
        if (tag.body.trim() === "")
          fail(
            file,
            comment.index,
            text,
            "@ts-expect-error must carry a reason",
          );
      }
    }
  }
  checkTree(file, text);
}

function checkFileTag(file: string, text: string, tags: ParsedTag[]): void {
  const tag = tags.find((item) => item.name === "@file");
  if (!tag) {
    fail(file, 0, text, "missing @file");
    return;
  }
  if (tag.body.includes("\n")) fail(file, 0, text, "@file must be one line");
  const match = tag.body.match(/^(\S+)\s+(?:—|–|-)\s+(\S.*)$/);
  if (!match) {
    fail(
      file,
      0,
      text,
      "@file must be a document path plus a single-purpose intent",
    );
    return;
  }
  const docRel = match[1];
  if (docRel === undefined) {
    fail(
      file,
      0,
      text,
      "@file must be a document path plus a single-purpose intent",
    );
    return;
  }
  const docAbs = path.join(root, docRel);
  if (!fs.existsSync(docAbs)) {
    fail(file, 0, text, `@file document not found: ${docRel}`);
    return;
  }
  if (!relatedIncludes(docAbs, file)) {
    fail(
      file,
      0,
      text,
      `@file ${docRel} does not list ${rel(file)} in related`,
    );
  }
}

function checkTree(file: string, text: string): void {
  const scriptKind = file.endsWith(".tsx")
    ? ts.ScriptKind.TSX
    : file.endsWith(".ts") || file.endsWith(".mts") || file.endsWith(".cts")
      ? ts.ScriptKind.TS
      : ts.ScriptKind.JS;
  if (
    scriptKind === ts.ScriptKind.JS &&
    !file.endsWith(".js") &&
    !file.endsWith(".mjs") &&
    !file.endsWith(".cjs")
  ) {
    return;
  }
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    scriptKind,
  );
  const exported = collectExported(source);
  const imports = collectImports(source, file);

  function visit(node: ts.Node): void {
    if (
      ts.isFunctionDeclaration(node) ||
      ts.isMethodDeclaration(node) ||
      ts.isConstructorDeclaration(node)
    ) {
      const owner = docOwner(node);
      const required =
        (node.name !== undefined && exported.has(node.name.getText(source))) ||
        memberOfExportedClass(node, exported, source);
      checkCallable(file, text, source, node, owner, imports, required);
    } else if (
      ts.isVariableDeclaration(node) &&
      node.initializer &&
      (ts.isArrowFunction(node.initializer) ||
        ts.isFunctionExpression(node.initializer))
    ) {
      const name = ts.isIdentifier(node.name) ? node.name.text : "";
      checkCallable(
        file,
        text,
        source,
        node.initializer,
        docOwner(node),
        imports,
        exported.has(name),
      );
    } else if (
      ts.isClassDeclaration(node) &&
      node.name &&
      exported.has(node.name.text)
    ) {
      checkDeclaration(file, text, source, node, node.typeParameters);
    } else if (
      ts.isInterfaceDeclaration(node) &&
      exported.has(node.name.text)
    ) {
      checkDeclaration(file, text, source, node, node.typeParameters);
      for (const member of node.members)
        checkMember(file, text, source, member, imports);
    } else if (
      ts.isTypeAliasDeclaration(node) &&
      exported.has(node.name.text)
    ) {
      checkDeclaration(file, text, source, node, node.typeParameters);
      if (ts.isTypeLiteralNode(node.type)) {
        for (const member of node.type.members)
          checkMember(file, text, source, member, imports);
      }
    } else if (
      ts.isPropertyDeclaration(node) &&
      memberOfExportedClass(node, exported, source)
    ) {
      checkProperty(file, text, source, node);
    }
    ts.forEachChild(node, visit);
  }

  visit(source);
}

function checkCallable(
  file: string,
  text: string,
  source: ts.SourceFile,
  fn: ts.FunctionLikeDeclaration | ts.MethodSignature,
  owner: ts.Node,
  imports: Map<string, string>,
  required: boolean,
): void {
  const comment = nearestDoc(source, owner);
  const tags = parseTags(comment);
  const index = owner.getStart(source);
  checkTagList(file, index, text, tags, "function");
  checkDuplicates(file, index, text, tags, "block");
  if (required) {
    if (summaryOf(comment) === "") fail(file, index, text, "missing summary");
    for (const name of parameterNames(fn)) {
      if (!tags.some((tag) => tag.name === "@param" && tag.key === name)) {
        fail(file, index, text, `missing @param ${name}`);
      }
    }
    if (
      !isVoidish(fn, source) &&
      !tags.some((tag) => tag.name === "@returns" && tag.body.trim() !== "")
    ) {
      fail(file, index, text, "missing @returns");
    }
    if (
      throwsIn(fn) &&
      !tags.some((tag) => tag.name === "@throws" && tag.body.trim() !== "")
    ) {
      fail(file, index, text, "missing @throws");
    }
    requireTypeParams(file, index, text, fn.typeParameters, tags);
  }
  for (const name of calledImports(fn, imports)) {
    if (!comment.includes(`{@link ${name}`))
      fail(file, index, text, `missing {@link ${name}}`);
  }
}

function checkDeclaration(
  file: string,
  text: string,
  source: ts.SourceFile,
  node: ts.Node,
  typeParameters: ts.NodeArray<ts.TypeParameterDeclaration> | undefined,
): void {
  const comment = nearestDoc(source, node);
  const tags = parseTags(comment);
  const index = node.getStart(source);
  checkTagList(file, index, text, tags, "declaration");
  checkDuplicates(file, index, text, tags, "block");
  if (summaryOf(comment) === "") fail(file, index, text, "missing summary");
  requireTypeParams(file, index, text, typeParameters, tags);
}

function checkMember(
  file: string,
  text: string,
  source: ts.SourceFile,
  member: ts.TypeElement,
  imports: Map<string, string>,
): void {
  if (
    ts.isPropertySignature(member) ||
    ts.isIndexSignatureDeclaration(member)
  ) {
    checkProperty(file, text, source, member);
    return;
  }
  if (ts.isMethodSignature(member))
    checkCallable(file, text, source, member, member, imports, true);
}

function checkProperty(
  file: string,
  text: string,
  source: ts.SourceFile,
  node: ts.Node,
): void {
  const comment = nearestDoc(source, node);
  if (summaryOf(comment) === "" && comment === "") {
    fail(file, node.getStart(source), text, "missing summary");
    return;
  }
  const tags = parseTags(comment);
  checkTagList(file, node.getStart(source), text, tags, "property");
  checkDuplicates(file, node.getStart(source), text, tags, "block");
  if (summaryOf(comment) === "")
    fail(file, node.getStart(source), text, "missing summary");
}

function requireTypeParams(
  file: string,
  index: number,
  text: string,
  typeParameters: ts.NodeArray<ts.TypeParameterDeclaration> | undefined,
  tags: ParsedTag[],
): void {
  for (const param of typeParameters ?? []) {
    if (
      !tags.some(
        (tag) => tag.name === "@typeParam" && tag.key === param.name.text,
      )
    ) {
      fail(file, index, text, `missing @typeParam ${param.name.text}`);
    }
  }
}

function checkTagList(
  file: string,
  index: number,
  text: string,
  tags: ParsedTag[],
  context: Context,
): void {
  for (const tag of tags) {
    const spec = registry.tags.get(tag.name);
    if (!spec) {
      fail(file, index, text, `unregistered tag ${tag.name}`);
      continue;
    }
    if (spec.status === "forbidden") {
      fail(file, index, text, `forbidden tag ${tag.name}`);
      continue;
    }
    if (!scopeAllows(spec.applies_to, context)) {
      fail(file, index, text, `${tag.name} is not allowed on ${context}`);
    }
    if (
      (tag.name === "@platform" || tag.name === "@sideEffect") &&
      !customTags.has(tag.name)
    ) {
      fail(file, index, text, `${tag.name} is not declared in tsdoc.json`);
    }
    if (tag.name === "@deprecated" && !tag.body.includes("{@link")) {
      fail(
        file,
        index,
        text,
        "@deprecated must name the replacement with {@link}",
      );
    }
    if (tag.name === "@todo" && !hasTodoReference(tag.body)) {
      fail(file, index, text, "@todo must carry a task, issue, or owner");
    }
    if (tag.name === "@ts-expect-error") {
      if (!rel(file).startsWith("tests/"))
        fail(file, index, text, "@ts-expect-error is allowed only in tests");
      if (tag.body.trim() === "")
        fail(file, index, text, "@ts-expect-error must carry a reason");
    }
    if (tag.name === "@throws" && tag.body.trim() === "")
      fail(file, index, text, "@throws must name the error");
    if (tag.name === "@sideEffect" && tag.body.trim() === "") {
      fail(file, index, text, "@sideEffect must describe the effect");
    }
    if (
      (tag.name === "@example" ||
        tag.name === "@see" ||
        tag.name === "@platform") &&
      tag.body.trim() === ""
    ) {
      fail(file, index, text, `${tag.name} must not be empty`);
    }
  }
  checkDuplicates(file, index, text, tags, "block");
}

function scopeAllows(appliesTo: string | undefined, context: Context): boolean {
  if (!appliesTo || appliesTo === "any") return true;
  if (appliesTo === "declaration")
    return context === "declaration" || context === "function";
  if (appliesTo === "file-top") return context === "file";
  return appliesTo === context;
}

function checkDuplicates(
  file: string,
  index: number,
  text: string,
  tags: ParsedTag[],
  scope: "file" | "block",
): void {
  for (const rule of registry.duplicates) {
    if (rule.scope !== scope) continue;
    const seen = new Set<string>();
    for (const tag of tags) {
      if (tag.name !== rule.tag) continue;
      const key = rule.key ? tag.key : tag.name;
      if (seen.has(key))
        fail(
          file,
          index,
          text,
          `invalid duplicate ${tag.name}: ${rule.reason}`,
        );
      seen.add(key);
    }
  }
}

function checkRelatedBacklinks(): void {
  const pointed = new Map<string, string>();
  for (const dir of sourceRoots) {
    for (const file of walk(path.join(root, dir))) {
      if (!sourceExt.has(path.extname(file))) continue;
      const text = fs.readFileSync(file, "utf8");
      const opening = text.match(/^\s*\/\*\*[\s\S]*?\*\//);
      const tag = opening
        ? parseTags(opening[0]).find((item) => item.name === "@file")
        : undefined;
      const match = tag?.body.match(/^(\S+)\s+(?:—|–|-)\s+\S/);
      const docPath = match?.[1];
      if (docPath !== undefined) pointed.set(rel(file), docPath);
    }
  }
  for (const doc of walk(root).filter(
    (file) => file.endsWith(".md") && !rel(file).includes("node_modules"),
  )) {
    const related = readRelated(doc);
    for (const entry of related) {
      const resolved = path.normalize(path.join(path.dirname(doc), entry));
      const codeRel = rel(resolved);
      if (!isCodePath(codeRel)) continue;
      if (!fs.existsSync(resolved)) {
        fail(
          doc,
          0,
          fs.readFileSync(doc, "utf8"),
          `related code file not found: ${codeRel}`,
        );
        continue;
      }
      if (pointed.get(codeRel) !== rel(doc)) {
        fail(
          doc,
          0,
          fs.readFileSync(doc, "utf8"),
          `related ${codeRel} has no @file back to ${rel(doc)}`,
        );
      }
    }
  }
}

function relatedIncludes(docAbs: string, codeAbs: string): boolean {
  return readRelated(docAbs).some((entry) => {
    const resolved = path.normalize(path.join(path.dirname(docAbs), entry));
    return rel(resolved) === rel(codeAbs);
  });
}

function readRelated(docAbs: string): string[] {
  const text = fs.readFileSync(docAbs, "utf8");
  const match = text.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return [];
  const yamlText = match[1];
  if (yamlText === undefined) return [];
  const parsed = parseYaml(yamlText) as { related?: unknown };
  return Array.isArray(parsed.related)
    ? parsed.related.filter((item) => typeof item === "string")
    : [];
}

function isCodePath(fileRel: string): boolean {
  return new RegExp(`^(${treeSrc}|scripts|tests)/`).test(fileRel);
}

function commentsIn(text: string): { raw: string; index: number }[] {
  const found: { raw: string; index: number }[] = [];
  const pattern = /\/\*\*?[\s\S]*?\*\/|\/\/[^\n]*/g;
  for (const match of text.matchAll(pattern)) {
    found.push({ raw: match[0], index: match.index });
  }
  return found;
}

function parseTags(comment: string): ParsedTag[] {
  const tags: ParsedTag[] = [];
  const inner = comment
    .replace(/^\/\*\*?/, "")
    .replace(/\*\/$/, "")
    .replace(/^\/\//, "")
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s?/, ""))
    .join("\n");
  for (const match of inner.matchAll(/\{@([A-Za-z][A-Za-z-]*)\s*([^}]*)\}/g)) {
    const tagName = match[1];
    const rawBody = match[2];
    if (tagName === undefined || rawBody === undefined) continue;
    const body = rawBody.trim();
    const target = body.split("|")[0]?.trim().split(/\s+/)[0] ?? "";
    tags.push({ name: `{@${tagName}}`, body, key: target });
  }
  const chunks = inner.split(/\n(?=@[A-Za-z])/);
  for (const chunk of chunks) {
    const match = chunk.trim().match(/^@([A-Za-z][A-Za-z-]*)\s*([\s\S]*)$/);
    if (!match) continue;
    const tagName = match[1];
    const rawBody = match[2];
    if (tagName === undefined || rawBody === undefined) continue;
    const body = rawBody.trim();
    tags.push({ name: `@${tagName}`, body, key: tagKey(`@${tagName}`, body) });
  }
  return tags;
}

function tagKey(name: string, body: string): string {
  if (name === "@param" || name === "@typeParam") {
    const withoutType = body.replace(/^\{[^}]*\}\s*/, "");
    return withoutType.match(/^\[?([A-Za-z_][A-Za-z0-9_]*)\]?/)?.[1] ?? "";
  }
  if (name === "@throws")
    return (
      body.match(/^\{([^}]+)\}/)?.[1]?.trim() ?? body.split(/\s+/)[0] ?? ""
    );
  return "";
}

function summaryOf(comment: string): string {
  if (comment === "") return "";
  const inner = comment
    .replace(/^\/\*\*?/, "")
    .replace(/\*\/$/, "")
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s?/, ""))
    .join("\n");
  const cut = inner.search(/\n\s*@[A-Za-z]/);
  return (cut === -1 ? inner : inner.slice(0, cut)).replace(/\s+/g, " ").trim();
}

function hasTodoReference(body: string): boolean {
  return /#\d+|\b[A-Za-z][A-Za-z0-9]+-\d+\b|owner\s*[:=]\s*\S|@[A-Za-z][A-Za-z0-9-]*/.test(
    body,
  );
}

function nearestDoc(source: ts.SourceFile, node: ts.Node): string {
  const text = source.getFullText();
  const ranges = ts.getLeadingCommentRanges(text, node.getFullStart()) ?? [];
  const blocks = ranges.filter(
    (range) => text.slice(range.pos, range.pos + 3) === "/**",
  );
  const last = blocks.at(-1);
  if (!last) return "";
  if (text.slice(last.end, node.getStart(source)).trim() !== "") return "";
  return text.slice(last.pos, last.end);
}

function docOwner(node: ts.Node): ts.Node {
  if (!ts.isVariableDeclaration(node)) return node;
  const list = node.parent;
  if (ts.isVariableDeclarationList(list) && ts.isVariableStatement(list.parent))
    return list.parent;
  return node;
}

function collectExported(source: ts.SourceFile): Set<string> {
  const names = new Set<string>();
  function visit(node: ts.Node): void {
    if (
      ts.isExportDeclaration(node) &&
      node.exportClause &&
      ts.isNamedExports(node.exportClause)
    ) {
      for (const element of node.exportClause.elements)
        names.add(element.name.text);
    }
    if (hasExport(node)) {
      if (
        (ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)) &&
        node.name
      )
        names.add(node.name.text);
      if (
        ts.isInterfaceDeclaration(node) ||
        ts.isTypeAliasDeclaration(node) ||
        ts.isEnumDeclaration(node)
      ) {
        names.add(node.name.text);
      }
      if (ts.isVariableStatement(node)) {
        for (const declaration of node.declarationList.declarations) {
          if (ts.isIdentifier(declaration.name))
            names.add(declaration.name.text);
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return names;
}

function hasExport(node: ts.Node): boolean {
  if (!ts.canHaveModifiers(node)) return false;
  return (
    ts
      .getModifiers(node)
      ?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) ??
    false
  );
}

function memberOfExportedClass(
  node: ts.Node,
  exported: Set<string>,
  source: ts.SourceFile,
): boolean {
  const parent = node.parent;
  if (!ts.isClassDeclaration(parent) || parent.name === undefined) return false;
  return exported.has(parent.name.getText(source));
}

function collectImports(
  source: ts.SourceFile,
  file: string,
): Map<string, string> {
  const imports = new Map<string, string>();
  source.forEachChild((node) => {
    if (
      !ts.isImportDeclaration(node) ||
      !node.importClause ||
      !ts.isStringLiteral(node.moduleSpecifier)
    )
      return;
    if (
      node.importClause.phaseModifier === ts.SyntaxKind.TypeKeyword ||
      !node.moduleSpecifier.text.startsWith(".")
    )
      return;
    const resolved = resolveLocal(file, node.moduleSpecifier.text);
    if (!resolved || !isCodePath(rel(resolved))) return;
    const clause = node.importClause;
    if (clause.name) imports.set(clause.name.text, resolved);
    const named = clause.namedBindings;
    if (named && ts.isNamedImports(named)) {
      for (const element of named.elements) {
        if (!element.isTypeOnly) imports.set(element.name.text, resolved);
      }
    }
    if (named && ts.isNamespaceImport(named))
      imports.set(named.name.text, resolved);
  });
  return imports;
}

function resolveLocal(file: string, spec: string): string | null {
  const base = path.resolve(path.dirname(file), spec);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.mjs`,
    path.join(base, "index.ts"),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate)) ?? null;
}

function calledImports(
  fn: ts.FunctionLikeDeclaration | ts.MethodSignature,
  imports: Map<string, string>,
): string[] {
  const names = new Set<string>();
  function recordCalled(expression: ts.Expression): void {
    if (ts.isIdentifier(expression) && imports.has(expression.text))
      names.add(expression.text);
    if (
      ts.isPropertyAccessExpression(expression) &&
      ts.isIdentifier(expression.expression) &&
      imports.has(expression.expression.text)
    ) {
      names.add(expression.expression.text);
    }
  }
  function visit(node: ts.Node): void {
    if (node !== fn && ts.isFunctionLike(node)) return;
    if (ts.isCallExpression(node)) recordCalled(node.expression);
    if (ts.isNewExpression(node)) recordCalled(node.expression);
    ts.forEachChild(node, visit);
  }
  const body = conciseBody(fn);
  if (body === undefined) return [...names];
  visit(body);
  return [...names];
}

function conciseBody(
  fn: ts.FunctionLikeDeclaration | ts.MethodSignature,
): ts.ConciseBody | undefined {
  if (ts.isMethodSignature(fn)) return undefined;
  return fn.body;
}

function parameterNames(
  fn: ts.FunctionLikeDeclaration | ts.MethodSignature,
): string[] {
  const names: string[] = [];
  for (const param of fn.parameters) {
    if (ts.isIdentifier(param.name)) names.push(param.name.text);
  }
  return names;
}

function isVoidish(
  fn: ts.FunctionLikeDeclaration | ts.MethodSignature,
  source: ts.SourceFile,
): boolean {
  if (fn.type) {
    const printed = fn.type.getText(source);
    if (
      printed === "void" ||
      printed === "Promise<void>" ||
      printed === "undefined"
    )
      return true;
  }
  const body = conciseBody(fn);
  if (body === undefined || !ts.isBlock(body)) return false;
  const returned: string[] = [];
  function visit(node: ts.Node): void {
    if (node !== body && ts.isFunctionLike(node)) return;
    if (ts.isReturnStatement(node) && node.expression) returned.push("value");
    ts.forEachChild(node, visit);
  }
  visit(body);
  if (returned.length > 0) return false;
  return fn.type === undefined;
}

function throwsIn(
  fn: ts.FunctionLikeDeclaration | ts.MethodSignature,
): boolean {
  const body = conciseBody(fn);
  if (body === undefined) return false;
  let found = false;
  function visit(node: ts.Node): void {
    if (node !== fn && ts.isFunctionLike(node)) return;
    if (ts.isThrowStatement(node)) found = true;
    ts.forEachChild(node, visit);
  }
  visit(body);
  return found;
}
