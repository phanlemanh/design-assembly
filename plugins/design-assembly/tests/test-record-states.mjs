// Record states (item 17.4): the domain model says which states a record of an entity goes
// through, which of them are drafts, and in which states each action runs. The browser test by
// role then finds an action's control enabled on a record in a state the action does not run in,
// or a control of such an action on no record that says its state; and a gate row holds that the
// draft mode of the structure ledger names an entity with a draft state, and that the browser test
// of a repository whose screens offer such actions reads the record's state. Sample repositories
// are built here; nothing starts a browser.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

import { patternsPlan } from "../scripts/apply.mjs";
import { KINDS_FOR_TEST, readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import {
  RECORD_STATE_MARK,
  RECORD_STATES,
  RECORD_STATES_CHECK,
  recordStatesOf,
} from "../templates/tools/design-assembly/record-states.mjs";
import { modelOfFiles } from "../templates/tools/design-assembly/screen-actions.mjs";
import {
  recordStateProblems,
  walkPlan,
} from "../templates/tools/design-assembly/screen-actions-seen.mjs";
import { structureOfText } from "../templates/tools/design-assembly/screen-ledger.mjs";

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const ORDER = `name: Order
states:
  property: status
  initial: draft
  draft: [draft]
  moves:
    - { from: draft, to: placed, by: placeOrder }
    - { from: [placed], to: shipped, by: shipOrder }
`;
const NOTE = "name: Note\n";
const ACTIONS = `actions:
  - name: viewOrders
    entity: Order
    kind: query
    roles: [clerk]
  - name: placeOrder
    entity: Order
    kind: command
    roles: [clerk]
    states: [draft]
  - name: shipOrder
    entity: Order
    kind: command
    roles: [clerk]
    states: [placed]
  - name: addNote
    entity: Note
    kind: create
    roles: [clerk]
`;
const ROLES = "roles:\n  - name: clerk\n";
const SCREENS = `screens:
  - id: orders
    route: /orders
    status: built
    entry: viewOrders
    shows: [Order]
    actions: [placeOrder, addNote]
`;
const WALKER = `// decision:screen-actions-seen
import { RECORD_STATE_MARK, recordStateProblems, seenProblems, walkPlanOf } from "../../tools/design-assembly/screen-actions-seen.mjs";
expect(recordStateProblems(row, controls, { width })).toEqual([]);
`;
const OLD_WALKER = `// decision:screen-actions-seen
import { seenProblems, walkPlanOf } from "../../tools/design-assembly/screen-actions-seen.mjs";
`;
// The model's files by their path under the model's folder, as modelOfFiles reads them.
const MODEL = {
  "actions.yaml": ACTIONS,
  "roles.yaml": ROLES,
  "entities/Order.yaml": ORDER,
  "entities/Note.yaml": NOTE,
};
const onDisk = (files) =>
  Object.fromEntries(Object.entries(files).map(([file, text]) => [`ontology/${file}`, text]));
const model = (files = MODEL) => modelOfFiles(files);
const draftRow = (entity) =>
  `version: 1\nrows:\n  - entity: ${entity}\n    task: create\n    surface: panel\n    mode: draft\n`;

// ---- what the model says ------------------------------------------------------------------------

test("the model's record states are read: each entity's states and drafts, and the states each action runs in", () => {
  const read = recordStatesOf(model());
  assert.deepEqual(read.entities.Order, {
    property: "status",
    initial: "draft",
    draft: ["draft"],
    states: ["draft", "placed", "shipped"],
  });
  assert.equal(read.entities.Note, undefined);
  assert.deepEqual(read.runsIn, { placeOrder: ["draft"], shipOrder: ["placed"] });
});

test("a model that spells the block otherwise is read through the ledger's keys", () => {
  const spelled = {
    ...MODEL,
    "entities/Order.yaml": ORDER.replace("states:", "lifecycle_states:"),
    "actions.yaml": ACTIONS.replaceAll("states:", "lifecycle_states:"),
  };
  assert.deepEqual(recordStatesOf(model(spelled)).runsIn, {});
  const read = recordStatesOf(model(spelled), { states: "lifecycle_states" });
  assert.deepEqual(read.runsIn, { placeOrder: ["draft"], shipOrder: ["placed"] });
  assert.deepEqual(read.entities.Order.draft, ["draft"]);
});

// ---- the browser test by role -------------------------------------------------------------------

test("the walking plan says, for each screen, the actions it offers that run only in some states", () => {
  const ledger = {
    screens: [
      {
        id: "orders",
        route: "/orders",
        status: "built",
        entry: "viewOrders",
        shows: ["Order"],
        actions: ["placeOrder", "addNote"],
      },
    ],
  };
  const [row] = walkPlan(ledger, model());
  assert.deepEqual(row.runsIn, { placeOrder: ["draft"] });
});

const ROW = { screen: "orders", role: "clerk", opens: true, runsIn: { placeOrder: ["draft"] } };

test("a control enabled on a record in a state its action does not run in is a sentence", () => {
  const problems = recordStateProblems(ROW, [
    { name: "placeOrder", state: "draft", enabled: true },
    { name: "placeOrder", state: "shipped", enabled: true },
  ]);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /screen orders, role clerk/);
  assert.match(problems[0], /placeOrder/);
  assert.match(problems[0], /shipped/);
  assert.match(problems[0], /runs only in draft/);
});

