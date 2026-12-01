// Item 16.5 of spec 0021, criterion 15: every line of the record of what slipped past the checks
// is closed one of three ways, written as a mark in its last cell: a check of the gate that can
// turn red (`check:NAME`), a row of the decision ledger (`decision:ID`), or the owner's acceptance
// not to hold it (`accepted:YYYY-MM-DD` and the owner's words in «»). The gate reads it through the
// row escapes-closed, laid only where the record holds, so no repository turns red by upgrading.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { floorFiles } from "./helpers/guided-repo.mjs";
import { adoption } from "../scripts/adopt.mjs";
import { governancePlan } from "../scripts/apply.mjs";
import { runChecks } from "../templates/tools/design-assembly/check.mjs";
import { slipsClosedProblem } from "../templates/tools/design-assembly/governance.mjs";
import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ID = "escapes-closed";
const FILE = "design/escapes.md";
const made = [];
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});
const run = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");

const record = (...lines) =>
  [
    "# What slipped",
    "",
    "| Date | What slipped | Layer | What was done |",
    "| ---- | ------------ | ----- | ------------- |",
    ...lines.map((line) => `| ${line.join(" | ")} |`),
    "",
  ].join("\n");
const GATE = {
  "color-contrast": [{ kind: "contrast" }],
  escapes: [{ kind: "slips", file: FILE }],
};
const LEDGER = [{ id: "color-contrast" }, { id: "row-actions-in-view" }];
const closed = (text) => slipsClosedProblem(text, { gate: GATE, ledger: LEDGER });

test("a line closed by a check of the gate, a decision row or the owner's acceptance holds", () => {
  const ok = record(
    [
      "2026-01-02",
      "A pair of colours fell under 4.5:1",
      "foundations",
      "Fixed; `check:color-contrast`",
    ],
    ["2026-01-03", "Hover state not measured", "foundations", "Measured now `check:contrast`"],
    ["2026-01-04", "Row actions out of view", "patterns", "Pinned `decision:row-actions-in-view`"],
    [
      "2026-01-05",
      "A rule page of another team",
      "components",
      "Not ours `accepted:2026-01-06` «leave it, that page is theirs»",
    ],
  );
  assert.equal(closed(ok), null);
});

test("a line closed none of the three ways is red, naming its day and first words", () => {
  const open = record([
    "2026-01-02",
    "The list reloads in silence when adding fails",
    "patterns",
    "Fixed by hand",
  ]);
  const why = closed(open);
  assert.match(why, /2026-01-02/);
  assert.match(why, /The list reloads in silence/);
  assert.match(why, /check:NAME/);
  assert.match(why, /decision:ID/);
  assert.match(why, /accepted:YYYY-MM-DD/);
});

