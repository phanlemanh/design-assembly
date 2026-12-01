// Form rules by container (spec 0021, candidate 6, criterion 11) and the install path of the
// structure rules' browser test (slice 16.3c): an error is not shown before the person typed or
// sent the form, the button that sends a form is never disabled to say the input is wrong, and that
// button sits where the repository chose for its container, in the blueprint's patterns layer.
// The guide installs the browser test with the structure ledger; adopting holds a row only where
// the test is already there; upgrading never writes it, so no repository turns red by upgrading.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { floorFiles } from "./helpers/guided-repo.mjs";
import { patternsPlan } from "../scripts/apply.mjs";
import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import {
  checkRulesScreen,
  COMMIT_CHOICES,
  commitPlacesOf,
  placeOf,
  RULES_DECISIONS,
  RULES_TEST,
  rulesFilesProblem,
} from "../templates/tools/design-assembly/structure-rules.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const json = (file) => JSON.parse(readFileSync(path.join(PLUGIN, file), "utf8"));
const TEMPLATE = readFileSync(
  path.join(PLUGIN, "templates/owned/structure-rules.spec.ts.template"),
  "utf8",
);
const FORM_DECISIONS = ["errors-after-input", "submit-not-disabled", "commit-place-by-container"];

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const run = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
const text = (dir, file) => readFileSync(path.join(dir, file), "utf8");

// A page as the browser adapter drives it: the route opened, and what the page collects.
const fakePage = (seen) => ({
  goto: async () => {},
  waitForLoadState: async () => {},
  evaluate: async () => ({ controls: [], surfaces: [], fields: [], submits: [], ...seen }),
});
const SCREEN = { id: "orders", route: "/orders" };
const PLAN = { tasks: {}, problems: [], places: {} };
const box = (left, width) => ({ left, right: left + width, width });
const submit = (surface, extra = {}) => ({
  surface,
  label: null,
  text: "Save",
  disabled: false,
  form: box(0, 400),
  box: box(0, 80),
  ...extra,
});

test("three form decisions are standard, each with its layer and an outside source on record", () => {
  const standard = json("references/standard-decisions.json");
  const byId = Object.fromEntries(standard.decisions.map((row) => [row.id, row]));
  for (const [id, outside] of [
    ["errors-after-input", ["carbon"]],
    ["submit-not-disabled", ["gov-uk"]],
    ["commit-place-by-container", ["carbon", "gov-uk"]],
  ]) {
    const row = byId[id];
    assert.ok(row, `${id} is a standard decision`);
    assert.equal(row.kind, "standard");
    assert.ok(standard.layers[row.layer], `${id} names a layer`);
    for (const source of outside) {
      assert.ok(row.sources.includes(source), `${id} names ${source}`);
      assert.ok(standard.sources[source].outside);
    }
  }
  const pages = standard.sources["gov-uk"].pages.join(" ");
  assert.match(pages, /components\/button/);
  assert.match(pages, /patterns\/question-pages/);
});

test("on the adapter's path, a field shown as wrong as the screen first shows is red, naming it", async () => {
  const page = fakePage({ fields: [{ surface: "dialog", label: "Email", text: "" }] });
  const { problems } = await checkRulesScreen(page, SCREEN, PLAN);
  assert.deepEqual(problems, [
    "errors-after-input: on orders (/orders), the dialog shows the field «Email» as wrong before the person has typed in it or sent the form. Show an error once the field is left or the form is sent",
  ]);
  const quiet = fakePage({ fields: [] });
  assert.deepEqual((await checkRulesScreen(quiet, SCREEN, PLAN)).problems, []);
});

test("on the adapter's path, a disabled button that sends a form is red; one that can be pressed is not", async () => {
  const red = fakePage({ submits: [submit("panel", { disabled: true, text: "Lưu" })] });
  const { problems } = await checkRulesScreen(red, SCREEN, PLAN);
  assert.equal(problems.length, 1);
  assert.match(
    problems[0],
    /^submit-not-disabled: on orders \(\/orders\), the panel's button «Lưu»/,
  );
  const green = fakePage({ submits: [submit("panel")] });
  assert.deepEqual((await checkRulesScreen(green, SCREEN, PLAN)).problems, []);
});

test("the place of a button is read against its form: start, end or full width", () => {
  assert.equal(placeOf({ form: box(0, 400), box: box(0, 80) }), "start");
  assert.equal(placeOf({ form: box(0, 400), box: box(320, 80) }), "end");
  assert.equal(placeOf({ form: box(0, 400), box: box(4, 392) }), "full");
});

