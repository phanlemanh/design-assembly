// A rule of the decision ledger that states a size (spec 0039, slice 2): the browser test is red
// where a screen draws another one, and only there. Readings written by hand, no browser; then the
// gate's reading of the rows, and the places of a rule the measure reaches.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import {
  comparePlaces,
  measuredFailures,
  measuredLines,
  readMeasured,
} from "../templates/tools/design-assembly/measured-places.mjs";
import { readSizes, sizesOf } from "../templates/tools/design-assembly/measured-sizes.mjs";
import {
  rulePlacesAt,
  rulePlacesNotes,
  rulePlacesProblem,
} from "../templates/tools/design-assembly/rule-places.mjs";

const HEADER = "page/page-header/button";
const RULE = "header-button-size";
const heights = (of, width = 1440, more = {}) =>
  Object.entries(of).map(([address, list]) => ({
    address,
    state: "ready",
    width,
    parts: list.map((height) => ({
      surface: "page",
      chain: [{ name: "page-header", alone: false }],
      region: "main",
      kind: "button",
      height,
      width: null,
      font: 13,
      weight: 500,
      radius: 6,
      padding: [0, 10, 0, 10],
      gap: null,
      ...more,
    })),
  }));
const stated = (measures, id = RULE) => sizesOf([{ id, measures }]).sizes;
const compare = (readings, measures = `${HEADER} height=28`, said = readMeasured()) =>
  comparePlaces(readings, said, stated(measures));

test("criterion 2: the ledger says 28px, a screen draws 32px: red with the rule, the place, both sizes and the screen; at 28px it is green", () => {
  const wrong = compare(heights({ "/orders": [28], "/people": [28], "/fees": [32] }));
  assert.deepEqual(measuredFailures(wrong), [
    `${RULE}: ${HEADER} is to have height 28px, and has 32px at /fees (on a screen 1440px wide)`,
  ]);
  const right = compare(heights({ "/orders": [28], "/people": [28], "/fees": [28] }));
  assert.deepEqual(measuredFailures(right), []);
  assert.match(
    measuredLines(right, { file: "-" }).join("\n"),
    /header-button-size: page\/page-header\/button has height 28px on 3 of 3 screens/,
  );
});

test("the ledger has said which size is right: the same difference is not told a second time, and another measure still is", () => {
  const found = compare([
    ...heights({ "/a": [28] }),
    ...heights({ "/b": [32] }, 1440, { radius: 12 }),
  ]);
  assert.equal(measuredFailures(found).length, 1);
  assert.deepEqual(
    found.differ.map((one) => one.measures.map(({ measure }) => measure)),
    [["radius"]],
  );
});

test("every screen wrong alike, and a place of one screen only, are red once the ledger states the size", () => {
  assert.equal(measuredFailures(compare(heights({ "/a": [32], "/b": [32] }))).length, 1);
  assert.equal(measuredFailures(compare(heights({ "/a": [32] }))).length, 1);
});

test("two screens that draw the wrong size beside the right one are red: two sizes seen together are two things only where no row states the size", () => {
  const both = heights({ "/a": [28, 32], "/b": [28, 32], "/c": [28] });
  assert.deepEqual(comparePlaces(both).differ, []);
  assert.deepEqual(measuredFailures(compare(both)), [
    `${RULE}: ${HEADER} is to have height 28px, and has 32px at /a, /b (on a screen 1440px wide)`,
  ]);
});

test("one rule broken at two widths is one line; another size at another width is said apart", () => {
  const same = compare([...heights({ "/a": [32] }, 1440), ...heights({ "/a": [32] }, 360)]);
  assert.deepEqual(measuredFailures(same), [
    `${RULE}: ${HEADER} is to have height 28px, and has 32px at /a (on a screen 1440px, 360px wide)`,
  ]);
  const other = compare([...heights({ "/a": [32] }, 1440), ...heights({ "/a": [44] }, 360)]);
  assert.match(
    measuredFailures(other)[0],
    /32px at \/a \(on a screen 1440px wide\); 44px at \/a \(on a screen 360px wide\)$/,
  );
});