test("a check or a decision that does not exist is said as such, and words are needed", () => {
  const ghost = record(["2026-01-02", "Something", "patterns", "`check:no-such-check`"]);
  assert.match(closed(ghost), /no-such-check.*the gate holds no check/);
  const lost = record(["2026-01-02", "Something", "patterns", "`decision:no-such-row`"]);
  assert.match(closed(lost), /no-such-row.*the decision ledger has no row/);
  const mute = record(["2026-01-02", "Something", "patterns", "`accepted:2026-01-03` «  »"]);
  assert.match(closed(mute), /owner's words/);
  // A real name beside a wrong one: the wrong one is still said.
  const mixed = record([
    "2026-01-02",
    "Something",
    "patterns",
    "`check:escapes` and `decision:no-such-row`",
  ]);
  assert.match(closed(mixed), /no-such-row/);
  assert.equal(closed(null), `${FILE} is missing`);
});

test("the gate's check slips-closed turns red on an unclosed line and holds otherwise", () => {
  const state = (body) => ({
    theme: { checks: { escapes: GATE.escapes, [ID]: [{ kind: "slips-closed", file: FILE }] } },
    ledger: LEDGER,
    files: { [FILE]: body },
  });
  const ok = record(["2026-01-02", "Something", "patterns", "`check:escapes`"]);
  const held = runChecks(state(ok)).find((item) => item.id === ID);
  assert.equal(held.problem, null);
  assert.equal(held.seenFailing, true);
  const open = record(["2026-01-02", "Something open", "patterns", "nothing"]);
  assert.match(runChecks(state(open)).find((item) => item.id === ID).problem, /Something open/);
});

function repository(slips) {
  const dir = mkdtempSync(path.join(tmpdir(), "escapes-closed-"));
  made.push(dir);
  for (const [file, content] of Object.entries({ ...floorFiles(), [FILE]: slips })) {
    put(dir, file, content);
  }
  const first = run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", dir);
  assert.equal(first.status, 0, first.stderr);
  return dir;
}
const gateOf = (dir) => run(path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir);
const rowsOf = (dir) => parseLedger(text(dir, "design/decisions.yaml")).map((item) => item.id);
const OPEN = record(["2026-01-02", "A fault left open", "patterns", "Fixed by hand"]);
const CLOSED = record(["2026-01-02", "A fault closed", "governance", "`check:escapes`"]);

test("the guide lays the row where every line is closed, and says the open line under failing", () => {
  const held = repository(CLOSED);
  assert.ok(rowsOf(held).includes(ID));
  assert.equal(gateOf(held).status, 0, gateOf(held).stdout + gateOf(held).stderr);
  const open = repository(OPEN);
  assert.ok(!rowsOf(open).includes(ID));
  assert.ok(rowsOf(open).includes("escapes"));
  const plan = governancePlan(open, { starter: false });
  assert.match(plan.failing.find((item) => item.id === ID).why, /A fault left open/);
  assert.equal(gateOf(open).status, 0, gateOf(open).stdout + gateOf(open).stderr);
});

test("a real upgrade of a repository left by 0.93.0 with an open line keeps its gate green", () => {
  const dir = repository(OPEN);
  // As 0.93.0 left it: no row, no check of this kind.
  assert.ok(!rowsOf(dir).includes(ID));
  const theme = JSON.parse(text(dir, "design/theme.json"));
  assert.ok(
    !Object.values(theme.checks)
      .flat()
      .some((check) => check.kind === "slips-closed"),
  );
  assert.equal(gateOf(dir).status, 0, gateOf(dir).stderr);
  const done = run(path.join(PLUGIN, "scripts/upgrade.mjs"), "--target", dir);
  assert.equal(done.status, 0, done.stderr);
  assert.ok(!rowsOf(dir).includes(ID));
  assert.equal(gateOf(dir).status, 0, `${gateOf(dir).stdout}${gateOf(dir).stderr}`);
});

test("the limit escapes-ledger-unenforced is closed, naming what closes it", () => {
  const { limits } = JSON.parse(text(PLUGIN, "references/limits.json"));
  const row = limits.find((item) => item.id === "escapes-ledger-unenforced");
  assert.equal(row.status, "closed");
  assert.match(row.closed_by, /escapes-closed/);
});

test("adopt holds the row where every line is closed, and says an open line under failing", () => {
  const adopted = (slips) => {
    const dir = mkdtempSync(path.join(tmpdir(), "escapes-adopt-"));
    made.push(dir);
    for (const [file, content] of Object.entries({ ...floorFiles(), [FILE]: slips })) {
      put(dir, file, content);
    }
    return adoption(dir);
  };
  const accepted = adopted(
    record(["2026-01-02", "A fault let go", "patterns", "`accepted:2026-01-03` «leave it»"]),
  );
  assert.ok(accepted.rows.some((item) => item.id === ID));
  assert.ok(!accepted.failing.some((item) => item.id === ID));
  const open = adopted(OPEN);
  assert.ok(!open.rows.some((item) => item.id === ID));
  assert.match(open.failing.find((item) => item.id === ID).why, /A fault left open/);
});

// The review of item 16.5: a closing mark is read only where it stands, at the end of the last cell.
test("a mark inside the words of the last cell, or in another cell, closes nothing", () => {
  const prose = record([
    "2026-01-02",
    "Hover",
    "foundations",
    "not fixed: see `check:color-contrast` later",
  ]);
  assert.match(closed(prose), /Hover.*at the end of its last cell/);
  const elsewhere = slipsClosedProblem(
    "| Date | What | Layer | Done | More |\n| - | - | - | - | - |\n| 2026-01-02 | Hover | foundations | `check:color-contrast` | nothing |\n",
    { gate: GATE, ledger: LEDGER },
  );
  assert.match(elsewhere, /Hover.*is not closed/);
  const two = record([
    "2026-01-02",
    "Hover",
    "foundations",
    "fixed `check:escapes` `decision:color-contrast`",
  ]);
  assert.equal(closed(two), null);
});

test("an acceptance takes a real day, not later than today", () => {
  for (const day of ["2999-99-99", "2999-01-01", "2026-02-30"]) {
    const line = record([
      "2026-01-02",
      "Hover",
      "foundations",
      `let go \`accepted:${day}\` «leave it»`,
    ]);
    assert.match(closed(line), new RegExp(`${day}.*not a real day up to today`));
  }
});

test("the owner's words follow the acceptance directly, in «»", () => {
  const apart = record([
    "2026-01-02",
    "Hover",
    "foundations",
    "`accepted:2026-01-03` said «leave it»",
  ]);
  assert.match(closed(apart), /«the owner's words» directly after/);
  const straight = record([
    "2026-01-02",
    "Hover",
    "foundations",
    '`accepted:2026-01-03` "leave it"',
  ]);
  assert.match(closed(straight), /«the owner's words» directly after/);
});

test("this repository's marked lines hold under the grammar, by the row's name where one exists", () => {
  const root = path.resolve(PLUGIN, "../..");
  const why = slipsClosedProblem(text(root, FILE), {
    gate: JSON.parse(text(root, "design/theme.json")).checks,
    ledger: parseLedger(text(root, "design/decisions.yaml")),
  });
  for (const first of ["Ở bề rộng 320", "Khi font chọn", "Một cặp màu chờ"]) {
    assert.ok(!why.includes(first), first);
  }
  assert.match(text(root, FILE), /`check:color-contrast`\s+\|/);
});

test("the closed limit says where the row is not laid, and the open one covers the rest", () => {
  const { limits } = JSON.parse(text(PLUGIN, "references/limits.json"));
  const closedRow = limits.find((item) => item.id === "escapes-ledger-unenforced");
  assert.match(closedRow.closed_by, /empty record/);
  assert.match(closedRow.closed_by, /still passes/);
  const waits = limits.find((item) => item.id === "escapes-closed-waits-for-every-line");
  assert.equal(waits.status, "open");
  assert.match(waits.note, /empty record/);
  assert.match(waits.note, /upgrade/);
});
