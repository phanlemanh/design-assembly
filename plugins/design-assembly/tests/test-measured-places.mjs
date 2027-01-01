// What one place measures on every screen, compared (spec 0039, slice 1): readings written by hand,
// no browser. The numbers of the four causes the trial on a real repository found are here as they
// were measured, beside what must not be told: one pixel, a box with no letters, a wrapper.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  comparePlaces,
  differWords,
  measuredLines,
  readMeasured,
  stopsOf,
} from "../templates/tools/design-assembly/measured-places.mjs";

const part = (values = {}) => ({
  surface: "page",
  chain: [{ name: "page-header", alone: false }],
  region: "main",
  kind: "button",
  height: 28,
  width: null,
  font: 13,
  weight: 500,
  radius: 6,
  padding: [0, 10, 0, 10],
  gap: null,
  ...values,
});
// One reading an address and width: { "/a": [28], "/b": [28, 32] } at 1440.
const heights = (of, width = 1440, more = {}) =>
  Object.entries(of).map(([address, list]) => ({
    address,
    state: "ready",
    width,
    parts: list.map((height) => part({ height, ...more })),
  }));
const places = (found) => found.differ.map((one) => one.place);
const HEADER = "page/page-header/button";

test("criterion 1: one button of three screens 32px high where the others are 28px is one line, with the place, both sizes and the screens", () => {
  const found = comparePlaces(heights({ "/orders": [28], "/people": [28], "/fees": [32] }));
  assert.equal(found.compared, 1);
  assert.deepEqual(places(found), [HEADER]);
  assert.equal(
    differWords(found.differ[0]),
    `${HEADER}: height 28px at /orders, /people, 32px at /fees (on a screen 1440px wide)`,
  );
});

test("criterion 4: one pixel is no difference, two pixels are", () => {
  assert.deepEqual(places(comparePlaces(heights({ "/a": [28], "/b": [29] }))), []);
  assert.deepEqual(places(comparePlaces(heights({ "/a": [28], "/b": [30] }))), [HEADER]);
  const padded = (side) => [
    { address: "/a", width: 1440, parts: [part()] },
    { address: "/b", width: 1440, parts: [part({ padding: [0, side, 0, 10] })] },
  ];
  assert.deepEqual(places(comparePlaces(padded(11))), []);
  assert.deepEqual(places(comparePlaces(padded(12))), [HEADER]);
});

test("criterion 6: a place that differs at three widths and in four measures is one line", () => {
  const big = { font: 15, radius: 8, padding: [0, 12, 0, 12] };
  const found = comparePlaces(
    [1440, 1024, 360].flatMap((width) => [
      ...heights({ "/a": [28], "/b": [28] }, width),
      ...heights({ "/c": [32] }, width, big),
    ]),
  );
  assert.equal(found.differ.length, 1);
  assert.equal(
    differWords(found.differ[0]),
    `${HEADER}: height 28px at /a, /b, 32px at /c (on a screen 1440px, 1024px, 360px wide); also font, radius, padding`,
  );
});

test("sizes that differ otherwise at another width are said apart, on the same line", () => {
  const found = comparePlaces([
    ...heights({ "/people": [28], "/fees": [32] }, 1440),
    ...heights({ "/people": [44], "/fees": [32] }, 360),
  ]);
  assert.equal(
    differWords(found.differ[0]),
    `${HEADER}: height 28px at /people, 32px at /fees (on a screen 1440px wide); 32px at /fees, 44px at /people (on a screen 360px wide)`,
  );
});

test("one screen showing a size the others do not have beside the one they do is a difference", () => {
  const found = comparePlaces(heights({ "/a": [32], "/b": [28, 32], "/c": [32] }));
  assert.match(differWords(found.differ[0]), /28px at \/b, 32px at \/a, \/b, \/c/);
});

// Two kinds of thing in one block, as the trial met them: the titles of a table's columns and the
// button of its filter. Only the screens whose filter is set draw the button.
const TITLES = { chain: [{ name: "sheet-header", alone: false }] };

