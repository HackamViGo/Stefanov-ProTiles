/**
 * @file Validates TSDoc comments against tsdoc-tags.yaml and exits non-zero on violations.
 */

import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { parse as parseYaml } from "yaml";

const root = process.env["CHECK_TSDOC_ROOT"] ?? process.cwd();
const errors: string[] = [];

/** When set (comma/newline-separated repo paths), only those sources are checked. */
function loadPathFilter() {
  const raw = process.env["CHECK_TSDOC_PATHS"];
  if (typeof raw !== "string" || raw.trim() === "") return null;
  const set = new Set(
    raw
      .split(/[\n,]/)
      .map((entry) => entry.trim().replace(/\\/g, "/").replace(/^\.\//, ""))
      .filter((entry) => entry.length > 0),
  );
  return set.size > 0 ? set : null;
}

const pathFilter = loadPathFilter();

/** Local-only plan snapshots (root `.gitignore` → `docs/plan/archive/`). */
const DOCS_PLAN_ARCHIVE = "docs/plan/archive/";

function isDocsPlanArchiveRel(fileRel: string): boolean {
  return (
    fileRel === DOCS_PLAN_ARCHIVE.slice(0, -1) ||
    fileRel.startsWith(DOCS_PLAN_ARCHIVE)
  );
}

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

type WritingRule = {
  id: string;
  tag: string;
  param_name?: string;
  forbid_regex: string;
  reason: string;
};

type ParsedTag = {
  name: string;
  body: string;
  key: string;
};

type Context = "file" | "function" | "property" | "declaration";

const SELF_EVIDENT_RETURN_TYPES = new Set([
  "void",
  "undefined",
  "Promise<void>",
  "ReactElement",
  "ReactNode",
  "JSX.Element",
  "Promise<ReactElement>",
  "Promise<ReactNode>",
  "Metadata",
  "Promise<Metadata>",
]);

function normalizeReturnType(typeText: string): string {
  return typeText.replace(/\s+/g, "");
}

const registry = loadRegistry();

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
    if (sourceExt.has(path.extname(file))) {
      const fileRel = path.relative(root, file).split(path.sep).join("/");
      if (fileRel.startsWith("scripts/archive/cursor-hooks/")) continue;
      if (fileRel.startsWith(".cursor/hooks/")) continue;
      if (pathFilter) {
        if (!pathFilter.has(fileRel)) continue;
      }
      checkSource(file);
    }
  }
}

if (!pathFilter) checkRelatedBacklinks();

process.stderr.write(`check-tsdoc: ${String(errors.length)} failure(s)\n`);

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

function compileWritingRules(rules: WritingRule[] | undefined): WritingRule[] {
  const list = rules ?? [];
  for (const rule of list) {
    try {
      RegExp(rule.forbid_regex, "i");
    } catch (cause) {
      throw new Error(
        `tsdoc-tags.yaml writing_rules.${rule.id}: invalid forbid_regex (${String(cause)})`,
        { cause },
      );
    }
  }
  return list;
}

