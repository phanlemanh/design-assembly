// D2 of the consistency measures (definition 4, item 26.4): screens off the template of their kind,
// read at the main render of each screen (tools/scoreboard_screens.mjs, decision 0165). Each test
// builds its own sample repository; no network, no file of another repository.
// Run with `node --test tools/scoreboard_screens_test.mjs`.
import assert from "node:assert/strict";
import { test } from "node:test";

import { countConsistency, layoutOf } from "./scoreboard_consistency.mjs";
import { templatesOf } from "./scoreboard_templates.mjs";
import {
  git,
  repo,
  commit,
  lines,
  plain,
  LISTS,
  ledgered,
  LEDGERED_SCREENS,
  FRAMED_PAGE,
  FRAME,
  framedScreen,
  FRAMED_SCREENS,
  SHEET_PAGE,
  PARTS,
  DEAL,
  sheetCase,
  builtSheet,
} from "./scoreboard_consistency_fixtures.mjs";

test("D2: with no page of the kind, the first screen of the kind is its template, said so", () => {
  const { dir, base, head } = plain();
  const { D2 } = countConsistency({ repo: dir, base, head, screens: LISTS });
  assert.equal(D2.counted, 1);
  const [first, second] = D2.screens;
  assert.equal(first.template_from, "first-screen");
  assert.equal(first.off, false);
  assert.equal(second.off, true);
  assert.match(second.why, /main/);
  // The whole repository cannot be read by kind without a page that says which files are of it.
  assert.match(D2.repo.not_compared, /design\/patterns/);
});

test("D2: a screen alone of its kind with no page has nothing to be compared with", () => {
  const { dir, base, head } = plain();
  const { D2 } = countConsistency({ repo: dir, base, head, screens: [LISTS[0]] });
  assert.equal(D2.counted, undefined);
  assert.match(D2.not_compared, /customers/);
});

test("D2: a screen whose file the head does not have is not compared, and no number is given", () => {
  const { dir, base, head } = plain();
  const gone = [...LISTS, { id: "ghost", kind: "list", file: "app/ghost/page.tsx" }];
  const { D2 } = countConsistency({ repo: dir, base, head, screens: gone });
  assert.equal(D2.counted, undefined);
  assert.match(D2.not_compared, /ghost.*app\/ghost\/page\.tsx/);
});

test("the layout of a screen is its outer frame and the order of its frame's own parts", () => {
  const layout = layoutOf(
    lines(
      "const Row = () => <tr><td>a</td></tr>;",
      "export default function Page() {",
      "  const [x] = useState<Item>(null);",
      "  return (",
      '    <PageShell title="A">',
      "      {x && <Banner />}",
      "      <Filters><Input /></Filters>",
      "      {rows.map((r) => <Card key={r.id} />)}",
      "      {rows.map((r) => <Card key={r.id} />)}",
      "    </PageShell>",
      "  );",
      "}",
    ),
  );
  assert.deepEqual(layout, { frame: "PageShell", parts: ["Banner", "Filters", "Card"] });
});

// ---- the review of PR 276 ----

test("D2: a page whose reference screen is not at the head keeps its frame, and says the first screen stood in", () => {
  const { dir, base } = ledgered();
  git(dir, "rm", "-q", "app/orders/page.tsx");
  git(dir, "commit", "-q", "-m", "drop the reference");
  const head = git(dir, "rev-parse", "HEAD");
  const { D2 } = countConsistency({ repo: dir, base, head, screens: LEDGERED_SCREENS });
  const [teams] = D2.screens;
  assert.equal(teams.template_from, "page+first-screen");
  assert.equal(teams.reference, "app/teams/page.tsx");
});

// ---- the second review of PR 276 ----

test("D2-repo: a kind whose page names its screens through a registry, not file patterns, is not compared", () => {
  const dir = repo();
  const page = FRAMED_PAGE(["ngoai_le: []"]).replace(
    'nhan_dien:\n  - "app/*/page.tsx"\n',
    "nhan_dien:\n  dang_ky: app/host.tsx\n  kind: [orders, teams]\n",
  );
  assert.match(page, /dang_ky/);
  const base = commit(dir, {
    "design/patterns/list.md": page,
    "app/frames/list-frame.tsx": FRAME,
    "app/orders/page.tsx": framedScreen("Orders"),
  });
  const head = commit(dir, { "app/teams/page.tsx": framedScreen("Teams") });
  const { D2 } = countConsistency({ repo: dir, base, head, screens: FRAMED_SCREENS });
  assert.equal(D2.counted, 0);
  assert.equal(typeof D2.repo, "object", JSON.stringify(D2.repo));
  assert.match(D2.repo.not_compared, /list.*app\/host\.tsx/);
});

