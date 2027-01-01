// Upgrade: brings the installed plugin's tool into a repository that already runs a copy of it.
// Before it writes anything it says, every time: which tool files change; which ledgers the tool
// writes would be written again differently, entry by entry (added, removed, changed); which
// decisions change state; and whether the design-assembly step of the repository's gate would be
// green or red afterwards. It writes the tool folder, the tool stamp, the gate step beside them and
// those machine-written ledgers, and nothing else: never a ledger row a person wrote, the
// stylesheet (but for the plugin's own block of lengths, with its defaults and its section of the
// rules page, and the row rule plugin 0.124.0 left in the generated block, decision 0176), the
// Makefile, or a tool of the repository's own. When upgrading would lose an entry from a ledger, or leave the gate red, it
// writes nothing and ends with 1, unless the person said they accept exactly that.
// Usage: node upgrade.mjs [--target DIR] [--dry-run] [--json] [--accept-lost-entries]
//                         [--accept-red-gate] [--out DIR [--format html|pdf]]
// Exit: 0 already on the installed tool, or upgraded (or, previewed, safe to upgrade); 1 it stopped
// because an entry would be lost or the gate would be red, and waits on a person; 2 a wrong call, a
// repository with no copy of the tool, or one that cannot be read.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { stdout } from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

