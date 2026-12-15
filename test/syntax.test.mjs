// The other tests read pages and data files but never load the browser scripts, so a stray brace in one of them
// would pass the suite and break every page. Parse each script on its own.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..", "site", "js");
const files = readdirSync(root, { recursive: true }).filter((f) => f.endsWith(".js"));

test("every site script parses", () => {
  assert.ok(files.length > 5);
  for (const f of files) {
    try { execFileSync(process.execPath, ["--check", join(root, f)], { stdio: "pipe" }); }
    catch (e) { assert.fail(`${f}: ${e.stderr}`); }
  }
});
