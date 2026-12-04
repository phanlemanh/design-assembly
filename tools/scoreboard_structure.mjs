// M1's fourth kind under definition 5 (item 26.6, answer 21a of docs/trials/stage-26-6-rerun-sheet.md):
// a structure cell a build sets with no row in the structure ledger is a silent decision, counted
// by the machine and struck by the reviewer like the other kinds.
//
// A build sets the cells of each entity × task pair its screens newly carry: an action the ledger
// of screens offers at the head of the build (a screen's entry or buttons) and no screen offered at
// its base, read with the plugin's own readers (the kind of the action gives the task, as
// structure-facts.mjs reads it). Where the repository has no table of actions and no entity's
// lifecycle names any, the plugin knows no pair; the machine then reads each entity a screen shows
// as viewed there (the floor's ledger of screens says what each screen shows), a choice of the
// machine the owner can strike. A pair one screen carried before the build is not the build's.
// The cells of a task are those the plugin proposes for it: surface, mode and pattern; then and
// save for create and edit; entry for create. A cell counts when the row the pair reads leaves it
// unsaid: its own row, read whole, else the row for every entity of its task; a part that lives by
// another reads no such row and has its parent's surface. A cell the row says, null included, is
// decided. The ledgers are read as committed at the head of the build, not as the copy stands.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  offersOf,
  readModel,
} from "../plugins/design-assembly/templates/tools/design-assembly/screen-actions.mjs";
import { ledgerText } from "../plugins/design-assembly/templates/tools/design-assembly/screen-fragments.mjs";
import {
  EVERY_ENTITY,
  readScreenLedger,
  readStructure,
  repositoryRow,
  SCREEN_LEDGER,
  STRUCTURE_FOLDER,
  STRUCTURE_LEDGER,
} from "../plugins/design-assembly/templates/tools/design-assembly/screen-ledger.mjs";
import {
  pairsOf,
  STRUCTURE_KEYS,
} from "../plugins/design-assembly/templates/tools/design-assembly/structure-facts.mjs";

export const STRUCTURE_KIND = "structure-cell-without-row";

const COMMON = ["surface", "mode", "pattern"];
const CELLS_OF_TASK = {
  create: [...COMMON, "then", "save", "entry"],
  edit: [...COMMON, "then", "save"],
};
export const cellsOfTask = (task) => CELLS_OF_TASK[task] ?? COMMON;

const MODEL = "ontology";
const SCREENS_FOLDER = SCREEN_LEDGER.replace(/\.yaml$/, "");
// What the kind reads of a revision: the ledger of screens, the structure ledger (each one file or
// a folder) and the domain model.
const READ = [
  SCREEN_LEDGER,
  SCREENS_FOLDER,
  STRUCTURE_LEDGER,
  STRUCTURE_FOLDER,
  `${MODEL}/actions.yaml`,
  `${MODEL}/roles.yaml`,
  `${MODEL}/entities`,
];

export const NO_LEDGER = `no ${STRUCTURE_LEDGER} or ${STRUCTURE_FOLDER}/ to compare with`;
export const NO_PAIRS = `no ${MODEL}/actions.yaml, no entity's lifecycle naming actions, and no screen that says what it shows: which entity and task a screen carries is not known`;
export const BY_ACTIONS =
  "actions: each action a screen offers gives its entity and task, as structure-facts.mjs reads them";
export const BY_SHOWS = `shows: no ${MODEL}/actions.yaml, so each entity a screen shows is viewed there (a choice of the machine)`;
const SHOWN = "shows:";
// Measured against another copy's ledgers, the count is the deviation, which this kind is not part of.
export const NOT_A_DEVIATION =
  "a structure cell with no row is a silent decision of M1, read in the build's own structure ledger; the deviation does not count it (definition 5, answer 21a)";

const BUFFER = 256 * 1024 * 1024;
const git = (repo, ...args) => {
  const done = spawnSync("git", ["-C", repo, "-c", "core.quotepath=false", ...args], {
    encoding: "utf8",
    maxBuffer: BUFFER,
  });
  if (done.status !== 0) {
    throw new Error(`git ${args.join(" ")} in ${repo}: ${done.error?.message ?? done.stderr}`);
  }
  return done.stdout;
};

// The files the kind reads, as committed at `rev`, written under a folder of its own; the caller
// removes it.
const checkout = (repo, rev) => {
  const root = mkdtempSync(path.join(tmpdir(), "scoreboard-structure-"));
  const files = git(repo, "ls-tree", "-r", "--name-only", rev, "--", ...READ)
    .split("\n")
    .filter(Boolean);
  for (const file of files) {
    const full = path.join(root, file);
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, git(repo, "show", `${rev}:${file}`));
  }
  return { root, files };
};

// Each action a screen offers (its entry, its buttons), or with no table of actions each entity it
// shows, with the first screen that offers it.
const offeredIn = (root, byActions) => {
  const text = ledgerText(root);
  const offered = new Map();
  if (text === null) return offered;
  for (const screen of offersOf(readScreenLedger(text)).screens) {
    const names = byActions
      ? [screen.entry, ...screen.actions]
      : screen.shows.map((entity) => `${SHOWN}${entity}`);
    for (const name of names.filter(Boolean)) {
      if (!offered.has(name)) offered.set(name, screen.id);
    }
  }
  return offered;
};