function loadRegistry(): {
  tags: Map<string, TagSpec>;
  duplicates: DuplicateRule[];
  writingRules: WritingRule[];
} {
  const file = path.join(root, "docs/schemas/tsdoc-tags.yaml");
  const parsed = parseYaml(fs.readFileSync(file, "utf8")) as {
    tags: TagSpec[];
    duplicate_rules?: DuplicateRule[];
    writing_rules?: WritingRule[];
  };
  const tags = new Map<string, TagSpec>();
  for (const tag of parsed.tags) tags.set(tag.tag, tag);
  return {
    tags,
    duplicates: parsed.duplicate_rules ?? [],
    writingRules: compileWritingRules(parsed.writing_rules),
  };
}

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === ".USER") continue;
      files.push(...walk(full));
    } else files.push(full);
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
  const summary = tag.body.trim();
  if (summary.length < 10) {
    fail(
      file,
      0,
      text,
      "@file must be a one-line summary (at least 10 characters)",
    );
    return;
  }
  if (/^[\w./-]+\.md$/i.test(summary)) {
    fail(
      file,
      0,
      text,
      "@file must summarize this file, not only name a .md document",
    );
    return;
  }
  if (/^(\S+\.md)\s+(?:—|–|-)\s+/.test(summary)) {
    fail(
      file,
      0,
      text,
      "@file must be a file summary only — drop the leading document path",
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

  function visit(node: ts.Node): void {
    if (
      ts.isFunctionDeclaration(node) ||
      ts.isMethodDeclaration(node) ||
      ts.isConstructorDeclaration(node)
    ) {
      const owner = docOwner(node);
      const required =
        (node.name !== undefined &&
          (exported.has(node.name.getText(source)) || isDefaultExport(node))) ||
        memberOfExportedClass(node, exported, source) ||
        (isDefaultExport(node) && node.name === undefined);
      checkCallable(file, text, source, node, owner, required);
    } else if (
      ts.isVariableDeclaration(node) &&
      node.initializer &&
      (ts.isArrowFunction(node.initializer) ||
        ts.isFunctionExpression(node.initializer))
    ) {
      const name = ts.isIdentifier(node.name) ? node.name.text : "";
      const list = node.parent;
      const statement = ts.isVariableDeclarationList(list)
        ? list.parent
        : undefined;
      const defaultExported =
        statement !== undefined &&
        ts.isVariableStatement(statement) &&
        isDefaultExport(statement);
      checkCallable(
        file,
        text,
        source,
        node.initializer,
        docOwner(node),
        exported.has(name) || defaultExported,
      );
    } else if (
      ts.isClassDeclaration(node) &&
      node.name &&
      (exported.has(node.name.text) || isDefaultExport(node))
    ) {
      checkDeclaration(file, text, source, node, node.typeParameters);
      for (const member of node.members) {
        if (!isPublicClassMember(member)) continue;
        if (
          ts.isMethodDeclaration(member) ||
          ts.isConstructorDeclaration(member)
        ) {
          checkCallable(file, text, source, member, member, true);
        } else if (ts.isPropertyDeclaration(member)) {
          checkProperty(file, text, source, member);
        }
      }
    } else if (
      ts.isInterfaceDeclaration(node) &&
      exported.has(node.name.text)
    ) {
      checkDeclaration(file, text, source, node, node.typeParameters);
      for (const member of node.members)
        checkMember(file, text, source, member);
    } else if (
      ts.isTypeAliasDeclaration(node) &&
      exported.has(node.name.text)
    ) {
      checkDeclaration(file, text, source, node, node.typeParameters);
      if (ts.isTypeLiteralNode(node.type)) {
        for (const member of node.type.members)
          checkMember(file, text, source, member);
      }
    } else if (
      ts.isPropertyDeclaration(node) &&
      memberOfExportedClass(node, exported, source)
    ) {
      checkProperty(file, text, source, node);
    } else if (
      ts.isEnumDeclaration(node) &&
      (exported.has(node.name.text) || isDefaultExport(node))
    ) {
      checkDeclaration(file, text, source, node, undefined);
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
      !isReturnsOptional(fn, source) &&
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
): void {
  if (
    ts.isPropertySignature(member) ||
    ts.isIndexSignatureDeclaration(member)
  ) {
    checkProperty(file, text, source, member);
    return;
  }
  if (ts.isMethodSignature(member))
    checkCallable(file, text, source, member, member, true);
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
    if (tag.name === "@deprecated" && tag.body.trim() === "") {
      fail(file, index, text, "@deprecated must name the replacement");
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
    if (
      (tag.name === "@example" || tag.name === "@see") &&
      tag.body.trim() === ""
    ) {
      fail(file, index, text, `${tag.name} must not be empty`);
    }
    applyWritingRules(file, index, text, tag);
  }
}

function tagDescriptionBody(tag: ParsedTag): string {
  const body = tag.body.trim();
  if (tag.name !== "@param" && tag.name !== "@typeParam") return body;
  if (tag.key === "") return body;
  const escapedKey = tag.key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const rest = body
    .replace(/^\{[^}]*\}\s*/, "")
    .replace(new RegExp(`^\\[?${escapedKey}\\]?`), "")
    .replace(/^[\s\-—:]+/, "")
    .trim();
  return rest.length > 0 ? rest : body;
}

function applyWritingRules(
  file: string,
  index: number,
  text: string,
  tag: ParsedTag,
): void {
  for (const rule of registry.writingRules) {
    if (tag.name !== rule.tag) continue;
    if (rule.param_name !== undefined && tag.key !== rule.param_name) continue;
    const body = tagDescriptionBody(tag);
    if (body === "") continue;
    if (new RegExp(rule.forbid_regex, "i").test(body)) {
      fail(file, index, text, `writing rule ${rule.id}: ${rule.reason}`);
    }
  }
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
  for (const doc of markdownDocsWithFrontmatter()) {
    const docText = fs.readFileSync(doc, "utf8");
    const fromRel = rel(doc);
    for (const entry of readRelated(doc)) {
      const targetAbs = resolveRelatedPath(doc, entry);
      if (targetAbs === null) continue;
      const targetRel = rel(targetAbs);
      if (!targetRel.endsWith(".md")) continue;
      if (isDocsPlanArchiveRel(targetRel)) continue;
      if (!fs.existsSync(targetAbs)) {
        fail(doc, 0, docText, `related document not found: ${entry}`);
        continue;
      }
      if (fromRel === targetRel) continue;
      if (!relatedIncludesDocument(targetAbs, doc)) {
        fail(
          doc,
          0,
          docText,
          `related ${entry} has no related back to ${fromRel}`,
        );
      }
    }
  }
}

function markdownDocsWithFrontmatter(): string[] {
  return walk(root).filter((file) => {
    const fileRel = rel(file);
    if (!fileRel.endsWith(".md")) return false;
    if (fileRel.includes("node_modules")) return false;
    if (fileRel === "AGENTS.md") return false;
    if (path.basename(fileRel) === "README.md") return false;
    if (fileRel === ".cursor" || fileRel.startsWith(".cursor/")) return false;
    if (fileRel === ".artefacts" || fileRel.startsWith(".artefacts/"))
      return false;
    if (isDocsPlanArchiveRel(fileRel)) return false;
    const text = fs.readFileSync(file, "utf8");
    return /^---\r?\n[\s\S]*?\r?\n---/.test(text);
  });
}

function resolveRelatedPath(fromDocAbs: string, entry: string): string | null {
  const resolved = path.normalize(path.join(path.dirname(fromDocAbs), entry));
  if (!path.resolve(resolved).startsWith(path.resolve(root))) return null;
  return resolved;
}

function relatedIncludesDocument(
  docAbs: string,
  targetDocAbs: string,
): boolean {
  const targetRel = rel(targetDocAbs);
  return readRelated(docAbs).some((entry) => {
    const resolved = resolveRelatedPath(docAbs, entry);
    return resolved !== null && rel(resolved) === targetRel;
  });
}

function readRelated(docAbs: string): string[] {
  const text = fs.readFileSync(docAbs, "utf8");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return [];
  const yamlText = match[1];
  if (yamlText === undefined) return [];
  const parsed = parseYaml(yamlText) as { related?: unknown };
  return Array.isArray(parsed.related)
    ? parsed.related.filter((item) => typeof item === "string")
    : [];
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
    if (hasExport(node) || isDefaultExport(node)) {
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

function isDefaultExport(node: ts.Node): boolean {
  if (!ts.canHaveModifiers(node)) return false;
  return (
    ts
      .getModifiers(node)
      ?.some((modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword) ??
    false
  );
}

function isPublicClassMember(member: ts.ClassElement): boolean {
  if (!ts.canHaveModifiers(member)) return true;
  return (
    ts
      .getModifiers(member)
      ?.some((modifier) => modifier.kind === ts.SyntaxKind.PrivateKeyword) !==
    true
  );
}

function isReturnsOptional(
  fn: ts.FunctionLikeDeclaration | ts.MethodSignature,
  source: ts.SourceFile,
): boolean {
  if (fn.type) {
    const printed = normalizeReturnType(fn.type.getText(source));
    if (SELF_EVIDENT_RETURN_TYPES.has(printed)) return true;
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