test("on the adapter's path, the button sits where the repository chose for its container", async () => {
  const places = { dialog: "end", page: "start" };
  const items = [submit("dialog"), submit("page"), submit("panel")];
  const { problems } = await checkRulesScreen(fakePage({ submits: items }), SCREEN, {
    ...PLAN,
    places,
  });
  // The dialog's button is at the start, the repository chose the end; the panel is not chosen.
  assert.deepEqual(problems, [
    "commit-place-by-container: on orders (/orders), the button «Save» that sends the form in the dialog sits at the start of the form, and the repository chose end for a dialog (blueprint, patterns, commit_in_dialog)",
  ]);
  const none = await checkRulesScreen(fakePage({ submits: items }), SCREEN, PLAN);
  assert.deepEqual(none.problems, []);
});

test("the choices are read from the blueprint's patterns layer; any, or no blueprint, holds none", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "form-rules-blueprint-"));
  made.push(dir);
  assert.deepEqual(commitPlacesOf(dir), {});
  put(
    dir,
    "design/blueprint.json",
    JSON.stringify({
      version: 1,
      layers: {
        patterns: {
          status: "decided",
          choice: { commit_in_dialog: "full", commit_in_panel: "any", commit_on_page: "start" },
        },
      },
    }),
  );
  assert.deepEqual(commitPlacesOf(dir), { dialog: "full", page: "start" });
});

test("the patterns layer offers the three choices, each read as any when a blueprint does not name it", () => {
  assert.deepEqual(Object.keys(COMMIT_CHOICES), ["page", "dialog", "panel"]);
  const patterns = json("references/layers.json").layers.find((layer) => layer.id === "patterns");
  const terms = new Set(json("references/vocabulary.json").terms.map((term) => term.term));
  for (const key of Object.values(COMMIT_CHOICES)) {
    const choice = patterns.choices.find((item) => item.key === key);
    assert.ok(choice, `${key} is a choice of the patterns layer`);
    assert.equal(choice.unset, "any");
    assert.deepEqual(Object.keys(choice.options).sort(), ["any", "end", "full", "start"]);
    assert.ok(terms.has(choice.name), `${choice.name} is a term`);
  }
});

test("the browser test names every decision it holds, and the gate's reading says what is missing", () => {
  assert.deepEqual(RULES_DECISIONS.slice(2, 5), FORM_DECISIONS);
  assert.deepEqual(RULES_DECISIONS.slice(5), ["form-field-layout"]);
  for (const id of RULES_DECISIONS) {
    assert.match(TEMPLATE, new RegExp(`decision:${id}(?![\\w-])`));
    assert.equal(rulesFilesProblem(TEMPLATE, id), null);
  }
  assert.match(rulesFilesProblem(null, "way-back"), /structure-rules\.spec\.ts is missing/);
  // A test copied from the plugin before the form rules names only the first two decisions.
  const earlier = "// decision:button-verbs-by-task decision:way-back\nrulesCheck\n";
  assert.equal(rulesFilesProblem(earlier, "way-back"), null);
  assert.match(
    rulesFilesProblem(earlier, "submit-not-disabled"),
    /does not name decision:submit-not-disabled/,
  );
});

// A repository with screens, a structure ledger and the adapter's test browser. `extra` adds files.
function repository(extra = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "form-rules-install-"));
  made.push(dir);
  const files = {
    ...floorFiles(),
    "package.json": JSON.stringify({ devDependencies: { "@playwright/test": "^1" } }),
    "design/structure.yaml": "version: 1\nrows: []\n",
    ...extra,
  };
  for (const [file, content] of Object.entries(files))
    if (content !== null) put(dir, file, content);
  const first = run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", dir);
  assert.equal(first.status, 0, first.stderr);
  return dir;
}

