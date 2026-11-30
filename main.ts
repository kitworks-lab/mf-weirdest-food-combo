const { mkdirSync, writeFileSync } = require("node:fs");
const { dirname, resolve } = require("node:path");

const entry = "Sardines on buttered toast with sour-cherry jam: tart fruit zings through the fish's oil; dessert has a backbone.";

function resolveOutputPath(args, env = process.env) {
  const outIndex = args.indexOf("--out");
  if (outIndex !== -1) {
    const outPath = args[outIndex + 1];
    if (!outPath || outPath.startsWith("--")) throw new Error("--out requires a path");
    return resolve(outPath);
  }
  return resolve(env.ENTRY_OUT || "/output/entry.txt");
}

function run(args = process.argv.slice(2), env = process.env): void {
  const outputPath = resolveOutputPath(args, env);
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, entry, "utf8");
}

module.exports = { entry, resolveOutputPath, run };
if (require.main === module) run();
