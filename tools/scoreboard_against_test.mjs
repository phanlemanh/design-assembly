// The deviation's structure cells under definition 5 (item 26.6): a structure cell a build sets
// against an existing row of the structure ledger, read as the plugin's own browser test reads a
// surface (a dialog where the row says panel, a panel where it says dialog). The machine finds it,
// the reviewer only strikes. Each test builds its own sample repository; no network.
// Run with `node --test tools/scoreboard_against_test.mjs`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

import { snapshotLedgers } from "./scoreboard_copies.mjs";
import { countSilent } from "./scoreboard_count.mjs";
import { AGAINST_KIND } from "./scoreboard_structure.mjs";

const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const git = (dir, ...args) => {
  const run = spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout.trim();
};
const folder = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "scoreboard-against-"));
  made.push(dir);
  return dir;
};
const write = (dir, files) => {
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    writeFileSync(path.join(dir, name), text);
  }
};
const repo = () => {
  const dir = folder();
  git(dir, "init", "-q", "-b", "main");
  git(dir, "config", "user.email", "sample@example.invalid");
  git(dir, "config", "user.name", "Sample");
  return dir;
};
const commit = (dir, files) => {
  write(dir, files);
  git(dir, "add", "-A");
  git(dir, "commit", "-q", "--allow-empty", "-m", "step");
  return git(dir, "rev-parse", "HEAD");
};
// The ledgers of branch P: one structure ledger, its rows as given.
const ledgers = (rows) => {
  const dir = folder();
  write(dir, {
    "design/structure.yaml": [
      "version: 2",
      "rows:",
      ...rows.flatMap((row) =>
        Object.entries(row).map(([k, v], i) => `${i === 0 ? "  - " : "    "}${k}: ${v}`),
      ),
      "",
    ].join("\n"),
  });
  return dir;
};
const VIEW = (surface) => ({ entity: '"*"', task: "view", surface, mode: "read" });

const SHEET = [
  'import { Sheet, SheetContent } from "@/components/ui/sheet";',
  "export function OrderSheet({ order }) {",
  "  return (",
  "    <Sheet open>",
  '      <SheetContent side="right">{order.code}</SheetContent>',
  "    </Sheet>",
  "  );",
  "}",
  "",
].join("\n");
const ASIDE = [
  "export function OrderPanel({ order }) {",
  '  return <aside aria-label="Đơn hàng">{order.code}</aside>;',
  "}",
  "",
].join("\n");
// The library's own file draws a dialog too: it is the library's, not the build's choice.
const LIBRARY = {
  "src/components/ui/sheet.tsx":
    'export const SheetContent = (p) => <div role="dialog" {...p} />;\n',
};

// A control build: the app before, then the screen added.
const build = (files) => {
  const dir = repo();
  const base = commit(dir, { "src/app.tsx": "export const App = () => null;\n" });
  const head = commit(dir, files);
  return { dir, base, head };
};
const deviation = (b, rows) =>
  countSilent({ repo: b.dir, base: b.base, head: b.head, ledgers: ledgers(rows) }).kinds[
    AGAINST_KIND
  ];

test("a dialog built where the row says panel is a deviation, at the line that opens it", () => {
  const result = deviation(build({ ...LIBRARY, "src/orders/OrderSheet.tsx": SHEET }), [
    VIEW("panel"),
  ]);
  assert.equal(result.count, 1);
  assert.equal(result.counted, 1);
  const [found] = result.found;
  assert.equal(found.file, "src/orders/OrderSheet.tsx");
  assert.equal(found.line, 4);
  assert.match(found.what, /\* × view: surface/);
  assert.equal(found.row, "panel");
  assert.equal(found.built, "dialog");
});

test("a panel built where the row says dialog is a deviation", () => {
  const result = deviation(build({ "src/orders/OrderPanel.tsx": ASIDE }), [VIEW("dialog")]);
  assert.equal(result.count, 1);
  assert.equal(result.found[0].built, "panel");
  assert.equal(result.found[0].line, 2);
});

test("what the row says, both surfaces, or the library's own file alone is no deviation", () => {
  assert.equal(deviation(build({ "src/orders/OrderSheet.tsx": SHEET }), [VIEW("dialog")]).count, 0);
  assert.equal(
    deviation(build({ "src/a.tsx": SHEET, "src/b.tsx": ASIDE }), [VIEW("panel")]).count,
    0,
  );
  assert.equal(deviation(build(LIBRARY), [VIEW("panel")]).count, 0);
  // A row that says page, inline or steps is not read: no surface of a press is told apart there.
  assert.equal(deviation(build({ "src/orders/OrderSheet.tsx": SHEET }), [VIEW("page")]).count, 0);
});

test("an entity's own row is read only where the build's code names the entity", () => {
  const rows = [{ entity: "Invoice", task: "view", surface: "panel", mode: "read" }];
  assert.equal(deviation(build({ "src/orders/OrderSheet.tsx": SHEET }), rows).count, 0);
  const named = SHEET.replace("{order.code}", "{invoice.code} <Invoice />");
  assert.equal(deviation(build({ "src/orders/OrderSheet.tsx": named }), rows).count, 1);
});

test("with no structure ledger among the ledgers, and in M1, the kind is not compared", () => {
  const b = build({ "src/orders/OrderSheet.tsx": SHEET });
  const none = folder();
  write(none, { "design/tokens.json": "{}" });
  const against = countSilent({ repo: b.dir, base: b.base, head: b.head, ledgers: none });
  assert.match(against.kinds[AGAINST_KIND].not_compared, /structure/);
  const m1 = countSilent({ repo: b.dir, base: b.base, head: b.head });
  assert.match(m1.kinds[AGAINST_KIND].not_compared, /deviation/);
});

test("the snapshot of the ledgers keeps the structure ledger, one file or a folder", () => {
  const copy = folder();
  write(copy, {
    "design/tokens.json": "{}",
    "design/structure/_shared.yaml": "version: 2\nrows: []\n",
    "design/structure/Order.yaml": "rows: []\n",
  });
  const into = path.join(folder(), "snap");
  const kept = snapshotLedgers(copy, into);
  assert.ok(kept.includes("design/structure/_shared.yaml"), kept.join(", "));
  assert.ok(existsSync(path.join(into, "design/structure/Order.yaml")));
  const single = folder();
  write(single, { "design/structure.yaml": "version: 2\nrows: []\n" });
  assert.ok(snapshotLedgers(single, path.join(folder(), "snap")).includes("design/structure.yaml"));
});
