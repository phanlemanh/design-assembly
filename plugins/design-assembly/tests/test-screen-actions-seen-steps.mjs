// The steps of the browser test by role: press a button, type into a field, or open a cell of a
// data grid, where some actions are offered only inside the cell's editor. Each step is read the
// same way wherever it is taken; a step of no kind the test knows is said, never skipped. Pages
// served from this machine, the repository's own browser, through the browser adapter; nothing
// calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath, URL } from "node:url";

import { adapter as browser } from "../templates/tools/design-assembly/adapters/playwright.mjs";
import {
  findStep,
  stepOf,
  takeStep,
} from "../templates/tools/design-assembly/adapters/playwright-steps.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(PLUGIN, "../..");
const require = createRequire(path.join(ROOT, "package.json"));
const TEMPLATE = readFileSync(
  path.join(PLUGIN, "templates/owned/screen-actions-seen.spec.ts.template"),
  "utf8",
);

// A cell that opens its editor on a double click: a list of statuses, the one that activates the
// listing carrying its action's mark, as a product draws it.
const EDITOR = `<script>
for (const cell of document.querySelectorAll("[data-editable]")) {
  cell.addEventListener(cell.dataset.editable, () => {
    cell.innerHTML = '<div role="listbox" aria-label="Status"><div role="option" data-model-action="activateListing">Active</div><div role="option">Draft</div></div>';
  });
  if (cell.dataset.editable === "keydown") cell.tabIndex = 0;
}
</script>`;
const page = (body) =>
  `<!doctype html><html lang="en"><head><title>t</title></head><body><main><h1>Listings</h1>${body}</main>${EDITOR}</body></html>`;
const PAGES = {
  // A grid of rows and columns, no index on any cell: the column is told by its place.
  "/plain": page(
    '<div role="grid" aria-label="Listings">' +
      '<div role="row"><div role="columnheader">Name</div><div role="columnheader">Status</div></div>' +
      '<div role="row"><div role="gridcell">Lake house</div><div role="gridcell" data-editable="dblclick">Draft</div></div>' +
      '<div role="row"><div role="gridcell">City flat</div><div role="gridcell" data-editable="dblclick">Draft</div></div>' +
      "</div>",
  ),
  // A grid that draws one row in two containers, the pinned column apart from the rest, as large
  // data grids do: the row is one by its row index, the column told by its column index.
  "/split": page(
    '<div role="grid" aria-label="Listings" aria-colcount="3">' +
      '<div role="rowgroup"><div role="row" aria-rowindex="1"><div role="columnheader" aria-colindex="1">Name</div></div>' +
      '<div role="row" aria-rowindex="2"><div role="gridcell" aria-colindex="1">Lake house</div></div>' +
      '<div role="row" aria-rowindex="3"><div role="gridcell" aria-colindex="1">City flat</div></div></div>' +
      '<div role="rowgroup"><div role="row" aria-rowindex="1"><div role="columnheader" aria-colindex="2">Price</div><div role="columnheader" aria-colindex="3">Status</div></div>' +
      '<div role="row" aria-rowindex="2"><div role="gridcell" aria-colindex="2">900</div><div role="gridcell" aria-colindex="3" data-editable="click">Draft</div></div>' +
      '<div role="row" aria-rowindex="3"><div role="gridcell" aria-colindex="2">500</div><div role="gridcell" aria-colindex="3" data-editable="click">Draft</div></div></div>' +
      "</div>",
  ),
  // A table whose cell opens with the Enter key.
  "/table": page(
    "<table><thead><tr><th>Name</th><th>Status</th></tr></thead><tbody>" +
      '<tr><td>Lake house</td><td data-editable="keydown">Draft</td></tr>' +
      "</tbody></table>",
  ),
  // Two rows hold the same words: which one to open is not said.
  "/twice": page(
    '<div role="grid" aria-label="Listings">' +
      '<div role="row"><div role="columnheader">Name</div><div role="columnheader">Status</div></div>' +
      '<div role="row"><div role="gridcell">Lake house</div><div role="gridcell" data-editable="dblclick">Draft</div></div>' +
      '<div role="row"><div role="gridcell">Lake house</div><div role="gridcell" data-editable="dblclick">Draft</div></div>' +
      "</div>",
  ),
  // A button and a field, the two steps the test knew before.
  "/form": page(
    "<label>Search <input></label><button onclick=\"this.after(Object.assign(document.createElement('p'),{textContent:'Pressed'}))\">Find</button>",
  ),
};

