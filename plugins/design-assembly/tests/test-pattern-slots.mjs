// The machine-read part of a template's page (spec 0021, criterion 10): the modes a template opens
// in and its named slots. `page-layouts` reads them: a screen that builds a part outside the slots
// fails, and so does a row of the structure ledger that opens a template in a mode it does not
// declare, or names a slot it does not have. A page without the part is read as before.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

import { readStructure } from "../templates/tools/design-assembly/screen-ledger.mjs";
import {
  kindsProblem,
  readKinds,
  readPages,
  screenParts,
} from "../templates/tools/design-assembly/screens.mjs";

const PART = 'khuon:\n  ten: RecordPanel\n  nhap: "@/components/record-panel"\n';
const MACHINE_READ = [
  "  modes: [read, edit]",
  "  slots:",
  "    - name: header",
  "      place: top",
  '      files: ["src/records/RecordHeader.tsx"]',
  "    - name: body",
  "      place: main",
  "      files:",
  '        - "src/records/*Fields.tsx"',
  "",
].join("\n");

// A page of the kind `record`, with or without the machine-read part.
const page = (part = MACHINE_READ) =>
  [
    "---",
    "nhom: record",
    "doi_tuong: A screen that shows one record and lets a person change it.",
    PART + part,
    'nhan_dien: ["src/records/*Screen.tsx"]',
    "mau_dang_chay:",
    "  tep: src/records/OrderScreen.tsx",
    "khe_bat_buoc: []",
    "cam_ngoai_khuon: []",
    "ngoai_le: []",
    "nhan_viec: Read one order, then change it",
    "---",
    "",
    "## Main task",
    "",
  ].join("\n");

const REGISTRY =
  'export const SCREENS = [\n  { path: "/order", load: () => import("@/records/OrderScreen").then((m) => m.Page), states: [] },\n];\n';

// The screen's file, loading the parts named here by a path of its own folder.
const screenSource = (...parts) =>
  [
    'import { RecordPanel } from "@/components/record-panel";',
    'import { LABELS } from "@/lib/labels";',
    ...parts.map((part) => `import { ${part} } from "./${part}";`),
    "",
    "export function Page() {",
    "  return <RecordPanel title={LABELS.title} />;",
    "}",
    "",
  ].join("\n");

const sourcesWith = (...parts) => ({
  "src/records/OrderScreen.tsx": screenSource(...parts),
  "src/components/record-panel.tsx": "export const RecordPanel = () => null;\n",
  "src/lib/labels.ts": "export const LABELS = { title: 'x' };\n",
  ...Object.fromEntries(parts.map((part) => [`src/records/${part}.tsx`, "export {};\n"])),
});

const PAGES = { "design/patterns/record.md": page() };
const row = (change = {}) => ({
  entity: "order",
  task: "edit",
  surface: "panel",
  mode: "edit",
  pattern: "record",
  ...change,
});
const structure = (...rows) => ({ file: "design/structure.yaml", rows, faults: [] });

test("a page's machine-read part gives the template's modes and its slots", () => {
  const [kind] = readKinds(PAGES);
  assert.deepEqual(kind.modes, ["read", "edit"]);
  assert.deepEqual(
    kind.slots.map((slot) => [slot.name, slot.place, slot.files]),
    [
      ["header", "top", ["src/records/RecordHeader.tsx"]],
      ["body", "main", ["src/records/*Fields.tsx"]],
    ],
  );
  const [old] = readKinds({ "design/patterns/record.md": page("") });
  assert.equal(old.modes, null);
  assert.equal(old.slots, null);
});

test("the parts of a screen are the drawing files it loads from its own folder", () => {
  const sources = sourcesWith("RecordHeader", "OrderFields");
  assert.deepEqual(screenParts("src/records/OrderScreen.tsx", sources), [
    "src/records/OrderFields.tsx",
    "src/records/RecordHeader.tsx",
  ]);
});

test("a screen whose parts each fill a slot holds", () => {
  const sources = sourcesWith("RecordHeader", "OrderFields");
  assert.equal(kindsProblem(PAGES, REGISTRY, sources), null);
});

test("a part built outside the template's slots fails, naming the screen and the template", () => {
  const sources = sourcesWith("RecordHeader", "OrderFields", "PriceChart");
  assert.match(
    kindsProblem(PAGES, REGISTRY, sources),
    /\/order \(src\/records\/OrderScreen\.tsx\) builds src\/records\/PriceChart\.tsx outside the slots of the template record \(design\/patterns\/record\.md\)/,
  );
});