test("two sizes drawn together in one state on two screens are two things at the place, and no difference", () => {
  const filtered = heights(
    { "/people": [24, 28], "/stock": [24, 28], "/sent": [24] },
    1440,
    TITLES,
  );
  assert.deepEqual(places(comparePlaces(filtered)), []);
  // Seen together at one width, they are two things at every width.
  const narrow = heights({ "/people": [24, 28], "/sent": [24] }, 360, TITLES);
  assert.deepEqual(places(comparePlaces([...filtered, ...narrow])), []);
  // A screen that draws only the second of the two is not told either.
  const second = heights({ "/fees": [28] }, 1440, TITLES);
  assert.deepEqual(places(comparePlaces([...filtered, ...second])), []);
});

test("a third size beside two things of one place is still told, and so is each measure of its own", () => {
  const two = heights({ "/people": [24, 28], "/stock": [24, 28] }, 1440, TITLES);
  const third = comparePlaces([...two, ...heights({ "/fees": [24, 32] }, 1440, TITLES)]);
  assert.match(
    differWords(third.differ[0]),
    /24px at \/fees, \/people, \/stock, 28px at \/people, \/stock, 32px at \/fees/,
  );
  const rounder = heights({ "/fees": [24] }, 1440, { ...TITLES, radius: 12 });
  assert.match(differWords(comparePlaces([...two, ...rounder]).differ[0]), /button: radius 6px/);
});

test("sizes of one place in two states of a screen, and sizes together on one screen only, are still a difference", () => {
  // The empty and the failed state of one screen, never on the page together: a fault of the trial.
  const empty = { chain: [{ name: "empty", alone: false }] };
  const states = [
    ...heights({ "/contacts": [28], "/people": [28] }, 1440, empty),
    ...heights({ "/contacts": [32], "/people": [32], "/orders": [32] }, 1440, empty),
  ];
  assert.deepEqual(places(comparePlaces(states)), ["page/empty/button"]);
  const once = heights({ "/people": [24, 28], "/sent": [24] }, 1440, TITLES);
  assert.deepEqual(places(comparePlaces(once)), ["page/sheet-header/button"]);
  // The same screen read at two widths is one screen.
  const again = heights({ "/people": [24, 28], "/sent": [24] }, 360, TITLES);
  assert.deepEqual(places(comparePlaces([...once, ...again])), ["page/sheet-header/button"]);
});

test("an entry let off for a size that is no difference any more is said to be needed no longer", () => {
  const readings = heights(
    { "/people": [24, 28], "/stock": [24, 28], "/sent": [24] },
    1440,
    TITLES,
  );
  const off = { place: "page/sheet-header/button", at: "/sent", why: "no filter here" };
  assert.deepEqual(comparePlaces(readings, readMeasured({ except: [off] })).stale, [off]);
});

test("what is told does not hang on the order the screens are read in", () => {
  const readings = heights({ "/a": [29], "/b": [28], "/c": [30] });
  assert.deepEqual(places(comparePlaces(readings)), [HEADER]);
  assert.deepEqual(places(comparePlaces([...readings].reverse())), [HEADER]);
});

test("the same size in any order, two states of one address, and two widths are never set against each other", () => {
  assert.deepEqual(places(comparePlaces(heights({ "/a": [28, 32], "/b": [32, 28] }))), []);
  const states = [...heights({ "/a": [28] }), ...heights({ "/a": [32] })];
  assert.deepEqual(places(comparePlaces(states)), []);
  const widths = [...heights({ "/a": [28] }, 1440), ...heights({ "/b": [44] }, 360)];
  assert.deepEqual(places(comparePlaces(widths)), []);
  assert.equal(comparePlaces(widths).single, 1);
});

test("criterion 5: a wrapper of one element names no place, and the block around it does, on every screen alike", () => {
  const inside = (alone, height) =>
    part({
      height,
      chain: [
        { name: "touch-target", alone },
        { name: "item", alone: false },
      ],
    });
  const bare = (height) => part({ height, chain: [{ name: "item", alone: false }] });
  const read = (one, two) =>
    comparePlaces([
      { address: "/a", width: 360, parts: [one] },
      { address: "/b", width: 360, parts: [two] },
    ]);
  assert.deepEqual(places(read(inside(true, 44), bare(28))), ["page/item/button"]);
  // A block that holds two things on any screen is a place on every screen.
  const both = comparePlaces([
    { address: "/a", width: 360, parts: [inside(true, 44)] },
    { address: "/b", width: 360, parts: [inside(false, 28), inside(false, 28)] },
  ]);
  assert.deepEqual(places(both), ["page/touch-target/button"]);
});