test("the guide installs the browser test with the structure ledger, holds a row per decision, and the gate holds it", () => {
  const dir = repository();
  assert.equal(text(dir, RULES_TEST), TEMPLATE);
  const rows = Object.fromEntries(
    parseLedger(text(dir, "design/decisions.yaml")).map((row) => [row.id, row]),
  );
  const theme = JSON.parse(text(dir, "design/theme.json"));
  for (const id of RULES_DECISIONS) {
    assert.ok(rows[id], `${id} has a row`);
    assert.deepEqual(theme.checks[id], [
      { kind: "structure-rules", test: RULES_TEST, decision: id },
    ]);
  }
  const gate = (where) =>
    run(path.join(where, "tools/design-assembly/check.mjs"), "--target", where);
  assert.equal(gate(dir).status, 0, gate(dir).stderr);
  rmSync(path.join(dir, RULES_TEST));
  const red = gate(dir);
  assert.notEqual(red.status, 0);
  assert.match(red.stderr, /way-back: tests\/e2e\/structure-rules\.spec\.ts is missing/);
});

test("without the structure ledger the guide installs nothing", () => {
  const dir = repository({ "design/structure.yaml": "" });
  rmSync(path.join(dir, "design/structure.yaml"));
  assert.ok(!(RULES_TEST in patternsPlan(dir, { starter: true, code: true }).files));
});

test("adopting writes no test, names the template, and holds only the decisions an earlier test names", () => {
  const dir = repository();
  rmSync(path.join(dir, RULES_TEST));
  const without = patternsPlan(dir, { starter: false });
  assert.ok(!(RULES_TEST in without.files));
  for (const id of RULES_DECISIONS) assert.ok(!(id in without.held));
  const why = without.failing.find((item) => item.id === "way-back").why;
  assert.match(why, /templates\/owned\/structure-rules\.spec\.ts\.template/);
  put(dir, RULES_TEST, "// decision:button-verbs-by-task decision:way-back\nrulesCheck();\n");
  const earlier = patternsPlan(dir, { starter: false });
  assert.ok("way-back" in earlier.held);
  assert.ok("button-verbs-by-task" in earlier.held);
  for (const id of FORM_DECISIONS) assert.ok(!(id in earlier.held), `${id} waits for the test`);
});

test("upgrading never writes the browser test, so a repository that has none is not turned red", () => {
  const dir = repository();
  rmSync(path.join(dir, RULES_TEST));
  const done = run(path.join(PLUGIN, "scripts/upgrade.mjs"), "--target", dir);
  assert.ok(!existsSync(path.join(dir, RULES_TEST)), done.stdout + done.stderr);
});

test("status names the template for a repository that adopted, and the guide for one it guided", async () => {
  const { rulesStepOf } = await import("../scripts/status.mjs");
  const dir = repository();
  rmSync(path.join(dir, RULES_TEST));
  const adopted = rulesStepOf(dir, [], { values: "adopted" });
  assert.equal(adopted.command, "/design-assembly:adopt");
  assert.match(
    adopted.why,
    /copy it from this plugin's templates\/owned\/structure-rules\.spec\.ts\.template/,
  );
  assert.equal(rulesStepOf(dir, [], { values: "generated" }).command, "/design-assembly:new");
  assert.equal(rulesStepOf(dir, [{ id: "way-back" }], { values: "adopted" }), null);
  put(dir, RULES_TEST, TEMPLATE);
  assert.equal(rulesStepOf(dir, [], { values: "adopted" }), null);
});

// Fix round of the independent review: the place read both ways and with a margin, the button
// that sends a form found as a browser finds it, an alert in a form, the gate after an upgrade,
// and a blueprint value outside the list.
test("a centred button has no place, and a right-to-left form reads its sides the other way", async () => {
  assert.equal(placeOf({ form: box(0, 400), box: box(160, 80) }), null);
  assert.equal(placeOf({ form: box(0, 400), box: box(150, 80) }), null);
  assert.equal(placeOf({ form: box(0, 400), box: box(0, 80), rtl: true }), "end");
  assert.equal(placeOf({ form: box(0, 400), box: box(320, 80), rtl: true }), "start");
  const centred = { ...submit("dialog"), box: box(160, 80) };
  const { problems } = await checkRulesScreen(fakePage({ submits: [centred] }), SCREEN, {
    ...PLAN,
    places: { dialog: "end" },
  });
  assert.deepEqual(problems, []);
});