test("D2: with a frame named by the page, a screen's layout is read at the tree that draws it, not at a larger helper", () => {
  const sheet = (title, helper) =>
    lines(
      'import { ListFrame } from "../frames/list-frame";',
      "export default function Page() {",
      `  return <ListFrame title="${title}" body={<Body />} />;`,
      "}",
      "function Body() {",
      "  return (",
      ...helper,
      "  );",
      "}",
    );
  const dir = repo();
  const base = commit(dir, {
    "design/patterns/list.md": FRAMED_PAGE(["ngoai_le: []"]),
    "app/frames/list-frame.tsx": FRAME,
    "app/orders/page.tsx": sheet("Orders", [
      "    <section><DataTable rows={[]} /><Pager /></section>",
    ]),
  });
  const head = commit(dir, {
    "app/teams/page.tsx": sheet("Teams", [
      "    <div>",
      "      <Stats />",
      "      <History />",
      "      <section><Notes /></section>",
      "    </div>",
    ]),
  });
  const { D2 } = countConsistency({ repo: dir, base, head, screens: FRAMED_SCREENS });
  assert.deepEqual(
    D2.screens.map((screen) => screen.layout),
    ["ListFrame > (no part)", "ListFrame > (no part)"],
  );
  assert.equal(D2.counted, 0, JSON.stringify(D2.screens));
  assert.deepEqual(layoutOf("<A><B /></A>; <C />", "C"), { frame: "C", parts: [] });
});

test("D2: a screen that draws the frame's presentation layer the page names (lop_trinh_bay) draws the frame", () => {
  const dir = repo();
  const page = FRAMED_PAGE(["ngoai_le: []"]).replace(
    "  nhap: app/frames/list-frame.tsx\n",
    "  nhap: app/frames/list-frame.tsx\n  lop_trinh_bay: ListLayer\n",
  );
  assert.match(page, /lop_trinh_bay/);
  const base = commit(dir, {
    "design/patterns/list.md": page,
    "app/frames/list-frame.tsx": FRAME,
    "app/orders/page.tsx": lines(
      'import { ListFrame } from "../frames/list-frame";',
      "export default function Page() {",
      '  return <ListFrame title="Orders" />;',
      "}",
    ),
  });
  const head = commit(dir, {
    "app/teams/page.tsx": lines(
      'import { ListLayer } from "../frames/list-frame";',
      "export default function Page() {",
      '  return <ListLayer title="Teams" />;',
      "}",
    ),
  });
  const { D2 } = countConsistency({ repo: dir, base, head, screens: FRAMED_SCREENS });
  assert.deepEqual(
    D2.screens.map((screen) => [screen.layout, screen.off]),
    [
      ["ListFrame > (no part)", false],
      ["ListFrame > (no part)", false],
    ],
    JSON.stringify(D2.screens),
  );
});

test("D2: a page whose reference screen is the frame's own file makes the frame the template: a screen drawing it is on it", () => {
  const dir = repo();
  const page = FRAMED_PAGE(["ngoai_le: []"]).replace(
    "  tep: app/orders/page.tsx\n",
    "  tep: app/frames/list-frame.tsx\n",
  );
  assert.match(page, /tep: app\/frames\/list-frame\.tsx/);
  const base = commit(dir, {
    "design/patterns/list.md": page,
    "app/frames/list-frame.tsx": FRAME,
    "app/orders/page.tsx": framedScreen("Orders"),
  });
  const head = commit(dir, { "app/teams/page.tsx": framedScreen("Teams") });
  const { D2 } = countConsistency({ repo: dir, base, head, screens: FRAMED_SCREENS });
  assert.equal(D2.counted, 0, JSON.stringify(D2.screens));
  assert.ok(D2.screens.every((screen) => screen.reference === "app/frames/list-frame.tsx"));
});

// ---- the third review of PR 276: the kit's rules, and the main render ----