test("criterion 5: a wrapper put around a whole group somewhere is still a wrapper: the group names the place, and both causes stay told", () => {
  // As it was on the newer code of the trial: one box for the thumb around one button on most
  // screens, and around three joined buttons on one. Every button of those has the group nearer.
  const target = (alone) => ({ name: "touch-target", alone });
  const grouped = part({
    chain: [
      { name: "button-group", alone: false },
      target(false),
      { name: "toolbar", alone: false },
    ],
  });
  const button = (outer, height, wrapped) =>
    part({
      height,
      chain: [...(wrapped ? [target(true)] : []), { name: outer, alone: false }],
    });
  const found = comparePlaces([
    { address: "/stock", width: 360, parts: [grouped, grouped, button("empty", 32, false)] },
    { address: "/contacts", width: 360, parts: [button("empty", 28, true)] },
    { address: "/people", width: 360, parts: [button("item", 44, false)] },
    { address: "/fees", width: 360, parts: [button("item", 28, true)] },
  ]);
  assert.deepEqual(places(found), ["page/empty/button", "page/item/button"]);
});

test("criterion 5: what has no value for a measure is not asked of it: a box to tick has no letters", () => {
  const tick = (font) => part({ kind: "checkbox", font, weight: font && 400 });
  const found = comparePlaces([
    { address: "/a", width: 360, parts: [tick(null)] },
    { address: "/b", width: 360, parts: [tick(13)] },
    { address: "/c", width: 360, parts: [tick(null)] },
  ]);
  assert.deepEqual(found.differ, []);
});

test("another kind, another surface and another block are other places; with no named block, the region is the place", () => {
  const at = (address, values) => ({ address, width: 1440, parts: [part(values)] });
  const found = comparePlaces([
    at("/a", {}),
    at("/b", { kind: "icon-button", height: 40 }),
    at("/c", { surface: "layer", height: 41 }),
    at("/d", { chain: [{ name: "item", alone: false }], height: 42 }),
    at("/e", { chain: [], region: "header", height: 43 }),
    at("/f", { chain: [], region: "header", height: 50 }),
  ]);
  assert.deepEqual(places(found), ["page/header/button"]);
  assert.equal(found.single, 4);
});

const said = (measured) => readMeasured(measured);

test("criterion 3: a screen meant to differ, or owing the change, is let off with its words, and the rest is still compared", () => {
  const readings = heights({ "/a": [28], "/b": [28], "/c": [32] });
  const off = { place: HEADER, at: "/c", why: "a page of its own" };
  const found = comparePlaces(readings, said({ except: [off] }));
  assert.deepEqual(found.differ, []);
  assert.deepEqual(found.let_off, [off]);
  const owed = { place: HEADER, at: "/c", item: "NQ-F" };
  assert.deepEqual(comparePlaces(readings, said({ debt: [owed] })).owed, [owed]);
  // Another screen that departs is told all the same.
  const more = comparePlaces([...readings, ...heights({ "/d": [36] })], said({ except: [off] }));
  assert.match(differWords(more.differ[0]), /28px at \/a, \/b, 36px at \/d/);
  // Let off at one width, and told at the others.
  const narrow = { ...off, widths: [360] };
  const both = [...readings, ...heights({ "/a": [28], "/c": [44] }, 360)];
  assert.match(
    differWords(comparePlaces(both, said({ except: [narrow] })).differ[0]),
    /32px at \/c \(on a screen 1440px wide\)$/,
  );
});

test("criterion 3: an entry nothing needs is said to be, and one that was not measured is told apart", () => {
  const entry = (at) => ({ place: HEADER, at, why: "a" });
  const found = comparePlaces(
    heights({ "/a": [28], "/b": [28] }),
    said({ except: [entry("/b"), entry("/gone")] }),
  );
  assert.deepEqual(found.stale, [entry("/b")]);
  assert.deepEqual(found.unseen, [entry("/gone")]);
  const lines = measuredLines(found, { file: "design/rule-places.json" }).join("\n");
  assert.match(lines, /no longer needed: page\/page-header\/button at \/b in design\/rule-places/);
  assert.match(lines, /cannot tell: page\/page-header\/button at \/gone/);
});

