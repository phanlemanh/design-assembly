// D2 of the consistency measures (definition 4, item 26.4): the kit's rule of forbidden components, its
// families and exceptions, ported in tools/scoreboard_imports.mjs and tools/scoreboard_templates.mjs,
// and the parity with the kit where it is installed (decision 0165). Each test builds its own sample
// repository; no network, no file of another repository.
// Run with `node --test tools/scoreboard_imports_test.mjs`.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import path from "node:path";
import { test } from "node:test";

import { countConsistency } from "./scoreboard_consistency.mjs";
import { forbiddenIn } from "./scoreboard_imports.mjs";
import { templatesOf } from "./scoreboard_templates.mjs";
import {
  repo,
  commit,
  lines,
  LEDGERED_BEFORE,
  LEDGERED_BUILT,
  ledgered,
  LEDGERED_SCREENS,
  FRAMED_PAGE,
  FRAME,
  framedScreen,
  FRAMED_SCREENS,
  SHEET_PAGE,
  PARTS,
  sheetCase,
  builtSheet,
} from "./scoreboard_consistency_fixtures.mjs";

test("D2: the page of the kind is the template: its frame, what it forbids, and its reference screen", () => {
  const { dir, base, head } = ledgered();
  const { D2 } = countConsistency({ repo: dir, base, head, screens: LEDGERED_SCREENS });
  assert.equal(D2.counted, 1, JSON.stringify(D2.screens));
  const [teams, vendors] = D2.screens;
  assert.equal(teams.template_from, "page");
  assert.equal(teams.off, false, teams.why);
  assert.equal(vendors.off, true);
  assert.match(vendors.why, /Card/);
  // The whole repository: every file the page's globs name, against the same template.
  assert.equal(D2.repo, 2);
});

// ---- the review of PR 276 ----

test("D2: a screen laid out as its template that uses a component the page forbids is off", () => {
  const dir = repo();
  const base = commit(dir, LEDGERED_BEFORE);
  const head = commit(dir, {
    ...LEDGERED_BUILT,
    "app/partners/page.tsx": lines(
      'import { ListFrame } from "@/frames/list";',
      'import { Card } from "@/components/ui/card";',
      "export default function Page() {",
      "  return (",
      '    <ListFrame title="Partners">',
      "      <DataTable rows={[]}>",
      "        <Card />",
      "      </DataTable>",
      "    </ListFrame>",
      "  );",
      "}",
    ),
  });
  const screens = [
    { id: "teams", kind: "list", file: "app/teams/page.tsx" },
    { id: "partners", kind: "list", file: "app/partners/page.tsx" },
  ];
  const { D2 } = countConsistency({ repo: dir, base, head, screens });
  const partners = D2.screens.find((screen) => screen.id === "partners");
  assert.equal(partners.layout, "ListFrame > DataTable");
  assert.equal(partners.off, true);
  assert.match(partners.why, /Card.*forbids/);
  assert.equal(D2.counted, 1);
});

// ---- the second review of PR 276 ----

test("D2: what the frame itself draws is no use of a forbidden component by its screens", () => {
  const dir = repo();
  const base = commit(dir, {
    "design/patterns/list.md": FRAMED_PAGE(["ngoai_le: []"]),
    "app/frames/list-frame.tsx": FRAME,
    "app/orders/page.tsx": framedScreen("Orders"),
  });
  const head = commit(dir, { "app/teams/page.tsx": framedScreen("Teams") });
  const { D2 } = countConsistency({ repo: dir, base, head, screens: FRAMED_SCREENS });
  assert.equal(D2.counted, 0, JSON.stringify(D2.screens));
  assert.ok(D2.screens.every((screen) => screen.off === false));
});

test("D2: an exception of the page lets one file use a forbidden component, and only that file", () => {
  const dir = repo();
  const base = commit(dir, {
    "design/patterns/list.md": FRAMED_PAGE([
      "ngoai_le:",
      "  - tep: app/teams/page.tsx",
      "    khoi: Spinner",
      "    ly_do: the loading of one section inside a body already loaded",
    ]),
    "app/frames/list-frame.tsx": FRAME,
    "app/orders/page.tsx": framedScreen("Orders"),
  });
  const head = commit(dir, {
    "app/teams/page.tsx": framedScreen("Teams", "<Spinner />", [
      'import { Spinner } from "@/components/ui/spinner";',
    ]),
    "app/vendors/page.tsx": framedScreen("Vendors", "<Spinner />", [
      'import { Spinner } from "@/components/ui/spinner";',
    ]),
  });
  const screens = [
    ...FRAMED_SCREENS,
    { id: "vendors", kind: "list", file: "app/vendors/page.tsx" },
  ];
  const { D2 } = countConsistency({ repo: dir, base, head, screens });
  const off = D2.screens.filter((screen) => screen.off).map((screen) => screen.id);
  assert.deepEqual(off, ["vendors"], JSON.stringify(D2.screens));
  assert.match(D2.screens.find((screen) => screen.id === "vendors").why, /Spinner/);
});

// ---- the third review of PR 276: the kit's rules, and the main render ----

