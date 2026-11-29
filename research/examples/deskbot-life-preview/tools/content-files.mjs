import { readFile, readdir } from "node:fs/promises";
import { basename, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { dependency, root } from "./dependencies.mjs";

export const contentId = z => z.string().regex(/^[a-z][a-z0-9-]{0,59}$/);

function jsonPointer(path) {
  return path.map(key => "/" + String(key).replaceAll("~", "~0").replaceAll("/", "~1")).join("");
}

function diagnostic(url, content, code, path, message, details) {
  const filename = fileURLToPath(url);
  const id = content?.id ?? content?.storyId;
  const version = content?.version ?? content?.storyVersion;
  return {
    code,
    package_id: typeof id === "string" ? id : basename(dirname(filename)),
    package_version: Number.isSafeInteger(version) && version > 0 ? version : null,
    file: relative(root, filename).replaceAll("\\", "/"),
    pointer: jsonPointer(path),
    message,
    ...details
  };
}

export class ContentError extends Error {
  constructor(diagnostics) {
    super(diagnostics.map(item => {
      const location = item.line ? ":" + item.line + ":" + item.column : "";
      const version = item.package_version ?? "?";
      return "[" + item.code + "] " + item.package_id + "@" + version + " " +
        item.file + location + (item.pointer ? "#" + item.pointer : "") + "\n  " + item.message;
    }).join("\n"));
    this.diagnostics = diagnostics;
  }
}

export function contentCheck(url, content) {
  return (condition, code, path, message, details) => {
    if (!condition) throw new ContentError([diagnostic(url, content, code, path, message, details)]);
  };
}

export async function foldersIn(directory) {
  let entries;
  const check = contentCheck(directory, { id: basename(fileURLToPath(directory)) });
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    check(false, "content_read_failed", [], "无法读取内容目录。", { cause_code: error.code });
  }
  const folders = entries.filter(entry => entry.isDirectory() && !entry.name.startsWith("."))
    .map(entry => entry.name).sort()
    .map(name => new URL(encodeURIComponent(name) + "/", directory));
  check(folders.length, "content_directory_empty", [], "此目录中还没有内容包。");
  return folders;
}

function syntaxLocation(source, error) {
  const reported = /\(line (\d+) column (\d+)\)$/.exec(error.message);
  if (reported) return { line: Number(reported[1]), column: Number(reported[2]) };
  // V8 sometimes reports only the unexpected token. Use the existing build parser for coordinates.
  try {
    const esbuild = dependency("esbuild", 2);
    esbuild.require(esbuild.entry).transformSync(source, { loader: "json" });
  } catch (failure) {
    const location = failure.errors?.[0]?.location;
    if (location) return { line: location.line, column: location.column + 1 };
  }
  return {};
}

export async function parseContent(url, schema) {
  const check = contentCheck(url);
  let source;
  let content;
  try {
    source = await readFile(url, "utf8");
  } catch (error) {
    check(false, "content_read_failed", [], "无法读取内容文件。", { cause_code: error.code });
  }
  try {
    content = JSON.parse(source);
  } catch (error) {
    check(false, "content_invalid_json", [], "JSON 语法有误。", syntaxLocation(source, error));
  }
  const result = schema.safeParse(content);
  if (result.success) return result.data;
  throw new ContentError(result.error.issues.flatMap(issue => {
    if (issue.code === "unrecognized_keys") {
      return issue.keys.map(key => diagnostic(url, content, "content_unknown_field", [...issue.path, key], "未登记的字段。"));
    }
    const rejected = issue.path.reduce((value, key) => value?.[key], content);
    const details = issue.code === "invalid_value" ? { reference: rejected ?? null, expected: issue.values } : undefined;
    return [diagnostic(url, content, "content_invalid_field", issue.path, issue.message, details)];
  }));
}