import { gateProblems, ledgerView, readState } from "../templates/tools/design-assembly/check.mjs";
import { loadStyles } from "../templates/tools/design-assembly/styles.mjs";
import { withBlockIndented } from "../templates/tools/design-assembly/theme.mjs";
import { regenerated as columnsNow } from "../templates/tools/design-assembly/columns.mjs";
import { regenerated as componentsNow } from "../templates/tools/design-assembly/components.mjs";
import { newerLedgers } from "../templates/tools/design-assembly/contract.mjs";
import { keptOutOfGit } from "../templates/tools/design-assembly/derived.mjs";
import { GATE_STEP, gateHost } from "../templates/tools/design-assembly/host-make.mjs";
import { TAKEN_DOWN_CHECK } from "../templates/tools/design-assembly/check.mjs";
import { CHOOSE_FIRST_CHECK } from "../templates/tools/design-assembly/choose-first.mjs";
import { FAMILY_CORE_CHECK, readPinnedCore } from "../templates/tools/design-assembly/contract.mjs";
import {
  ICON_SET_CHECK,
  ICON_USE_CHECK,
  LOGO_PINS_CHECK,
  LOGO_USE_CHECK,
  readIconSets,
  sourceRowChecks,
} from "../templates/tools/design-assembly/sources-ledger.mjs";
import {
  conformRecords,
  FLOATING_CHECK,
  FLOATING_TEST,
  hasTestBrowser,
} from "../templates/tools/design-assembly/floating-parts.mjs";
import { adapter as browser } from "../templates/tools/design-assembly/adapters/playwright.mjs";
import { INTAKE_LEDGER } from "../templates/tools/design-assembly/intake-ledger.mjs";
import { localDay, readSources } from "../templates/tools/design-assembly/governance.mjs";
import { isDay } from "../templates/tools/design-assembly/waiting.mjs";
import { LEDGER, parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import {
  addEntry,
  labelsOf,
  parseNotes,
  RELEASE_NOTES,
} from "../templates/tools/design-assembly/release-notes.mjs";
import { SHAPES_CHECKS, SHAPES_CHECKS_RED } from "./shapes-checks.mjs";
import { isForward, notedSteps, stampVersions, uncoveredSteps } from "./release-parts.mjs";
import { ICONS_ROW, iconsDecision } from "./icon-use.mjs";
import { lineWidth, renderJson } from "../templates/tools/design-assembly/json.mjs";
import { regenerated as tokensNow } from "../templates/tools/design-assembly/tokens.mjs";
import { actionRulesOf, withSameSection } from "./action-rules.mjs";
import { floatingTest, measuredPlaces, RULES_PAGE, sameContent, stylesheetOf } from "./apply.mjs";
import { MEASURED_TEST } from "../templates/tools/design-assembly/measured-places.mjs";
import { lengthsFiles, listRowIn, RULES_TITLE, withoutOldRowRule } from "./lengths.mjs";
import { fileChange, finish, readCall, Refusal, refuse, start } from "./command.mjs";
import { noteBefore, noteWritten } from "./setup-journal.mjs";
import { workspaceLines, workspaceOf } from "./workspace.mjs";
import { DOCUMENT_FLAGS, handOver, plural, requested } from "./document.mjs";
import {
  installedTree,
  readStamp,
  releaseOf,
  STAMP,
  stampText,
  TOOL_COPY,
  TOOL_SOURCE,
  treeHash,
  VERSION,
} from "./stamp.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LIMITS = JSON.parse(readFileSync(path.join(PLUGIN, "references/limits.json"), "utf8")).limits;
const LIMITS_FILE = "references/limits.json of this plugin";
const UPGRADE = "/design-assembly:upgrade";
const THEME = "design/theme.json";
// What each check an upgrade adds under a row turns the gate red for, as the preview says it.
const ADDED_CHECKS = {
  [TAKEN_DOWN_CHECK.kind]: "when the code uses an item of an outside source not taken in",
  [CHOOSE_FIRST_CHECK.kind]:
    "when a branch adds a component file with no row of the intake ledger, or a row made by hand without the words searched and the nearest candidate",
  [FLOATING_CHECK.kind]: `when a conform record is there and ${FLOATING_TEST}, the browser test that opens the floating parts of its item, is missing`,
  [FAMILY_CORE_CHECK.kind]:
    "when a locked answer of the family core this repository pinned is held otherwise here with no exception, or the copy of the core differs from its hashes",
  [ICON_SET_CHECK.kind]:
    "when the lockfile no longer pins an icon package at the version its row of the sources ledger pins, or a file of an icon set has another hash",
  [ICON_USE_CHECK.kind]:
    "when code imports an icon package no icon set row of the sources ledger records, or a screen writes an svg element by hand",
  [LOGO_PINS_CHECK.kind]:
    "when a file of the mark a logo row of the sources ledger pins has another hash, is gone, or leads out of the repository",
  [LOGO_USE_CHECK.kind]:
    "when a page icon the build declares, or an image the app frame imports, is no file of a logo row",
  ...SHAPES_CHECKS_RED,
};
// How many of the book's words a repository's own words file still lacks are named in the entry.
const WORDS_SHOWN = 8;
// The gate step the plugin installs beside the tool: upgrade writes it too, whole, when it differs.
const GATE_SOURCE = path.join(PLUGIN, "templates", GATE_STEP);

// What the person passes to say they accept what the preview showed. Never passed for them.
export const ACCEPT = { lost: "--accept-lost-entries", red: "--accept-red-gate" };

// The ledgers the tool writes, by their name in the contract, each asked of the installed tool.
const WRITERS = [
  ["tokens", tokensNow],
  ["components", componentsNow],
  ["columns", columnsNow],
];
// How many entries of one kind a person is shown for one ledger. --json has them all.
const SHOWN = 8;

// ---- entries of a ledger ------------------------------------------------------------------------

const scalar = (value) => value === null || typeof value !== "object";
// The field a record of a list is known by, when it has one.
const keyed = (item) =>
  item && typeof item === "object" && !Array.isArray(item)
    ? (["name", "id", "file"].find((key) => typeof item[key] === "string") ?? null)
    : null;

// A ledger as entries, each a key a person can read and the value it holds. A token (an object
// with `$value`) is one entry; a list of words is one entry per word; a list of records is read
// record by record, by name; anything else is followed down to its values. So a relation lost
// from a component, one name in its list of parts, is one entry removed.
export function entriesOf(data, at = "", into = new Map(), skip = null) {
  if (scalar(data)) {
    into.set(at, JSON.stringify(data));
    return into;
  }
  if (Array.isArray(data)) {
    if (data.every(scalar)) {
      for (const item of data) into.set(`${at}[${String(item)}]`, "true");
      if (data.length === 0) into.set(at, "[]");
      return into;
    }
    data.forEach((item, index) => {
      const field = keyed(item);
      entriesOf(item, `${at}[${field ? item[field] : index}]`, into, field);
    });
    return into;
  }
  if ("$value" in data) {
    into.set(at, JSON.stringify(data));
    return into;
  }
  // A record read by its name does not hold its name a second time.
  const keys = Object.keys(data).filter((key) => key !== skip);
  if (keys.length === 0) into.set(at, "{}");
  for (const key of keys) entriesOf(data[key], at === "" ? key : `${at}.${key}`, into);
  return into;
}

// The entries one version of a ledger has that the other has not, and those that hold another
// value, each list in the order of the key.
export function ledgerChanges(before, after) {
  const was = entriesOf(before ?? {});
  const now = entriesOf(after ?? {});
  const sorted = (list) => list.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return {
    added: sorted([...now.keys()].filter((key) => !was.has(key))),
    removed: sorted([...was.keys()].filter((key) => !now.has(key))),
    changed: sorted([...now.keys()].filter((key) => was.has(key) && was.get(key) !== now.get(key))),
  };
}

// ---- the tool folder ----------------------------------------------------------------------------

// Every file of a folder, by its path below it, without names that start with a dot: what the tree
// of the stamp is made of.
function filesOf(dir, at = "") {
  const full = path.join(dir, at);
  if (!existsSync(full)) return [];
  return readdirSync(full)
    .filter((name) => !name.startsWith("."))
    .sort()
    .flatMap((name) => {
      const relative = at === "" ? name : `${at}/${name}`;
      return statSync(path.join(dir, relative)).isDirectory() ? filesOf(dir, relative) : [relative];
    });
}

// The files of the repository's copy that the installed tool writes, changes or no longer has.
function toolChanges(root) {
  const copy = path.join(root, TOOL_COPY);
  const mine = filesOf(TOOL_SOURCE);
  const theirs = new Set(filesOf(copy));
  const changes = mine
    .map((file) => {
      if (!theirs.has(file)) return { file, change: "create" };
      const same = readFileSync(path.join(TOOL_SOURCE, file)).equals(
        readFileSync(path.join(copy, file)),
      );
      return same ? null : { file, change: "update" };
    })
    .filter(Boolean);
  const gone = [...theirs].filter((file) => !mine.includes(file));
  return [...changes, ...gone.map((file) => ({ file, change: "delete" }))]
    .map(({ file, change }) => fileChange(`${TOOL_COPY}/${file}`, change))
    .sort((a, b) => (a.path < b.path ? -1 : 1));
}

// ---- what the decisions say, before and after ---------------------------------------------------

// A message of a thrown error as one line that does not carry where the repository sits.
const said = (root, error) =>
  String(error?.message ?? error)
    .split("\n")[0]
    .replaceAll(root, ".");

// How each row of the ledger is held under the repository's own copy of the tool, as it runs in its
// gate today; or why that cannot be said. The copy is the repository's code, run as its gate runs it.
async function before(root) {
  try {
    const tool = await import(pathToFileURL(path.join(root, TOOL_COPY, "check.mjs")).href);
    if (typeof tool.readState !== "function" || typeof tool.ledgerView !== "function") {
      return {
        view: null,
        why: "the repository's copy of the tool does not say how each row is held",
      };
    }
    const state = tool.readState(root);
    if (state.theme === null || state.ledger === null) {
      return { view: null, why: `${THEME} or the ledger is missing` };
    }
    return { view: tool.ledgerView(state) };
  } catch (error) {
    return {
      view: null,
      why: `the repository's copy of the tool could not be run: ${said(root, error)}`,
    };
  }
}

// The same under the installed tool, on the repository as the upgrade would leave it: its files as
// they are, with the ledgers the tool writes and the gate step as it would write them. And the step
// of the gate.
function after(root, written) {
  const state = readState(root);
  state.files = { ...state.files, ...written };
  if (THEME in written) state.theme = JSON.parse(written[THEME]);
  if (LEDGER in written) state.ledger = parseLedger(written[LEDGER]);
  // The stylesheet upgrade writes (its lengths, decision 0176) is the one the gate reads after,
  // read as the gate reads it: the entry file as written, with its relative imports put in place.
  // An entry that imports the file its values name (the brand's colours, the dark mode) keeps them.
  if (state.stylesheet in written) {
    const styles = loadStyles(root, state.stylesheet, written);
    state.css = styles.css;
    state.sheet = styles.sheet;
  }
  // A check the theme written now adds reads its folder of source, which the state on disk did not.
  for (const check of Object.values(state.theme?.checks ?? {}).flat()) {
    if (check?.sources && !(check.sources in (state.sources ?? {}))) {
      state.sources = { ...state.sources, [check.sources]: readSources(root, check.sources) };
    }
  }
  if (GATE_STEP in written) state.gate = written[GATE_STEP];
  if (state.theme === null || state.ledger === null) {
    const missing = `${THEME} or the ledger is missing, so the gate step of this tool fails`;
    return { view: null, gate: { green: false, problems: [missing] } };
  }
  const { problems } = gateProblems(state);
  return {
    view: ledgerView(state),
    gate: {
      green: problems.length === 0,
      problems: problems.map((line) => line.replaceAll(root, ".")),
    },
  };
}

function changedStates(was, now) {
  if (!was || !now) return [];
  const old = new Map(was.map((row) => [row.id, row.state]));
  const next = new Map(now.map((row) => [row.id, row.state]));
  const ids = [...new Set([...old.keys(), ...next.keys()])];
  return ids
    .filter((id) => old.get(id) !== next.get(id))
    .map((id) => ({ id, from: old.get(id) ?? "no row", to: next.get(id) ?? "no row" }));
}

// ---- the plan -----------------------------------------------------------------------------------

const read = (root, file) =>
  existsSync(path.join(root, file)) ? readFileSync(path.join(root, file), "utf8") : null;

// A ledger as data, or null when it is missing or is not JSON: then every entry written is new.
function parsed(text) {
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// The lines of `before` that `after` does not have, blank lines and comments left out, in order.
export function droppedLines(before, after) {
  if (before === null) return [];
  const kept = new Set(after.split("\n").map((line) => line.trimEnd()));
  return before
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.trim() !== "" && !line.trim().startsWith("#") && !kept.has(line));
}

// The browser test of the floating parts: written where the repository has the adapter's test
// browser and no such file; never over one. With the conform records it will hold. Upgrade runs no
// browser, so it never says whether that test passes.
function floatingPlan(root) {
  const records = conformRecords(root).map((record) => record.file);
  if (!hasTestBrowser(root)) {
    return { change: "none", write: false, said: { test: FLOATING_TEST, change: "none", records } };
  }
  const there = existsSync(path.join(root, FLOATING_TEST));
  const change = there ? "kept" : "create";
  return { change, write: !there, said: { test: FLOATING_TEST, change, records } };
}

// What a person reads of the browser test of the floating parts, before anything is written.
function floatingLines(said) {
  if (!said) return [];
  if (said.change === "none") {
    return [
      `floating parts: the repository lists no test browser (${browser.testPackage}), so the browser test that opens the floating parts of items of outside sources is not added`,
    ];
  }
  const lines = [
    said.change === "create"
      ? `floating parts: ${said.test} is written: on each screen that uses an item of an outside source, it opens each floating part of the item, one level only, and holds that the part has a name, that the item's own text is in the repository's words table, and that the repository's own accessibility check passes with the part open`
      : `floating parts: ${said.test} is the repository's, and is not written over`,
  ];
  lines.push(
    said.records.length > 0
      ? `  it holds the items of ${plural(said.records.length, "conform record", "conform records")}: ${said.records.join(", ")}`
      : "  it holds no item yet: the repository has no conform record",
  );
  lines.push(
    "  upgrade runs no browser: whether the screens that use those items pass is said by the repository's browser tests, on their next run, not here",
  );
  return lines;
}

// What a person reads of the browser test that measures the places of the screens.
function measuredLinesOf({ change }) {
  return [
    {
      create: `measured places: ${MEASURED_TEST} is written: it opens every state of every screen at every width and prints where one place measures differently on two screens; what differs is said, and never red`,
      kept: `measured places: ${MEASURED_TEST} is the repository's, and is not written over`,
      none: `measured places: the repository has no list of how its states are reached (tests/e2e/routes.ts), so ${MEASURED_TEST}, the browser test that compares what one place measures on every screen, is not added. To have it, copy templates/owned/measured-places.spec.ts.template of the plugin there and give it the repository's own way to open each screen`,
    }[change],
  ];
}

// Everything the upgrade of the repository at `root` would do, and what stops it. Nothing written.
export async function upgradePlan(root, accept = {}) {
  // Read first, whatever comes next: a repository that cannot be read is said to be so.
  const themeText = read(root, THEME);
  if (themeText !== null) {
    try {
      JSON.parse(themeText);
    } catch {
      throw new Error(`${THEME} is not JSON`);
    }
  }
  const tree = treeHash(path.join(root, TOOL_COPY));
  // The root of a workspace keeps no copy of the tool: its packages do, and are named.
  const space = tree === null ? workspaceOf(root) : null;
  if (space) throw new Refusal(`${workspaceLines(space).join("\n")}\nNothing was written`);
  if (tree === null) {
    throw new Refusal(
      `the repository has no copy of the tool in ${TOOL_COPY}, so there is nothing to upgrade: adopt it first (/design-assembly:adopt), or run the guide (/design-assembly:new)`,
    );
  }
  const newer = newerLedgers(root);
  if (newer.length > 0) throw new Refusal(`${newer.join("; ")}. Nothing was written`);
  const stamp = readStamp(root);
  const from = {
    version: stamp?.version ?? releaseOf(tree),
    tree,
    stamp,
    edited: stamp ? stamp.tree !== tree : null,
  };
  const to = { version: VERSION, tree: installedTree() };
  const tool = toolChanges(root);
  const stamped = stamp?.version === to.version && stamp?.tree === to.tree;
  // The gate step is the plugin's whole: one that is not the installed plugin's is written again.
  const gateStep = read(root, GATE_STEP);
  const installedStep = readFileSync(GATE_SOURCE, "utf8");
  // A repository whose gate is a script of its package, having no Makefile, gets no make step: the
  // script runs the tool, whichever version it is.
  const scripted = gateStep === null && gateHost(root).kind === "script";
  // Upgrade cannot tell a hand edit from an older plugin's step: it names every line of the
  // repository's step the installed one does not have, so a person sees what goes.
  const gateChange =
    gateStep === installedStep || scripted
      ? null
      : {
          ...fileChange(GATE_STEP, gateStep === null ? "create" : "update"),
          dropped: droppedLines(gateStep, installedStep),
        };

  // The ledgers are written again only when the tool changes: on the installed tool, a ledger
  // that is out of date is the gate's to say.
  const ledgers = [];
  const written = {};
  // A file the repository keeps out of git is derived and no person's: it is written again, and
  // nothing in it can be lost. On a clean checkout it is not there at all.
  const outOfGit = themeText === null ? [] : keptOutOfGit(JSON.parse(themeText));
  if (tool.length > 0) {
    for (const [ledger, writer] of WRITERS) {
      const made = writer(root);
      if (!made) continue;
      if (made.problem) {
        ledgers.push({
          ledger,
          file: made.file,
          added: [],
          removed: [],
          changed: [],
          problem: made.problem,
        });
        continue;
      }
      const text = read(root, made.file);
      if (text !== null && sameContent(made.file, text, made.content)) continue;
      const changes = ledgerChanges(parsed(text), made.data);
      ledgers.push(
        outOfGit.includes(made.file)
          ? { ledger, file: made.file, ...changes, removed: [], derived: true }
          : { ledger, file: made.file, ...changes },
      );
      written[made.file] = made.content;
    }
  }
  if (gateChange) written[GATE_STEP] = installedStep;
  // The plugin's lengths and the owner's defaults (decision 0176): a repository set up before them
  // gets them, each a token the rules page names; the rest of its stylesheet and of its rules page
  // is kept byte for byte. A repository plugin 0.124.0 set up kept its row height as a rule inside
  // the generated block, which the installed tool no longer writes: the rule leaves the block and
  // its height goes into the lengths block, so the gate stays green. The row height is the one the
  // repository chose (the guide's data, else its lengths block, else the old rule), never reset.
  // Each file is read as this upgrade has written it so far, so a later step builds on it.
  const soFar = (file) => written[file] ?? read(root, file);
  const stylesheet = stylesheetOf(root);
  const sheet = soFar(stylesheet);
  const old = sheet === null ? { css: null, listRow: null } : withoutOldRowRule(sheet);
  const chosenRow =
    (themeText === null ? null : (JSON.parse(themeText).inputs?.listRow ?? null)) ??
    (sheet === null ? null : listRowIn(sheet)) ??
    old.listRow;
  const lengths = Object.entries(
    lengthsFiles((file) => (file === stylesheet ? old.css : soFar(file)), {
      stylesheet,
      rules: RULES_PAGE,
      ...(chosenRow ? { listRow: chosenRow } : {}),
    }),
  ).filter(([file, content]) => soFar(file) !== content);
  for (const [file, content] of lengths) written[file] = content;
  // A generated block a plugin before 0.130.0 wrote in two spaces into a stylesheet indented
  // otherwise is said again in the stylesheet's own indentation, whitespace only, as the gate holds
  // it now (the review of item 27.5). A block in it already is left as it is.
  const indented = soFar(stylesheet);
  if (indented !== null && withBlockIndented(indented) !== indented) {
    written[stylesheet] = withBlockIndented(indented);
  }
  // A check a newer tool holds under a row the repository already has, and the tool data lacks:
  // under ledger-shapes, the check of items taken down and the check that holds the choice, which
  // reads the intake ledger the row's other checks name. Said before it is written.
  const theme = themeText === null ? null : JSON.parse(themeText);
  const shapes = theme?.checks?.["ledger-shapes"];
  const intakeFile = Array.isArray(shapes)
    ? shapes.map((check) => check?.ledgers?.intake ?? check?.intake).find(Boolean)
    : undefined;
  // Where the repository runs browser tests, the check of the floating parts of items of outside
  // sources comes with its browser test, written only where the repository has none.
  const floating = floatingPlan(root);
  if (floating.write) written[FLOATING_TEST] = floatingTest();
  // The one that compares what one place measures on every screen: no check asks for it.
  const measured = measuredPlaces(root);
  Object.assign(written, measured.files);
  const missing = Array.isArray(shapes)
    ? [
        TAKEN_DOWN_CHECK,
        {
          ...CHOOSE_FIRST_CHECK,
          ...(intakeFile && intakeFile !== INTAKE_LEDGER ? { intake: intakeFile } : {}),
        },
        ...(floating.change === "none" ? [] : [FLOATING_CHECK]),
        // A repository of a family: the locked answers of the core it pinned.
        ...(readPinnedCore(root) === null ? [] : [FAMILY_CORE_CHECK]),
        // What the rows of the sources ledger call for: the pins of the mark and the mark's use,
        // the pin of each icon set (spec 0017). Asked of the one place that says so.
        ...sourceRowChecks(root),
        // The release notes a changed rule needs, and what a template decides at every place.
        ...SHAPES_CHECKS,
      ].filter((added) => !shapes.some((check) => check?.kind === added.kind))
    : [];
  const checksAdded = missing.map((added) => ({ row: "ledger-shapes", kind: added.kind }));
  if (checksAdded.length > 0) {
    const checks = { ...theme.checks, "ledger-shapes": [...shapes, ...missing] };
    written[THEME] = renderJson({ ...theme, checks }, lineWidth(root));
  }
  // A repository with an icon set row and no answer to icons: the row answers it in the decision
  // ledger, held by the check of the icons the code uses, which the tool written now knows
  // (spec 0017, criterion 13). A row or a check of icons a person has is left as it is.
  const rowsAdded = [];
  const [iconSet] = readIconSets(root);
  const icons =
    iconSet && themeText !== null
      ? iconsDecision(root, {
          file: iconSet.file,
          themeText: written[THEME] ?? themeText,
          toolKnows: true,
        })
      : null;
  const rowsKept = icons?.kept ? [icons.kept] : [];
  if (icons?.theme) {
    written[THEME] = icons.theme;
    written[LEDGER] = icons.ledger;
    checksAdded.push({ row: ICONS_ROW, kind: ICON_USE_CHECK.kind });
    rowsAdded.push({ id: ICONS_ROW, source: iconSet.file });
  }
  // The rules page brought along (item 26.8): its section of what every screen does the same way —
  // the owner's taste for a list always, the two rules where the gate holds the decision sheet they
  // are settled through. A page the scripts did not write is left alone; the rest of the page is
  // kept as this upgrade has written it so far, so the lengths section above stays.
  const page = soFar(RULES_PAGE);
  const sheetHeld = Object.hasOwn(
    JSON.parse(written[THEME] ?? themeText ?? "{}")?.checks ?? {},
    "decision-sheet",
  );
  if (from.version !== to.version && page?.includes(RULES_TITLE)) {
    const next = withSameSection(page, actionRulesOf(root), { asking: sheetHeld });
    if (next !== page) written[RULES_PAGE] = next;
  }
  const was = tool.length > 0 ? await before(root) : { view: null };
  const now = after(root, written);
  const decisions = changedStates(was.view, now.view);
  const unseen = tool.length > 0 && was.view === null ? [was.why] : [];

  const lost = ledgers.filter((ledger) => ledger.removed.length > 0);
  const losing = lost.reduce((sum, ledger) => sum + ledger.removed.length, 0);
  const changes =
    tool.length > 0 ||
    !stamped ||
    gateChange !== null ||
    checksAdded.length > 0 ||
    floating.write ||
    measured.change === "create" ||
    lengths.length > 0;
  const blocked = [];
  const accepted = [];
  if (changes && losing > 0) {
    if (accept.lost) accepted.push(ACCEPT.lost);
    else {
      blocked.push({
        why: `writing the ledgers again would lose ${plural(losing, "entry", "entries")} from ${lost.map((ledger) => ledger.file).join(", ")}`,
        accept: ACCEPT.lost,
      });
    }
  }
  if (changes && !now.gate.green) {
    if (accept.red) accepted.push(ACCEPT.red);
    else {
      blocked.push({
        why: `the gate would be red after upgrading: ${now.gate.problems[0]}${now.gate.problems.length > 1 ? `; and ${now.gate.problems.length - 1} more` : ""}`,
        accept: ACCEPT.red,
      });
    }
  }
  // A real upgrade, one that brings another version, adds an entry on top of the release notes
  // (spec 0029): said in the plan, and written with the rest. A gate step alone written again, or
  // the same version's tool brought again, is no step of the version, and adds none. A preview
  // writes nothing.
  const notes =
    from.version !== to.version && blocked.length === 0
      ? await notesEntry(root, {
          from,
          to,
          tool,
          checksAdded,
          rowsAdded,
          accepted,
          lost: accept.lost ? lost : [],
          on: accept.on ?? localDay(),
        })
      : null;
  if (notes) written[RELEASE_NOTES] = notes.text;
  const files =
    blocked.length > 0
      ? []
      : [
          ...tool,
          ...Object.keys(written).map((file) =>
            fileChange(file, read(root, file) === null ? "create" : "update"),
          ),
          ...(stamped ? [] : [fileChange(STAMP, stamp === null ? "create" : "update")]),
        ];
  return {
    from,
    to,
    tool_files: tool,
    ledgers,
    decisions,
    gate: now.gate,
    blocked,
    accepted,
    gate_step: gateChange,
    checks_added: checksAdded,
    rows_added: rowsAdded,
    rows_kept: rowsKept,
    floating_parts: floating.said,
    measured_places: { test: MEASURED_TEST, change: measured.change },
    not_seen: unseen,
    release_note: notes?.entry ?? null,
    files,
    written,
  };
}

// The book's words a repository that writes its book in its own words still lacks: none where it
// keeps no words file, or the file cannot be read.
async function missingBookWords(root) {
  const text = read(root, "design/book-words.json");
  if (text === null) return [];
  let own;
  try {
    own = JSON.parse(text);
  } catch {
    return [];
  }
  if (own === null || typeof own !== "object" || Array.isArray(own)) return [];
  const { WORDS } = await import("./book.mjs");
  return Object.keys(WORDS).filter((key) => !(key in own));
}

// The entry of the release notes an upgrade adds: from, to, the tool files, the checks and rows
// added, the entries lost a person accepted, and what is left after it that this command knows (the
// book's words still missing). It marks each forward step of the stamp git keeps that no entry
// marks yet, so the version part of the seven reads every upgrade since the notes began. The first
// entry of a repository upgraded before them marks those earlier steps as one range,
// `before-notes FROM -> TO`, and says how many there were: they had no entry, and owe none.
async function notesEntry(root, { from, to, tool, checksAdded, rowsAdded, accepted, lost, on }) {
  const old = read(root, RELEASE_NOTES);
  const labels = labelsOf(root);
  const history = from.version ? stampVersions(root, from.version).versions : [];
  const versions = history.at(-1) === to.version ? history : [...history, to.version];
  const first = parseNotes(old).entries.length === 0;
  const at = from.version ? versions.lastIndexOf(from.version) : -1;
  const earlier = first && at > 0 ? notedSteps(versions.slice(0, at + 1), null).since : 0;
  const steps = first
    ? from.version && isForward(from.version, to.version)
      ? [[from.version, to.version]]
      : []
    : uncoveredSteps(versions, old);
  const words = await missingBookWords(root);
  const entry = {
    on,
    title: `upgraded to design-assembly ${to.version}`,
    what: `the tool copy from ${from.version ?? "an unknown version"} to ${to.version}`,
    why: "the installed plugin is newer than the repository's copy of its tool",
    screens: [],
    lines: [
      ...(earlier > 0 ? [labels.beforeNotes.replace("{n}", String(earlier))] : []),
      `tool files: ${tool.length}`,
      `checks added: ${checksAdded.map((item) => `${item.row} gains ${item.kind}`).join(", ") || "none"}`,
      `rows added: ${rowsAdded.map((item) => item.id).join(", ") || "none"}`,
      ...(lost.length > 0
        ? [
            `entries lost, which the person accepted (${accepted.join(", ")}): ${lost.map((ledger) => `${ledger.file} ${ledger.removed.length}`).join(", ")}`,
          ]
        : []),
      ...(words.length > 0
        ? [
            `left to do: design/book-words.json lacks ${words.length} word(s) of the book: ${words.slice(0, WORDS_SHOWN).join(", ")}${words.length > WORDS_SHOWN ? ", …" : ""}`,
          ]
        : []),
    ],
    plugin: to.version,
    markers: [
      ...(earlier > 0 ? [{ kind: "before-notes", from: versions[0], to: from.version }] : []),
      ...steps.map(([one, other]) => ({ kind: "upgrade", from: one, to: other })),
    ],
  };
  return { entry, text: addEntry(old, entry, labels) };
}

// Writes what the plan says, and nothing else.
function write(root, plan) {
  // What each file was before, the first time an open setup writes it: the way out puts it back.
  noteBefore(
    root,
    plan.files.map((file) => file.path),
  );
  for (const file of plan.files) {
    const full = path.join(root, file.path);
    if (file.change === "delete") {
      rmSync(full);
      continue;
    }
    mkdirSync(path.dirname(full), { recursive: true });
    if (file.path === STAMP) writeFileSync(full, stampText());
    else if (file.path.startsWith(`${TOOL_COPY}/`)) {
      writeFileSync(
        full,
        readFileSync(path.join(TOOL_SOURCE, file.path.slice(TOOL_COPY.length + 1))),
      );
    } else writeFileSync(full, plan.written[file.path]);
  }
  // A setup in one sitting is one commit: what is written while one is open is noted for it.
  noteWritten(
    root,
    plan.files.map((file) => file.path),
  );
}

// ---- for a person -------------------------------------------------------------------------------

const fromText = ({ version, stamp, edited }) => {
  if (stamp) {
    return `version ${version}, as stamped${edited ? "; the copy was changed after it was stamped" : ""}`;
  }
  return version
    ? `version ${version} by its content (no stamp)`
    : "an unknown version (no stamp): compared by content";
};

function listed(lines, label, keys) {
  if (keys.length === 0) return;
  for (const key of keys.slice(0, SHOWN)) lines.push(`    ${label} ${key}`);
  if (keys.length > SHOWN)
    lines.push(`    and ${keys.length - SHOWN} more ${label}, listed with --json`);
}

export function report(plan, dryRun) {
  const lines = [`from: ${fromText(plan.from)}`, `to: version ${plan.to.version}`];
  if (plan.tool_files.length === 0) {
    lines.push("", "tool: the repository's copy is already the installed plugin's tool");
  } else {
    lines.push("", `tool files: ${plan.tool_files.length}`);
    for (const file of plan.tool_files) lines.push(`  ${file.change.padEnd(9)} ${file.path}`);
    lines.push("", "ledgers the tool writes, written again by the installed tool:");
    if (plan.ledgers.length === 0) lines.push("  none would differ");
    for (const ledger of plan.ledgers) {
      if (ledger.problem) {
        lines.push(`  ${ledger.file}: cannot be written: ${ledger.problem}`);
        continue;
      }
      if (ledger.derived) {
        lines.push(
          `  ${ledger.file}: kept out of git: nothing in it is a person's, so it is written again from the source`,
        );
        continue;
      }
      const { added, removed, changed } = ledger;
      lines.push(
        `  ${ledger.file}: ${added.length} added, ${removed.length} removed, ${changed.length} changed${added.length + removed.length + changed.length === 0 ? " (only the order or the layout differs)" : ""}`,
      );
      listed(lines, "removed", removed);
      listed(lines, "added", added);
      listed(lines, "changed", changed);
    }
    lines.push("", "decisions that change state:");
    if (plan.not_seen.length > 0) lines.push(`  cannot be said: ${plan.not_seen.join("; ")}`);
    else if (plan.decisions.length === 0) lines.push("  none");
    for (const item of plan.decisions) lines.push(`  ${item.id}: ${item.from} -> ${item.to}`);
  }
  lines.push(
    "",
    plan.gate.green
      ? "gate after upgrading: green (the design-assembly step of the repository's gate)"
      : `gate after upgrading: red (the design-assembly step of the repository's gate), ${plural(plan.gate.problems.length, "problem", "problems")}:`,
  );
  if (!plan.gate.green) {
    for (const line of plan.gate.problems.slice(0, SHOWN)) lines.push(`  ${line}`);
  }
  if (plan.gate_step) {
    lines.push(
      plan.gate_step.change === "create"
        ? `gate step: ${plan.gate_step.path} is missing, and is written as the installed plugin's`
        : `gate step: ${plan.gate_step.path} differs from the installed plugin's, and is written again`,
    );
    for (const line of plan.gate_step.dropped.slice(0, SHOWN))
      lines.push(`  drops: ${line.trim()}`);
    if (plan.gate_step.dropped.length > SHOWN) {
      lines.push(
        `  and ${plan.gate_step.dropped.length - SHOWN} more lines it drops, listed with --json`,
      );
    }
  }
  for (const line of plan.rows_kept ?? []) lines.push(`row: ${line}`);
  for (const item of plan.rows_added ?? []) {
    lines.push(`row: ${item.id} is added to ${LEDGER}, answered by ${item.source}`);
  }
  for (const item of plan.checks_added ?? []) {
    lines.push(
      `check: ${item.row} gains ${item.kind}, which turns the gate red ${ADDED_CHECKS[item.kind]}`,
    );
  }
  lines.push(...floatingLines(plan.floating_parts));
  if (plan.measured_places) lines.push(...measuredLinesOf(plan.measured_places));
  for (const item of plan.accepted) lines.push(`accepted by the person: ${item}`);
  lines.push("", "files:");
  if (plan.files.length === 0) lines.push("  nothing to write");
  for (const file of plan.files) lines.push(`  ${file.change.padEnd(9)} ${file.path}`);
  const blind = LIMITS.filter((limit) => limit.area === "upgrade" && limit.status === "open");
  lines.push(`upgrade does not see: ${blind.map((limit) => limit.id).join(", ")} (${LIMITS_FILE})`);
  if (plan.blocked.length > 0) {
    for (const item of plan.blocked) {
      lines.push(
        `stopped: ${item.why}. Read what is listed above; if you accept it, run again with ${item.accept}`,
      );
    }
    lines.push("nothing was written");
  } else if (dryRun) lines.push("preview only: nothing was written");
  else if (plan.files.length === 0) lines.push("done: nothing to upgrade");
  else
    lines.push(
      `done: ${plural(plan.files.length, "file", "files")} written, the stamp says version ${plan.to.version}`,
    );
  return `${lines.join("\n")}\n`;
}

// ---- the release notes --------------------------------------------------------------------------

// The release notes: what the installed version changes in this repository, on the frame every
// document shares, made from the facts of the answer and nothing else.
export function documentOf(plan, dryRun, origin) {
  const losing = plan.ledgers.flatMap((ledger) =>
    ledger.removed.map((key) => `${ledger.file}: ${key}`),
  );
  // Only the gate step may differ: the tool is current, and the step is written all the same.
  const toolCurrent = plan.tool_files.length === 0;
  const current = toolCurrent && plan.gate_step === null;
  const stopped = plan.blocked.length > 0;
  const measured = (text) => ({ kind: "measurement", text });
  const conclusion = current
    ? `This repository already runs the tool of version ${plan.to.version}.`
    : `Upgrading from ${fromText(plan.from)} to version ${plan.to.version} changes ${plural(plan.tool_files.length, "tool file", "tool files")}${plan.gate_step ? ", the gate step" : ""} and ${plural(plan.ledgers.length, "ledger", "ledgers")}; ${stopped ? "it stops and waits on you" : plan.gate.green ? "the gate stays green" : "the gate is red, as you accepted"}.`;
  const attention = [
    losing.length > 0 && {
      title: `${plural(losing.length, "ledger entry would be lost", "ledger entries would be lost")}`,
      detail: "An entry the installed tool would not write again. Read each one before you accept.",
    },
    !plan.gate.green && {
      title: "The gate would be red after upgrading",
      detail: plan.gate.problems[0],
    },
    plan.decisions.length > 0 && {
      title: `${plural(plan.decisions.length, "decision changes state", "decisions change state")}`,
      detail: plan.decisions.map((item) => `${item.id}: ${item.from} to ${item.to}`).join("; "),
    },
    !toolCurrent && {
      title: `${plural(plan.tool_files.length, "tool file changes", "tool files change")}`,
      detail: "The repository's copy becomes the installed plugin's tool, and the stamp says so.",
    },
  ].filter(Boolean);
  const findings = [
    losing.length > 0 && {
      severity: "high",
      title: "Writing the ledgers again would lose entries",
      detail:
        "The installed tool would not write these entries again. The upgrade stops unless you accept it.",
      evidence: losing.slice(0, 20),
    },
    !plan.gate.green && {
      severity: "high",
      title: "The gate would be red after upgrading",
      evidence: plan.gate.problems.slice(0, 10),
    },
    plan.decisions.length > 0 && {
      severity: "medium",
      title: "Decisions that change state",
      evidence: plan.decisions.map((item) => `${item.id}: ${item.from} to ${item.to}`),
    },
    ...plan.ledgers
      .filter((ledger) => ledger.removed.length === 0)
      .map((ledger) => ({
        severity: "low",
        title: `${ledger.file} is written again`,
        evidence: ledger.problem
          ? [ledger.problem]
          : [
              `${ledger.added.length} added, ${ledger.changed.length} changed`,
              ...[...ledger.added, ...ledger.changed].slice(0, 10),
            ],
      })),
    !toolCurrent && {
      severity: "note",
      title: "The tool files that change",
      evidence: plan.tool_files.map((file) => `${file.change} ${file.path}`),
    },
    plan.gate_step && {
      severity: "note",
      title: `${plan.gate_step.path} is written as the installed plugin's`,
      evidence: [
        plan.gate_step.change === "create"
          ? "the repository has no gate step"
          : "the repository's gate step differs from the installed plugin's",
        ...plan.gate_step.dropped.slice(0, 10).map((line) => `it drops: ${line.trim()}`),
      ],
    },
  ].filter(Boolean);
  const recommendations = [
    ...plan.blocked.map((item) => ({
      what: "Read what would be lost or broken before you accept it",
      basis: measured(item.why),
      action: `Accept it only if you mean to: run the upgrade again with ${item.accept}.`,
      command: `${UPGRADE} ${item.accept}`,
    })),
    !current &&
      !stopped &&
      dryRun && {
        what: "Upgrade: nothing it writes loses an entry or turns the gate red",
        basis: measured(
          `${plural(plan.files.length, "file", "files")} would be written; the gate after upgrading is ${plan.gate.green ? "green" : "red, as accepted"}`,
        ),
        action: "Run the upgrade, then the repository's gate.",
        command: UPGRADE,
      },
  ].filter(Boolean);
  const next = [
    ...plan.blocked.map((item) => ({
      command: `${UPGRADE} ${item.accept}`,
      why: `only if you accept that ${item.why}`,
    })),
    !current && !stopped && dryRun && { command: UPGRADE, why: "write what this preview lists" },
    !current &&
      !stopped &&
      !dryRun && { command: "make check", why: "the repository's whole gate, after the upgrade" },
  ].filter(Boolean);
  const blind = LIMITS.filter(
    (limit) => ["upgrade", "document"].includes(limit.area) && limit.status === "open",
  );
  return {
    kind: "release-notes",
    title: "Release notes",
    lede: `What version ${plan.to.version} of the plugin changes in this repository.`,
    origin,
    version: VERSION,
    scope: [
      `The repository's copy of the tool, ${TOOL_COPY}, against the installed plugin's`,
      `The tool stamp, ${STAMP}: ${plan.from.stamp ? `version ${plan.from.stamp.version}` : "none in this repository"}`,
      "The ledgers the tool writes, written again by the installed tool",
      `The gate step, ${GATE_STEP}, against the installed plugin's`,
      "The design-assembly step of the repository's gate, on the repository as the upgrade would leave it",
    ],
    decision: {
      conclusion,
      figures: [
        { value: String(plan.tool_files.length), label: "tool files change" },
        { value: String(losing.length), label: "ledger entries would be lost" },
        { value: String(plan.decisions.length), label: "decisions change state" },
      ],
      attention: attention.slice(0, 3),
      decide: plan.blocked.map((item) => ({
        what: "Accept it, or leave the repository as it is",
        detail: item.why,
        command: `${UPGRADE} ${item.accept}`,
      })),
    },
    findings,
    recommendations,
    next,
    blind: blind.map(({ id, note }) => ({ id, note })),
  };
}

// ---- the command --------------------------------------------------------------------------------

const USAGE = `usage: node upgrade.mjs [--target DIR] [--dry-run] [--json] [--accept-lost-entries]
                        [--accept-red-gate] [--on YYYY-MM-DD] [--out DIR [--format html|pdf]]

  --target               The repository to upgrade. The folder this is run from when not given.
  --dry-run              Show what would change. Nothing is written.
  --accept-lost-entries  The person read the entries the ledgers would lose, and accepts it.
  --accept-red-gate      The person read why the gate would be red, and accepts it.
  --on                   The day of the upgrade's entry in the log, as YYYY-MM-DD. Without it,
                         today where the command runs.
  --json                 One JSON document: from, to, tool_files, ledgers, decisions, gate,
                         blocked, accepted, gate_step, files.
  --out                  Also write the release notes into that folder.

  Writes the tool folder, the tool stamp, the gate step and the ledgers the tool writes, and the
  plugin's block of lengths where the stylesheet lacks it. Never a ledger row a person wrote, the
  rest of the stylesheet, the Makefile, or a tool of the repository's own.

  Ends with 0 when there is nothing to upgrade or the upgrade is done (or, previewed, can be
  done), 1 when it stopped because an entry would be lost or the gate would be red, 2 on a wrong
  call, a repository with no copy of the tool, or one that cannot be read.
`;

const FLAGS = {
  "--dry-run": "switch",
  [ACCEPT.lost]: "switch",
  [ACCEPT.red]: "switch",
  "--on": "value",
  ...DOCUMENT_FLAGS,
};

async function main(args) {
  const call = readCall(args, FLAGS);
  if (call.problem) return refuse(call.problem, USAGE);
  if (call.help) return void stdout.write(USAGE);
  const root = call.target;
  const dryRun = call.flags["--dry-run"] === true;
  const on = call.flags["--on"];
  if (on !== undefined && !isDay(on))
    return refuse(`--on ${on} is not a day written YYYY-MM-DD`, USAGE);
  // A wrong call for a document is refused before anything is read.
  const asked = requested(call);
  const plan = await upgradePlan(root, {
    lost: call.flags[ACCEPT.lost] === true,
    red: call.flags[ACCEPT.red] === true,
    ...(on ? { on } : {}),
  });
  if (!dryRun && plan.blocked.length === 0) write(root, plan);
  const handed = await handOver(asked, root, (origin) => documentOf(plan, dryRun, origin));
  // A machine gets what the report is written from; the files as a list, never their content.
  const facts = Object.fromEntries(Object.entries(plan).filter(([key]) => key !== "written"));
  return finish({
    json: call.json,
    result: {
      dry_run: dryRun,
      ...facts,
      files: [...plan.files, ...(handed.data.files ?? [])],
      ...(handed.data.not_written ? { not_written: handed.data.not_written } : {}),
    },
    text: `${report(plan, dryRun)}${handed.text}`,
    work: plan.blocked.length > 0 || handed.work,
  });
}

await start(import.meta.url, main);