test("D2: a main render that does not draw the frame is off, even when an early return draws it", () => {
  const D2 = sheetCase({
    "app/sheets/rogue-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function RogueSheet({ loading }) {",
      '  if (loading) return <SheetFrame loading title="x" />;',
      "  return (",
      "    <div>",
      "      <h1>Rogue</h1>",
      "      <section><p>a</p><p>b</p></section>",
      "      <table><tbody><tr><td>1</td></tr></tbody></table>",
      "      <footer>f</footer>",
      "    </div>",
      "  );",
      "}",
    ),
  });
  const built = builtSheet(D2);
  assert.equal(built.off, true, JSON.stringify(D2.screens));
  assert.match(built.why, /main render/);
});

test("D2: a frame of the same name from another file is not the page's frame", () => {
  const D2 = sheetCase({
    "app/sheets/own-frame.tsx": lines(
      "export function SheetFrame({ title }) {",
      "  return <div>{title}</div>;",
      "}",
    ),
    "app/sheets/fake-sheet.tsx": lines(
      'import { SheetFrame } from "./own-frame";',
      "export function FakeSheet() {",
      '  return <SheetFrame title="x" />;',
      "}",
    ),
  });
  const built = builtSheet(D2);
  assert.equal(built.off, true, JSON.stringify(D2.screens));
  assert.match(built.why, /app\/sheets\/parts\.tsx/);
});

test("D2: a presentation layer named at the top level of the page (lop_trinh_bay) is the frame too, as the kit reads it", () => {
  const D2 = sheetCase(
    {
      "app/sheets/layer-sheet.tsx": lines(
        'import { SheetLayer } from "./parts";',
        "export function LayerSheet() {",
        '  return <SheetLayer title="x" />;',
        "}",
      ),
    },
    ["lop_trinh_bay: SheetLayer"],
  );
  assert.equal(builtSheet(D2).off, false, JSON.stringify(D2.screens));
  assert.equal(builtSheet(D2).layout, "SheetFrame > (no part)");
});

test("D2: a screen that draws, in a fragment, one component of its own file that draws the frame, and a dialog on a condition, is on the frame", () => {
  const D2 = sheetCase({
    "app/sheets/kr-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function KhungKr({ title }) {",
      "  return <SheetFrame title={title} />;",
      "}",
      "export function KrSheet({ open }) {",
      "  return (",
      "    <>",
      '      <KhungKr title="Kr" />',
      "      {open ? <Picker /> : null}",
      "    </>",
      "  );",
      "}",
    ),
  });
  const built = builtSheet(D2);
  assert.equal(built.off, false, JSON.stringify(D2.screens));
  assert.equal(built.layout, "SheetFrame > (no part)");
});

test("D2: with the frame's own file as reference, a main render that holds the frame is on, one that does not is off", () => {
  const page = (extra) =>
    SHEET_PAGE(extra).replace(
      "  tep: app/sheets/deal-sheet.tsx\n",
      "  tep: app/sheets/parts.tsx\n",
    );
  const run = (files) => {
    const dir = repo();
    const base = commit(dir, {
      "design/patterns/sheet.md": page([]),
      "app/sheets/parts.tsx": PARTS,
      "app/sheets/deal-sheet.tsx": DEAL,
    });
    const head = commit(dir, files);
    const screens = [
      { id: "deal", kind: "sheet", file: "app/sheets/deal-sheet.tsx" },
      { id: "built", kind: "sheet", file: Object.keys(files)[0] },
    ];
    return countConsistency({ repo: dir, base, head, screens }).D2;
  };
  const wrapped = run({
    "app/sheets/wild-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function WildSheet() {",
      "  return (",
      "    <div>",
      "      <aside>side</aside>",
      "      <section><h2>Chart</h2></section>",
      '      <SheetFrame title="x" />',
      "      <footer>f</footer>",
      "    </div>",
      "  );",
      "}",
    ),
  });
  // The frame drawn beside other parts inside a wrapper is held by the main render (the fourth review's
  // rule): with the frame's own file as reference there is no layout to compare, so it is on.
  assert.deepEqual(
    wrapped.screens.map((screen) => screen.off),
    [false, false],
    JSON.stringify(wrapped.screens),
  );
  const early = run({
    "app/sheets/wild2-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function Wild2Sheet({ empty }) {",
      '  if (empty) return <SheetFrame title="x" />;',
      "  return <main><h1>Other</h1><ul><li>a</li></ul></main>;",
      "}",
    ),
  });
  assert.deepEqual(
    early.screens.map((screen) => screen.off),
    [false, true],
    JSON.stringify(early.screens),
  );
});

