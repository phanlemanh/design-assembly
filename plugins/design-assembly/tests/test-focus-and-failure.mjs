// Focus and failure (item 18.3; limits focus-check-any-element and failure-state-not-forced). When
// a row leaves after an action, the browser test of the pages names where focus must go, as
// design/behaviors.md orders it: the same place in the row that took its place, else the row before;
// with no row left, the button of what the screen shows instead of the table; with none, the
// screen's heading. And the gate holds that each built screen offering an action done at once
// declares a state of its failure. Pages served from this machine, through the browser adapter.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, before, test } from "node:test";
import { fileURLToPath, URL } from "node:url";

import { patternsPlan } from "../scripts/apply.mjs";
import { adapter as browser } from "../templates/tools/design-assembly/adapters/playwright.mjs";
import {
  focusAfterRowLeft,
  rowPlace,
} from "../templates/tools/design-assembly/adapters/playwright-focus.mjs";
import { runChecks } from "../templates/tools/design-assembly/check.mjs";
import { failureStatesProblem } from "../templates/tools/design-assembly/screen-actions.mjs";
import { floorFiles } from "./helpers/guided-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(PLUGIN, "../..");
const require = createRequire(path.join(ROOT, "package.json"));
const PAGES_TEMPLATE = path.join(PLUGIN, "templates/owned/templates.spec.ts.template");

// A list of rows, each with a delete button. Pressing one takes its row away and sends focus where
// `?to=` says: `next` (the button in the row that takes its place, or the row before), `heading`,
// or `button` (the button of what shows instead of the table once no row is left). `?empty=bare`
// shows nothing with a button instead of the table.
const LIST = `<!doctype html><html lang="en"><head><title>t</title></head><body><main>
<h1 tabindex="-1">Items</h1><button id="toolbar">New item</button>
<table id="other"><tbody><tr><td>Another table</td></tr></tbody></table>
<div id="place"><table><tbody>
<tr><td>One</td><td><button>Delete One</button></td></tr>
<tr><td>Two</td><td><button>Delete Two</button></td></tr>
</tbody></table></div>
<script>
const q = new URLSearchParams(location.search);
document.addEventListener("click", (event) => {
  const button = event.target.closest("#place tbody button");
  if (!button) return;
  const row = button.closest("tr");
  const rows = [...document.querySelectorAll("#place tbody tr")];
  const at = rows.indexOf(row);
  row.remove();
  const left = [...document.querySelectorAll("#place tbody tr")];
  if (left.length === 0) {
    document.getElementById("place").innerHTML = q.get("empty") === "bare"
      ? "<p>Nothing here.</p>"
      : "<p>Nothing here.</p><button>Add an item</button>";
  }
  if (q.get("other") === "leave") document.getElementById("other").remove();
  const to = q.get("to");
  if (to === "toolbar") document.getElementById("toolbar").focus();
  if (to === "heading") document.querySelector("h1").focus();
  else if (to === "button") document.querySelector("#place button")?.focus();
  else if (to === "next") left[Math.min(at, left.length - 1)]?.querySelector("button")?.focus();
});
</script></main></body></html>`;

