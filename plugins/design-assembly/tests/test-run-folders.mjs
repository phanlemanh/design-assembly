// Item 18.7: the plugin's tests that draw into the reference repository (the specimen sheet, the
// book, the core's eye, the directions) each write into a folder of their own run, so several runs
// in one working copy at the same time do not clear each other's files.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { pid } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { runFolder } from "./helpers/run-folder.mjs";

const TESTS = path.dirname(fileURLToPath(import.meta.url));

test("no test writes into a fixed folder of coverage/ that another run would clear", () => {
  const fixed = readdirSync(TESTS)
    .filter((name) => name.endsWith(".mjs"))
    .flatMap((name) =>
      [
        ...readFileSync(path.join(TESTS, name), "utf8").matchAll(/const out = "coverage\/[^"]+";/g),
      ].map((found) => `${name}: ${found[0]}`),
    );
  assert.deepEqual(fixed, []);
});

test("the folder of a run is named by the run, and is taken away when the run ends", () => {
  const folder = runFolder(TESTS, "sample");
  assert.equal(folder, `coverage/sample-${pid}`);
  mkdirSync(path.join(TESTS, folder), { recursive: true });
  assert.ok(existsSync(path.join(TESTS, folder)));
});

// Registered after the test's own, so it runs once the folder was to be taken away.
after(() => assert.ok(!existsSync(path.join(TESTS, `coverage/sample-${pid}`))));