// ---- the fourth review of PR 276: the main render holds the frame ----

test("D2: a main render that holds the frame under a page header, a guard, Suspense or a wrapper of no box is on", () => {
  const D2 = sheetCase({
    "app/sheets/guard.tsx": lines(
      "export function Guard({ children }) {",
      "  return <>{children}</>;",
      "}",
    ),
    "app/sheets/header-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      'import { Guard } from "./guard";',
      'import { Suspense } from "react";',
      "export function HeaderSheet() {",
      "  return (",
      "    <>",
      "      <h1>Head</h1>",
      "      <Guard>",
      "        <Suspense fallback={null}>",
      '          <div className="contents">',
      '            <SheetFrame title="x" />',
      "          </div>",
      "        </Suspense>",
      "      </Guard>",
      "    </>",
      "  );",
      "}",
    ),
  });
  const built = builtSheet(D2);
  assert.equal(built.off, false, JSON.stringify(D2.screens));
  assert.equal(built.layout, "SheetFrame > (no part)");
});

test("D2: a ternary main render holds the frame when one branch draws it, as an early return does; neither branch is off", () => {
  const D2 = sheetCase({
    "app/sheets/both-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function BothSheet({ a }) {",
      '  return a ? <SheetFrame title="x" /> : <SheetFrame title="y" loading />;',
      "}",
    ),
    "app/sheets/half-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function HalfSheet({ loading }) {",
      '  return loading ? <p>wait</p> : <SheetFrame title="x" />;',
      "}",
    ),
    "app/sheets/early-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function EarlySheet({ loading }) {",
      "  if (loading) return <p>wait</p>;",
      '  return <SheetFrame title="x" />;',
      "}",
    ),
    "app/sheets/none-sheet.tsx": lines(
      "export function NoneSheet({ a }) {",
      "  return a ? <div>one</div> : <p>two</p>;",
      "}",
    ),
  });
  const off = Object.fromEntries(D2.screens.map((screen) => [screen.id, screen.off]));
  assert.deepEqual(
    off,
    {
      deal: false,
      "both-sheet": false,
      "half-sheet": false,
      "early-sheet": false,
      "none-sheet": true,
    },
    JSON.stringify(D2.screens),
  );
});

test("D2: a main render that draws the frame through a variable of the component, or one component of the repository's own (one file down), holds it", () => {
  const D2 = sheetCase({
    "app/sheets/var-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function VarSheet({ stand }) {",
      "  const page = (",
      "    <>",
      "      <h1>Head</h1>",
      '      <SheetFrame title="x" />',
      "    </>",
      "  );",
      "  return stand ? <Roles>{page}</Roles> : page;",
      "}",
    ),
    "app/sheets/grid.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function Grid() {",
      '  return <SheetFrame title="g" />;',
      "}",
    ),
    "app/sheets/grid-sheet.tsx": lines(
      'import { Grid } from "./grid";',
      "export default function Page() {",
      "  return (",
      "    <>",
      "      <h1>Sent</h1>",
      "      <Grid />",
      "    </>",
      "  );",
      "}",
    ),
  });
  const off = Object.fromEntries(D2.screens.map((screen) => [screen.id, screen.off]));
  assert.deepEqual(
    off,
    { deal: false, "var-sheet": false, "grid-sheet": false },
    JSON.stringify(D2.screens),
  );
});

test("D2: a function declared after the final return is not the main render", () => {
  const D2 = sheetCase({
    "app/sheets/after-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function AfterSheet() {",
      '  return <SheetFrame title="x" />;',
      "  function local() {",
      "    return <div><p /></div>;",
      "  }",
      "}",
    ),
  });
  assert.equal(builtSheet(D2).off, false, JSON.stringify(D2.screens));
});

