// Two standard decisions of the structure tier (spec 0021, criterion 11, candidates 3 and 7): the
// buttons of create, attach and edit take the verb of their own task, and every surface that is not
// a list has a way to close it or go back that a person can see. Both are read in a browser, by a
// test the plugin owns and refreshes; these tests hold the rules on what such a test collects.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  checkRulesScreen,
  firstWord,
  nameOf,
  RULES_TEST,
  tasksOfActions,
  verbClashes,
  wayBackProblems,
  isListRoute,
  opensOf,
  surfaceProblems,
  VIEW_OPEN,
} from "../templates/tools/design-assembly/structure-rules.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const decisions = JSON.parse(
  readFileSync(path.join(PLUGIN, "references/standard-decisions.json"), "utf8"),
);

function repoWith(structure) {
  const root = mkdtempSync(path.join(tmpdir(), "structure-rules-"));
  mkdirSync(path.join(root, "design"), { recursive: true });
  writeFileSync(path.join(root, "design/structure.yaml"), structure);
  return root;
}

const LEDGER = `version: 1
rows:
  - entity: customer
    task: create
    actions: [createCustomer]
    surface: dialog
    mode: edit
  - entity: customer
    task: edit
    actions: [updateCustomer]
    surface: panel
    mode: edit
  - entity: tag
    task: attach
    actions: [attachTag]
    surface: dialog
    mode: edit
  - entity: customer
    task: view
    actions: [listCustomers]
    surface: page
    mode: read
`;

test("the task of each action is the task of the structure ledger's row that lists it", () => {
  const { tasks, problems } = tasksOfActions(repoWith(LEDGER));
  assert.deepEqual(problems, []);
  assert.deepEqual(tasks, {
    createCustomer: "create",
    updateCustomer: "edit",
    attachTag: "attach",
  });
});

test("a repository without a structure ledger has no task for any action", () => {
  const root = mkdtempSync(path.join(tmpdir(), "structure-rules-"));
  assert.deepEqual(tasksOfActions(root), { tasks: {}, problems: [] });
});

test("the verb of a button is the first word of its name, without case or marks around it", () => {
  assert.equal(firstWord("  Create customer"), "create");
  assert.equal(firstWord("«Thêm» thẻ"), "thêm");
  assert.equal(firstWord(""), null);
});

const tasks = { createCustomer: "create", updateCustomer: "edit", attachTag: "attach" };
const control = (screen, surface, action, name) => ({ screen, surface, action, name });

test("buttons that keep a verb per task are green, the opening and committing words alike", () => {
  const controls = [
    control("customers", "page", "createCustomer", "Create customer"),
    control("customers", "dialog", "createCustomer", "Create"),
    control("customer", "page", "updateCustomer", "Edit"),
    control("customer", "panel", "updateCustomer", "Save"),
    control("customer", "dialog", "attachTag", "Add tag"),
    control("customers", "page", "listCustomers", "Add filter"),
  ];
  assert.deepEqual(verbClashes(controls, tasks), []);
});

test("a button of one task that takes the verb of another task is red, naming both", () => {
  const controls = [
    control("customers", "page", "createCustomer", "Add customer"),
    control("customer", "dialog", "attachTag", "Add tag"),
  ];
  const problems = verbClashes(controls, tasks);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^button-verbs-by-task: /);
  assert.match(problems[0], /customers \(page\)/);
  assert.match(problems[0], /«Add customer»/);
  assert.match(problems[0], /customer \(dialog\)/);
  assert.match(problems[0], /«Add tag»/);
  assert.match(problems[0], /create and attach/);
});

test("the committing word of an edit used to commit a create is red too", () => {
  const controls = [
    control("customers", "dialog", "createCustomer", "Save"),
    control("customer", "panel", "updateCustomer", "Save"),
  ];
  const problems = verbClashes(controls, tasks);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /«Save»/);
});

test("a route with a part that names one record is not a list; one without is", () => {
  assert.equal(isListRoute("/customers"), true);
  assert.equal(isListRoute("/customers/:id"), false);
  assert.equal(isListRoute("/customers/[id]/edit"), false);
});

test("a dialog or a panel with no control of its own to close it is red, naming the screen", () => {
  const surfaces = [
    { screen: "customers", route: "/customers", surface: "dialog", ways: 0 },
    { screen: "customers", route: "/customers", surface: "panel", ways: 1 },
  ];
  const problems = wayBackProblems(surfaces);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^way-back: on customers \(\/customers\), the dialog /);
});

test("a page is not asked for a way back in this slice: only dialogs and panels are read", () => {
  const surfaces = [{ screen: "customer", route: "/customers/:id", surface: "page", ways: 0 }];
  assert.deepEqual(wayBackProblems(surfaces), []);
});