test("one pixel is no fault, and two sizes the row allows are both right", () => {
  assert.deepEqual(measuredFailures(compare(heights({ "/a": [29] }))), []);
  const two = `${HEADER} height=24|28`;
  assert.deepEqual(measuredFailures(compare(heights({ "/a": [24], "/b": [24, 28] }), two)), []);
  assert.match(
    measuredFailures(compare(heights({ "/a": [24, 32] }), two))[0],
    /is to have height 24px or 28px, and has 32px at \/a/,
  );
});

test("a screen let off or owing the change is not red, its entry is needed, and the others still are", () => {
  const readings = heights({ "/a": [32], "/b": [32] });
  const off = { place: HEADER, at: "/a", item: "NQ-F" };
  const found = compare(readings, undefined, readMeasured({ debt: [off] }));
  assert.deepEqual(found.owed, [off]);
  assert.deepEqual(found.stale, []);
  assert.match(measuredFailures(found)[0], /32px at \/b \(/);
  const all = readMeasured({ debt: [off, { ...off, at: "/b" }] });
  assert.deepEqual(measuredFailures(compare(readings, undefined, all)), []);
});

test("a size stated for what no screen was seen to draw is said and is not red", () => {
  const found = compare(heights({ "/a": [28] }), "page/empty/button height=28");
  assert.deepEqual(measuredFailures(found), []);
  assert.match(
    measuredLines(found, { file: "-" }).join("\n"),
    /cannot tell: header-button-size states height of page\/empty\/button, which was measured on no screen/,
  );
});

test("criterion 9: a ledger that states no size is compared as before", () => {
  const readings = heights({ "/a": [28], "/b": [32] });
  assert.deepEqual(comparePlaces(readings, readMeasured(), []), comparePlaces(readings));
  assert.deepEqual(measuredFailures(comparePlaces(readings)), []);
});

test("what a row states reads as places and sizes, and what does not read says why", () => {
  assert.deepEqual(
    readSizes(`${HEADER} height=28 radius=6, page/item/icon-button height=28|44 width=28`),
    {
      items: [
        { place: HEADER, sizes: { height: [28], radius: [6] } },
        { place: "page/item/icon-button", sizes: { height: [28, 44], width: [28] } },
      ],
      problem: null,
    },
  );
  const why = (text) => readSizes(text).problem;
  assert.match(why("the header button height=28"), /names no place/);
  assert.match(why("screen/page-header/button height=28"), /names no place/);
  assert.match(why(HEADER), /states no size/);
  assert.match(why(`${HEADER} tall=28`), /tall=28 is no size/);
  assert.match(why(`${HEADER} height=big`), /height=big is no size/);
  assert.match(why(`${HEADER} height=28 height=32`), /states height twice/);
  assert.match(why(`${HEADER} width=80`), /width is measured of an icon-button only/);
});

test("two rows that state one measure of one place are red: nothing says which holds", () => {
  const { problems } = sizesOf([
    { id: "a", measures: `${HEADER} height=28` },
    { id: "b", measures: `${HEADER} height=32` },
    { id: "c", measures: `${HEADER} radius=6` },
  ]);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /a and b both state height of page\/page-header\/button/);
});

// ---- the gate, on a repository --------------------------------------------------------------------

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
const SPEC = "tests/e2e/measured-places.spec.ts";
const MEASURES = `import { measurePlaces } from "../../tools/design-assembly/adapters/playwright-places.mjs";\n// decision:${RULE}\n`;
const page = (name, inside) =>
  `import { HeaderButton } from "@/components/header-button";\n\nexport function ${name}() {\n  return ${inside};\n}\n`;