test("D2: a frame drawn through a namespace import (P.SheetFrame) is the frame, from its file only", () => {
  const on = sheetCase({
    "app/sheets/ns-sheet.tsx": lines(
      'import * as P from "./parts";',
      "export function NsSheet() {",
      '  return <P.SheetFrame title="x" />;',
      "}",
    ),
  });
  assert.equal(builtSheet(on).off, false, JSON.stringify(on.screens));
  const off = sheetCase({
    "app/sheets/other.tsx": lines("export function SheetFrame() {", "  return <div />;", "}"),
    "app/sheets/nsx-sheet.tsx": lines(
      'import * as P from "./other";',
      "export function NsxSheet() {",
      '  return <P.SheetFrame title="x" />;',
      "}",
    ),
  });
  assert.equal(builtSheet(off).off, true, JSON.stringify(off.screens));
  assert.match(builtSheet(off).why, /app\/sheets\/parts\.tsx/);
});

test("D2: a presentation layer in a file of its own is checked by its name, as the kit does", () => {
  const D2 = sheetCase(
    {
      "app/sheets/layer.tsx": lines(
        'import { SheetFrame } from "./parts";',
        "export function SheetLayer(props) {",
        "  return <SheetFrame {...props} />;",
        "}",
      ),
      "app/sheets/lay-sheet.tsx": lines(
        'import { SheetLayer } from "./layer";',
        "export function LaySheet() {",
        '  return <SheetLayer title="L" />;',
        "}",
      ),
    },
    ["lop_trinh_bay: SheetLayer"],
  );
  assert.equal(builtSheet(D2).off, false, JSON.stringify(D2.screens));
});

test("D2: the top-level presentation layer joins the frame's own (templatesOf)", () => {
  const dir = repo();
  commit(dir, {
    "design/patterns/sheet.md": SHEET_PAGE(["lop_trinh_bay: [SheetLayer, SheetFrame]"]).replace(
      "  nhap: app/sheets/parts.tsx\n",
      "  nhap: app/sheets/parts.tsx\n  lop_trinh_bay: [KhungNgan, SheetLayer]\n",
    ),
    "app/sheets/parts.tsx": PARTS,
  });
  assert.deepEqual(templatesOf(dir).get("sheet").frames, ["SheetFrame", "KhungNgan", "SheetLayer"]);
});

test("D2: an alias of a monorepo app is read through its tsconfig paths; an alias read nowhere is not compared, never off", () => {
  const page = SHEET_PAGE()
    .replace("  nhap: app/sheets/parts.tsx\n", "  nhap: apps/web/sheets/parts.tsx\n")
    .replace('  - "app/sheets/*-sheet.tsx"\n', '  - "apps/web/sheets/*-sheet.tsx"\n')
    .replace("  tep: app/sheets/deal-sheet.tsx\n", "  tep: apps/web/sheets/deal-sheet.tsx\n");
  const run = (screen) => {
    const dir = repo();
    const base = commit(dir, {
      "design/patterns/sheet.md": page,
      "tsconfig.base.json": lines("{", '  "compilerOptions": { "strict": true }', "}"),
      "apps/web/tsconfig.json": lines(
        "{",
        "  // the app's own aliases",
        '  "extends": "../../tsconfig.base.json",',
        '  "compilerOptions": {',
        '    "paths": { "@/*": ["./*"] },',
        "  },",
        "}",
      ),
      "apps/web/sheets/parts.tsx": PARTS,
      "apps/web/sheets/deal-sheet.tsx": DEAL,
    });
    const head = commit(dir, { "apps/web/views/view-sheet.tsx": screen });
    const screens = [
      { id: "deal", kind: "sheet", file: "apps/web/sheets/deal-sheet.tsx" },
      { id: "view", kind: "sheet", file: "apps/web/views/view-sheet.tsx" },
    ];
    return countConsistency({ repo: dir, base, head, screens }).D2;
  };
  const viaAlias = run(
    lines(
      'import { SheetFrame } from "@/sheets/parts";',
      "export function ViewSheet() {",
      '  return <SheetFrame title="v" />;',
      "}",
    ),
  );
  assert.equal(viaAlias.counted, 0, JSON.stringify(viaAlias));
  const unknown = run(
    lines(
      'import { SheetFrame } from "~web/sheets/parts";',
      "export function ViewSheet() {",
      '  return <SheetFrame title="v" />;',
      "}",
    ),
  );
  assert.equal(unknown.counted, undefined, JSON.stringify(unknown));
  assert.match(unknown.not_compared, /~web\/sheets\/parts/);
});