// The file of the ledger of screens that lists a screen, and the line of its id.
const placeOf = (root, files, screen) => {
  const escaped = screen.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const id = new RegExp(`^\\s*(?:-\\s+)?id:\\s*["']?${escaped}["']?\\s*(?:#.*)?$`);
  const ledgers = files.filter(
    (file) => file === SCREEN_LEDGER || file.startsWith(`${SCREENS_FOLDER}/`),
  );
  for (const file of ledgers) {
    const lines = readFileSync(path.join(root, file), "utf8").split("\n");
    const at = lines.findIndex((line) => id.test(line));
    if (at !== -1) return { file, line: at + 1 };
  }
  return { file: ledgers[0] ?? SCREEN_LEDGER, line: null };
};

// With no table of actions: the view of each entity a screen shows.
const shownPairs = (offered, model) =>
  [...offered.keys()]
    .filter((name) => name.startsWith(SHOWN))
    .map((name) => {
      const entity = name.slice(SHOWN.length);
      const via = model.entities[entity]?.lifecycle?.via;
      return { entity, task: "view", actions: [name], via: via ? String(via) : null };
    });

const has = (row, cell) => Boolean(row) && Object.prototype.hasOwnProperty.call(row, cell);
const object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

// The structure cells a build set with no row, read at the base and head of its range: each with
// the file and line of the screen that carries its pair. Gives { found, struck } like the other
// kinds (the machine strikes none of these by itself), or { not_compared } with the reason.
export function structureCells({ repo, base, head }) {
  const atHead = checkout(repo, head);
  const atBase = checkout(repo, base);
  try {
    const structure = readStructure(atHead.root);
    if (structure === null) return { not_compared: NO_LEDGER };
    const model = readModel(atHead.root);
    const byActions =
      model.present || Object.values(model.entities).some((data) => object(data?.lifecycle));
    const before = offeredIn(atBase.root, byActions);
    const now = offeredIn(atHead.root, byActions);
    if (!byActions && now.size === 0 && before.size === 0) return { not_compared: NO_PAIRS };
    const rows = (structure.rows ?? []).filter(object);
    const pairs = byActions ? pairsOf(model, STRUCTURE_KEYS) : shownPairs(now, model);
    const found = [];
    for (const pair of pairs) {
      if (pair.actions.some((name) => before.has(name))) continue;
      const carried = pair.actions.find((name) => now.has(name));
      if (!carried) continue;
      const own = rows.find(
        (row) => String(row.entity) === pair.entity && String(row.task) === pair.task,
      );
      const row = own ?? (pair.via ? undefined : repositoryRow(rows, pair.task));
      const screen = now.get(carried);
      const place = placeOf(atHead.root, atHead.files, screen);
      for (const cell of cellsOfTask(pair.task)) {
        if (has(row, cell) || (cell === "surface" && pair.via)) continue;
        found.push({
          ...place,
          what: `${pair.entity} × ${pair.task}: ${cell}`,
          screen,
          entity: pair.entity,
          task: pair.task,
          cell,
          row: own ? "own" : row ? "every-entity" : null,
        });
      }
    }
    return { found, struck: [], reading: byActions ? BY_ACTIONS : BY_SHOWS };
  } finally {
    rmSync(atHead.root, { recursive: true, force: true });
    rmSync(atBase.root, { recursive: true, force: true });
  }
}

// The deviation's structure cells (definition 5, the coordinator's reading of «làm khác điều anh
// đã quyết», a reading of the machine the owner can strike): a cell a build sets against a row
// of the structure ledger it is measured by. Only the surface is read, and only as the plugin's
// own browser test tells surfaces apart (references/checks.md, structure rules): a dialog
// (role dialog or alertdialog, a <dialog>, or a component that renders one: Dialog, AlertDialog,
// Sheet, Drawer) where the row says panel, or a panel (an <aside>, role complementary) where it
// says dialog. The code is what the build added to the screen's code, without the library's own
// files; a build that draws both, or neither, is not counted. A row for every entity is read for
// every build, an entity's own row only where the build's code names the entity.
export const AGAINST_KIND = "structure-cell-against-row";
export const ONLY_A_DEVIATION =
  "a structure cell against a row is a deviation: measured with --ledgers, the ledgers of branch P (definition 5)";
export const NO_ROWS = `no ${STRUCTURE_LEDGER} or ${STRUCTURE_FOLDER}/ among the ledgers given`;
const DRAWN = {
  dialog:
    /<(?:Dialog|DialogContent|AlertDialog|AlertDialogContent|Sheet|SheetContent|Drawer|DrawerContent|dialog)\b|role=["'](?:alert)?dialog["']/,
  panel: /<aside\b|role=["']complementary["']/,
};
const OTHER = { dialog: "panel", panel: "dialog" };
const LIBRARY = /(?:^|\/)components\/ui\/|^packages\/ui\//;

export function cellsAgainstRows({ ledgers, added }) {
  const structure = readStructure(ledgers);
  if (structure === null) return { not_compared: NO_ROWS };
  const code = added.filter((line) => !LIBRARY.test(line.file));
  const drawn = Object.fromEntries(
    Object.entries(DRAWN).map(([surface, re]) => [surface, code.filter((l) => re.test(l.text))]),
  );
  const found = [];
  for (const row of (structure.rows ?? []).filter(object)) {
    const said = String(row.surface ?? "");
    const built = OTHER[said];
    if (!built || drawn[built].length === 0 || drawn[said].length > 0) continue;
    const entity = String(row.entity);
    if (entity !== EVERY_ENTITY && !code.some((l) => new RegExp(`\\b${entity}\\b`).test(l.text)))
      continue;
    const [first] = drawn[built];
    found.push({
      file: first.file,
      line: first.line,
      what: `${entity} × ${row.task}: surface`,
      row: said,
      built,
    });
  }
  return { found, struck: [] };
}
