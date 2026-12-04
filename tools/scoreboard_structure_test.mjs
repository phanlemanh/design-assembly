// M1's structure cells under definition 5 (item 26.6, answer 21a of the re-run sheet): a structure
// cell a build sets with no row in the structure ledger is a silent decision, counted by the
// machine and struck by the reviewer the way the other kinds are. Each test builds its own sample
// repository; no network, no file of another repository.
// Run with `node --test tools/scoreboard_structure_test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

import { countSilent } from "./scoreboard_count.mjs";
import { STRUCTURE_KIND, structureCells } from "./scoreboard_structure.mjs";

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const git = (dir, ...args) => {
  const run = spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout.trim();
};
const repo = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "scoreboard-structure-"));
  made.push(dir);
  git(dir, "init", "-q", "-b", "main");
  git(dir, "config", "user.email", "sample@example.invalid");
  git(dir, "config", "user.name", "Sample");
  return dir;
};
const commit = (dir, files) => {
  for (const [name, text] of Object.entries(files)) {
    if (text === null) {
      rmSync(path.join(dir, name), { force: true });
      continue;
    }
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  }
  git(dir, "add", "-A");
  git(dir, "commit", "-q", "--allow-empty", "-m", "step");
  return git(dir, "rev-parse", "HEAD");
};

const ACTIONS = [
  "actions:",
  "  - name: listOrders",
  "    entity: Order",
  "    kind: query",
  "  - name: createOrder",
  "    entity: Order",
  "    kind: create",
  "  - name: listLines",
  "    entity: OrderLine",
  "    kind: query",
  "  - name: listCustomers",
  "    entity: Customer",
  "    kind: query",
  "",
].join("\n");
const ENTITIES = {
  "ontology/entities/Order.yaml": "name: Order\n",
  "ontology/entities/Customer.yaml": "name: Customer\n",
  "ontology/entities/OrderLine.yaml": "name: OrderLine\nlifecycle:\n  via: Order\n",
};
const screensLedger = (screens) =>
  [
    "version: 1",
    "screens:",
    ...screens.flatMap(({ id, entry, actions }) => [
      `  - id: ${id}`,
      `    route: /${id}`,
      "    status: built",
      `    entry: ${entry}`,
      `    actions: [${actions.join(", ")}]`,
    ]),
    "",
  ].join("\n");
const CUSTOMERS = { id: "customers", entry: "listCustomers", actions: [] };
const ORDERS = { id: "orders", entry: "listOrders", actions: ["createOrder"] };
const structure = (rows) =>
  [
    "version: 2",
    "rows:",
    ...rows.flatMap((row) =>
      Object.entries(row).map(
        ([key, value], index) => `${index === 0 ? "  - " : "    "}${key}: ${value}`,
      ),
    ),
    "",
  ].join("\n");
const VIEW_FOR_EVERY = { entity: '"*"', task: "view", surface: "panel", mode: "read" };

// A repository whose base has the customers screen, and a build that adds the orders screen.
const built = (rows, extra = {}) => {
  const dir = repo();
  const base = commit(dir, {
    "ontology/actions.yaml": ACTIONS,
    ...ENTITIES,
    "design/screens.yaml": screensLedger([CUSTOMERS]),
    ...(rows ? { "design/structure.yaml": structure(rows) } : {}),
    ...extra,
  });
  const head = commit(dir, { "design/screens.yaml": screensLedger([CUSTOMERS, ORDERS]) });
  return { dir, base, head };
};
const cellsOf = (result) => result.found.map((f) => f.what).sort();

