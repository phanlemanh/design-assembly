// D2 of the consistency measures (definition 4, item 26.4): how deep, and through what, the main render
// of a screen is followed to the frame: the repository's own components three files down, render
// functions, useMemo and variables assigned later, one branch of a ternary, and the files walked
// checked for forbidden components (tools/scoreboard_screens.mjs, decision 0165). Each test builds its
// own sample repository; no network, no file of another repository.
// Run with `node --test tools/scoreboard_follow_test.mjs`.
import assert from "node:assert/strict";
import { test } from "node:test";

import { builtSheet, lines, sheetCase } from "./scoreboard_consistency_fixtures.mjs";

// ---- the fifth review of PR 276: how deep, and through what, the main render is followed ----

test("D2: the repository's own components are followed three files below the page (page, screen, list, frame drawn); four below is off, and the reason says so", () => {
  const D2 = sheetCase({
    "app/sheets/deep-sheet.tsx": lines(
      'import { DeepScreen } from "./deep/screen";',
      "export default function Page() {",
      "  return <DeepScreen labels={{}} />;",
      "}",
    ),
    "app/sheets/deep/screen.tsx": lines(
      'import { DeepList } from "./list";',
      "export function DeepScreen() {",
      "  return (",
      "    <>",
      "      <h1>Members</h1>",
      "      <DeepList rows={[]} />",
      "    </>",
      "  );",
      "}",
    ),
    "app/sheets/deep/list.tsx": lines(
      'import { SheetFrame } from "../parts";',
      "export function DeepList() {",
      '  return <SheetFrame title="x" />;',
      "}",
    ),
    "app/sheets/edge-sheet.tsx": lines(
      'import { A } from "./edge/a";',
      "export default function Page() {",
      "  return <A />;",
      "}",
    ),
    "app/sheets/edge/a.tsx": lines(
      'import { B } from "./b";',
      "export function A() {",
      "  return <B />;",
      "}",
    ),
    "app/sheets/edge/b.tsx": lines(
      'import { C } from "./c";',
      "export function B() {",
      "  return <C />;",
      "}",
    ),
    "app/sheets/edge/c.tsx": lines(
      'import { SheetFrame } from "../parts";',
      "export function C() {",
      '  return <SheetFrame title="x" />;',
      "}",
    ),
    "app/sheets/far-sheet.tsx": lines(
      'import { A } from "./far/a";',
      "export default function Page() {",
      "  return <A />;",
      "}",
    ),
    "app/sheets/far/a.tsx": lines(
      'import { B } from "./b";',
      "export function A() {",
      "  return <B />;",
      "}",
    ),
    "app/sheets/far/b.tsx": lines(
      'import { C } from "./c";',
      "export function B() {",
      "  return <C />;",
      "}",
    ),
    "app/sheets/far/c.tsx": lines(
      'import { D } from "./d";',
      "export function C() {",
      "  return <D />;",
      "}",
    ),
    "app/sheets/far/d.tsx": lines(
      'import { SheetFrame } from "../parts";',
      "export function D() {",
      '  return <SheetFrame title="x" />;',
      "}",
    ),
  });
  const byId = Object.fromEntries(D2.screens.map((screen) => [screen.id, screen]));
  assert.equal(byId["deep-sheet"].off, false, JSON.stringify(D2.screens));
  assert.equal(byId["deep-sheet"].layout, "SheetFrame > (no part)");
  assert.equal(byId["edge-sheet"].off, false, JSON.stringify(D2.screens));
  assert.equal(byId["far-sheet"].off, true, JSON.stringify(D2.screens));
  assert.match(byId["far-sheet"].why, /3 files down/);
});

