// What the breadth trial found (item 18.6; limits words-check-reads-type-parameters-as-text and
// guide-commands-look-for-src-index-css-only, and finding 1 of docs/trials/stage-7-done-when-second.md):
// the check of words reads a type parameter of a .tsx file as code, not as a tag holding text; the
// guide and the specimen sheet read the stylesheet the repository names, not src/index.css only; and
// the line adopt writes for a question a family core answers says what is still asked after joining.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { floorProblem } from "../scripts/apply.mjs";
import { wordsProblem } from "../templates/tools/design-assembly/patterns.mjs";
import { floorFiles } from "./helpers/guided-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// ---- the check of words ------------------------------------------------------------------------

test("a type parameter of a component is code, not a tag that holds text", () => {
  const files = {
    "src/components/data-table.tsx": [
      "export function DataTable<TData extends Omit<Row, 'id'>, TValue>({ rows }: Props<TData>) {",
      "  const sorted = useMemo<Array<TData>>(() => rows, [rows]);",
      "  return <Table rows={sorted} />;",
      "}",
      "export const pick = <TItem extends object>(items: TItem[]) => items[0];",
      // As the trial found it: the words between two type parameters read as text in a tag.
      "interface Options<TData extends RowData> extends Base<TData> {",
      "  getRowId?: (row: TData) => string;",
      "}",
      "export const Wrap = <TRow extends Row>() => <Base<TRow> />;",
      "",
    ].join("\n"),
  };
  assert.equal(wordsProblem(files), null);
});

test("words written between real tags are still found beside a type parameter", () => {
  const files = {
    "src/screens/list.tsx": [
      "export function List<TData extends Row>({ rows }: { rows: TData[] }) {",
      "  return <p>Nothing here yet</p>;",
      "}",
      "",
    ].join("\n"),
  };
  assert.match(wordsProblem(files), /<p> holds the text "Nothing here yet"/);
});

// ---- the stylesheet the repository names ------------------------------------------------------

const made = [];
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});
const run = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
const GLOBALS = "src/app/globals.css";

// A repository whose stylesheet is src/app/globals.css, named by its component settings.
function namedElsewhere() {
  const dir = mkdtempSync(path.join(tmpdir(), "breadth-findings-"));
  made.push(dir);
  for (const [file, content] of Object.entries(floorFiles())) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), content);
  }
  mkdirSync(path.join(dir, "src/app"), { recursive: true });
  renameSync(path.join(dir, "src/index.css"), path.join(dir, GLOBALS));
  const settings = JSON.parse(readFileSync(path.join(PLUGIN, "../../components.json"), "utf8"));
  settings.tailwind.css = GLOBALS;
  writeFileSync(path.join(dir, "components.json"), `${JSON.stringify(settings, null, 2)}\n`);
  return dir;
}

test("the guide builds on the stylesheet the component settings name", () => {
  const dir = namedElsewhere();
  assert.equal(floorProblem(dir), null);
  const guide = run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", dir);
  assert.equal(guide.status, 0, guide.stdout + guide.stderr);
  assert.match(readFileSync(path.join(dir, GLOBALS), "utf8"), /design-assembly/);
  const gate = run(path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir);
  assert.equal(gate.status, 0, gate.stdout + gate.stderr);
});

test("the specimen sheet draws from the stylesheet the component settings name", () => {
  const dir = namedElsewhere();
  const sheet = run(path.join(PLUGIN, "scripts/specimen.mjs"), "--target", dir, "--plan");
  assert.equal(sheet.status, 0, sheet.stdout + sheet.stderr);
  assert.doesNotMatch(sheet.stderr, /there is no screen to draw/);
});

test("with no stylesheet anywhere, both still say so", () => {
  const dir = namedElsewhere();
  rmSync(path.join(dir, GLOBALS));
  assert.match(floorProblem(dir), /is missing: this repository has no design floor to build on/);
  const sheet = run(path.join(PLUGIN, "scripts/specimen.mjs"), "--target", dir, "--plan");
  assert.equal(sheet.status, 2);
  assert.match(sheet.stderr, /there is no screen to draw/);
});

test("a stylesheet the tool data names is the one, there or not, as the gate takes it", () => {
  const dir = namedElsewhere();
  writeFileSync(path.join(dir, "src/index.css"), readFileSync(path.join(dir, GLOBALS), "utf8"));
  writeFileSync(
    path.join(dir, "design/theme.json"),
    `${JSON.stringify({ stylesheet: "src/styles/gone.css" })}\n`,
  );
  assert.match(floorProblem(dir), /^src\/styles\/gone\.css is missing/);
  // Tool data that cannot be read names none: the settings' stylesheet is taken, and nothing throws.
  writeFileSync(path.join(dir, "design/theme.json"), "{ not json");
  assert.equal(floorProblem(dir), null);
});

test("a block an earlier run left in src/index.css is named when the block now goes elsewhere", () => {
  const dir = namedElsewhere();
  const guide = () => run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", dir);
  assert.equal(guide().status, 0);
  writeFileSync(path.join(dir, "src/index.css"), readFileSync(path.join(dir, GLOBALS), "utf8"));
  const again = guide();
  assert.equal(again.status, 0, again.stderr);
  assert.match(again.stdout, /src\/index\.css still holds a generated block of an earlier run/);
});
