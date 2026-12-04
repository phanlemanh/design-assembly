// The layout slot of the screen brief (spec 0021, criteria 13 and 14): for each entity and task a
// screen carries, the row of the structure ledger, read by the code structure-facts reads it
// with; a pair no row decides is open, with the question structure-facts writes and its
// candidates, never a guess. The rules page tells a builder to run the brief wherever a ledger of
// screens is there, the plugin's or the repository's own, and an upgrade keeps the gate green.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { RULES_PAGE, rulesPage } from "../scripts/apply.mjs";
import { READERS } from "../scripts/brief-readers.mjs";
import { STAMP } from "../scripts/stamp.mjs";
import { structureFactsOf } from "../templates/tools/design-assembly/structure-facts.mjs";
import { SCREEN_SLOTS } from "../templates/tools/design-assembly/waiting.mjs";
import { BUILT, briefRepository, PLANNED } from "./helpers/brief-repo.mjs";
import { floorFiles } from "./helpers/guided-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BRIEF = path.join(PLUGIN, "scripts/brief.mjs");
const CATALOGUE = JSON.parse(
  readFileSync(path.join(PLUGIN, "references/brief-slots.json"), "utf8"),
);
const LAYOUT = "layout";
const REMINDER = "run `/design-assembly:brief <screen id>`";

const removals = [];
after(() => removals.forEach((remove) => remove()));
const sample = (change = {}) => {
  const made = briefRepository(change);
  removals.push(made.remove);
  return made.dir;
};
const run = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
const sheet = (dir, id = BUILT) => {
  const called = run(BRIEF, id, "--target", dir, "--json");
  assert.ok([0, 1].includes(called.status), called.stderr);
  return { result: JSON.parse(called.stdout), status: called.status };
};
const layoutOf = (result) => result.slots.find((slot) => slot.id === LAYOUT);

// The template the rows name, with a named slot its page declares.
const PANEL = [
  "---",
  "nhom: record-panel",
  "doi_tuong: A panel that opens one record beside the list.",
  "khuon:",
  "  ten: RecordPanel",
  '  nhap: "@/components/ui/record-panel"',
  "  modes: [edit, draft]",
  "  slots:",
  "    - name: fields",
  "      place: the body of the panel",
  '      files: "src/screens/**/*Fields.tsx"',
  "nhan_dien:",
  '  - "src/screens/**/*Panel.tsx"',
  "mau_dang_chay:",
  "  tep: src/screens/Orders.tsx",
  "khe_bat_buoc: []",
  "cam_ngoai_khuon: []",
  "ngoai_le: []",
  "---",
  "",
  "# A record panel",
  "",
].join("\n");

const VIEW_ROW = [
  "  - entity: Order",
  "    task: view",
  "    surface: page",
  "    mode: read",
  `    screen: ${BUILT}`,
  "    pattern: list",
  '    decided: "«a page of its own», 2026-11-29"',
];
const EDIT_ROW = [
  "  - entity: Order",
  "    task: edit",
  "    surface: panel",
  "    mode: edit",
  `    screen: ${BUILT}`,
  "    pattern: record-panel",
  "    then: back",
  "    save: whole",
  '    decided: "«beside the list», 2026-11-30"',
];
const structure = (...rows) => ["version: 1", "rows:", ...rows.flat(), ""].join("\n");

test("the catalogue has a layout slot that reads the structure ledger, and the waiting list can name it", () => {
  const slot = CATALOGUE.slots.find((item) => item.id === LAYOUT);
  assert.ok(slot, "the catalogue has no layout slot");
  assert.equal(slot.number, CATALOGUE.slots.length);
  assert.ok(!slot.unheld, "a screen declared ahead is read too");
  assert.match(slot.reads.join(" "), /structure ledger/);
  assert.equal(slot.ask.hard_to_undo, true);
  assert.deepEqual(
    SCREEN_SLOTS,
    CATALOGUE.slots.map((item) => item.id),
  );
});

