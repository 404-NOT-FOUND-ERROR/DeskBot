import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { loadStories } from "./content.mjs";
import { ContentError } from "./content-files.mjs";
import { dependency, root } from "./dependencies.mjs";
import { loadWorld } from "./world.mjs";

const zod = dependency("zod");
const { z } = zod.require(zod.entry);
const validateOnly = process.argv.includes("--validate");
const json = validateOnly && process.argv.includes("--json");
const reportSchema = "deskbot.life-preview.content-validation.v1";

try {
  const world = await loadWorld(z);
  const stories = await loadStories(z, undefined, world);
  if (json) {
    console.log(JSON.stringify({
      schema: reportSchema, ok: true, diagnostics: [], regions: world.regions.length, stories: stories.length
    }, null, 2));
  } else {
    console.log("通过地区核对：" + world.regions.map(region => region.name + "（v" + region.version + "）").join("、"));
    console.log("通过内容核对：" + stories.map(({ story }) => story.title + "（v" + story.version + "）").join("、"));
  }
  if (!validateOnly) await buildPreview(world, stories);
} catch (error) {
  if (!(error instanceof ContentError)) throw error;
  if (json) console.log(JSON.stringify({ schema: reportSchema, ok: false, diagnostics: error.diagnostics }, null, 2));
  else console.error(error.message);
  process.exitCode = 1;
}

async function buildPreview(world, stories) {
  const esbuild = dependency("esbuild", 2);
  const { build } = esbuild.require(esbuild.entry);
  const html = await readFile(join(root, "src", "page.html"), "utf8");
  const css = await readFile(join(root, "src", "styles.css"), "utf8");
  const three = dependency("three", 2);
  const bundle = await build({
    absWorkingDir: root,
    entryPoints: ["src/app.mjs"],
    bundle: true,
    write: false,
    platform: "browser",
    format: "iife",
    target: ["es2022"],
    minify: true,
    legalComments: "inline",
    nodePaths: [dirname(three.directory)],
    plugins: [{
      name: "experience-inputs",
      setup(context) {
        context.onResolve({ filter: /^deskbot-preview-content$/ }, () => ({
          path: "validated-preview-content", namespace: "preview"
        }));
        context.onLoad({ filter: /.*/, namespace: "preview" }, () => ({
          contents: JSON.stringify({ world, stories }), loader: "json"
        }));
      }
    }]
  });
  const script = bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
  const output = html.replace("<!-- preview-styles -->", () => "<style>\n" + css + "\n</style>")
    .replace("<!-- preview-script -->", () => "<script>\n" + script + "\n</script>");
  await writeFile(join(root, "index.html"), output);
  console.log("index.html 已生成，可直接双击打开。");
}
