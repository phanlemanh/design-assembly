// The layout of a form's fields (item 17.2, spec 0021 candidate 6): a key the machine reads and a
// browser check that can turn red. The blueprint's patterns layer says how many columns a form
// has, where a field's label sits, and that a field's help is shown beneath its label rather than
// as placeholder text (GOV.UK and Carbon, read at their text-input pages); the structure rules'
// browser test reads each form as a built screen first shows. Nothing starts a browser here.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  checkRulesScreen,
  FORM_CHOICES,
  FORM_DECISION,
  columnsOf,
  formLayoutOf,
  formLayoutProblems,
  labelPlaceOf,
  RULES_DECISIONS,
} from "../templates/tools/design-assembly/structure-rules.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const json = (file) => JSON.parse(readFileSync(path.join(PLUGIN, file), "utf8"));
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const SCREEN = { id: "orders", route: "/orders" };
const PLAN = { tasks: {}, problems: [], places: {} };
const fakePage = (seen) => ({
  goto: async () => {},
  waitForLoadState: async () => {},
  evaluate: async () => ({
    controls: [],
    surfaces: [],
    fields: [],
    submits: [],
    forms: [],
    ...seen,
  }),
});
const field = (name, extra = {}) => ({ name, label: "above", placeholder: false, ...extra });
const form = (surface, fields, extra = {}) => ({
  surface,
  columns: 1,
  wide: true,
  fields,
  ...extra,
});

test("the layout of a form's fields is a standard decision of two outside sources, read at their pages", () => {
  const standard = json("references/standard-decisions.json");
  const row = standard.decisions.find((item) => item.id === FORM_DECISION);
  assert.ok(row, "form-field-layout is a standard decision");
  assert.equal(row.kind, "standard");
  assert.deepEqual(row.sources, ["carbon", "gov-uk"]);
  assert.match(standard.sources["gov-uk"].pages.join(" "), /components\/text-input/);
  assert.match(standard.sources.carbon.pages.join(" "), /components\/text-input\/usage/);
  assert.ok(RULES_DECISIONS.includes(FORM_DECISION), "the browser test holds it");
});

test("the blueprint's patterns layer has the three keys, each with a choice that checks nothing", () => {
  const patterns = json("references/layers.json").layers.find((layer) => layer.id === "patterns");
  for (const key of Object.values(FORM_CHOICES)) {
    const choice = patterns.choices.find((item) => item.key === key);
    assert.ok(choice, `${key} is a key of the patterns layer`);
    assert.equal(choice.unset, "any");
    assert.ok(choice.options.any);
  }
});

test("what the repository chose is read from its blueprint; any, or nothing, is not read", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "form-layout-"));
  made.push(dir);
  assert.deepEqual(formLayoutOf(dir), {});
  mkdirSync(path.join(dir, "design"), { recursive: true });
  const choice = { form_columns: "one", form_labels: "any", field_hints: "beneath" };
  writeFileSync(
    path.join(dir, "design/blueprint.json"),
    JSON.stringify({ layers: { patterns: { choice } } }),
  );
  assert.deepEqual(formLayoutOf(dir), { columns: "one", hints: "beneath" });
});

test("a form in two columns where the repository chose one is red, naming the form and the key", () => {
  const problems = formLayoutProblems(
    [{ ...form("dialog", [field("Name")]), columns: 2, screen: "orders", route: "/orders" }],
    { columns: "one" },
  );
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^form-field-layout: on orders \(\/orders\), the form in the dialog/);
  assert.match(problems[0], /2 columns/);
  assert.match(problems[0], /form_columns/);
});

test("two columns from a wide screen: two are kept on a wide screen, one below it", () => {
  const at = { screen: "orders", route: "/orders" };
  const layout = { columns: "two-from-wide" };
  assert.deepEqual(formLayoutProblems([{ ...form("page", []), columns: 2, ...at }], layout), []);
  assert.equal(formLayoutProblems([{ ...form("page", []), columns: 3, ...at }], layout).length, 1);
  assert.equal(
    formLayoutProblems([{ ...form("page", []), columns: 2, wide: false, ...at }], layout).length,
    1,
  );
});