let server;
let base;
let launched;
before(async () => {
  server = createServer((request, response) => {
    const known = new URL(request.url, "http://x").pathname === "/list";
    response.writeHead(known ? 200 : 404, { "content-type": "text/html; charset=utf-8" });
    response.end(known ? LIST : "");
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}`;
  launched = await browser.launch(require);
});
after(async () => {
  await launched?.close();
  await new Promise((done) => server.close(done));
});

// Presses the named buttons in turn, keeping where the row of the last one stood.
async function pressed(query, names) {
  const context = await launched.newContext();
  const tab = await context.newPage();
  await tab.goto(`${base}/list?${query}`);
  let place = null;
  for (const name of names) {
    const control = tab.getByRole("button", { name, exact: true });
    place = (await rowPlace(control)) ?? place;
    await control.click();
  }
  const problem = await focusAfterRowLeft(tab, place);
  await context.close();
  return { place, problem };
}

test("where a row stood is kept: its table, its place and how many rows there were", async () => {
  const { place } = await pressed("to=next", ["Delete Two"]);
  assert.deepEqual(place, { table: 1, row: 1, rows: 2 });
});

test("a row that leaves sends focus to the row that took its place, or the row before", async () => {
  assert.equal((await pressed("to=next", ["Delete One"])).problem, null);
  assert.equal((await pressed("to=next", ["Delete Two"])).problem, null);
  assert.match(
    (await pressed("to=heading", ["Delete One"])).problem,
    /a row left and focus is on «Items», not on a control of the row that took its place/,
  );
});

test("the last row leaving sends focus to the button of what shows instead, never the heading (escapes, 2026-11-22)", async () => {
  assert.equal((await pressed("to=button", ["Delete One", "Delete Two"])).problem, null);
  assert.match(
    (await pressed("to=heading", ["Delete One", "Delete Two"])).problem,
    /the last row left and focus is on «Items», not on the button of what the screen shows instead/,
  );
});

test("with no button instead of the table, focus goes to the screen's heading, a button elsewhere on the page notwithstanding", async () => {
  assert.equal(
    (await pressed("to=heading&empty=bare", ["Delete One", "Delete Two"])).problem,
    null,
  );
});

test("a button elsewhere on the page is not what shows instead of the table", async () => {
  assert.match(
    (await pressed("to=toolbar", ["Delete One", "Delete Two"])).problem,
    /the last row left and focus is on «New item», not on the button of what the screen shows instead/,
  );
});

test("the table is found again when another table before it leaves", async () => {
  assert.equal((await pressed("to=next&other=leave", ["Delete One"])).problem, null);
});

test("an action that leaves every row in place makes no claim on focus", async () => {
  const context = await launched.newContext();
  const tab = await context.newPage();
  await tab.goto(`${base}/list?to=next`);
  const place = await rowPlace(tab.getByRole("button", { name: "Delete One" }));
  assert.equal(await focusAfterRowLeft(tab, place), null);
  await context.close();
});

test("the browser test of the pages names where focus goes when a row leaves", () => {
  const text = readFileSync(PAGES_TEMPLATE, "utf8");
  assert.match(text, /from "\.\.\/\.\.\/tools\/design-assembly\/adapters\/playwright-focus\.mjs"/);
  assert.match(text, /await rowPlace\(control\)/);
  assert.match(text, /await focusAfterRowLeft\(page, rowBefore\)/);
});

// ---- the failure states --------------------------------------------------------------------------

const MODEL = {
  present: true,
  actions: [
    { name: "listOrders", entity: "Order", kind: "query", roles: ["agent"] },
    { name: "createOrder", entity: "Order", kind: "create", roles: ["agent"] },
    { name: "removeOrder", entity: "Order", kind: "delete", roles: ["agent"] },
  ],
  roles: [{ name: "agent" }],
  entities: { Order: {} },
};
const ledger = (states, { actions = ["createOrder", "removeOrder"], status = "built" } = {}) =>
  [
    "version: 1",
    "screens:",
    "  - id: orders",
    "    route: /orders",
    "    title: null",
    "    family: null",
    `    status: ${status}`,
    "    shows:",
    "      - Order",
    "    entry: listOrders",
    ...(actions.length
      ? ["    actions:", ...actions.map((name) => `      - ${name}`)]
      : ["    actions: []"]),
    "    states:",
    ...states.map((name) => `      - ${name}`),
    "",
  ].join("\n");

test("a built screen offering actions that change data declares a failure state for each", () => {
  assert.equal(
    failureStatesProblem(ledger(["ready", "create-failed", "remove-failed"]), MODEL),
    null,
  );
  assert.match(
    failureStatesProblem(ledger(["ready", "create-failed"]), MODEL),
    /orders offers createOrder, removeOrder, which change data, and declares 1 state of a failure \(create-failed\)/,
  );
  // A query alone asks for nothing, and neither does a screen that is only planned.
  assert.equal(failureStatesProblem(ledger(["ready"], { actions: ["listOrders"] }), MODEL), null);
  assert.equal(failureStatesProblem(ledger(["ready"], { status: "planned" }), MODEL), null);
});

const gateState = (text) => ({
  theme: {
    checks: {
      "screen-actions": [
        { kind: "failure-states", file: "design/screens.yaml", model: "ontology" },
      ],
    },
  },
  files: { "design/screens.yaml": text },
  models: { ontology: MODEL },
});

test("the gate holds it, and sees it fail on a changed copy, a key after the screens kept in place", () => {
  const [held] = runChecks(gateState(ledger(["ready", "create-failed", "remove-failed"])));
  assert.equal(held.problem, null);
  assert.equal(held.seenFailing, true);
  const trailing = `${ledger(["ready", "create-failed", "remove-failed"])}no_screen: {}\n`;
  const [kept] = runChecks(gateState(trailing));
  assert.equal(kept.problem, null);
  assert.equal(kept.seenFailing, true);
  const [red] = runChecks(gateState(ledger(["ready"])));
  assert.match(red.problem, /declares 0 state of a failure/);
});

// The guide lays it on the row screen-actions only where the repository holds it.
const made = [];
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true });
});
function referenceCopy() {
  const dir = mkdtempSync(path.join(tmpdir(), "focus-and-failure-"));
  made.push(dir);
  for (const part of ["design/screens", "ontology", "src/screens.ts", "design/states.json"]) {
    cpSync(path.join(ROOT, part), path.join(dir, part), { recursive: true });
  }
  return dir;
}
const failureCheck = (plan) =>
  (plan.held["screen-actions"]?.checks ?? []).some((check) => check.kind === "failure-states");

test("the guide lays the check of failure states where every built screen holds it, and says why not elsewhere", () => {
  assert.ok(failureCheck(patternsPlan(referenceCopy(), { starter: false })));
  const dir = referenceCopy();
  const file = path.join(dir, "design/screens/reference.yaml");
  writeFileSync(file, readFileSync(file, "utf8").replace(/\n {2}- \w+-failed/g, ""));
  const plan = patternsPlan(dir, { starter: false });
  assert.ok("screen-actions" in plan.held);
  assert.ok(!failureCheck(plan));
  assert.ok(
    plan.notes.some((note) => /failure state/.test(note)),
    plan.notes.join("\n"),
  );
});

test("a real upgrade of a repository the previous release left lays no check of failure states, and its gate stays green", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "focus-and-failure-"));
  made.push(dir);
  for (const [file, content] of Object.entries(floorFiles())) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), content);
  }
  const run = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
  assert.equal(run(path.join(PLUGIN, "scripts/apply.mjs"), "--target", dir).status, 0);
  const theme = () => readFileSync(path.join(dir, "design/theme.json"), "utf8");
  const gate = () => run(path.join(dir, "tools/design-assembly/check.mjs"), "--target", dir);
  assert.equal(gate().status, 0, gate().stdout + gate().stderr);
  const done = run(path.join(PLUGIN, "scripts/upgrade.mjs"), "--target", dir);
  assert.equal(done.status, 0, done.stdout + done.stderr);
  assert.doesNotMatch(theme(), /failure-states/);
  assert.equal(gate().status, 0, gate().stdout + gate().stderr);
});