test("criterion 3: no reason, no item, no place, a width that is none and a place named twice do not read", () => {
  const wrong = (measured) => readMeasured(measured).problems.join("; ");
  const at = { place: HEADER, at: "/c" };
  assert.match(wrong({ except: [{ ...at, why: " " }] }), /has no reason \(why\)/);
  assert.match(wrong({ debt: [at] }), /has no item of work that pays it/);
  assert.match(wrong({ except: [{ at: "/c", why: "a" }] }), /names no place/);
  assert.match(wrong({ except: [{ place: HEADER, why: "a" }] }), /names no address/);
  assert.match(wrong({ except: [{ ...at, widths: ["narrow"], why: "a" }] }), /widths is not/);
  assert.match(
    wrong({ except: [{ ...at, why: "a" }], debt: [{ ...at, widths: [360], item: "b" }] }),
    /twice/,
  );
  assert.match(wrong({ excepted: [] }), /unknown key excepted/);
  assert.match(wrong([]), /is not a list of places/);
  assert.equal(
    wrong({
      except: [
        { ...at, widths: [360], why: "a" },
        { ...at, widths: [1440], why: "b" },
      ],
    }),
    "",
  );
  assert.equal(wrong(undefined), "");
});

test("the four causes of the trial: three told in the older code, two in the newer", () => {
  const block = (name, kind = "button") => ({ chain: [{ name, alone: false }], kind });
  const item = block("item", "icon-button");
  const older = comparePlaces(
    [1440, 360].flatMap((width) => [
      ...heights({ "/orders": [28], "/sent": [32], "/people": [32], "/fees": [32] }, width),
      ...heights({ "/people": [width === 360 ? 44 : 28], "/fees": [32] }, width, item),
      ...heights({ "/orders": [32], "/contacts": [28, 32] }, width, block("empty")),
    ]),
  );
  assert.deepEqual(places(older), ["page/empty/button", "page/item/icon-button", HEADER]);
  const newer = comparePlaces(
    [1440, 1024, 360].flatMap((width) => [
      ...heights({ "/orders": [28], "/sent": [28], "/people": [28], "/fees": [28] }, width),
      ...heights({ "/people": [width === 1440 ? 28 : 44], "/fees": [28] }, width, item),
      ...heights({ "/orders": [32], "/contacts": [28, 32] }, width, block("empty")),
    ]),
  );
  assert.deepEqual(places(newer), ["page/empty/button", "page/item/icon-button"]);
});

// ---- which screens, addresses and states ----------------------------------------------------------

const screen = (values) => ({ id: "a", route: "/a", states: [], addresses: [], ...values });
const at = (list) => list.map((one) => `${one.address ?? one.at} ${one.state}`);

test("criterion 7: every address the ledger lists for a screen is opened, by the steps the repository gives or as it first shows", () => {
  const { stops, missed } = stopsOf(
    [screen({ id: "company", route: "/company", addresses: ["/company/people", "/company/fees"] })],
    [{ title: "/company/people ready", url: "/company/people?scenario=x", steps: [], shows: "P" }],
  );
  assert.deepEqual(at(stops), ["/company/people ready", "/company/fees as it opens"]);
  assert.equal(stops[1].listed, true);
  assert.deepEqual(missed, []);
});

test("criterion 7: a state nothing says how to reach, and a route with a part to fill in, are named with why", () => {
  const { stops, missed } = stopsOf(
    [
      screen({ states: ["ready", "empty", "error"] }),
      screen({ id: "b", route: "/b", states: ["ready", "empty"] }),
      screen({ id: "c", route: "/orders/:id" }),
      screen({ id: "d", route: "/orders/[id]", addresses: ["/orders/1"] }),
    ],
    [
      { title: "/a ready", url: "/a" },
      { title: "/a empty", url: "/a?scenario=empty" },
    ],
  );
  assert.deepEqual(at(stops), ["/a ready", "/a empty", "/b as it opens", "/orders/1 as it opens"]);
  assert.deepEqual(at(missed), ["/a error", "/b empty", "/orders/:id as it opens"]);
  assert.match(missed[2].why, /addresses of the screen c/);
  const lines = measuredLines(comparePlaces([]), {
    reached: { measured: 4, listed: 7 },
    missed,
  });
  assert.equal(lines[1], "measured 4 of 7 states of the screens");
  assert.equal(lines[2], "not measured: /a, error: nothing says how this state is reached");
});
