// What the browser reads at each place (spec 0039, slice 1): pages served from this machine, the
// repository's own browser, through the browser adapter. The traps the trial met are here: a field
// with focus, a button whose menu is open, a box of its own around one button, a box to tick, text
// that wraps, text kept for a screen reader. Then the walk over addresses and states, and the whole
// test as a repository runs it. Nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath, URL } from "node:url";

import { adapter as browser } from "../templates/tools/design-assembly/adapters/playwright.mjs";
import { readPlaces } from "../templates/tools/design-assembly/adapters/playwright-read-places.mjs";
import { walkPlaces } from "../templates/tools/design-assembly/adapters/playwright-places.mjs";
import {
  comparePlaces,
  differWords,
  measuredFailures,
  stopsOf,
} from "../templates/tools/design-assembly/measured-places.mjs";
import { sizesOf } from "../templates/tools/design-assembly/measured-sizes.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(PLUGIN, "../..", "package.json"));

const STYLE = `*{box-sizing:border-box} body{margin:0;font:16px/20px sans-serif}
button{border:0;margin:0;padding:0 10px;height:28px;font:500 13px/16px sans-serif;border-radius:6px}
button.big{height:32px} button.icon{width:28px;padding:0} button:hover{height:60px}
input[type=text]{height:32px} input[type=text]:focus{height:50px}
button[aria-expanded=true]{height:70px} .sr{position:absolute;width:1px;height:1px;overflow:hidden}
.target{display:inline-grid;padding:8px} .wrap{width:60px;height:auto} .flex{display:inline-flex;gap:6px}`;
const page = (body) =>
  `<!doctype html><html lang="en"><head><title>t</title><style>${STYLE}</style></head><body>${body}</body></html>`;
const header = (button) =>
  page(
    `<div data-slot="shell"><main><div data-slot="page-header"><h1>Sample</h1><div data-slot="header-action">${button}</div></div></main></div>`,
  );
const ICON = '<svg width="10" height="10" aria-hidden="true"></svg>';
const PAGES = {
  "/orders": header("<button>Add</button>"),
  "/people": header("<button>Invite</button>"),
  "/fees": header('<button class="big">Add</button>'),
  // The pointer lands on the first button and the field takes focus as the page opens.
  "/held": page(
    `<main><button id="first">Save</button><input type="text" aria-label="Name" autofocus>
     <button aria-haspopup="menu" aria-expanded="true">Sort</button></main>`,
  ),
  "/kinds": page(
    `<main><section data-slot="card"><h2>Card</h2>
     <span data-slot="touch-target" class="target"><button class="icon" aria-label="More">${ICON}</button></span>
     <button class="icon"><span class="sr">Close</span>${ICON}</button>
     <button class="wrap">A long label that wraps</button>
     <button class="flex">${ICON}Add</button>
     <input type="checkbox" aria-label="Pick"><button hidden>No</button>
     <div aria-hidden="true"><button>Behind</button></div></section></main>`,
  ),
  "/surfaces": page(
    `<header><button>Menu</button></header><main><button>Plain</button>
     <div role="dialog" aria-label="Sheet"><div data-slot="record-panel"><button>Edit</button></div><button>Close</button></div></main>`,
  ),
  // Joined buttons: the corners between them are square. Then square buttons that stand apart.
  "/joined": page(
    `<main><div data-slot="group" style="display:flex"><button style="border-radius:6px 0 0 6px">First</button>
     <button style="border-radius:0">Middle</button><button style="border-radius:0 6px 6px 0">Last</button></div>
     <div data-slot="group" style="display:flex;flex-direction:column"><button style="border-radius:6px 6px 0 0">Top</button>
     <button style="border-radius:0;margin-top:-1px">Under</button></div>
     <div data-slot="apart" style="display:flex;gap:8px"><button style="border-radius:0">Square</button><button>Round</button></div></main>`,
  ),
  "/steps": page(
    `<main data-slot="page"><div data-slot="bar"><button onclick="document.getElementById('more').hidden=false">Open</button><i>x</i></div>
     <div id="more" data-slot="more" hidden>here<button class="big">Send</button></div></main>`,
  ),
};

