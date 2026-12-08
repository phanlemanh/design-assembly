// Keeps large code files from growing (decision 0190). A code file of the plugin's scripts, of the
// tool the plugin lays in a repository, or of this repository's own tools holds at most CEILING
// lines, counted the way `wc -l` counts. A file that was over the ceiling when the rule came is
// written in the ledger with its count of that day, and may not pass that count. A count only goes
// down, by --update; a higher count or a new row is a hand edit of the ledger, seen in the pull
// request.
//
// Usage: node tools/file_size.mjs [--root DIR]            check, for the gate
//        node tools/file_size.mjs [--root DIR] --update   lower the ledger to the sizes of today
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { argv, exit, stderr, stdout } from "node:process";
import { fileURLToPath } from "node:url";

const CEILING = 800;
const LEDGER = "tools/file_size.json";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// The plugin's own tests (plugins/design-assembly/tests) are below none of these.
const FOLDERS = [
  "plugins/design-assembly/scripts",
  "plugins/design-assembly/templates/tools",
  "tools",
];
// A copy of the plugin's tool files, written by the plugin: the source is held, not the copy.
const GENERATED_COPY = "tools/design-assembly/";
const TEST_NAME = /^test-|_test\.mjs$/;
const USAGE = "node tools/file_size.mjs [--root DIR] [--update]";
const UPDATE = "run make file-size-update (node tools/file_size.mjs --update)";

const isHeld = (file) =>
  file.endsWith(".mjs") && !file.startsWith(GENERATED_COPY) && !TEST_NAME.test(path.basename(file));

// Every file below a folder, as a path from the root.
function filesBelow(root, folder) {
  if (!existsSync(path.join(root, folder))) return [];
  return readdirSync(path.join(root, folder), { withFileTypes: true }).flatMap((entry) => {
    const file = `${folder}/${entry.name}`;
    return entry.isDirectory() ? filesBelow(root, file) : [file];
  });
}

// The line count of every code file the rule reads, by path.
function readSizes(root) {
  const files = FOLDERS.flatMap((folder) => filesBelow(root, folder)).filter(isHeld);
  const lines = (file) => readFileSync(path.join(root, file), "utf8").split("\n").length - 1;
  return Object.fromEntries(files.map((file) => [file, lines(file)]));
}

function readLedger(root) {
  const ledger = JSON.parse(readFileSync(path.join(root, LEDGER), "utf8"));
  if (!ledger.files) throw new Error(`${LEDGER} has no "files"`);
  const odd = Object.entries(ledger.files).find(([, held]) => !Number.isInteger(held));
  if (odd) throw new Error(`${LEDGER}: the count of ${odd[0]} is not a whole number`);
  return ledger;
}

// Every way the files and the ledger's rows break the rule, one line each: first the files that
// grew, then the rows left slack.
function sizeProblems(sizes, rows) {
  const grown = Object.entries(sizes).flatMap(([file, lines]) => {
    const held = rows[file] ?? 0;
    if (lines <= Math.max(CEILING, held)) return [];
    const limit = held > 0 ? `the ${held} the ledger holds for it` : `the ceiling of ${CEILING}`;
    return [`${file} is ${lines} lines, over ${limit}: move code out of it into another file`];
  });
  const slack = Object.entries(rows).flatMap(([file, held]) => {
    const lines = sizes[file];
    const row = `${LEDGER} has a row for ${file}, which is`;
    if (lines === undefined) return [`${row} not there: ${UPDATE}`];
    if (lines <= CEILING)
      return [`${row} ${lines} lines, not over the ceiling of ${CEILING}: ${UPDATE}`];
    if (lines >= held) return [];
    return [`${LEDGER} holds ${held} for ${file}, which is ${lines} lines now: ${UPDATE}`];
  });
  return [...grown, ...slack];
}

// The rows after --update, sorted by path: a count comes down to the file's size, and the row of
// a file that is gone or no longer over the ceiling goes away. No count goes up, no row is added.
function lowered(sizes, rows) {
  const kept = Object.keys(rows).filter((file) => sizes[file] > CEILING);
  return Object.fromEntries(kept.sort().map((file) => [file, Math.min(rows[file], sizes[file])]));
}

function main() {
  const args = argv.slice(2);
  const folder = args.includes("--root") ? args[args.indexOf("--root") + 1] : ROOT;
  if (folder === undefined) {
    stderr.write(`file size: --root needs a folder: ${USAGE}\n`);
    exit(2);
  }
  const root = path.resolve(folder);
  let ledger;
  let sizes;
  try {
    ledger = readLedger(root);
    sizes = readSizes(root);
  } catch (error) {
    stderr.write(`file size: cannot read the repository: ${error.message}\n`);
    exit(2);
  }
  if (args.includes("--update")) {
    const files = lowered(sizes, ledger.files);
    writeFileSync(path.join(root, LEDGER), `${JSON.stringify({ ...ledger, files }, null, 2)}\n`);
    stdout.write(`file size: ${Object.keys(files).length} file(s) left in ${LEDGER}\n`);
    return;
  }
  const problems = sizeProblems(sizes, ledger.files);
  if (problems.length === 0) {
    const held = Object.keys(ledger.files).length;
    const within = Object.keys(sizes).length - held;
    stdout.write(
      `file size: no code file grew: ${within} within ${CEILING} lines, ${held} held at their count in ${LEDGER}\n`,
    );
    return;
  }
  for (const problem of problems) stderr.write(`file size: ${problem}\n`);
  exit(1);
}

main();