// What a page collects, read in a document built here: each element's box from data-box
// ("left,width"), anything else 100px wide at 0.
async function collected(html) {
  const { JSDOM } = await import("jsdom");
  const { window } = new JSDOM(`<body>${html}</body>`);
  window.Element.prototype.getBoundingClientRect = function () {
    const [left, width] = (this.getAttribute("data-box") ?? "0,100").split(",").map(Number);
    return { left, width, right: left + width, top: 0, bottom: 20, height: 20 };
  };
  const { collectInPage } = await import("../templates/tools/design-assembly/structure-rules.mjs");
  Object.assign(globalThis, {
    document: window.document,
    getComputedStyle: window.getComputedStyle,
  });
  try {
    return collectInPage({
      mark: "data-model-action",
      close: "data-close",
      dialog: '[role="dialog"], [role="alertdialog"], dialog[open]',
      panel: 'aside[aria-label], [role="complementary"][aria-label]',
    });
  } finally {
    delete globalThis.document;
    delete globalThis.getComputedStyle;
  }
}

test("in a page, the form's last submit button is judged, a footer button joined by its form attribute counts, and a disabled fieldset disables it", async () => {
  const seen = await collected(`
    <form id="one"><input name="a"><button type="submit">Save and add another</button><button type="submit">Save</button></form>
    <div role="dialog"><form id="two"><input name="b"></form><footer><button form="two" type="submit" disabled>Create</button></footer></div>
    <form id="three"><fieldset disabled><button>Send</button></fieldset></form>
    <form method="get"><input name="q"><button type="submit" disabled>Search</button></form>
    <form role="search"><button type="submit" disabled>Find</button></form>
    <form id="four" style="direction: rtl"><button type="submit">Back</button></form>`);
  assert.deepEqual(
    seen.submits.map((one) => [one.text, one.surface, one.disabled, one.rtl]),
    [
      ["Save", "page", false, false],
      ["Create", "dialog", true, false],
      ["Send", "page", true, false],
      ["Back", "page", false, true],
    ],
  );
});

test("an alert shown in a form as the screen first shows is red, as a field marked wrong is", async () => {
  const seen = await collected(
    `<form><input name="a"><p role="alert">Required</p></form><p role="alert">Saved</p>`,
  );
  assert.deepEqual(seen.fields, [{ surface: "page", label: null, text: "Required", alert: true }]);
  const { problems } = await checkRulesScreen(fakePage({ fields: seen.fields }), SCREEN, PLAN);
  assert.deepEqual(problems, [
    "errors-after-input: on orders (/orders), the page shows the message «Required» in a form before the person has typed in it or sent it. Show an error once a field is left or the form is sent",
  ]);
});

test("after a real upgrade the gate holds: with no test and no rows, and with an earlier test naming two decisions", () => {
  const gate = (where) =>
    run(path.join(where, "tools/design-assembly/check.mjs"), "--target", where);
  const upgrade = (where) => run(path.join(PLUGIN, "scripts/upgrade.mjs"), "--target", where);
  // A repository the guide built before it had a structure ledger: no test, no row.
  const bare = repository({ "design/structure.yaml": null });
  assert.ok(!existsSync(path.join(bare, RULES_TEST)));
  put(bare, "design/structure.yaml", "version: 1\nrows: []\n");
  const done = upgrade(bare);
  assert.ok(!existsSync(path.join(bare, RULES_TEST)), done.stdout + done.stderr);
  assert.equal(gate(bare).status, 0, gate(bare).stderr);
  // A repository whose test is the one of 0.90.0, naming two decisions: rows for those two only.
  const two = TEMPLATE.replace(/^\/\/ decision:submit-not-disabled.*\n/m, "").replace(
    " decision:errors-after-input",
    "",
  );
  const earlier = repository({ [RULES_TEST]: two });
  const rows = parseLedger(text(earlier, "design/decisions.yaml")).map((row) => row.id);
  assert.ok(rows.includes("way-back") && rows.includes("button-verbs-by-task"));
  for (const id of FORM_DECISIONS) assert.ok(!rows.includes(id), `${id} waits for the test`);
  upgrade(earlier);
  assert.equal(gate(earlier).status, 0, gate(earlier).stderr);
});

test("a blueprint that names a place outside the list is refused", async () => {
  const { blueprintProblems } = await import("../scripts/apply.mjs");
  const dir = repository();
  const blueprint = JSON.parse(text(dir, "design/blueprint.json"));
  const patterns = blueprint.layers.patterns;
  blueprint.layers.patterns = {
    ...patterns,
    source: "user",
    choice: { ...patterns.choice, commit_in_dialog: "middle" },
  };
  assert.ok(
    blueprintProblems(blueprint).some((line) =>
      /commit place in a dialog must be one of start, end, full, any/.test(line),
    ),
    blueprintProblems(blueprint).join("\n"),
  );
});