test("an action listed under two rows of two tasks is named, and takes no task", () => {
  const root = repoWith(`version: 1
rows:
  - entity: customer
    task: create
    actions: [saveCustomer]
  - entity: customer
    task: edit
    actions: [saveCustomer]
`);
  const { tasks, problems } = tasksOfActions(root);
  assert.deepEqual(tasks, {});
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^button-verbs-by-task: saveCustomer is listed under create and edit/);
});

test("a first token with no letter or digit is passed over: «+ Add» clashes with «+ Add»", () => {
  assert.equal(firstWord("+ Add customer"), "add");
  const problems = verbClashes(
    [
      control("customers", "page", "createCustomer", "+ Add customer"),
      control("customer", "dialog", "attachTag", "+ Add tag"),
    ],
    tasks,
  );
  assert.equal(problems.length, 1);
});

test("a control's name is its aria-label, else its text without the hidden icon", () => {
  assert.equal(nameOf({ label: "Add tag", text: "addAdd tag" }), "Add tag");
  assert.equal(nameOf({ label: null, text: "  Add tag " }), "Add tag");
});

// A page as the browser adapter drives it: the route opened, and what the page collects.
const fakePage = (seen) => {
  const opened = [];
  return {
    opened,
    goto: async (route) => opened.push(route),
    waitForLoadState: async () => {},
    evaluate: async () => seen,
  };
};
const way = (label, text, close = false) => ({ label, text, close });

test("on the adapter's path, a dialog whose only other control sorts is red; a close control is not", async () => {
  const plan = { tasks, problems: [] };
  const screen = { id: "customers", route: "/customers" };
  const sorting = fakePage({
    controls: [],
    surfaces: [{ surface: "dialog", ways: [way(null, "Sort")] }],
  });
  const red = await checkRulesScreen(sorting, screen, plan);
  assert.deepEqual(sorting.opened, ["/customers"]);
  assert.equal(red.problems.length, 1);
  assert.match(red.problems[0], /^way-back: on customers \(\/customers\), the dialog /);
  for (const ways of [[way(null, "Cancel")], [way("Đóng", "")], [way(null, "Hủy", true)]]) {
    const page = fakePage({ controls: [], surfaces: [{ surface: "panel", ways }] });
    assert.deepEqual((await checkRulesScreen(page, screen, plan)).problems, []);
  }
});

test("on the adapter's path, a screen whose route names one record is not opened, and says so", async () => {
  const page = fakePage({ controls: [], surfaces: [] });
  const said = await checkRulesScreen(
    page,
    { id: "customer", route: "/customers/:id" },
    {
      tasks,
      problems: [],
    },
  );
  assert.deepEqual(page.opened, []);
  assert.deepEqual(said.problems, []);
  assert.match(said.notes[0], /customer \(\/customers\/:id\) is not opened/);
});

test("on the adapter's path, the controls' names are read and a clash is red", async () => {
  const page = fakePage({
    controls: [
      { action: "createCustomer", label: null, text: "+ Add customer", surface: "page" },
      { action: "attachTag", label: "Add tag", text: "addAdd tag", surface: "page" },
    ],
    surfaces: [],
  });
  const said = await checkRulesScreen(
    page,
    { id: "customers", route: "/customers" },
    {
      tasks,
      problems: ["button-verbs-by-task: x"],
    },
  );
  assert.equal(said.problems.length, 2);
  assert.match(said.problems[1], /«Add tag»/);
});

test("both decisions are standard, with an outside source already on record and a layer", () => {
  const byId = Object.fromEntries(decisions.decisions.map((row) => [row.id, row]));
  for (const [id, source] of [
    ["button-verbs-by-task", "sap-fiori"],
    ["way-back", "shopify-app-design"],
  ]) {
    const row = byId[id];
    assert.ok(row, `${id} is a standard decision`);
    assert.equal(row.kind, "standard");
    assert.ok(row.sources.includes(source));
    assert.ok(decisions.sources[source]?.outside, `${source} is an outside source on record`);
    assert.ok(decisions.layers[row.layer], `${id} names a layer`);
  }
});

test("the browser test the plugin installs names both decisions and calls its adapter", () => {
  const text = readFileSync(
    path.join(PLUGIN, "templates/owned/structure-rules.spec.ts.template"),
    "utf8",
  );
  assert.equal(RULES_TEST, "tests/e2e/structure-rules.spec.ts");
  assert.match(text, /decision:button-verbs-by-task/);
  assert.match(text, /decision:way-back/);
  assert.match(text, /adapters\/playwright-structure-rules\.mjs/);
});

