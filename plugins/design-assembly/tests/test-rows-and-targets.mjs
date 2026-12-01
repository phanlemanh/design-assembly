// Tables, rows and the size of what a person presses (item 18.2; limits target-size-height-only,
// row-actions-first-row-only and table-rows-partially-held). The browser test of the pages measures
// each control's box in both directions and the controls of every row of every table; the rows of
// the decision ledger for column widths and table density are held in tests/test-columns.mjs. Pages served from this machine, the repository's own browser, through the
// browser adapter; nothing calls a model or the network.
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
  rowControlsOutside,
  smallTargets,
} from "../templates/tools/design-assembly/adapters/playwright-targets.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(PLUGIN, "../..");
const require = createRequire(path.join(ROOT, "package.json"));
const PAGES_TEMPLATE = path.join(PLUGIN, "templates/owned/templates.spec.ts.template");

const page = (style, body) =>
  `<!doctype html><html lang="en"><head><title>t</title><style>body{margin:0;font:16px sans-serif}button{border:0;padding:0;margin:0}${style}</style></head><body><main><h1>Sample</h1>${body}</main></body></html>`;
const PAGES = {
  // Every control reaches 24px both ways; a link inside a sentence is not a target of its own.
  "/fine": page(
    ".big{width:32px;height:32px}",
    '<button class="big">A</button> <button class="big">B</button><p>Read <a href="#x">more</a> here.</p>',
  ),
  // Tall enough and too narrow: what a check of the height alone lets through.
  "/narrow": page(
    ".narrow{width:16px;height:40px} .big{width:32px;height:32px;margin-left:2px}",
    '<button class="narrow" aria-label="Narrow">N</button><button class="big">B</button>',
  ),
  // Small, with room around it: no other target within 12px, so its spacing makes up for it.
  "/alone": page(
    ".small{width:16px;height:16px;margin:40px}",
    '<button class="small" aria-label="Alone">x</button><button class="small" aria-label="Far">y</button>',
  ),
  // Two small controls side by side: the circles around them meet.
  "/close": page(
    ".small{width:16px;height:16px;margin-right:4px}",
    '<button class="small" aria-label="Left">x</button><button class="small" aria-label="Right">y</button>',
  ),
  // A link drawn for a screen reader only, next to a link of the page; a box ticked through a
  // label wide enough, with a link close by.
  "/hidden-and-labelled": page(
    ".sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)} nav a{display:inline-block;padding:8px} label{display:inline-flex;gap:8px;padding:8px;align-items:center} input{width:16px;height:16px;margin:0}",
    '<nav><a class="sr" href="#main">Skip to content</a><a href="#home">Home</a></nav><label><input type="checkbox">Pick this row</label><a href="#x" style="display:inline-block;padding:8px">Next</a>',
  ),
  // A wide table whose link in a column scrolls with the data, and whose buttons stay in place.
  "/rows-with-link": page(
    "table{border-collapse:collapse} td{padding:4px;white-space:nowrap} .wide{width:1200px} .pin{position:sticky;right:0;background:#fff} button{width:32px;height:32px}",
    '<div style="overflow-x:auto"><table><tbody>' +
      '<tr><td><div class="wide"><a href="#one" style="margin-left:900px">Open first</a></div></td><td class="pin"><button aria-label="Actions for first">⋯</button></td></tr>' +
      "</tbody></table></div>",
  ),
  // A table wider than the window: the column of actions stays in place on the first row only.
  "/rows": page(
    "table{border-collapse:collapse} td{padding:4px;white-space:nowrap} .wide{width:1200px} .pin{position:sticky;right:0;background:#fff} button{width:32px;height:32px}",
    '<div style="overflow-x:auto"><table><tbody>' +
      '<tr><td><div class="wide">First</div></td><td class="pin"><button aria-label="Actions for first">⋯</button></td></tr>' +
      '<tr><td><div class="wide">Second</div></td><td><button aria-label="Actions for second">⋯</button></td></tr>' +
      "</tbody></table></div>",
  ),
  // The same table with the column of actions in place on every row.
  "/rows-fine": page(
    "table{border-collapse:collapse} td{padding:4px;white-space:nowrap} .wide{width:1200px} .pin{position:sticky;right:0;background:#fff} button{width:32px;height:32px}",
    '<div style="overflow-x:auto"><table><tbody>' +
      '<tr><td><div class="wide">First</div></td><td class="pin"><button aria-label="Actions for first">⋯</button></td></tr>' +
      '<tr><td><div class="wide">Second</div></td><td class="pin"><button aria-label="Actions for second">⋯</button></td></tr>' +
      "</tbody></table></div>",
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

async function opened(route, width, measure) {
  const context = await launched.newContext({ viewport: { width, height: 600 } });
  const tab = await context.newPage();
  await tab.goto(`${base}${route}`);
  const found = await measure(tab);
  await context.close();
  return found;
}

test("a control at least 24px both ways passes, and a link inside a sentence is not measured", async () => {
  assert.deepEqual(await opened("/fine", 800, (tab) => smallTargets(tab, 24)), []);
});

test("a control tall enough and too narrow is found, with its width and its height", async () => {
  const found = await opened("/narrow", 800, (tab) => smallTargets(tab, 24));
  assert.deepEqual(found, ["«Narrow» is 16×40px, below 24×24px, with another target too close"]);
});

test("a small control with room around it passes by its spacing, as WCAG 2.5.8 allows", async () => {
  assert.deepEqual(await opened("/alone", 800, (tab) => smallTargets(tab, 24)), []);
  // Two small controls close together are both found.
  const found = await opened("/close", 800, (tab) => smallTargets(tab, 24));
  assert.deepEqual(found, [
    "«Left» is 16×16px, below 24×24px, with another target too close",
    "«Right» is 16×16px, below 24×24px, with another target too close",
  ]);
});

test("a control drawn for a screen reader only is not a target, and a box ticked through its label is measured by the label", async () => {
  assert.deepEqual(await opened("/hidden-and-labelled", 800, (tab) => smallTargets(tab, 24)), []);
});

test("a link in a column that scrolls with the data is not a row's action", async () => {
  assert.deepEqual(await opened("/rows-with-link", 400, (tab) => rowControlsOutside(tab, 400)), []);
});

test("every row's controls are measured, not the first row's only", async () => {
  const found = await opened("/rows", 400, (tab) => rowControlsOutside(tab, 400));
  assert.deepEqual(found, ["row 2 of table 1: «Actions for second» is outside a 400px window"]);
  assert.deepEqual(await opened("/rows-fine", 400, (tab) => rowControlsOutside(tab, 400)), []);
});

test("the browser test of the pages measures targets both ways and the controls of every row", () => {
  const text = readFileSync(PAGES_TEMPLATE, "utf8");
  assert.match(
    text,
    /from "\.\.\/\.\.\/tools\/design-assembly\/adapters\/playwright-targets\.mjs"/,
  );
  assert.match(text, /await smallTargets\(page, target\)/);
  assert.match(text, /await rowControlsOutside\(page, width\)/);
  assert.doesNotMatch(text, /locator\("table tbody tr"\)\.first\(\)/);
});