const ledger = (...lines) =>
  [
    "version: 1",
    "decisions:",
    `  - id: ${RULE}`,
    "    layer: components",
    "    kind: closed",
    '    source: "a"',
    ...lines.map((line) => `    ${line}`),
    "",
  ].join("\n");
const CHECK = `check: "e2e:${SPEC}"`;
const SCOPE = 'applies_to: "HeaderButton"';
const SIZE = `measures: "${HEADER} height=28"`;
function repo(files) {
  const dir = mkdtempSync(path.join(tmpdir(), "design-assembly-measured-sizes-"));
  made.push(dir);
  const all = {
    "design/decisions.yaml": ledger(CHECK, SCOPE, SIZE),
    "design/screens.yaml": `version: 1\nscreens:\n${[
      ["orders", "/orders"],
      ["one", "/orders/:id"],
    ]
      .map(
        ([id, route]) =>
          `  - id: ${id}\n    route: ${route}\n    title: null\n    family: null\n    status: built\n    states: [ready]\n`,
      )
      .join("")}`,
    "src/screens.ts": `export const SCREENS = [\n  { path: "/orders", load: () => import("./pages/Orders") },\n  { path: "/orders/:id", load: () => import("./pages/One") },\n];\n`,
    "src/components/header-button.tsx":
      "export function HeaderButton(props) {\n  return <button {...props} />;\n}\n",
    "src/pages/Orders.tsx": page("Orders", "<HeaderButton />"),
    "src/pages/One.tsx": page("One", "<HeaderButton />"),
    "src/pages/Left.tsx": page("Left", "<HeaderButton />"),
    [SPEC]: MEASURES,
    ...files,
  };
  for (const [file, text] of Object.entries(all)) {
    if (text === null) continue;
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
  }
  return dir;
}

test("criterion 8: a place of a rule on a screen the measure opens is reached; one on no screen, or on a screen it cannot open, is not", () => {
  const [rule] = rulePlacesAt(repo({})).rules;
  assert.deepEqual(rule.places, [
    { file: "src/pages/Left.tsx", by: null },
    { file: "src/pages/One.tsx", by: null },
    { file: "src/pages/Orders.tsx", by: "measured" },
  ]);
  assert.deepEqual([rule.kept, rule.total], [1, 3]);
});

test("criterion 8: a rule that states no size is answered as before, whatever its check", () => {
  const [rule] = rulePlacesAt(repo({ "design/decisions.yaml": ledger(CHECK, SCOPE) })).rules;
  assert.equal(rule.kept, 0);
  // A size held by another test than the one that measures is not reached by measuring.
  const other = repo({
    "design/decisions.yaml": ledger('check: "test:tests/a.test.ts"', SCOPE, SIZE),
    "tests/a.test.ts": "export {};\n",
  });
  assert.equal(rulePlacesAt(other).rules[0].kept, 0);
});

test("the gate is red for a size that does not read, also where no row says where it applies", () => {
  const dir = repo({ "design/decisions.yaml": ledger(CHECK, `measures: "${HEADER} height=big"`) });
  assert.match(rulePlacesProblem(rulePlacesAt(dir)), /header-button-size: measures .*height=big/);
  assert.equal(rulePlacesProblem(rulePlacesAt(repo({}))), null);
});

test("a size no browser test measures is said by the gate and is not red", () => {
  const dir = repo({ [SPEC]: null, "design/decisions.yaml": ledger(SIZE) });
  const facts = rulePlacesAt(dir);
  assert.equal(rulePlacesProblem(facts), null);
  assert.match(
    rulePlacesNotes(facts).join("\n"),
    /header-button-size: states a size, and no browser test here measures it \(tests\/e2e\/measured-places\.spec\.ts\)/,
  );
  const held = rulePlacesNotes(rulePlacesAt(repo({})));
  assert.doesNotMatch(held.join("\n"), /states a size/);
});

test("measures is a key of a row", () => {
  assert.equal(parseLedger(ledger(CHECK, SIZE))[0].measures, `${HEADER} height=28`);
});