test("D2 (kit's rule): a forbidden component the screen imports counts, even drawn only inside a prop of the frame", () => {
  const D2 = sheetCase({
    "app/sheets/busy-sheet.tsx": lines(
      'import { Spinner } from "@/components/ui/spinner";',
      'import { SheetFrame } from "./parts";',
      "export function BusySheet({ busy }) {",
      '  return <SheetFrame title="x" actions={busy ? <Spinner /> : null} />;',
      "}",
    ),
  });
  const built = builtSheet(D2);
  assert.equal(built.off, true, JSON.stringify(D2.screens));
  assert.match(built.why, /Spinner/);
});

test("D2 (kit's rule): a forbidden component drawn in a slot, or by a helper of the same file, counts", () => {
  const slot = sheetCase({
    "app/sheets/slot-sheet.tsx": lines(
      'import { Dialog, DialogContent } from "@/components/ui/dialog";',
      'import { SheetFrame } from "./parts";',
      "export function SlotSheet() {",
      "  return (",
      '    <SheetFrame title="x" body={<Dialog open><DialogContent>hi</DialogContent></Dialog>} />',
      "  );",
      "}",
    ),
  });
  assert.equal(builtSheet(slot).off, true, JSON.stringify(slot.screens));
  assert.match(builtSheet(slot).why, /Dialog/);
  const helper = sheetCase({
    "app/sheets/helper-sheet.tsx": lines(
      'import { Dialog } from "@/components/ui/dialog";',
      'import { SheetFrame } from "./parts";',
      "function Body() {",
      "  return <Dialog open />;",
      "}",
      "export function HelperSheet() {",
      '  return <SheetFrame title="x" body={<Body />} />;',
      "}",
    ),
  });
  assert.equal(builtSheet(helper).off, true, JSON.stringify(helper.screens));
});

test("D2 (kit's rule): cam_ho forbids a family: a part of a forbidden component counts too", () => {
  const D2 = sheetCase(
    {
      "app/sheets/family-sheet.tsx": lines(
        'import { SheetContent } from "@/components/ui/sheet";',
        'import { SheetFrame } from "./parts";',
        "export function FamilySheet() {",
        '  return <SheetFrame title="x" body={<SheetContent />} />;',
        "}",
      ),
    },
    ["cam_ho: [Sheet]"],
  );
  assert.equal(builtSheet(D2).off, true, JSON.stringify(D2.screens));
  assert.match(builtSheet(D2).why, /SheetContent/);
});

// The kit's rule of forbidden components, ported (decision 0165): the same answers on the same
// sources. Where the kit is installed beside this checkout, its own function gives them too.
const KIT_CASES = [
  {
    text: 'import { Spinner as Loading } from "@/components/ui/spinner";\nconst a = <Loading />;\nconst b = <Loading size="s" />;\n',
    found: [{ name: "Spinner", times: 2 }],
  },
  {
    text: 'import { Dialog } from "@/components/ui/dialog";\n',
    found: [{ name: "Dialog", times: 1 }],
  },
  {
    text: 'import type { Sheet } from "@/components/ui/sheet";\n',
    found: [{ name: "Sheet", times: 1 }],
  },
  {
    text: 'import Spinner from "./spinner";\nconst a = <Spinner />;\n',
    found: [{ name: "Spinner", times: 1 }],
  },
  {
    text: 'import * as Ui from "@/components/ui";\nconst a = <Ui.Dialog />;\nconst b = Ui.SheetContent;\n',
    found: [
      { name: "Dialog", times: 1 },
      { name: "SheetContent", times: 1 },
    ],
  },
  {
    text: 'import { SheetContent, SheetHeader, Button } from "@/components/ui/sheet";\nconst a = <SheetContent><SheetHeader /></SheetContent>;\n',
    found: [
      { name: "SheetContent", times: 1 },
      { name: "SheetHeader", times: 1 },
    ],
  },
  { text: 'const Chart = dynamic(() => import("./chart"));\n', dynamic: true },
  { text: 'const x = require("./x");\n', dynamic: true },
];

const KIT_RULES = { forbidden: ["Spinner", "Dialog", "Sheet"], families: ["Sheet"] };

test("D2 (kit's rule, ported): forbidden components by the imports, their families and namespaces; an import on the fly is not read", () => {
  for (const item of KIT_CASES) {
    const result = forbiddenIn(KIT_RULES, item.text);
    assert.equal(result.dynamic, Boolean(item.dynamic), item.text);
    assert.deepEqual(result.found, item.found ?? [], item.text);
  }
});

const KIT = path.join(
  homedir(),
  ".claude/plugins/marketplaces/delivery-loop/plugins/acceptance-gate/scripts/ban-do-khuon.cjs",
);