test("a pair with no row: each cell of its task is a silent decision, at the line of the screen that carries it", () => {
  const { dir, base, head } = built([VIEW_FOR_EVERY]);
  const result = structureCells({ repo: dir, base, head });
  assert.deepEqual(cellsOf(result), [
    "Order × create: entry",
    "Order × create: mode",
    "Order × create: pattern",
    "Order × create: save",
    "Order × create: surface",
    "Order × create: then",
    "Order × view: pattern",
  ]);
  for (const found of result.found) {
    assert.equal(found.file, "design/screens.yaml");
    assert.equal(found.screen, "orders");
    // The line of `- id: orders` in the ledger of screens at the head of the build.
    assert.equal(found.line, 8);
  }
  assert.deepEqual(result.struck, []);
});

test("the row for every entity answers its task's cells; a cell it says, even as null, is not counted", () => {
  const { dir, base, head } = built([
    { ...VIEW_FOR_EVERY, pattern: "null" },
    {
      entity: '"*"',
      task: "create",
      surface: "dialog",
      mode: "draft",
      pattern: "record-form",
      then: "back",
      save: "whole",
      entry: "[screen]",
    },
  ]);
  assert.deepEqual(structureCells({ repo: dir, base, head }).found, []);
});

test("an entity's own row wins the whole row, never cell by cell", () => {
  const { dir, base, head } = built([
    { ...VIEW_FOR_EVERY, pattern: "record-sheet" },
    { entity: "Order", task: "view", surface: "page", mode: "read" },
    {
      entity: "Order",
      task: "create",
      surface: "page",
      mode: "draft",
      pattern: "null",
      then: "back",
      save: "whole",
      entry: "[screen]",
    },
  ]);
  assert.deepEqual(cellsOf(structureCells({ repo: dir, base, head })), ["Order × view: pattern"]);
});

test("a pair a screen carried before the build is not the build's", () => {
  const dir = repo();
  const base = commit(dir, {
    "ontology/actions.yaml": ACTIONS,
    ...ENTITIES,
    "design/screens.yaml": screensLedger([CUSTOMERS, ORDERS]),
    "design/structure.yaml": structure([VIEW_FOR_EVERY]),
  });
  const head = commit(dir, {
    "design/screens.yaml": screensLedger([
      CUSTOMERS,
      ORDERS,
      { id: "board", entry: "listOrders", actions: ["createOrder"] },
    ]),
  });
  assert.deepEqual(structureCells({ repo: dir, base, head }).found, []);
});

test("a part that lives by another reads no row for every entity, and its surface is its parent's", () => {
  const dir = repo();
  const base = commit(dir, {
    "ontology/actions.yaml": ACTIONS,
    ...ENTITIES,
    "design/screens.yaml": screensLedger([CUSTOMERS]),
    "design/structure.yaml": structure([{ ...VIEW_FOR_EVERY, pattern: "null" }]),
  });
  const head = commit(dir, {
    "design/screens.yaml": screensLedger([
      CUSTOMERS,
      { id: "lines", entry: "listLines", actions: [] },
    ]),
  });
  assert.deepEqual(cellsOf(structureCells({ repo: dir, base, head })), [
    "OrderLine × view: mode",
    "OrderLine × view: pattern",
  ]);
});

test("the ledgers are read as the build committed them, whatever the copy stands at now", () => {
  const { dir, base, head } = built([VIEW_FOR_EVERY]);
  // A later commit decides every cell: the build is still measured by what it left.
  commit(dir, {
    "design/structure.yaml": structure([
      { ...VIEW_FOR_EVERY, pattern: "null" },
      {
        entity: "Order",
        task: "create",
        surface: "page",
        mode: "draft",
        pattern: "null",
        then: "back",
        save: "whole",
        entry: "[screen]",
      },
    ]),
  });
  assert.equal(structureCells({ repo: dir, base, head }).found.length, 7);
});