test("D2-repo: the frame's own file is not judged as a screen of its kind", () => {
  const dir = repo();
  const page = SHEET_PAGE().replace('  - "app/sheets/*-sheet.tsx"\n', '  - "app/sheets/*.tsx"\n');
  const base = commit(dir, {
    "design/patterns/sheet.md": page,
    "app/sheets/parts.tsx": PARTS,
    "app/sheets/deal-sheet.tsx": DEAL,
  });
  const head = commit(dir, { "app/sheets/deal-sheet.tsx": DEAL.replace('"Deal"', '"Deal 2"') });
  const screens = [{ id: "deal", kind: "sheet", file: "app/sheets/deal-sheet.tsx" }];
  const { D2 } = countConsistency({ repo: dir, base, head, screens });
  assert.equal(D2.repo, 0, JSON.stringify(D2.repo_off));
});

// ---- item 26.6: D2 compares the role of a part, not its tag name ----

// A list screen as the floor's builders wrote them: a heading, a row of fields to filter by, the body.
const listScreen = (filterRow, details = "") =>
  lines(
    'import { Input } from "@/components/ui/input";',
    'import { Label } from "@/components/ui/label";',
    "export default function Page() {",
    "  return (",
    '    <main className="flex flex-col gap-4">',
    "      <h1>Title</h1>",
    filterRow,
    "      {body}",
    details,
    "    </main>",
    "  );",
    "}",
  );
const FIELDS_ROW = lines(
  "      <div>",
  '        <Label htmlFor="q">Filter</Label>',
  '        <Input id="q" type="search" />',
  "      </div>",
);

test("D2: a filter row drawn by elements on one screen and by a filter component on the other is the same part, and so are two details", () => {
  const dir = repo();
  const base = commit(dir, { "README.md": "x\n" });
  const head = commit(dir, {
    "app/customers/page.tsx": listScreen(FIELDS_ROW, "      <CustomerDetails />"),
    "app/orders/page.tsx": listScreen("      <StatusFilterBar />", "      <OrderDetails />"),
  });
  const screens = [
    { id: "customers", kind: "list", file: "app/customers/page.tsx" },
    { id: "orders", kind: "list", file: "app/orders/page.tsx" },
  ];
  const { D2 } = countConsistency({ repo: dir, base, head, screens });
  assert.equal(D2.counted, 0, JSON.stringify(D2.screens));
  // The tag names stay in the layout shown; the role is what is compared.
  assert.equal(D2.screens[1].layout, "main > h1, StatusFilterBar, OrderDetails");
});

test("D2: a screen that leaves out the filter row of its template, or draws an unknown part in its place, is still off", () => {
  const dir = repo();
  const base = commit(dir, { "README.md": "x\n" });
  const head = commit(dir, {
    "app/customers/page.tsx": listScreen(FIELDS_ROW),
    "app/orders/page.tsx": listScreen(""),
    "app/vendors/page.tsx": listScreen("      <Carousel />"),
  });
  const screens = [
    { id: "customers", kind: "list", file: "app/customers/page.tsx" },
    { id: "orders", kind: "list", file: "app/orders/page.tsx" },
    { id: "vendors", kind: "list", file: "app/vendors/page.tsx" },
  ];
  const { D2 } = countConsistency({ repo: dir, base, head, screens });
  assert.equal(D2.counted, 2);
  assert.deepEqual(
    D2.screens.map((screen) => screen.off),
    [false, true, true],
  );
});

test("D2: a row that wraps a filter component is a filter row, as one that holds the fields themselves", () => {
  const dir = repo();
  const base = commit(dir, { "README.md": "x\n" });
  const head = commit(dir, {
    "app/customers/page.tsx": listScreen(FIELDS_ROW),
    "app/orders/page.tsx": listScreen(
      lines("      <div>", "        <StatusFilter />", "        <p>12 orders</p>", "      </div>"),
    ),
  });
  const screens = [
    { id: "customers", kind: "list", file: "app/customers/page.tsx" },
    { id: "orders", kind: "list", file: "app/orders/page.tsx" },
  ];
  const { D2 } = countConsistency({ repo: dir, base, head, screens });
  assert.equal(D2.counted, 0, JSON.stringify(D2.screens));
});

// ---- item 26.7: what the reviewer of the 26.6 re-run still struck by hand ----