test("a decided pair is settled with its row's values, read where structure-facts reads them", () => {
  const dir = sample({
    "design/structure.yaml": structure(VIEW_ROW, EDIT_ROW),
    "design/patterns/record-panel.md": PANEL,
  });
  const { result } = sheet(dir);
  const slot = layoutOf(result);
  assert.equal(slot.state, "settled", JSON.stringify(slot.why));
  const facts = structureFactsOf(dir, { screens: [BUILT] });
  assert.equal(slot.answer.length, facts.pairs.length);
  const edit = slot.answer.find((line) => line.says.startsWith("Order × edit"));
  assert.ok(edit, slot.answer.map((line) => line.says).join("\n"));
  for (const word of [
    "cancelOrder",
    "surface panel",
    "mode edit",
    "template record-panel",
    "slot fields (the body of the panel)",
    "then back",
    "saved whole",
  ]) {
    assert.ok(edit.says.includes(word), `${word} is not in: ${edit.says}`);
  }
  assert.deepEqual(edit.source, { file: "design/structure.yaml", row: "Order", key: "edit" });
  const view = slot.answer.find((line) => line.says.startsWith("Order × view"));
  assert.match(view.says, /surface page, mode read, template list/);
  assert.doesNotMatch(view.says, /then|saved/);
});

test("an undecided pair is open with the question structure-facts writes and its candidates, never a guess", () => {
  const dir = sample({
    "design/structure.yaml": structure(VIEW_ROW),
    "design/patterns/record-panel.md": PANEL,
  });
  const { result, status } = sheet(dir);
  assert.equal(status, 1);
  const slot = layoutOf(result);
  assert.equal(slot.state, "open");
  const facts = structureFactsOf(dir, { screens: [BUILT] });
  const undecided = facts.pairs.find((pair) => pair.status === "undecided");
  assert.equal(undecided.entity, "Order");
  assert.equal(undecided.task, "edit");
  assert.ok(slot.why.includes(undecided.question), slot.why.join("\n"));
  // The pair is asked through the one question for the repository (spec 0023): the sheet asks that.
  assert.ok(undecided.question.endsWith(facts.repository.question));
  assert.ok(slot.ask.question.includes(facts.repository.question));
  assert.match(slot.ask.question, /Order × edit/);
  assert.match(slot.ask.question, /Templates in the repository: list, record-panel/);
  assert.equal(slot.ask.hard_to_undo, true);
  assert.match(slot.ask.recommendation, /structure-record/);
  assert.doesNotMatch(slot.ask.recommendation, /\b(panel|dialog|page)\b/);
  assert.deepEqual(result.layout.find((pair) => pair.task === "edit").candidates, {
    ...undecided.candidates,
  });
  // The decided pair still stands on the sheet, beside the question.
  assert.ok(slot.answer.some((line) => line.says.startsWith("Order × view")));
  // A screen declared ahead is read the same way.
  const ahead = layoutOf(sheet(dir, PLANNED).result);
  assert.equal(ahead.state, "settled", JSON.stringify(ahead.why));
});

// Spec 0023: with no row for any entity either, the pairs are asked through one question for the
// whole repository, proposing a row for each task, not one question for each pair.
test("a repository with no structure ledger has the layout open, asked once for the repository with every task", () => {
  const dir = sample({ "design/structure.yaml": null });
  const { result, status } = sheet(dir);
  assert.equal(status, 1);
  const slot = layoutOf(result);
  assert.equal(slot.state, "open");
  assert.equal(slot.ask.item, "screens:layout:*");
  assert.match(slot.ask.question, /Every entity of this repository × view, edit: one layout/);
  assert.match(slot.ask.question, /view: surface page[^.]*\. edit: surface /);
  assert.equal(slot.answer.length, 0);
});

test("a screen that carries no entity and task has nothing to decide, and the slot is settled", () => {
  const dir = sample({
    "design/screens.yaml": (text) =>
      text.replace(
        /(id: returns[\s\S]*?)entry: listOrders\n {4}actions:\n {6}- refundOrder\n/,
        "$1entry: null\n    actions: []\n",
      ),
  });
  const slot = layoutOf(sheet(dir, PLANNED).result);
  assert.equal(slot.state, "settled", JSON.stringify(slot.why));
  assert.equal(slot.answer.length, 1);
  assert.match(slot.answer[0].says, /carries no entity and task/);
});