let server;
let base;
let launched;
before(async () => {
  server = createServer((request, response) => {
    const body = PAGES[new URL(request.url, "http://x").pathname];
    response.writeHead(body ? 200 : 404, { "content-type": "text/html; charset=utf-8" });
    response.end(body ?? "");
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}`;
  launched = await browser.launch(require);
});
after(async () => {
  await launched?.close();
  await new Promise((done) => server.close(done));
});

// Open a page, take each step as the browser test does, and give back the marks on the page at
// the end, or why a step stopped.
async function walked(route, steps) {
  const context = await launched.newContext();
  const tab = await context.newPage();
  await tab.goto(`${base}${route}`);
  try {
    for (const step of steps) {
      const control = await findStep(tab, step, 1_000);
      if (control === null) return { stopped: `${stepOf(step).said} is not on the page` };
      await takeStep(tab, step, control, 1_000);
    }
    return {
      marks: await tab.evaluate(() =>
        [...globalThis.document.querySelectorAll("[data-model-action]")].map((node) =>
          node.getAttribute("data-model-action"),
        ),
      ),
      text: await tab.evaluate(() => globalThis.document.body.textContent),
    };
  } finally {
    await context.close();
  }
}

const cell = (row, column, open) => ({ cell: { row, column, ...(open ? { open } : {}) } });

test("each kind of step is said in the words a problem uses", () => {
  assert.deepEqual(stepOf({ press: "Save" }), {
    kind: "press",
    said: "the control to press, «Save»",
  });
  assert.deepEqual(stepOf({ fill: "Search", text: "x" }), {
    kind: "fill",
    said: "the field «Search»",
  });
  assert.deepEqual(stepOf(cell("Lake house", "Status")), {
    kind: "cell",
    said: "the cell «Status» of the row «Lake house»",
  });
  // A step of no kind the test knows, or a cell step missing its row or column, is said as such.
  assert.equal(stepOf({ drag: "x" }).kind, null);
  assert.match(
    stepOf({ drag: "x" }).said,
    /a step of no kind the test knows \(press, fill, cell\)/,
  );
  assert.equal(stepOf({ cell: { row: "Lake house" } }).kind, null);
  assert.equal(stepOf(cell("Lake house", "Status", "hover")).kind, null);
});

test("a cell is found by its row and its column header, and opened with a double click", async () => {
  const seen = await walked("/plain", [cell("City flat", "Status")]);
  assert.deepEqual(seen.marks, ["activateListing"]);
  // Only the cell of that row was opened.
  assert.match(seen.text, /Lake houseDraft/);
});

test("a row drawn in two containers is one row, and the column is told by its index", async () => {
  const seen = await walked("/split", [cell("Lake house", "Status", "click")]);
  assert.deepEqual(seen.marks, ["activateListing"]);
  assert.match(seen.text, /500Draft/);
});

test("a cell of a table opens with the Enter key when the step says so", async () => {
  const seen = await walked("/table", [cell("Lake house", "Status", "enter")]);
  assert.deepEqual(seen.marks, ["activateListing"]);
});

test("a cell not there, or a row named twice, stops the state with the cell named", async () => {
  assert.deepEqual(await walked("/plain", [cell("Beach hut", "Status")]), {
    stopped: "the cell «Status» of the row «Beach hut» is not on the page",
  });
  assert.deepEqual(await walked("/plain", [cell("Lake house", "Price")]), {
    stopped: "the cell «Price» of the row «Lake house» is not on the page",
  });
  assert.deepEqual(await walked("/twice", [cell("Lake house", "Status")]), {
    stopped: "the cell «Status» of the row «Lake house» is not on the page",
  });
});

test("pressing and typing are taken as before", async () => {
  const seen = await walked("/form", [{ fill: "Search", text: "lake" }, { press: "Find" }]);
  assert.match(seen.text, /Pressed/);
});

test("the browser test by role takes its steps through the adapter, and keeps a missed control", () => {
  assert.match(
    TEMPLATE,
    /from "\.\.\/\.\.\/tools\/design-assembly\/adapters\/playwright-steps\.mjs"/,
  );
  assert.match(TEMPLATE, /findStep\(page, step, WAIT_MS\)/);
  assert.match(TEMPLATE, /takeStep\(page, step, control, WAIT_MS\)/);
  // The kinds of step are named where the test says how a state is reached.
  assert.match(TEMPLATE, /\{ cell: \{ row, column \} \}/);
  // A step of no kind the test knows stops the state and is not kept as a control found absent.
  assert.match(TEMPLATE, /if \(kind === null\) return missed\(said\)/);
});