test("a locked control, or none, on a record in another state is no problem", () => {
  assert.deepEqual(
    recordStateProblems(ROW, [
      { name: "placeOrder", state: "shipped", enabled: false },
      { name: "addNote", state: "shipped", enabled: true },
    ]),
    [],
  );
});

test("a control of an action that runs only in some states, on no record that says its state, is a sentence", () => {
  const problems = recordStateProblems(ROW, [{ name: "placeOrder", state: null, enabled: true }]);
  assert.equal(problems.length, 1);
  assert.match(problems[0], new RegExp(RECORD_STATE_MARK));
  assert.match(problems[0], /placeOrder/);
});

test("a row of an older plan, without the states, gives no problem", () => {
  const { runsIn, ...older } = ROW;
  assert.ok(runsIn);
  assert.deepEqual(
    recordStateProblems(older, [{ name: "placeOrder", state: "shipped", enabled: true }]),
    [],
  );
});

// ---- the gate row -------------------------------------------------------------------------------

const KIND = KINDS_FOR_TEST[RECORD_STATES];
const state = ({ files = {}, structure = null, read = model() } = {}) => ({
  files: {
    "design/screens.yaml": SCREENS,
    "tests/e2e/screen-actions-seen.spec.ts": WALKER,
    ...files,
  },
  models: { ontology: read },
  structure,
});

test("the gate holds a repository whose drafts and actions by state are read", () => {
  assert.equal(
    KIND.run(state({ structure: structureOfText(draftRow("Order")) }), RECORD_STATES_CHECK),
    null,
  );
});

test("a row of the structure ledger in draft mode for an entity without a draft state is red", () => {
  const problem = KIND.run(
    state({ structure: structureOfText(draftRow("Note")) }),
    RECORD_STATES_CHECK,
  );
  assert.match(problem, /Note × create/);
  assert.match(problem, /draft/);
  const noDraft = model({
    ...MODEL,
    "entities/Order.yaml": ORDER.replace("  draft: [draft]\n", ""),
  });
  assert.match(
    KIND.run(
      state({ read: noDraft, structure: structureOfText(draftRow("Order")) }),
      RECORD_STATES_CHECK,
    ),
    /Order × create/,
  );
});

test("screens that offer an action by state, with a browser test that does not read the record's state, are red", () => {
  const old = KIND.run(
    state({ files: { "tests/e2e/screen-actions-seen.spec.ts": OLD_WALKER } }),
    RECORD_STATES_CHECK,
  );
  assert.match(old, /recordStateProblems/);
  assert.match(old, /placeOrder/);
  const missing = KIND.run(
    state({ files: { "tests/e2e/screen-actions-seen.spec.ts": null } }),
    RECORD_STATES_CHECK,
  );
  assert.match(missing, /screen-actions-seen\.spec\.ts is missing/);
});

