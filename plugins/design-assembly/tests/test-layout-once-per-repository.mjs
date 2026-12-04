// The layout of a screen decided once for the repository and read by every later pair (spec 0023,
// criteria 1 to 7, item 21.2): the structure ledger keeps rows for every entity (`entity: "*"`),
// one per task; a pair with no row of its own reads the repository's row of its task; the first
// pair nobody decided asks one question for the whole repository (`screens:layout:*`), proposing a
// row for every task the model has, and no per-pair layout question is asked beside it. The
// question's rows are written as waiting the moment it is asked; the owner's words replace that.
// Nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { env, execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  readStructure,
  STRUCTURE_VERSION,
} from "../templates/tools/design-assembly/screen-ledger.mjs";
import { structureFactsOf } from "../templates/tools/design-assembly/structure-facts.mjs";
import * as waiting from "../templates/tools/design-assembly/waiting.mjs";
import { briefRepository, lines } from "./helpers/brief-repo.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN = path.resolve(HERE, "..");
const BRIEF = path.join(PLUGIN, "scripts/brief.mjs");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const RECORD = path.join(PLUGIN, "templates/tools/design-assembly/structure-record.mjs");
const FIXED_DAY = path.join(HERE, "helpers/fixed-day.mjs");
const DAY = "2026-11-30";
const EVERY = "screens:layout:*";

const removals = [];
after(() => removals.forEach((remove) => remove()));

// Three screens on one entity, as three branches would bring them: the list (view), a new order
// (create) and an order changed (edit). The model gives each action its inputs, so that every
// task has a surface to propose.
const screen = (id, route, status, entry) => [
  `  - id: ${id}`,
  `    route: ${route}`,
  `    title: ${id}Title`,
  "    family: list",
  `    status: ${status}`,
  "    shows:",
  "      - Order",
  `    entry: ${entry}`,
  "    states:",
  ...["ready", "loading", "empty", "error", "no-results"].map((state) => `      - ${state}`),
];
const CHAIN = {
  "design/screens.yaml": lines(
    "version: 1",
    "statuses:",
    "  - built",
    "  - planned",
    "screens:",
    ...screen("orders", "/", "built", "listOrders"),
    ...screen("order-new", "/orders/new", "planned", "createOrder"),
    ...screen("order-edit", "/orders/edit", "planned", "updateOrder"),
  ),
  "ontology/actions.yaml": lines(
    "actions:",
    "  - name: listOrders",
    "    entity: Order",
    "    kind: query",
    "    roles: [clerk]",
    "  - name: createOrder",
    "    entity: Order",
    "    kind: create",
    "    roles: [clerk]",
    "    inputs: [customer, total]",
    "  - name: updateOrder",
    "    entity: Order",
    "    kind: update",
    "    roles: [clerk]",
    "    inputs: [customer, total]",
  ),
  "design/structure.yaml": null,
  "design/tool-stamp.json": `${JSON.stringify({ version: "0.113.0", tree: "0".repeat(40) }, null, 2)}\n`,
};
const sample = (change = {}) => {
  const made = briefRepository({ ...CHAIN, ...change });
  removals.push(made.remove);
  return made.dir;
};
const run = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
const layoutSlot = (dir, id) => {
  const called = run(BRIEF, id, "--target", dir, "--json");
  assert.ok([0, 1].includes(called.status), called.stderr);
  return JSON.parse(called.stdout).slots.find((slot) => slot.id === "layout");
};
const queue = (dir, id) => {
  const called = run(BRIEF, id, "--target", dir, "--queue");
  assert.notEqual(called.status, 2, called.stderr);
};
const layoutQuestions = (dir) => {
  const folder = path.join(dir, "design/waiting");
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((name) => name.endsWith(".json"))
    .map((name) => JSON.parse(readFileSync(path.join(folder, name), "utf8")))
    .filter((row) => String(row.item).startsWith("screens:layout") || /layout/.test(row.item));
};
// The record is written on one fixed day, so that the words it keeps read the same on every run.
const record = (dir, ...args) =>
  spawnSync(execPath, ["--import", FIXED_DAY, RECORD, "--target", dir, ...args], {
    encoding: "utf8",
    env: { ...env, DESIGN_ASSEMBLY_TEST_DAY: DAY },
  });
const pairOf = (facts, entity, task) =>
  facts.pairs.find((pair) => pair.entity === entity && pair.task === task);
const ledger = (...rows) => lines("version: 2", "rows:", ...rows);
const EVERY_CREATE = [
  '  - entity: "*"',
  "    task: create",
  "    surface: dialog",
  "    mode: edit",
  "    then: back",
  "    save: whole",
  '    decided: "«one dialog for every new record», 2026-12-01"',
];

