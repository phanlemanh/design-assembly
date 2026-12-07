// Large code files may not grow (decision 0190). Run on throwaway folders with
// `node --test tools/file_size_test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

// The rule's own numbers and names, said here a second time so that changing them is seen.
const CEILING = 800;
const LEDGER = "tools/file_size.json";
const SELF = path.join(path.dirname(fileURLToPath(import.meta.url)), "file_size.mjs");
const SCRIPT = "plugins/design-assembly/scripts/apply.mjs";
const TEMPLATE = "plugins/design-assembly/templates/tools/design-assembly/adapters/check.mjs";
const TOOL = "tools/plan.mjs";
const OVER = CEILING + 100;

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

// A folder shaped like this repository: code files of the given line counts, and the ledger's rows.
function repository(files, rows = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "file-size-"));
  made.push(dir);
  const texts = Object.entries(files).map(([file, count]) => [file, "x;\n".repeat(count)]);
  const ledger = `${JSON.stringify({ about: "For the test.", files: rows }, null, 2)}\n`;
  for (const [file, text] of [...texts, [LEDGER, ledger]]) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
  }
  return dir;
}
const run = (dir, ...args) =>
  spawnSync(execPath, [SELF, "--root", dir, ...args], { encoding: "utf8" });
const rowsOf = (dir) => JSON.parse(readFileSync(path.join(dir, LEDGER), "utf8")).files;

test("a file under the ceiling, and one at it, are green without a row", () => {
  // Arrange
  const dir = repository({ [SCRIPT]: CEILING, [TEMPLATE]: 10, [TOOL]: CEILING - 1 });

  // Act
  const checked = run(dir);

  // Assert
  assert.equal(checked.status, 0, checked.stderr);
  assert.match(checked.stdout, /^file size: /);
});

test("a new file over the ceiling is red, in each folder the rule reads", () => {
  // Arrange
  const dir = repository({ [SCRIPT]: CEILING + 1, [TEMPLATE]: OVER, [TOOL]: OVER });

  // Act
  const checked = run(dir);

  // Assert
  assert.equal(checked.status, 1);
  for (const file of [SCRIPT, TEMPLATE, TOOL]) assert.ok(checked.stderr.includes(file), file);
  assert.match(checked.stderr, new RegExp(`${SCRIPT} is 801 lines, over the ceiling of 800`));
  assert.doesNotMatch(checked.stderr, /--update/);
});

test("a listed file at its count is green, and one line more is red", () => {
  // Arrange
  const held = repository({ [SCRIPT]: OVER }, { [SCRIPT]: OVER });
  const grown = repository({ [SCRIPT]: OVER + 1 }, { [SCRIPT]: OVER });

  // Act
  const green = run(held);
  const red = run(grown);

  // Assert
  assert.equal(green.status, 0, green.stderr);
  assert.equal(red.status, 1);
  assert.match(red.stderr, new RegExp(`${SCRIPT} is 901 lines, over the 900 the ledger holds`));
  assert.doesNotMatch(red.stderr, /--update/);
});

test("a slack count, a row of a small file and a row of a missing file name --update", () => {
  // Arrange
  const cases = [
    [{ [SCRIPT]: OVER }, { [SCRIPT]: OVER + 5 }, /holds 905 for .*apply\.mjs, which is 900 lines/],
    [{ [SCRIPT]: CEILING }, { [SCRIPT]: OVER }, /apply\.mjs, which is 800 lines, not over/],
    [{}, { [SCRIPT]: OVER }, /apply\.mjs, which is not there/],
  ];

  for (const [files, rows, message] of cases) {
    // Act
    const checked = run(repository(files, rows));

    // Assert
    assert.equal(checked.status, 1);
    assert.match(checked.stderr, message);
    assert.match(checked.stderr, /make file-size-update \(node tools\/file_size\.mjs --update\)/);
  }
});

test("--update lowers a count and drops a row, and never raises a count or adds a row", () => {
  // Arrange
  const [shrunk, grown, small, gone, unlisted] = ["a", "b", "c", "d", "e"].map(
    (name) => `tools/${name}.mjs`,
  );
  const dir = repository(
    { [shrunk]: OVER - 50, [grown]: OVER + 50, [small]: CEILING - 100, [unlisted]: OVER },
    { [gone]: OVER, [small]: OVER, [grown]: OVER, [shrunk]: OVER },
  );

  // Act
  const updated = run(dir, "--update");
  const checked = run(dir);

  // Assert
  assert.equal(updated.status, 0, updated.stderr);
  assert.deepEqual(Object.entries(rowsOf(dir)), [
    [shrunk, OVER - 50],
    [grown, OVER],
  ]);
  assert.equal(checked.status, 1);
  assert.match(checked.stderr, /tools\/b\.mjs is 950 lines, over the 900 the ledger holds/);
  assert.match(checked.stderr, /tools\/e\.mjs is 900 lines, over the ceiling of 800/);
  assert.doesNotMatch(checked.stderr, /--update/);
});

test("test files, the copy of the plugin's tool and files that are not code are not read", () => {
  // Arrange
  const dir = repository({
    "tools/plan_test.mjs": OVER,
    "tools/test-plan.mjs": OVER,
    "plugins/design-assembly/scripts/test-apply.mjs": OVER,
    "plugins/design-assembly/tests/test-apply.mjs": OVER,
    "plugins/design-assembly/tests/helpers.mjs": OVER,
    "tools/design-assembly/check.mjs": OVER,
    "tools/wiki_lint.py": OVER,
    "src/app.mjs": OVER,
  });

  // Act
  const checked = run(dir);

  // Assert
  assert.equal(checked.status, 0, checked.stderr);
});

test("a ledger that cannot be read ends with 2, says why, and is left as it was", () => {
  // Arrange
  const cases = [
    ["{ not json", /cannot read the repository: .*JSON/],
    [
      '{ "about": "No rows." }',
      /cannot read the repository: tools\/file_size\.json has no "files"/,
    ],
    [`{ "files": { "${TOOL}": "900" } }`, /the count of tools\/plan\.mjs is not a whole number/],
  ];

  for (const [ledger, message] of cases) {
    const dir = repository({ [TOOL]: OVER });
    writeFileSync(path.join(dir, LEDGER), ledger);

    // Act
    const runs = [run(dir), run(dir, "--update")];

    // Assert
    for (const done of runs) {
      assert.equal(done.status, 2);
      assert.match(done.stderr, message);
    }
    assert.equal(readFileSync(path.join(dir, LEDGER), "utf8"), ledger);
  }
});

test("--root without a folder is a wrong call: it ends with 2 and says how to call", () => {
  // Act
  const called = spawnSync(execPath, [SELF, "--root"], { encoding: "utf8" });

  // Assert
  assert.equal(called.status, 2);
  assert.match(called.stderr, /^file size: --root needs a folder: node tools\/file_size\.mjs/);
});

test("this repository holds: no code file grew past the ceiling or past its row", () => {
  // Act
  const checked = spawnSync(execPath, [SELF], { encoding: "utf8" });

  // Assert
  assert.equal(checked.status, 0, checked.stderr);
});