test("D2: the files walked to the frame are checked for forbidden components, in every branch; a shared component beside them is not", () => {
  const D2 = sheetCase({
    "app/sheets/walk-sheet.tsx": lines(
      'import { WalkScreen } from "./walk/screen";',
      "export default function Page() {",
      "  return <WalkScreen />;",
      "}",
    ),
    "app/sheets/walk/screen.tsx": lines(
      'import { Dialog } from "@/components/ui/dialog";',
      'import { Timeline } from "../shared/timeline";',
      'import { WalkList } from "./list";',
      "export function WalkScreen() {",
      "  return (",
      "    <>",
      "      <Timeline />",
      "      <WalkList />",
      "    </>",
      "  );",
      "}",
    ),
    "app/sheets/walk/list.tsx": lines(
      'import { SheetFrame } from "../parts";',
      "export function WalkList() {",
      '  return <SheetFrame title="x" />;',
      "}",
    ),
    "app/sheets/shared/timeline.tsx": lines(
      'import { Spinner } from "@/components/ui/spinner";',
      "export function Timeline() {",
      "  return <Spinner />;",
      "}",
    ),
    "app/sheets/fork-sheet.tsx": lines(
      'import { Left } from "./fork/left";',
      'import { Right } from "./fork/right";',
      "export function ForkSheet({ a }) {",
      "  return a ? <Left /> : <Right />;",
      "}",
    ),
    "app/sheets/fork/left.tsx": lines(
      'import { SheetFrame } from "../parts";',
      "export function Left() {",
      '  return <SheetFrame title="l" />;',
      "}",
    ),
    "app/sheets/fork/right.tsx": lines(
      'import { SheetFrame } from "../parts";',
      'import { Sheet } from "@/components/ui/sheet";',
      "export function Right() {",
      '  return <SheetFrame title="r" />;',
      "}",
    ),
  });
  const byId = Object.fromEntries(D2.screens.map((screen) => [screen.id, screen]));
  assert.equal(byId["walk-sheet"].off, true, JSON.stringify(D2.screens));
  assert.match(byId["walk-sheet"].why, /Dialog/);
  assert.match(byId["walk-sheet"].why, /walk\/screen\.tsx/);
  assert.doesNotMatch(byId["walk-sheet"].why, /Spinner/);
  assert.equal(byId["fork-sheet"].off, true, JSON.stringify(D2.screens));
  assert.match(byId["fork-sheet"].why, /Sheet.*fork\/right\.tsx|fork\/right\.tsx.*Sheet/);
});

test("D2: a frame drawn through a render function, useMemo, or a variable assigned later is followed", () => {
  const D2 = sheetCase({
    "app/sheets/fn-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function FnSheet() {",
      '  const renderBody = () => <SheetFrame title="x" />;',
      "  return (",
      "    <>",
      "      <h1>Head</h1>",
      "      {renderBody()}",
      "    </>",
      "  );",
      "}",
    ),
    "app/sheets/decl-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function DeclSheet() {",
      "  function renderBody() {",
      '    return <SheetFrame title="x" />;',
      "  }",
      "  return <section>{renderBody()}</section>;",
      "}",
    ),
    "app/sheets/memo-sheet.tsx": lines(
      'import { useMemo } from "react";',
      'import { SheetFrame } from "./parts";',
      "export function MemoSheet() {",
      '  const body = useMemo(() => <SheetFrame title="x" />, []);',
      "  return (",
      "    <>",
      "      <h1>Head</h1>",
      "      {body}",
      "    </>",
      "  );",
      "}",
    ),
    "app/sheets/let-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "export function LetSheet({ a }) {",
      "  let body;",
      "  if (a) body = <p>none</p>;",
      '  else body = <SheetFrame title="x" />;',
      "  return <>{body}</>;",
      "}",
    ),
  });
  const off = Object.fromEntries(D2.screens.map((screen) => [screen.id, screen.off]));
  assert.deepEqual(
    off,
    {
      deal: false,
      "fn-sheet": false,
      "decl-sheet": false,
      "memo-sheet": false,
      "let-sheet": false,
    },
    JSON.stringify(D2.screens),
  );
});

test("D2: a presentation layer the screen defines itself, not imported, is not the page's layer, as the kit reads it", () => {
  const D2 = sheetCase(
    {
      "app/sheets/own-sheet.tsx": lines(
        "function SheetLayer() {",
        "  return <div>own</div>;",
        "}",
        "export function OwnSheet() {",
        '  return <SheetLayer title="x" />;',
        "}",
      ),
    },
    ["lop_trinh_bay: SheetLayer"],
  );
  const built = builtSheet(D2);
  assert.equal(built.off, true, JSON.stringify(D2.screens));
  assert.match(built.why, /SheetLayer of its own/);
});

// ---- the sixth review of PR 276: a file is visited once per component, with the depth it had ----

const comp = (name, imports, body) =>
  lines(...imports, `export function ${name}() {`, `  return ${body};`, "}");