test("a label beside its field is red where labels sit above; in a panel it may sit beside, if chosen", () => {
  const at = { screen: "orders", route: "/orders" };
  const beside = [field("Name", { label: "beside" })];
  const above = formLayoutProblems([{ ...form("dialog", beside), ...at }], { labels: "above" });
  assert.equal(above.length, 1);
  assert.match(above[0], /«Name»/);
  assert.match(above[0], /beside/);
  const inPanel = { labels: "beside-in-panel" };
  assert.deepEqual(formLayoutProblems([{ ...form("panel", beside), ...at }], inPanel), []);
  assert.equal(formLayoutProblems([{ ...form("page", beside), ...at }], inPanel).length, 1);
});

test("help as placeholder text is red where help goes beneath the label", () => {
  const at = { screen: "orders", route: "/orders" };
  const problems = formLayoutProblems(
    [{ ...form("page", [field("Email", { placeholder: true }), field("Name")]), ...at }],
    { hints: "beneath" },
  );
  assert.equal(problems.length, 1);
  assert.match(problems[0], /«Email»/);
  assert.match(problems[0], /placeholder/);
});

test("nothing chosen, nothing red", () => {
  const at = { screen: "orders", route: "/orders" };
  const odd = form("page", [field("Name", { label: "beside", placeholder: true })], { columns: 3 });
  assert.deepEqual(formLayoutProblems([{ ...odd, ...at }], {}), []);
});

test("on the adapter's path, the forms the page collects are held to the plan's layout", async () => {
  const page = fakePage({ forms: [form("dialog", [field("Name")], { columns: 2 })] });
  const { problems } = await checkRulesScreen(page, SCREEN, {
    ...PLAN,
    layout: { columns: "one" },
  });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^form-field-layout: on orders/);
  // A plan of an older copy, without a layout, holds nothing.
  assert.deepEqual((await checkRulesScreen(page, SCREEN, PLAN)).problems, []);
});

test("the plugin's browser test names the decision", () => {
  const template = readFileSync(
    path.join(PLUGIN, "templates/owned/structure-rules.spec.ts.template"),
    "utf8",
  );
  assert.match(template, new RegExp(`decision:${FORM_DECISION}(?![\\w-])`));
});

// ---- the independent review of item 17.2 -------------------------------------------------------

const rect = (left, top, width, height) => ({
  left,
  top,
  width,
  height,
  right: left + width,
  bottom: top + height,
});

test("columns are the most fields side by side in one row; a group of parts in one fieldset is one", () => {
  // A centred stack of fields of different widths: one column.
  assert.equal(columnsOf([{ box: rect(100, 0, 200, 30) }, { box: rect(50, 50, 300, 30) }]), 1);
  // Day, month and year of one date, in one fieldset: one.
  const date = [0, 70, 140].map((left) => ({ box: rect(left, 0, 60, 30), group: 1 }));
  assert.equal(columnsOf([...date, { box: rect(0, 50, 300, 30) }]), 1);
  // Two fields beside each other in one row: two.
  assert.equal(columnsOf([{ box: rect(0, 0, 150, 30) }, { box: rect(170, 0, 150, 30) }]), 2);
});

test("a label is beside its field only where they share a row; a label too small to see is none", () => {
  const field = rect(100, 40, 200, 30);
  assert.equal(labelPlaceOf(rect(100, 10, 80, 20), field), "above");
  assert.equal(labelPlaceOf(rect(10, 45, 80, 20), field), "beside");
  // Right of the field of the row above, not sharing its row: not beside.
  assert.equal(labelPlaceOf(rect(320, 0, 80, 20), field), null);
  // Read only by a screen reader (one pixel): no visible label to place.
  assert.equal(labelPlaceOf(rect(0, 45, 1, 1), field), null);
  assert.equal(labelPlaceOf(null, field), null);
});

test("fields with placeholder text are said once for their form, each named", () => {
  const at = { screen: "orders", route: "/orders" };
  const fields = [field("Email", { placeholder: true }), field("Phone", { placeholder: true })];
  const problems = formLayoutProblems([{ ...form("page", fields), ...at }], { hints: "beneath" });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /«Email», «Phone»/);
});
