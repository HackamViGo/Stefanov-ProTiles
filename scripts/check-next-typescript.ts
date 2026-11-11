/**
 * @file fails on Next.js TypeScript plugin diagnostics (codes 71001-71011).
 */

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const NEXT_TS_ERROR_MIN = 71001;
const NEXT_TS_ERROR_MAX = 71011;

const require = createRequire(import.meta.url);
const { createTSPlugin } = require("next/dist/server/next-typescript.js") as {
  createTSPlugin: (opts: { typescript: typeof ts }) => {
    create: (info: {
      languageService: ts.LanguageService;
      config: { name: string; enabled: boolean };
      project: {
        getCurrentDirectory: () => string;
        projectService: { logger: { info: (message: string) => void } };
      };
    }) => ts.LanguageService;
  };
};

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));

function fail(message: string): never {
  throw new Error(`check-next-typescript: ${message}`);
}

function formatHost(): ts.FormatDiagnosticsHost {
  return {
    getCurrentDirectory: () => repoRoot,
    getCanonicalFileName: (fileName) => fileName,
    getNewLine: () => "\n",
  };
}

function loadParsedConfig(): ts.ParsedCommandLine {
  const configPath = join(repoRoot, "tsconfig.json");
  const readResult = ts.readConfigFile(configPath, (path) =>
    readFileSync(path, "utf8"),
  );
  if (readResult.error) {
    fail(ts.formatDiagnostic(readResult.error, formatHost()));
  }
  return ts.parseJsonConfigFileContent(readResult.config, ts.sys, repoRoot);
}

function createNextLanguageService(
  parsed: ts.ParsedCommandLine,
): ts.LanguageService {
  const host: ts.LanguageServiceHost = {
    getScriptFileNames: () => parsed.fileNames,
    getScriptVersion: () => "1",
    getScriptSnapshot: (fileName) => {
      const text = ts.sys.readFile(fileName);
      return text ? ts.ScriptSnapshot.fromString(text) : undefined;
    },
    getCurrentDirectory: () => repoRoot,
    getCompilationSettings: () => parsed.options,
    getDefaultLibFileName: (options) => ts.getDefaultLibFilePath(options),
    fileExists: (fileName) => ts.sys.fileExists(fileName),
    readFile: (fileName) => ts.sys.readFile(fileName),
    readDirectory: (path, extensions, exclude, include) =>
      ts.sys.readDirectory(path, extensions, exclude, include),
    directoryExists: (path) => ts.sys.directoryExists(path),
    getDirectories: (path) => ts.sys.getDirectories(path),
  };

  const raw = ts.createLanguageService(host, ts.createDocumentRegistry());
  return createTSPlugin({ typescript: ts }).create({
    languageService: raw,
    config: { name: "next", enabled: true },
    project: {
      getCurrentDirectory: () => repoRoot,
      projectService: { logger: { info: () => {} } },
    },
  });
}

function relPath(fileName: string): string {
  const prefix = `${repoRoot}/`;
  return fileName.startsWith(prefix) ? fileName.slice(prefix.length) : fileName;
}

function main(): void {
  const parsed = loadParsedConfig();
  const service = createNextLanguageService(parsed);
  const srcPrefix = join(repoRoot, "src");
  const lines: string[] = [];

  for (const fileName of parsed.fileNames) {
    if (!fileName.startsWith(srcPrefix)) {
      continue;
    }
    const diags = service
      .getSemanticDiagnostics(fileName)
      .filter(
        (diag) =>
          diag.code >= NEXT_TS_ERROR_MIN && diag.code <= NEXT_TS_ERROR_MAX,
      );

    for (const diag of diags) {
      if (diag.file === undefined || diag.start === undefined) {
        lines.push(
          `src: error TS${String(diag.code)}: ${ts.flattenDiagnosticMessageText(diag.messageText, " ")}`,
        );
        continue;
      }
      const { line, character } = ts.getLineAndCharacterOfPosition(
        diag.file,
        diag.start,
      );
      lines.push(
        `${relPath(diag.file.fileName)}:${String(line + 1)}:${String(character + 1)}: error TS${String(diag.code)}: ${ts.flattenDiagnosticMessageText(diag.messageText, " ")}`,
      );
    }
  }

  if (lines.length === 0) {
    process.stderr.write("check-next-typescript: OK\n");
    return;
  }

  for (const line of lines) {
    console.error(line);
  }
  fail(`${String(lines.length)} Next.js TypeScript diagnostic(s)`);
}

try {
  main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
}