// A page whose frame stands for the table it forbids outside it, and whose sample screen still draws
// that table: the sample draws no frame (re-run 26.6, cases a, b, e, branch P).
const TABLE_PAGE = lines(
  "---",
  "nhom: list",
  "doi_tuong: A screen that shows many items of one type.",
  "khuon:",
  "  ten: TypedTable",
  "  nhap: app/frames/typed-table.tsx",
  "nhan_dien:",
  '  - "app/*/page.tsx"',
  "mau_dang_chay:",
  "  tep: app/example/page.tsx",
  "khe_bat_buoc: []",
  "cam_ngoai_khuon: [Table]",
  "nhan_viec: Find one item",
  "---",
);
const SAMPLE = lines(
  'import { Table, TableHeader, TableBody } from "@/components/ui/table";',
  "export default function Page({ failed }) {",
  "  let body;",
  "  if (failed) body = <p>Failed</p>;",
  "  else",
  "    body = (",
  "      <Table>",
  "        <TableHeader />",
  "        <TableBody />",
  "      </Table>",
  "    );",
  "  return (",
  "    <main>",
  "      <h1>Example</h1>",
  "      <div>{body}</div>",
  "    </main>",
  "  );",
  "}",
);
const typedScreen = (parts) =>
  lines(
    'import { TypedTable } from "../frames/typed-table";',
    'import { TableHeader, TableBody, TableFooter } from "@/components/ui/table";',
    "export default function Page() {",
    `  return <TypedTable>${parts}</TypedTable>;`,
    "}",
  );

test("D2: a sample screen that draws no frame is read where the frame stands, the component the page forbids outside it", () => {
  const dir = repo();
  const base = commit(dir, {
    "design/patterns/list.md": TABLE_PAGE,
    "app/frames/typed-table.tsx": lines(
      "export function TypedTable({ children }) {",
      "  return <table>{children}</table>;",
      "}",
    ),
    "app/example/page.tsx": SAMPLE,
  });
  const head = commit(dir, {
    "app/customers/page.tsx": typedScreen("<TableHeader /><TableBody />"),
    "app/orders/page.tsx": typedScreen("<TableBody /><TableFooter />"),
  });
  const screens = [
    { id: "customers", kind: "list", file: "app/customers/page.tsx" },
    { id: "orders", kind: "list", file: "app/orders/page.tsx" },
  ];
  const { D2 } = countConsistency({ repo: dir, base, head, screens });
  // The frame's parts against the parts of the sample's table, the same level: only orders differs.
  assert.deepEqual(
    D2.screens.map((screen) => screen.off),
    [false, true],
    JSON.stringify(D2.screens),
  );
  assert.equal(D2.counted, 1);
  assert.match(D2.screens[1].why, /app\/example\/page\.tsx lays out Table \(where the frame/);
  // The sample itself is still off its own page, said in the repository's diagnostic.
  assert.ok(
    D2.repo_off.some((why) =>
      why.startsWith("app/example/page.tsx: the main render does not draw"),
    ),
    JSON.stringify(D2.repo_off),
  );
});

test("D2: where the frame stands in a sample is the component the frame is given for (thay_cho), not the first forbidden one", () => {
  const dir = repo();
  const page = TABLE_PAGE.replace(
    "cam_ngoai_khuon: [Table]",
    "cam_ngoai_khuon: [Dialog, Table]\nthay_cho:\n  Table: TypedTable",
  );
  // A confirm dialog the sample draws first, then its table.
  const sample = SAMPLE.replace(
    "      <h1>Example</h1>",
    "      <Dialog open={false}><p>Sure?</p></Dialog>\n      <h1>Example</h1>",
  ).replace("import { Table,", 'import { Dialog } from "@/components/ui/dialog";\nimport { Table,');
  const base = commit(dir, {
    "design/patterns/list.md": page,
    "app/frames/typed-table.tsx": lines(
      "export function TypedTable({ children }) {",
      "  return <table>{children}</table>;",
      "}",
    ),
    "app/example/page.tsx": sample,
  });
  const head = commit(dir, {
    "app/customers/page.tsx": typedScreen("<TableHeader /><TableBody />"),
  });
  const screens = [{ id: "customers", kind: "list", file: "app/customers/page.tsx" }];
  const { D2 } = countConsistency({ repo: dir, base, head, screens });
  assert.equal(D2.counted, 0, JSON.stringify(D2.screens));
});