test("a model that no longer declares any record state is red: the row proves nothing", () => {
  const bare = model({
    ...MODEL,
    "entities/Order.yaml": "name: Order\n",
    "actions.yaml": ACTIONS.replace(/\n {4}states: \[[a-z]+\]/g, ""),
  });
  assert.match(KIND.run(state({ read: bare }), RECORD_STATES_CHECK), /no record states/);
});

test("the gate's own change turns the row red on a copy", () => {
  const given = state({ structure: structureOfText(draftRow("Order")) });
  assert.equal(KIND.run(given, RECORD_STATES_CHECK), null);
  assert.notEqual(KIND.run(KIND.change(given, RECORD_STATES_CHECK), RECORD_STATES_CHECK), null);
});

// ---- who lays the row ---------------------------------------------------------------------------

function sample(files) {
  const dir = mkdtempSync(path.join(tmpdir(), "record-states-"));
  made.push(dir);
  for (const [file, content] of Object.entries(files)) {
    if (content === undefined) continue;
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), content);
  }
  return dir;
}
const REPO = {
  ...onDisk(MODEL),
  "design/screens.yaml": SCREENS,
  "tests/e2e/screen-actions-seen.spec.ts": WALKER,
};

test("the guide and adopt lay the row where the model declares record states and it holds", () => {
  const laid = patternsPlan(sample(REPO), { starter: false });
  assert.deepEqual(laid.held[RECORD_STATES]?.checks, [RECORD_STATES_CHECK]);
  // Where it does not hold today: said under failing, not laid.
  const old = patternsPlan(
    sample({ ...REPO, "tests/e2e/screen-actions-seen.spec.ts": OLD_WALKER }),
    { starter: false },
  );
  assert.equal(old.held[RECORD_STATES], undefined);
  assert.match(old.failing.find((item) => item.id === RECORD_STATES).why, /recordStateProblems/);
});

test("a model without record states gets no row and is not told of one", () => {
  const plain = {
    ...REPO,
    ...onDisk({
      "entities/Order.yaml": "name: Order\n",
      "actions.yaml": ACTIONS.replace(/\n {4}states: \[[a-z]+\]/g, ""),
    }),
  };
  const laid = patternsPlan(sample(plain), { starter: false });
  assert.equal(laid.held[RECORD_STATES], undefined);
  assert.equal(
    laid.failing.find((item) => item.id === RECORD_STATES),
    undefined,
  );
});

test("on disk, the gate reads the model, the ledger and the browser test of the row", () => {
  const theme = `${JSON.stringify({ checks: { [RECORD_STATES]: [RECORD_STATES_CHECK] } })}\n`;
  const dir = sample({
    ...REPO,
    "design/structure.yaml": draftRow("Note"),
    "design/theme.json": theme,
  });
  const found = runChecks(readState(dir)).find((item) => item.id === RECORD_STATES);
  assert.match(found.problem ?? "", /Note × create/);
});

// ---- the independent review of item 17.4 -------------------------------------------------------

test("an action of the frame, or a query a screen offers by what it shows, is read by state on every screen", () => {
  const read = model({
    ...MODEL,
    "actions.yaml": ACTIONS.replace(
      "    kind: query\n    roles: [clerk]\n",
      "    kind: query\n    roles: [clerk]\n    states: [placed, shipped]\n",
    ),
  });
  const ledger = {
    screens: [{ id: "orders", route: "/orders", status: "built", shows: ["Order"], actions: [] }],
    frame: { actions: ["shipOrder"] },
  };
  const [row] = walkPlan(ledger, read);
  assert.deepEqual(row.runsIn, { viewOrders: ["placed", "shipped"], shipOrder: ["placed"] });
});

test("the gate counts an action of the frame as offered, and wants the call made, not only named", () => {
  const framed = "screens: []\nframe:\n  actions: [shipOrder]\n";
  const named = "// recordStateProblems is named here and never called\n";
  const problem = KIND.run(
    state({
      files: { "design/screens.yaml": framed, "tests/e2e/screen-actions-seen.spec.ts": named },
    }),
    RECORD_STATES_CHECK,
  );
  assert.match(problem ?? "", /shipOrder/);
});

test("a record's state is matched as the model spells it, whatever its case", () => {
  assert.deepEqual(
    recordStateProblems(ROW, [{ name: "placeOrder", state: "Draft", enabled: true }]),
    [],
  );
});
