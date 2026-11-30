const assert = require("node:assert/strict");
const { mkdtempSync, readFileSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { dirname, join, resolve } = require("node:path");
const { entry, resolveOutputPath, run } = require("../main.ts");

const forbiddenPairs = [
  ["pickles", "milkshake"], ["ketchup", "eggs"], ["cereal", "orange juice"],
  ["pineapple", "pizza"], ["fries", "ice cream"], ["fries", "milkshake"],
  ["peanut butter", "pickles"], ["watermelon", "feta"], ["potato chips", "chocolate"],
  ["olive oil", "vanilla ice cream"], ["soy sauce", "ice cream"],
  ["chili crisp", "ice cream"], ["bacon", "maple"],
];
const genericFoodBlogPhrases = ["cuts the richness", "balances", "elevates", "symphony", "umami bomb", "trust me"];

function validate(bytes: Uint8Array): string {
  const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  assert.ok(text.length >= 1 && text.length < 200, `character length ${text.length} is outside 1..199`);
  assert.ok(bytes.byteLength >= 1 && bytes.byteLength < 200, `byte length ${bytes.byteLength} is outside 1..199`);
  assert.ok(!/[\r\n]/u.test(text), "entry must be one line");
  assert.ok(text.trim().length > 0, "entry must not be whitespace only");
  assert.equal(text, text.trim(), "entry must not have leading or trailing whitespace");
  const normalized = text.toLocaleLowerCase("en-US").replace(/[’]/gu, "'");
  for (const [first, second] of forbiddenPairs) {
    assert.ok(!(normalized.includes(first) && normalized.includes(second)), `entry uses cliché pairing: ${first} + ${second}`);
  }
  for (const phrase of genericFoodBlogPhrases) assert.ok(!normalized.includes(phrase), `entry uses generic food-blog phrase: ${phrase}`);
  return text;
}

assert.equal(resolveOutputPath([], {}), resolve("/output/entry.txt"), "default path must be /output/entry.txt");
assert.equal(resolveOutputPath([], { ENTRY_OUT: "local/result.txt" }), resolve("local/result.txt"), "ENTRY_OUT must select the local path");
assert.equal(resolveOutputPath(["--out", "chosen/result.txt"], { ENTRY_OUT: "ignored.txt" }), resolve("chosen/result.txt"), "--out must override ENTRY_OUT");
assert.throws(() => resolveOutputPath(["--out"], {}), /requires a path/u);

const temp = mkdtempSync(join(tmpdir(), "makefun-entry-"));
try {
  const firstPath = join(temp, "nested", "entry.txt");
  run(["--out", firstPath]);
  const firstBytes = readFileSync(firstPath);
  assert.equal(validate(firstBytes), entry);

  const secondPath = join(temp, "second", "entry.txt");
  run([], { ...process.env, ENTRY_OUT: secondPath });
  const secondBytes = readFileSync(secondPath);
  assert.deepEqual(secondBytes, firstBytes, "repeated runs must emit byte-for-byte identical output");
  assert.equal(validate(secondBytes), entry);
  process.stdout.write(`Verified ${firstBytes.length} UTF-8 bytes, ${entry.length} characters, default path logic, --out, ENTRY_OUT, and determinism.\n`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