test("only the guide, adopting and status read the browser test, upgrading never writes it, and the gate never loads the adapter", async () => {
  const { readdirSync } = await import("node:fs");
  const scripts = readdirSync(path.join(PLUGIN, "scripts")).filter((name) => name.endsWith(".mjs"));
  const naming = scripts.filter((name) =>
    /structure-rules/.test(readFileSync(path.join(PLUGIN, "scripts", name), "utf8")),
  );
  assert.deepEqual(naming, ["apply.mjs", "status.mjs"]);
  const gate = readFileSync(path.join(PLUGIN, "templates/tools/design-assembly/check.mjs"), "utf8");
  assert.doesNotMatch(gate, /playwright-structure-rules/);
  const rules = readFileSync(
    path.join(PLUGIN, "templates/tools/design-assembly/structure-rules.mjs"),
    "utf8",
  );
  assert.doesNotMatch(rules, /@playwright\/test/);
});

test("the decision says a shared first word is always a clash, and the release says the core grew", () => {
  const verbs = decisions.decisions.find((row) => row.id === "button-verbs-by-task");
  assert.match(verbs.question, /shared first word always counts as a clash/);
  const back = decisions.decisions.find((row) => row.id === "way-back");
  assert.match(back.question, /dialog or panel/);
  const releases = JSON.parse(readFileSync(path.join(PLUGIN, "references/releases.json"), "utf8"));
  const note = releases.releases.find((one) => one.version === "0.90.0").note;
  assert.match(note, /from 42 to 44/);
  assert.doesNotMatch(note, /page of one record/);
});

// ---- spec 0027, criterion 7: the row that opens a record ------------------------------------------

const EVERY_VIEW = (surface) => `version: 1
rows:
  - entity: "*"
    task: view
    surface: ${surface}
    mode: read
`;

test("spec 0027, criterion 7: the row of viewing a record gives a press, and a press that opens the other surface is one sentence", () => {
  const opens = opensOf(repoWith(EVERY_VIEW("panel")));
  assert.deepEqual(opens[VIEW_OPEN], {
    entity: "*",
    task: "view",
    surface: "panel",
    file: "design/structure.yaml",
  });
  const control = { screen: "customers", route: "/customers", name: "Acme", action: VIEW_OPEN };
  const red = surfaceProblems([{ surface: "dialog" }], opens[VIEW_OPEN], control);
  assert.equal(red.length, 1);
  assert.match(red[0], /pressing «Acme».*opens a dialog.*decides a panel for \* × view/);
  assert.deepEqual(surfaceProblems([{ surface: "panel" }], opens[VIEW_OPEN], control), []);
  // A row that puts viewing on a page gives nothing to press.
  assert.equal(opensOf(repoWith(EVERY_VIEW("page")))[VIEW_OPEN], undefined);
});

// A page that answers each function it is asked to run by the function's name, and remembers the
// clicks: enough of the browser adapter's page for the press of a row.
const pressPage = (answers) => {
  const clicked = [];
  return {
    clicked,
    goto: async () => {},
    waitForLoadState: async () => {},
    waitForFunction: async () => {},
    evaluate: async (fn) =>
      fn.name in answers ? answers[fn.name] : { controls: [], surfaces: [] },
    locator: (selector) => ({
      first: () => ({ click: async () => clicked.push(selector) }),
    }),
  };
};

test("spec 0027, criterion 7: on the adapter's path the first row is pressed, and a dialog where the row says a panel is red", async () => {
  const plan = {
    tasks: {},
    problems: [],
    opens: { [VIEW_OPEN]: opensOf(repoWith(EVERY_VIEW("panel")))[VIEW_OPEN] },
  };
  const screen = { id: "customers", route: "/customers" };
  const opening = pressPage({
    firstRowInPage: { name: "Acme" },
    openedInPage: [{ surface: "dialog", ways: [{ label: "Close", text: "", close: false }] }],
  });
  const said = await checkRulesScreen(opening, screen, plan);
  assert.equal(opening.clicked.length, 1, JSON.stringify(said));
  assert.ok(
    said.problems.some((line) => /pressing «Acme».*opens a dialog/.test(line)),
    said.problems.join("\n"),
  );
  // A screen with no row to press says so beside, and is not red.
  const bare = pressPage({ firstRowInPage: null });
  const quiet = await checkRulesScreen(bare, screen, plan);
  assert.deepEqual(quiet.problems, []);
  assert.ok(
    quiet.notes.some((line) => /no row to press/.test(line)),
    quiet.notes.join("\n"),
  );
});