test(
  "D2 (kit's rule, ported): the kit's own lechTrongTep gives the same answers, where it is installed",
  { skip: existsSync(KIT) ? false : `the kit is not installed at ${KIT}` },
  () => {
    const { lechTrongTep } = createRequire(import.meta.url)(KIT);
    const kind = {
      khuon: { ten: "SheetFrame", nhap: "", lop_trinh_bay: [] },
      cam_ngoai_khuon: KIT_RULES.forbidden,
      cam_ho: KIT_RULES.families,
      thay_cho: {},
      khe_bat_buoc: [],
      don_vi: "man",
    };
    for (const item of KIT_CASES) {
      const kit = lechTrongTep(kind, "a.tsx", item.text);
      assert.equal(kit.khong_do.includes("nhập động"), Boolean(item.dynamic), item.text);
      assert.deepEqual(
        kit.lech
          .filter((row) => row.loai === "cam")
          .map((row) => ({ name: row.khoi, times: row.so })),
        item.found ?? [],
        item.text,
      );
    }
  },
);

// ---- the fourth review of PR 276: the main render holds the frame ----

test("D2: an empty item of cam_ho forbids nothing, as the kit drops it", () => {
  const D2 = sheetCase(
    {
      "app/sheets/plain-sheet.tsx": lines(
        'import { Button } from "@/components/ui/button";',
        'import { SheetFrame } from "./parts";',
        "export function PlainSheet() {",
        '  return <SheetFrame title="x" actions={<Button />} />;',
        "}",
      ),
    },
    ['cam_ho: ["", null]'],
  );
  assert.equal(builtSheet(D2).off, false, JSON.stringify(D2.screens));
});

test("D2: a screen the page takes out of its kind (ngoai_le with no khoi) is not counted", () => {
  const D2 = sheetCase(
    {
      "app/sheets/odd-sheet.tsx": lines(
        "export function OddSheet() {",
        "  return <div>odd</div>;",
        "}",
      ),
    },
    ["ngoai_le:", "  - tep: app/sheets/odd-sheet.tsx", "    ly_do: a sheet of another kind"],
  );
  const odd = builtSheet(D2);
  assert.equal(odd.off, false, JSON.stringify(D2.screens));
  assert.match(odd.left_out, /ngoai_le/);
  assert.equal(D2.counted, 0);
});

test(
  "D2 (kit's rule, ported): the kit's own docBanDo reads the pages as the counter does, where it is installed",
  { skip: existsSync(KIT) ? false : `the kit is not installed at ${KIT}` },
  () => {
    const { docBanDo } = createRequire(import.meta.url)(KIT);
    const pages = [
      SHEET_PAGE(),
      SHEET_PAGE([
        "cam_ho: [Sheet]",
        "lop_trinh_bay: SheetLayer",
        "thay_cho:",
        "  Spinner: SheetLoading",
      ]),
      SHEET_PAGE(['cam_ho: ["", Sheet]']).replace(
        "ngoai_le: []\n",
        [
          "ngoai_le:",
          "  - tep: app/sheets/a-sheet.tsx",
          "    khoi: [Spinner, Dialog]",
          "    ly_do: one loading section",
          "  - tep: app/sheets/b-sheet.tsx",
          "    ly_do: another kind",
          "  - tep: app/sheets/c-sheet.tsx",
          "    khoi: Sheet",
          "",
        ].join("\n"),
      ),
    ];
    for (const text of pages) {
      const dir = repo();
      commit(dir, { "design/patterns/sheet.md": text, "app/sheets/parts.tsx": PARTS });
      const mine = templatesOf(dir).get("sheet");
      const kit = docBanDo(text, "design/patterns/sheet.md").nhom;
      assert.equal(mine.frame, kit.khuon.ten);
      assert.equal(mine.frameImport, kit.khuon.nhap);
      assert.deepEqual(mine.frames.slice(1), kit.khuon.lop_trinh_bay);
      assert.deepEqual(mine.forbidden, kit.cam_ngoai_khuon);
      assert.deepEqual(mine.families, kit.cam_ho);
      assert.deepEqual(mine.replacements, kit.thay_cho);
      assert.deepEqual(mine.globs, kit.nhan_dien);
      assert.deepEqual(
        mine.left,
        kit.ngoai_le.filter((item) => item.khoi === null && item.ly_do).map((item) => item.tep),
      );
      for (const item of kit.ngoai_le.filter((entry) => entry.khoi !== null)) {
        assert.equal(mine.excused(item.tep, item.khoi), Boolean(item.ly_do), JSON.stringify(item));
      }
    }
  },
);

test("D2 (kit's rule): a shared component the screen draws is not checked for forbidden components; the kit checks the files of the kind", () => {
  const D2 = sheetCase({
    "app/shared/timeline.tsx": lines(
      'import { Spinner } from "@/components/ui/spinner";',
      "export function Timeline({ busy }) {",
      "  return <ol>{busy ? <Spinner /> : null}</ol>;",
      "}",
    ),
    "app/sheets/history-sheet.tsx": lines(
      'import { SheetFrame } from "./parts";',
      'import { Timeline } from "../shared/timeline";',
      "export function HistorySheet() {",
      "  return (",
      "    <>",
      '      <SheetFrame title="x" />',
      "      <Timeline busy />",
      "    </>",
      "  );",
      "}",
    ),
  });
  assert.equal(builtSheet(D2).off, false, JSON.stringify(D2.screens));
});
