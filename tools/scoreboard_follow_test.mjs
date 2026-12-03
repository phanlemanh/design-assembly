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