test("a page without the machine-read part reads every screen as before", () => {
  const sources = sourcesWith("RecordHeader", "OrderFields", "PriceChart");
  const old = { "design/patterns/record.md": page("") };
  assert.equal(kindsProblem(old, REGISTRY, sources), null);
  const rows = structure(row({ mode: "draft", pattern: "record#footer" }));
  assert.equal(kindsProblem(old, REGISTRY, sources, undefined, null, rows), null);
});

test("a structure row in a mode the template does not declare fails, naming the row and the template", () => {
  const sources = sourcesWith("RecordHeader");
  assert.equal(kindsProblem(PAGES, REGISTRY, sources, undefined, null, structure(row())), null);
  assert.match(
    kindsProblem(PAGES, REGISTRY, sources, undefined, null, structure(row({ mode: "draft" }))),
    /the structure row order × edit opens the template record in the mode draft, which design\/patterns\/record\.md does not declare \(it declares read, edit\)/,
  );
});

test("a structure row naming a slot the template does not have fails; one it has holds", () => {
  const sources = sourcesWith("RecordHeader");
  const held = structure(row({ pattern: "record#body" }));
  assert.equal(kindsProblem(PAGES, REGISTRY, sources, undefined, null, held), null);
  assert.match(
    kindsProblem(
      PAGES,
      REGISTRY,
      sources,
      undefined,
      null,
      structure(row({ pattern: "record#footer" })),
    ),
    /the structure row order × edit names the slot footer of the template record, which design\/patterns\/record\.md does not have \(it has header, body\)/,
  );
});

test("a machine-read part out of shape fails, naming the page", () => {
  const sources = sourcesWith("RecordHeader");
  const odd = page("  modes: [read, preview]\n  slots:\n    - place: top\n      files: []\n");
  assert.match(
    kindsProblem({ "design/patterns/record.md": odd }, REGISTRY, sources),
    /design\/patterns\/record\.md: the mode preview is not read, edit or draft; design\/patterns\/record\.md: a slot has no name; design\/patterns\/record\.md: the slot 1 names no file/,
  );
});

// A sample repository on disk, read the way the check reads it.
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

test("on a repository on disk, the pages and the structure ledger are read together", () => {
  const root = mkdtempSync(path.join(tmpdir(), "pattern-slots-"));
  made.push(root);
  const write = (file, text) => {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), text);
  };
  write("design/patterns/record.md", page());
  write(
    "design/structure.yaml",
    "version: 1\nrows:\n  - entity: order\n    task: create\n    surface: panel\n    mode: draft\n    pattern: record\n",
  );
  const sources = sourcesWith("RecordHeader");
  const problem = kindsProblem(
    readPages(root),
    REGISTRY,
    sources,
    undefined,
    null,
    readStructure(root),
  );
  assert.match(
    problem,
    /the structure row order × create opens the template record in the mode draft/,
  );
});

test("an empty list of modes or slots is a fault of the page, and measures nothing else", () => {
  const sources = sourcesWith("RecordHeader");
  const empty = { "design/patterns/record.md": page("  modes: []\n  slots: []\n") };
  const problem = kindsProblem(empty, REGISTRY, sources, undefined, null, structure(row()));
  assert.match(problem, /design\/patterns\/record\.md declares modes but none/);
  assert.match(problem, /design\/patterns\/record\.md declares slots but none/);
  assert.doesNotMatch(problem, /outside the slots|in the mode/);
});

test("an import inside a comment is not a part, and a URL in a string does not hide one", () => {
  const sources = {
    ...sourcesWith("RecordHeader", "OrderFields"),
    "src/records/OrderScreen.tsx": [
      'const HELP = "https://example.com/help";',
      '// was: import { OldChart } from "./OldChart";',
      '/* import { Other } from "./Other"; */',
      'import { RecordHeader } from "./RecordHeader";',
      "",
    ].join("\n"),
    "src/records/OldChart.tsx": "export {};\n",
    "src/records/Other.tsx": "export {};\n",
  };
  assert.deepEqual(screenParts("src/records/OrderScreen.tsx", sources), [
    "src/records/RecordHeader.tsx",
  ]);
});

test("an import written with the .js ending of ECMAScript modules finds the file that draws", () => {
  const sources = {
    ...sourcesWith("RecordHeader"),
    "src/records/OrderScreen.tsx": 'import { RecordHeader } from "./RecordHeader.js";\n',
  };
  assert.deepEqual(screenParts("src/records/OrderScreen.tsx", sources), [
    "src/records/RecordHeader.tsx",
  ]);
});