test("the rules page says to run the brief where the plugin holds the ledger of screens and where the repository holds its own", () => {
  const none = () => false;
  const held = { "screen-ledger": [{ kind: "screen-ledger" }] };
  assert.ok(rulesPage(held, none).includes(REMINDER));
  assert.ok(rulesPage({}, none, null, { screens: true }).includes(REMINDER));
  assert.ok(!rulesPage({}, none).includes(REMINDER));
  // The page counts the slots the catalogue has, in words.
  assert.ok(rulesPage(held, none).includes("thirteen slots"));
  assert.ok(!rulesPage(held, none).includes("twelve"));
});

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
function guided(extra = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "brief-layout-"));
  made.push(dir);
  for (const [file, text] of Object.entries({ ...floorFiles(), ...extra }))
    if (text !== null) put(dir, file, text);
  return dir;
}
const page = (dir) => readFileSync(path.join(dir, RULES_PAGE), "utf8");

test("apply writes the reminder for a repository that keeps its own ledger of screens, and none where there is no ledger", () => {
  // A repository with the floor's stylesheet and no screen list of the plugin's floor.
  const bare = guided({ "src/screens.ts": null, "design/screens.yaml": null });
  assert.equal(run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", bare).status, 0);
  assert.ok(!page(bare).includes(REMINDER));
  const own = guided({
    "src/screens.ts": null,
    "design/screens.yaml": [
      "version: 1",
      "screens:",
      "  - id: orders",
      "    route: /",
      "    title: ordersTitle",
      "    family: list",
      "    status: built",
      "",
    ].join("\n"),
  });
  const applied = run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", own);
  assert.equal(applied.status, 0, applied.stderr);
  assert.ok(page(own).includes(REMINDER));
});

test("a real upgrade of a repository an older release left keeps its rules page as it is, and its gate green", () => {
  const gate = (where) =>
    run(path.join(where, "tools/design-assembly/check.mjs"), "--target", where);
  for (const extra of [{}, { "design/structure.yaml": "version: 1\nrows: []\n" }]) {
    const dir = guided(extra);
    assert.equal(run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", dir).status, 0);
    // As 0.92.0 left it: a rules page of twelve slots, and its stamp.
    const older = page(dir).replaceAll("thirteen slots", "twelve slots");
    assert.notEqual(older, page(dir));
    put(dir, RULES_PAGE, older);
    const stamp = JSON.parse(readFileSync(path.join(dir, STAMP), "utf8"));
    put(dir, STAMP, `${JSON.stringify({ ...stamp, version: "0.92.0" }, null, 2)}\n`);
    assert.equal(gate(dir).status, 0, gate(dir).stdout);
    const done = run(path.join(PLUGIN, "scripts/upgrade.mjs"), "--target", dir);
    assert.equal(done.status, 0, done.stdout + done.stderr);
    assert.equal(page(dir), older);
    const after = gate(dir);
    assert.equal(after.status, 0, after.stdout + after.stderr);
  }
});

const tree = (dir) => {
  const found = {};
  const walk = (at) => {
    for (const name of readdirSync(path.join(dir, at))) {
      if (name === ".git") continue;
      const file = path.join(at, name);
      if (statSync(path.join(dir, file)).isDirectory()) walk(file);
      else found[file] = readFileSync(path.join(dir, file), "utf8");
    }
  };
  walk("");
  return found;
};
const stamped = (version) => ({
  "design/tool-stamp.json": `${JSON.stringify({ version, tree: "0".repeat(40) }, null, 2)}\n`,
});

test("--queue refuses a tool older than the layout question only where the layout slot is asked", () => {
  const old = sample({ ...stamped("0.92.0"), "design/structure.yaml": null });
  const kept = tree(old);
  const refused = run(BRIEF, BUILT, "--target", old, "--queue");
  assert.equal(refused.status, 2);
  assert.match(
    refused.stderr,
    /0\.92\.0, which reads a question about the layout of a screen as broken: bring it up to 0\.93\.0.*Nothing was written/,
  );
  assert.deepEqual(tree(old), kept);
  // With the layout decided, the same tool is not refused; its other open slots are the
  // builder's to choose and declare (spec 0024), so nothing is queued for them.
  const decided = sample(stamped("0.92.0"));
  const before = Object.keys(tree(decided));
  const queued = run(BRIEF, BUILT, "--target", decided, "--queue");
  assert.notEqual(queued.status, 2, queued.stderr);
  assert.deepEqual(Object.keys(tree(decided)), before);
  // A tool of the release that reads it takes the layout question.
  const now = sample({ ...stamped("0.93.0"), "design/structure.yaml": null });
  const asked = run(BRIEF, BUILT, "--target", now, "--queue");
  assert.notEqual(asked.status, 2, asked.stderr);
  assert.ok(Object.values(tree(now)).some((text) => text.includes(`screen:${BUILT}:layout`)));
});

const FAULT = "rows must be a list";
test("a faulty structure ledger is said first, and no pair a faulty part may decide is asked", () => {
  for (const change of [
    { "design/structure.yaml": "version: 1\nrows: foo\n" },
    {
      "design/structure.yaml": null,
      "design/structure/_shared.yaml": "version: 1\n",
      "design/structure/Order.yaml": "rows: oops\n",
    },
  ]) {
    const slot = layoutOf(sheet(sample(change)).result);
    assert.equal(slot.state, "open");
    assert.match(slot.why[0], new RegExp(FAULT), slot.why.join("\n"));
    assert.ok(!slot.why.some((line) => /keep this row/.test(line)), slot.why.join("\n"));
  }
});

test("a screen structure-facts does not know, and a repository with no source of pairs, are not said to carry none", () => {
  const context = (dir, id) => ({
    target: dir,
    screen: { id },
    at: (key) => ({ file: "design/screens.yaml", row: id, key }),
    keys: { actions: "actions" },
  });
  const ghost = READERS.layout(context(sample(), "ghost"));
  assert.match(ghost.why.join("\n"), /ghost is not a screen structure-facts knows/);
  const bare = sample({ "ontology/actions.yaml": null, "design/structure.yaml": null });
  const none = layoutOf(sheet(bare, PLANNED).result);
  assert.equal(none.state, "settled");
  assert.doesNotMatch(none.answer[0].says, /carries no entity and task/);
  assert.match(none.answer[0].says, /Nothing in the repository says which entities and tasks/);
});

// Spec 0027, criterion 6: the layout slot says the surface in the words a builder builds from, and
// names the component the repository keeps for it.
const viewOn = (surface, more = []) => [
  "  - entity: Order",
  "    task: view",
  `    surface: ${surface}`,
  "    mode: read",
  ...more,
  '    decided: "«as the owner said», 2026-12-04"',
];
const RECORD_PANEL = ["export function WithRecord() {", "  return null;", "}", ""].join("\n");

test("spec 0027, criterion 6: a panel stands beside the list, which can still be pressed, and the slot names WithRecord where the repository has it", () => {
  const dir = sample({
    "design/structure.yaml": structure(viewOn("panel"), EDIT_ROW),
    "design/patterns/record-panel.md": PANEL,
    "src/components/record-panel.tsx": RECORD_PANEL,
  });
  const view = layoutOf(sheet(dir).result).answer.find((line) =>
    line.says.startsWith("Order × view"),
  );
  assert.match(view.says, /stands beside the list/);
  assert.match(view.says, /the list can still be pressed/);
  assert.match(view.says, /nothing dims or blocks it/);
  assert.match(view.says, /`WithRecord`/);
  // Without the component, the words stand alone.
  const bare = sample({
    "design/structure.yaml": structure(viewOn("panel"), EDIT_ROW),
    "design/patterns/record-panel.md": PANEL,
  });
  const alone = layoutOf(sheet(bare).result).answer.find((line) =>
    line.says.startsWith("Order × view"),
  );
  assert.doesNotMatch(alone.says, /WithRecord/);
});

test("spec 0027, criterion 6: a dialog covers the list and blocks it, and the template the row names says where it comes from", () => {
  const dir = sample({
    "design/structure.yaml": structure(viewOn("dialog", ["    pattern: record-panel"]), EDIT_ROW),
    "design/patterns/record-panel.md": PANEL,
  });
  const view = layoutOf(sheet(dir).result).answer.find((line) =>
    line.says.startsWith("Order × view"),
  );
  assert.match(view.says, /covers the list and blocks it until it closes/);
  assert.match(view.says, /`RecordPanel`/);
});