test("criterion 1: a pair with no row of its own reads the repository's row of its task", () => {
  const dir = sample({ "design/structure.yaml": ledger(...EVERY_CREATE) });
  const pair = pairOf(structureFactsOf(dir), "Order", "create");
  assert.equal(pair.status, "decided");
  assert.equal(pair.row.surface, "dialog");
  assert.equal(pair.row.mode, "edit");
  assert.equal(pair.row.then, "back");
  assert.equal(pair.row.decided, "«one dialog for every new record», 2026-12-01");
  assert.deepEqual(pair.shared_row, {
    entity: "*",
    task: "create",
    file: "design/structure.yaml",
  });
  // A task the repository has no row for is not covered by the row of another task.
  assert.equal(pairOf(structureFactsOf(dir), "Order", "view").status, "undecided");
});

test("criterion 2: an entity's own row wins the whole row, never cell by cell", () => {
  const dir = sample({
    "design/structure.yaml": ledger(
      ...EVERY_CREATE,
      "  - entity: Order",
      "    task: create",
      "    surface: page",
      "    mode: edit",
      '    decided: "«its own page», 2026-12-01"',
    ),
  });
  const pair = pairOf(structureFactsOf(dir), "Order", "create");
  assert.equal(pair.status, "decided");
  assert.equal(pair.row.surface, "page");
  assert.equal(pair.row.then, null);
  assert.equal(pair.row.save, null);
  assert.equal(pair.row.decided, "«its own page», 2026-12-01");
  assert.equal(pair.shared_row, null);
});

test("criterion 3: the first pair nobody decided asks one question for the repository, proposing every task", () => {
  assert.equal(waiting.REPOSITORY_LAYOUT, EVERY);
  assert.equal(waiting.itemProblem(EVERY), null);
  const dir = sample();
  const facts = structureFactsOf(dir);
  assert.equal(facts.repository.item, EVERY);
  assert.deepEqual(Object.keys(facts.repository.proposal).sort(), ["create", "edit", "view"]);
  assert.equal(facts.repository.proposal.view.surface, "page");
  assert.equal(facts.repository.proposal.create.surface, "dialog");
  const [first] = facts.pairs;
  assert.equal(first.status, "undecided");
  assert.ok(first.question.endsWith(facts.repository.question));
  assert.match(first.question, /^Order × view \(listOrders\): asked once for the repository/);
  assert.match(first.question, /every entity/i);
  for (const task of ["view", "create", "edit"]) assert.match(first.question, new RegExp(task));
  const slot = layoutSlot(dir, "orders");
  assert.equal(slot.state, "open");
  assert.equal(slot.ask.item, EVERY);
  assert.notEqual(slot.ask.item, "screens:layout:Order.view");
});

test("criterion 4: three branches, list then new then edit, queue 1, 0 and 0 layout questions, and every pair is covered", () => {
  const dir = sample();
  const counts = [];
  let id = null;
  for (const name of ["orders", "order-new", "order-edit"]) {
    const before = layoutQuestions(dir).length;
    queue(dir, name);
    counts.push(layoutQuestions(dir).length - before);
    if (id === null) {
      [{ id }] = layoutQuestions(dir);
      // The repository's rows are written the moment the question is asked, as waiting on it.
      const wrote = record(dir, "--waiting", id);
      assert.equal(wrote.status, 0, wrote.stderr);
    }
    const facts = structureFactsOf(dir, { screens: [name] });
    assert.ok(facts.pairs.length > 0, name);
    for (const pair of facts.pairs) {
      assert.equal(pair.status, "decided", `${name}: ${pair.entity} × ${pair.task}`);
      assert.equal(pair.row.decided, `waiting:${id}`);
      assert.equal(pair.shared_row.entity, "*");
    }
  }
  assert.deepEqual(counts, [1, 0, 0]);
});

const ask = (dir, item) =>
  run(
    DECIDE,
    "--target",
    dir,
    "--ask",
    "Which surface does creating an order take?",
    "--recommend",
    "A dialog",
    "--because",
    "two inputs",
    "--hard-to-undo",
    "--item",
    item,
  );

test("criterion 5: a pair's own layout question is refused while the repository's question waits or is answered", () => {
  const dir = sample();
  queue(dir, "orders");
  const [{ id }] = layoutQuestions(dir);
  const waiting = ask(dir, "screens:layout:Order.create");
  assert.equal(waiting.status, 2);
  assert.match(waiting.stderr, new RegExp(id.replace(/[*.]/g, "\\$&")));
  assert.equal(layoutQuestions(dir).length, 1);
  // Answered: still the repository's question that holds the task.
  const file = path.join(dir, "design/waiting", `${id}.json`);
  const row = JSON.parse(readFileSync(file, "utf8"));
  writeFileSync(
    file,
    `${JSON.stringify({ ...row, answer: "keep", by: "Owner Of The Sample", on: DAY }, null, 2)}\n`,
  );
  const answered = ask(dir, "screens:layout:Order.create");
  assert.equal(answered.status, 2);
  assert.match(answered.stderr, new RegExp(id.replace(/[*.]/g, "\\$&")));
});