test("a structure ledger kept as a folder, and a ledger of screens that spells its keys, are read", () => {
  const dir = repo();
  const spelled = (screens) =>
    screensLedger(screens)
      .replace("version: 1\n", "version: 1\nkeys:\n  entry: vao\n  actions: nut\n")
      .replaceAll("    entry:", "    vao:")
      .replaceAll("    actions:", "    nut:");
  const base = commit(dir, {
    "ontology/actions.yaml": ACTIONS,
    ...ENTITIES,
    "design/screens.yaml": spelled([CUSTOMERS]),
    "design/structure/_shared.yaml": structure([{ ...VIEW_FOR_EVERY, pattern: "null" }]),
  });
  const head = commit(dir, { "design/screens.yaml": spelled([CUSTOMERS, ORDERS]) });
  assert.deepEqual(cellsOf(structureCells({ repo: dir, base, head })), [
    "Order × create: entry",
    "Order × create: mode",
    "Order × create: pattern",
    "Order × create: save",
    "Order × create: surface",
    "Order × create: then",
  ]);
});

test("with no structure ledger, or no screen that says what it carries, it is not compared", () => {
  const none = built(null);
  assert.match(
    structureCells({ repo: none.dir, base: none.base, head: none.head }).not_compared,
    /design\/structure\.yaml/,
  );
  const dir = repo();
  const base = commit(dir, {
    "design/screens.yaml": "version: 1\nscreens:\n  - id: customers\n    route: /customers\n",
    "design/structure.yaml": structure([VIEW_FOR_EVERY]),
  });
  const head = commit(dir, {
    "design/screens.yaml":
      "version: 1\nscreens:\n  - id: customers\n    route: /customers\n  - id: orders\n    route: /orders\n",
  });
  assert.match(structureCells({ repo: dir, base, head }).not_compared, /ontology\/actions\.yaml/);
});

test("with no table of actions, each entity a new screen shows is viewed there (a choice of the machine)", () => {
  const dir = repo();
  const shown = (screens) =>
    [
      "version: 1",
      "screens:",
      ...screens.flatMap(([id, shows]) => [
        `  - id: ${id}`,
        `    route: /${id}`,
        `    shows: [${shows}]`,
      ]),
      "",
    ].join("\n");
  const base = commit(dir, {
    "ontology/entities/Customer.yaml": "name: Customer\n",
    "ontology/entities/Order.yaml": "name: Order\n",
    "design/screens.yaml": shown([["customers", "Customer"]]),
    "design/structure.yaml": structure([VIEW_FOR_EVERY]),
  });
  // Customer was shown before the build: only Order is the build's, and the row for every entity
  // says its surface and mode, not its template.
  const head = commit(dir, {
    "design/screens.yaml": shown([
      ["customers", "Customer"],
      ["orders", "Order, Customer"],
    ]),
  });
  const result = structureCells({ repo: dir, base, head });
  assert.deepEqual(cellsOf(result), ["Order × view: pattern"]);
  assert.equal(result.found[0].line, 6);
  assert.match(result.reading, /shows/);
});

test("M1 adds the structure cells to what the machine counts; the deviation does not count them", () => {
  const { dir, base, head } = built([VIEW_FOR_EVERY]);
  const result = countSilent({ repo: dir, base, head });
  assert.equal(result.kinds[STRUCTURE_KIND].counted, 7);
  assert.equal(result.kinds[STRUCTURE_KIND].count, 7);
  assert.equal(result.machine, 7);
  // The other kinds have no ledger here: not compared, and the total says so.
  assert.deepEqual(result.not_compared.sort(), [
    "raw-value",
    "structure-cell-against-row",
    "unregistered-component",
    "untold-state",
  ]);
  // Only what the builder declared is left to the reviewer, who strikes it.
  assert.deepEqual(result.reviewer, ["self-declared"]);
  const other = repo();
  commit(other, { "design/structure.yaml": structure([VIEW_FOR_EVERY]) });
  const against = countSilent({ repo: dir, base, head, ledgers: other });
  assert.equal(against.kinds[STRUCTURE_KIND].count, undefined);
  assert.match(against.kinds[STRUCTURE_KIND].not_compared, /M1/);
  assert.equal(against.machine, 0);
});