let server;
let base;
let launched;
before(async () => {
  server = createServer((request, response) => {
    const at = new URL(request.url, "http://x").pathname;
    if (at === "/moved") {
      response.writeHead(302, { location: "/orders" });
      return response.end();
    }
    const body = PAGES[at];
    response.writeHead(body ? 200 : 404, { "content-type": "text/html; charset=utf-8" });
    return response.end(body ?? "");
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}`;
  launched = await browser.launch(require);
});
after(async () => {
  await launched?.close();
  await new Promise((done) => server.close(done));
});
async function withPage(use) {
  const context = await launched.newContext({
    baseURL: base,
    viewport: { width: 800, height: 600 },
  });
  const tab = await context.newPage();
  const found = await use(tab);
  await context.close();
  return found;
}
const read = (route, before = async () => {}) =>
  withPage(async (tab) => {
    await tab.goto(route);
    await before(tab);
    return readPlaces(tab);
  });
const named = (parts, name) => parts.find((part) => part.name === name);

test("criterion 5: a field with focus and a button under the pointer are read in their own shape, and a button whose menu is open is not read", async () => {
  const parts = await read("/held", (tab) => tab.hover("#first"));
  assert.equal(named(parts, "Name").height, 32);
  assert.equal(named(parts, "Save").height, 28);
  assert.equal(named(parts, "Sort"), undefined);
});

test("each kind is told, with the measures that say something of it and no others", async () => {
  const parts = await read("/kinds");
  const more = named(parts, "More");
  assert.equal(more.kind, "icon-button");
  assert.deepEqual([more.width, more.height, more.font, more.gap], [28, 28, null, null]);
  assert.deepEqual(more.chain, [
    { name: "touch-target", alone: true },
    { name: "card", alone: false },
  ]);
  // Words for a screen reader do not make it a button with words.
  assert.equal(named(parts, "Close").kind, "icon-button");
  const wraps = named(parts, "A long label that wraps");
  assert.equal(wraps.kind, "button");
  assert.equal(wraps.height, null);
  assert.equal(named(parts, "Add").gap, 6);
  const pick = named(parts, "Pick");
  assert.deepEqual([pick.kind, pick.font, pick.weight], ["checkbox", null, null]);
  assert.equal(named(parts, "Card").kind, "h2");
  // Not drawn, or hidden from a person's tools: not there.
  assert.equal(named(parts, "No"), undefined);
  assert.equal(named(parts, "Behind"), undefined);
});

test("buttons joined in a group are read by their outer corners, and one with none is not asked for its corners", async () => {
  const parts = await read("/joined");
  const corner = (name) => named(parts, name).radius;
  assert.deepEqual(["First", "Middle", "Last"].map(corner), [6, null, 6]);
  assert.deepEqual(["Top", "Under"].map(corner), [6, null]);
  // A square button that touches nothing is square by its own shape.
  assert.deepEqual(["Square", "Round"].map(corner), [0, 6]);
});

test("the surface is the nearest record or layer, and the frame around the page names no place", async () => {
  const parts = await read("/surfaces");
  const at = (name) => [named(parts, name).surface, named(parts, name).region];
  assert.deepEqual(at("Menu"), ["page", "header"]);
  assert.deepEqual(at("Plain"), ["page", "main"]);
  assert.deepEqual(at("Edit"), ["record", "dialog"]);
  assert.deepEqual(at("Close"), ["layer", "dialog"]);
  const framed = await read("/orders");
  assert.deepEqual(
    named(framed, "Add").chain.map((block) => block.name),
    ["header-action", "page-header"],
  );
});

test("criterion 7: every address and state is opened at every width, and what does not open is named with why", async () => {
  const { stops } = stopsOf(
    [
      { id: "orders", route: "/orders" },
      { id: "company", route: "/company", addresses: ["/people", "/fees"] },
      { id: "moved", route: "/moved" },
      { id: "gone", route: "/gone" },
    ],
    [
      { title: "/steps open", url: "/steps?a=1", steps: [{ press: "Open" }], shows: "here" },
      { title: "/steps own", url: "/steps", open: (tab) => tab.goto("/steps") },
      { title: "/steps lost", url: "/steps", steps: [{ nothing: "known" }] },
    ],
  );
  const { readings, missed } = await withPage((tab) => walkPlaces(tab, stops, [1440, 360]));
  assert.deepEqual(
    readings.map((one) => `${one.address} ${one.state} ${one.width}`),
    [
      "/steps open",
      "/steps own",
      "/orders as it opens",
      "/people as it opens",
      "/fees as it opens",
    ].flatMap((one) => [`${one} 1440`, `${one} 360`]),
  );
  assert.equal(readings[0].parts.length, 2);
  assert.deepEqual(
    missed.map((one) => `${one.at}: ${one.why.slice(0, 39)}`),
    [
      '/steps: at 1440px, the step {"nothing":"known"}',
      "/moved: at 1440px, it opens /orders instead",
      "/gone: at 1440px, it answers 404",
    ],
  );
  // Criterion 1, drawn: the header's button of one screen is taller than the others'.
  const [found, ...others] = comparePlaces(readings).differ;
  assert.deepEqual(others, []);
  assert.equal(
    differWords(found),
    "page/page-header/button: height 28px at /orders, /people, 32px at /fees (on a screen 1440px, 360px wide)",
  );
  // Slice 2, criterion 2, drawn: red once a row of the ledger states the size, and for that screen.
  const { sizes } = sizesOf([{ id: "header", measures: "page/page-header/button height=28" }]);
  const held = comparePlaces(readings, undefined, sizes);
  assert.deepEqual(held.differ, []);
  assert.deepEqual(measuredFailures(held), [
    "header: page/page-header/button is to have height 28px, and has 32px at /fees (on a screen 1440px, 360px wide)",
  ]);
});

test("the browser test a repository is given calls the measure with its own list of states", () => {
  const text = readFileSync(
    path.join(PLUGIN, "templates/owned/measured-places.spec.ts.template"),
    "utf8",
  );
  assert.match(text, /measurePlaces\(page, ROUTES\)/);
  assert.match(text, /adapters\/playwright-places\.mjs/);
});