test("criterion 6: the repository's rows are written as waiting, and only the owner's words replace that", () => {
  const dir = sample();
  assert.equal(record(dir, "--waiting", "no-such-question").status, 2);
  assert.equal(readStructure(dir), null);
  queue(dir, "orders");
  const [{ id }] = layoutQuestions(dir);
  assert.equal(record(dir, "--waiting", id).status, 0);
  const waitingRows = readStructure(dir).rows.filter((row) => row.entity === "*");
  assert.deepEqual(waitingRows.map((row) => row.task).sort(), ["create", "edit", "view"]);
  for (const row of waitingRows) assert.equal(row.decided, `waiting:${id}`);
  const create = ["--entity", "*", "--task", "create", "--surface", "dialog", "--mode", "edit"];
  const silent = record(dir, ...create);
  assert.equal(silent.status, 2);
  const still = readStructure(dir).rows.find((row) => row.entity === "*" && row.task === "create");
  assert.equal(still.decided, `waiting:${id}`);
  const said = record(dir, ...create, "--said", "Một hộp thoại cho mọi bản ghi mới");
  assert.equal(said.status, 0, said.stderr);
  const now = readStructure(dir).rows.find((row) => row.entity === "*" && row.task === "create");
  assert.equal(now.decided, `«Một hộp thoại cho mọi bản ghi mới», ${DAY}`);
});

test("criterion 7: version 1 reads as before, version 2 reads the repository's rows, and a wrong shape is a fault", () => {
  assert.equal(STRUCTURE_VERSION, 2);
  const one = sample({
    "design/structure.yaml": lines(
      "version: 1",
      "rows:",
      "  - entity: Order",
      "    task: view",
      "    surface: page",
      "    mode: read",
    ),
  });
  assert.deepEqual(readStructure(one).faults, []);
  assert.equal(pairOf(structureFactsOf(one), "Order", "view").status, "decided");
  const two = sample({ "design/structure.yaml": ledger(...EVERY_CREATE) });
  assert.deepEqual(readStructure(two).faults, []);
  assert.equal(readStructure(two).rows[0].entity, "*");
  // As a folder: the repository's rows live in _shared.yaml, and nowhere else.
  const folder = sample();
  mkdirSync(path.join(folder, "design/structure"), { recursive: true });
  writeFileSync(
    path.join(folder, "design/structure/_shared.yaml"),
    lines("version: 2", "rows:", ...EVERY_CREATE),
  );
  writeFileSync(
    path.join(folder, "design/structure/Order.yaml"),
    lines("rows:", "  - entity: Order", "    task: view", "    surface: page", "    mode: read"),
  );
  const read = readStructure(folder);
  assert.deepEqual(read.faults, []);
  assert.ok(read.rows.some((row) => row.entity === "*" && row.task === "create"));
  assert.equal(pairOf(structureFactsOf(folder), "Order", "create").status, "decided");
  writeFileSync(
    path.join(folder, "design/structure/Order.yaml"),
    lines("rows:", ...EVERY_CREATE.map((line) => line.replace("create", "edit"))),
  );
  assert.ok(readStructure(folder).faults.some((fault) => /Order\.yaml/.test(fault)));
  const pointing = sample({
    "design/structure.yaml": ledger(
      '  - entity: "*"',
      "    task: view",
      "    surface: page",
      "    mode: read",
      '    decided: "waiting:no-such-question"',
    ),
  });
  assert.ok(readStructure(pointing).faults.some((fault) => /no-such-question/.test(fault)));
});

// Spec 0026, test 6: once the template of the record sheet is laid, the one question for the
// repository proposes it on the row of viewing for every entity, and the rows written as waiting
// carry it: the decided layout points at the template, not only at a word.
const RECORD_SHEET = lines(
  "---",
  "nhom: record-sheet",
  "don_vi: phan-tu",
  "doi_tuong: One record opened from a list.",
  "khuon:",
  "  ten: WithRecord",
  '  nhap: "@/components/record-panel"',
  "  source:",
  "    kind: plugin",
  "    need: open-one-record",
  "    block: WithRecord",
  "    file: src/components/record-panel.tsx",
  "nhan_dien:",
  "  - src/components/record-panel.tsx",
  "mau_dang_chay:",
  "  tep: src/components/record-panel.tsx",
  "khe_bat_buoc: []",
  "cam_ngoai_khuon: []",
  "ngoai_le: []",
  "nhan_viec: Read one record without leaving its list",
  "---",
);

test("spec 0026: with the record sheet laid, the repository's question and the rows written as waiting name it on viewing", () => {
  const dir = sample({ "design/patterns/record-sheet.md": RECORD_SHEET });
  const facts = structureFactsOf(dir);
  assert.equal(facts.repository.proposal.view.pattern, "record-sheet");
  queue(dir, "orders");
  const [{ id }] = layoutQuestions(dir);
  const wrote = record(dir, "--waiting", id);
  assert.equal(wrote.status, 0, wrote.stderr);
  const view = readStructure(dir).rows.find((row) => row.entity === "*" && row.task === "view");
  assert.equal(view.pattern, "record-sheet");
});
