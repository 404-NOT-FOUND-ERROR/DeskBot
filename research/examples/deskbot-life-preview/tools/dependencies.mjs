import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../", import.meta.url));
const project = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const client = resolve(process.env.DESKBOT_CLIENT_DIR ?? join(root, "../../../DeskBot Online/client"));
const installed = [
  createRequire(join(root, "package.json")),
  createRequire(join(client, "apps/jev-town-client/package.json"))
];

export function dependency(name, entryDepth = 1) {
  for (const require of installed) {
    let entry;
    try {
      entry = require.resolve(name);
    } catch (error) {
      if (error.code !== "MODULE_NOT_FOUND") throw error;
      continue;
    }
    let directory = entry;
    for (let n = 0; n < entryDepth; n++) directory = dirname(directory);
    const info = JSON.parse(readFileSync(join(directory, "package.json"), "utf8"));
    const expected = project.dependencies[name] ?? project.devDependencies[name];
    if (info.version === expected) return { require, entry, directory };
    throw new Error(name + " 需要版本 " + expected + "，当前为 " + info.version + "。");
  }
  throw new Error("无法定位 " + name + "。请安装原型依赖，或设置 DESKBOT_CLIENT_DIR 指向已有 DeskBot 前端。");
}