test("D2: two components from one file are each followed: the first not drawing the frame does not hide the second", () => {
  const D2 = sheetCase({
    "app/sheets/two/bits.tsx": lines(
      'import { SheetFrame } from "../parts";',
      "export function Head() {",
      "  return <h1>Members</h1>;",
      "}",
      "export function List() {",
      '  return <SheetFrame title="x" />;',
      "}",
    ),
    "app/sheets/two-sheet.tsx": lines(
      'import { Head, List } from "./two/bits";',
      "export default function Page() {",
      "  return (",
      "    <main>",
      "      <Head />",
      "      <List />",
      "    </main>",
      "  );",
      "}",
    ),
  });
  assert.equal(builtSheet(D2).off, false, JSON.stringify(D2.screens));
});

test("D2: a file reached first with no depth left is followed again when reached with more", () => {
  const files = {
    "app/sheets/order/a.tsx": comp("A", ['import { X } from "./x";'], "<X />"),
    "app/sheets/order/x.tsx": comp("X", ['import { Shared } from "./shared";'], "<Shared />"),
    "app/sheets/order/b.tsx": comp("B", ['import { Shared } from "./shared";'], "<Shared />"),
    "app/sheets/order/shared.tsx": comp(
      "Shared",
      ['import { Inner } from "./inner";'],
      "<Inner />",
    ),
    "app/sheets/order/inner.tsx": comp(
      "Inner",
      ['import { SheetFrame } from "../parts";'],
      '<SheetFrame title="x" />',
    ),
  };
  const both = sheetCase({
    ...files,
    "app/sheets/both-sheet.tsx": comp(
      "BothSheet",
      ['import { A } from "./order/a";', 'import { B } from "./order/b";'],
      "<>\n    <A />\n    <B />\n  </>",
    ),
  });
  const alone = sheetCase({
    ...files,
    "app/sheets/alone-sheet.tsx": comp("AloneSheet", ['import { B } from "./order/b";'], "<B />"),
  });
  assert.equal(builtSheet(alone).off, false, JSON.stringify(alone.screens));
  assert.equal(builtSheet(both).off, false, JSON.stringify(both.screens));
});

test("D2: a component imported under another name through a barrel is followed by its own name", () => {
  const D2 = sheetCase({
    "app/sheets/lvl/index.ts": 'export { Lst } from "./lst";\n',
    "app/sheets/lvl/lst.tsx": comp(
      "Lst",
      ['import { SheetFrame } from "../parts";'],
      '<SheetFrame title="x" />',
    ),
    "app/sheets/again-sheet.tsx": comp(
      "AgainSheet",
      ['import { Lst as Again } from "./lvl";'],
      "<main>\n    <h1>x</h1>\n    <Again />\n  </main>",
    ),
  });
  assert.equal(builtSheet(D2).off, false, JSON.stringify(D2.screens));
});

test("D2: a name the main render draws is read in its own component, not in another of the same file", () => {
  const D2 = sheetCase({
    "app/sheets/scope-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      "function Other() {",
      '  const content = <SheetFrame title="x" />;',
      "  return content;",
      "}",
      "export function ScopeSheet() {",
      "  const content = <p>none</p>;",
      "  return <main>{content}</main>;",
      "}",
    ),
  });
  assert.equal(builtSheet(D2).off, true, JSON.stringify(D2.screens));
});

test("D2: the walk does not go through the frame of another kind to reach this kind's frame", () => {
  const D2 = sheetCase({
    "design/patterns/grid.md": lines(
      "---",
      "nhom: grid",
      "doi_tuong: A screen of many rows.",
      "khuon:",
      "  ten: GridFrame",
      "  nhap: app/grid/grid-frame.tsx",
      "nhan_dien:",
      '  - "app/grid/*-page.tsx"',
      "mau_dang_chay:",
      "  tep: app/grid/grid-frame.tsx",
      "khe_bat_buoc: []",
      "cam_ngoai_khuon: []",
      "nhan_viec: Find a row",
      "---",
    ),
    "app/grid/grid-frame.tsx": comp(
      "GridFrame",
      ['import { SheetFrame } from "../sheets/parts";'],
      '<section>\n    <table />\n    <SheetFrame title="row" />\n  </section>',
    ),
    "app/sheets/grid-sheet.tsx": comp(
      "GridSheet",
      ['import { GridFrame } from "../grid/grid-frame";'],
      "<GridFrame />",
    ),
  });
  const built = builtSheet(D2);
  assert.equal(built.off, true, JSON.stringify(D2.screens));
  assert.match(built.why, /frame of another kind/);
});
