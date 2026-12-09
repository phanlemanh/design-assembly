// The counting commands of the scoreboard (spec 0022, criteria 3 and 4; docs/scoreboard/definition.json).
// Both read one build of a screen as a range of commits of a repository: what the build added is
// what it decided. They count; they judge nothing.
//
//   node tools/scoreboard_count.mjs m1 --repo DIR --range BASE..HEAD [--ledgers DIR] [--since REV]
//     M1, the silent decisions of one build, by kind, against the ledgers of DIR as it stands (the
//     copy checked out at the end of its build, its gate run); the structure cells with no row
//     (definition 5) are read in git at the head of the range (tools/scoreboard_structure.mjs).
//     --ledgers reads the ledgers of another copy (branch P) to measure a build of the control
//     branch against them: the deviation, which counts a structure cell built against a row, not
//     one with no row.
//     Each kind gives what it counted as the definition reads it (counted), then strikes by itself
//     what the reviewer of the baseline struck by rule (tools/scoreboard_strikes.mjs) and gives what
//     is left (count). --since names the commit the copy stood at when the run took it (the base of
//     the build's range when not given): a component the repository defined there is not the
//     build's choice. In the deviation it also lets rule L15 (definition 7) tell a screen's own part
//     from a copy of a part an earlier screen of the run defined; without it L15 strikes nothing.
//   node tools/scoreboard_count.mjs m3 --repo DIR --definition 2|3 --build SCREEN=BASE..HEAD [--build ...]
//     M3, the design questions each build cost the owner, the builds given in the order they ran,
//     by the version of the definition the run names: under definition 3 a question whose item
//     starts with screens: is repository-level, as are questions waiting before every build. A
//     declared list (kind chosen) is not a question: it is struck by name.
//   node tools/scoreboard_count.mjs consistency --repo DIR --range BASE..HEAD --screen ID=KIND:FILE [--screen ...]
//     D1, D2 and D3 of definition 4, for what one branch of one case built (the range of the whole
//     run in that copy) and the screens it built, each with the whole repository beside
//     (tools/scoreboard_consistency.mjs).
//
// Each prints JSON. A kind with no ledger to compare with says `not_compared` and why: it is never
// counted as 0. Ends with 0 when it counted, 2 on a wrong call or a range git cannot read.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { resolveSpec } from "./scoreboard_imports.mjs";
import {
  pinnedSources,
  requiredByBehaviours,
  strikeComponents,
  strikeStates,
  strikeValues,
} from "./scoreboard_strikes.mjs";
import {
  AGAINST_KIND,
  cellsAgainstRows,
  NOT_A_DEVIATION,
  ONLY_A_DEVIATION,
  STRUCTURE_KIND,
  structureCells,
} from "./scoreboard_structure.mjs";

// The kinds of M1 the machine counts, and what the definition leaves to the reviewer: under
// definition 5 (answer 21a) the machine counts the structure cells too, and the reviewer strikes
// what the builder declared.
export const MACHINE_KINDS = [
  "raw-value",
  "unregistered-component",
  "untold-state",
  STRUCTURE_KIND,
  AGAINST_KIND,
];
export const REVIEWER_KINDS = ["self-declared"];

// The code of a screen: sources under src/, without tests, stories and generated files. In a
// monorepo (workspaces in package.json, or pnpm-workspace.yaml), also the code of every workspace
// under apps/ and packages/, without tests (a test folder, .test, .spec, .dom), stories, type
// declarations, configuration, built or generated files, and the plugin's design/ and tools/ there.
const SOURCE = /^src\/(?!generated\/).+(?<!\.test|\.spec|\.stories)\.(tsx?|jsx?|css)$/;
const WORKSPACE = /^(?:apps|packages)\/[^/]+\/(?!design\/|tools\/).+\.(tsx?|jsx?|css)$/;
const NOT_WORKSPACE_CODE =
  /(?:^|\/)(?:node_modules|dist|build|out|coverage|\.next|\.turbo|generated|tests?|__tests__)\/|\.(?:test|spec|stories|dom)\.[jt]sx?$|\.d\.ts$|\.config\.[^/]+$/;
export const isScreenCode = (file, monorepo) =>
  SOURCE.test(file) || (monorepo && WORKSPACE.test(file) && !NOT_WORKSPACE_CODE.test(file));
const PACKAGES = "packages";
const SCREEN_LIST = "src/screens.ts";
export const LEDGER = {
  tokens: "design/tokens.json",
  registry: "design/component-registry.json",
  behaviors: "design/behaviors.md",
  states: "design/states.json",
  decisions: "design/decisions.yaml",
  waiting: "design/waiting/",
  sources: "design/sources/",
  structure: "design/structure.yaml",
  structureFolder: "design/structure/",
};
// A row of the ledger of decisions that waits on the owner says so in its note, in the words the
// plugin's decision sheet reads (UNCONFIRMED of its waiting.mjs).
const UNCONFIRMED = /has not (confirmed|reviewed)/;
const BUILT_IN = new Set(["Fragment", "Suspense", "StrictMode", "Profiler"]);
const ALWAYS_TOLD = ["ready"];

const BUFFER = 256 * 1024 * 1024;
const run = (repo, ...args) =>
  spawnSync("git", ["-C", repo, "-c", "core.quotepath=false", ...args], {
    encoding: "utf8",
    maxBuffer: BUFFER,
  });

const revision = (repo, rev) => {
  const found = run(repo, "rev-parse", "--verify", "--quiet", `${rev}^{commit}`);
  if (found.status !== 0) throw new Error(`git cannot read the revision ${rev} in ${repo}`);
  return found.stdout.trim();
};

const showAt = (repo, rev, file) => {
  const shown = run(repo, "show", `${rev}:${file}`);
  return shown.status === 0 ? shown.stdout : null;
};

// The lines a range added, each with its file and line number, from a diff without context: under
// src/ for M1, or under the folders given (none: the whole repository).
export const addedLines = (repo, base, head, folders = ["src/"]) => {
  const diff = run(
    repo,
    "diff",
    "--unified=0",
    "--no-color",
    "--no-renames",
    base,
    head,
    ...(folders.length > 0 ? ["--", ...folders] : []),
  );
  if (diff.status !== 0) {
    throw new Error(
      `git cannot compare ${base} and ${head}: ${diff.error?.message ?? diff.stderr}`,
    );
  }
  const lines = [];
  let file = null;
  let next = 0;
  for (const line of diff.stdout.split("\n")) {
    if (line.startsWith("+++ ")) {
      file = line === "+++ /dev/null" ? null : line.slice(6).replace(/\t$/, "");
    } else if (line.startsWith("@@")) {
      next = Number(/\+(\d+)/.exec(line)?.[1] ?? 0);
    } else if (line.startsWith("+") && file) {
      lines.push({ file, line: next, text: line.slice(1) });
      next += 1;
    }
  }
  return lines;
};

export const isComment = (text) => /^\s*(\/\/|\/\*|\*|\{\/\*)/.test(text);
// A line without its comments: a block comment inside it, or a trailing one (not a URL's //).
const withoutComments = (text) =>
  text.replace(/\{?\/\*.*?\*\/\}?/g, "").replace(/(^|[^:"'])\/\/.*$/, "$1");

// A value written straight into the code where the ledger has a token for that kind of value.
const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const UTILITY =
  "bg|text|border|ring|fill|stroke|outline|from|via|to|divide|accent|caret|decoration|shadow|placeholder";
// Only these shapes are seen; a value written another way is left to the reviewer.
const STYLE = String.raw`(?<=style=\{\{[^}]*`;
const SPACING_KEYS =
  "padding|margin|gap|width|height|top|left|right|bottom|inset|borderRadius|fontSize|lineHeight";
const RAW_PATTERNS = [
  {
    what: "hex colour",
    re: /(?<!(?:href|to)=["'])(?<=["'`(,:[\s])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g,
  },
  { what: "colour function", re: /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\((?!\s*var\()/g },
  {
    what: "palette colour",
    re: new RegExp(`\\b(?:${UTILITY})-(?:(?:${PALETTE})-(?:50|[1-9]00|950)|white|black)\\b`, "g"),
  },
  // An arbitrary value, but not a variant (data-[state=open]:) nor a token (text-[var(--x)]).
  { what: "arbitrary value", re: /\b[a-z][a-z0-9-]*-\[(?!var\()[^\]\s]+\](?!:)/g },
  {
    what: "length in a style",
    re: new RegExp(`${STYLE}:\\s*["']?)\\d+(?:\\.\\d+)?(?:px|rem|em)\\b`, "g"),
  },
  {
    what: "number in a style",
    re: new RegExp(`${STYLE}\\b(?:${SPACING_KEYS}):\\s*)\\d+(?:\\.\\d+)?(?![\\d.%a-z"'])`, "g"),
  },
];
const CSS_LENGTH = { what: "length in css", re: /\b\d+(?:\.\d+)?(?:px|rem|em)\b/g };
// Where tokens are defined, and media queries, are not decisions of a screen.
const NOT_A_VALUE = /^\s*(--[\w-]+\s*:|@media|@container)/;

// M1's raw-value kind and the consistency measure D3 read a value the same way: one rule, here.
export const rawValuesOf = ({ file, line, text: written }) => {
  const text = withoutComments(written);
  if (file.endsWith(".css") && NOT_A_VALUE.test(text)) return [];
  const patterns = file.endsWith(".css") ? [...RAW_PATTERNS, CSS_LENGTH] : RAW_PATTERNS;
  const spans = patterns.flatMap(({ what, re }) =>
    [...text.matchAll(re)].map((m) => ({
      what,
      start: m.index,
      end: m.index + m[0].length,
      value: m[0],
    })),
  );
  spans.sort((a, b) => a.start - b.start || b.end - a.end);
  const kept = [];
  for (const span of spans) {
    if (kept.length > 0 && span.start < kept[kept.length - 1].end) continue;
    kept.push(span);
  }
  return kept.map((span) => ({ file, line, what: span.what, value: span.value }));
};

// A JSX tag of a component; a one-letter name or one followed by extends is a type parameter. Lines
// are read one at a time, so a name that ends its line (the props below) ends at the line's end.
const COMPONENT =
  /(?<![\w$.])<([A-Z][A-Za-z0-9]+)(?:\.[A-Za-z0-9.]+)?(?!\s+extends\b)(?=[\s/>]|$)/g;

const toldStates = (behaviors, states) => {
  const told = new Set(ALWAYS_TOLD);
  for (const m of behaviors.matchAll(/^\s*-\s+\*\*[^*\n]*\(([a-z][a-z -]*)\)\s*:\*\*/gm))
    told.add(m[1].trim().replace(/\s+/g, "-"));
  for (const name of states?.required ?? []) told.add(name);
  return told;
};

const parseJson = (text, name) => {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`${name} cannot be read as JSON: ${error.message}`, { cause: error });
  }
};

// The ledgers a build is measured against, read from a copy as it stands at the end of the build:
// some of them are derived and kept out of git (the component registry is written again by the
// design gate). Those of the repository itself, or of another copy (branch P) when `ledgers` names
// one.
// The repository keeps them in design/ at its root, or (a monorepo, before spec 0026) in the
// design/ of one of its packages: each ledger is looked for at the root first.
export const ledgerPath = (dir, file) => {
  const direct = path.join(dir, file);
  if (existsSync(direct)) return direct;
  const packages = path.join(dir, PACKAGES);
  if (!existsSync(packages) || !statSync(packages).isDirectory()) return null;
  for (const name of readdirSync(packages).sort()) {
    const inside = path.join(packages, name, file);
    if (existsSync(inside)) return inside;
  }
  return null;
};
const ledgerReader = (dir) => (file) => {
  const full = ledgerPath(dir, file);
  return full && statSync(full).isFile() ? readFileSync(full, "utf8") : null;
};
// The pinned sources of the ledgers (design/sources/*.json), read whole; one that cannot be read is
// left out (the ledger's own check says so, not this count).
const sourcesOf = (dir) => {
  const folder = ledgerPath(dir, LEDGER.sources);
  if (!folder || !statSync(folder).isDirectory()) return [];
  return readdirSync(folder)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .flatMap((name) => {
      try {
        return [JSON.parse(readFileSync(path.join(folder, name), "utf8"))];
      } catch {
        return [];
      }
    });
};

// A monorepo at a revision: its package.json names workspaces, or it has pnpm-workspace.yaml.
const isMonorepoAt = (repo, rev) => {
  if (showAt(repo, rev, "pnpm-workspace.yaml") !== null) return true;
  try {
    return Boolean(JSON.parse(showAt(repo, rev, "package.json") ?? "{}").workspaces);
  } catch {
    return false;
  }
};

// The components a range defines anew: a build that writes its own Notice did not take the one an
// older file defined under that name.
const DEFINITION = /\b(?:function|const|let|class)\s+([A-Z][A-Za-z0-9_]*)/g;
const definedIn = (lines) =>
  new Set(lines.flatMap((l) => [...l.text.matchAll(DEFINITION)].map((m) => m[1])));
const definedBetween = (repo, base, head) =>
  definedIn(addedLines(repo, base, head, []).filter((l) => /\.(tsx?|jsx?)$/.test(l.file)));
// Rule L15 of the deviation (definition 7, spec 0033) splits what the run defined anew in two: the
// names this screen defined (the start of the build to its end), and those the earlier screens of
// the run defined (the commit the case's copy started from, --since, to the start of the build), so
// a name defined again is known as a copy. Without --since the two cannot be told apart.
const NO_SINCE =
  "L15 struck nothing: without --since, the commit the case's copy started from, the count cannot tell the first screen that defines a part from a later screen of the run that copies it";
const ownPartsOf = (repo, before, from, to) => ({
  definedHere: definedBetween(repo, from, to),
  definedEarlier: definedBetween(repo, before, from),
});
const defines = (text, name) =>
  text !== null &&
  new RegExp(`\\b(?:function|const|let|class)\\s+${name.replace(/[$]/g, "\\$&")}\\b`).test(text);

// Whether a use takes a component from the file that defined it before the run: the file itself,
// or the file its import resolves to (through an index that passes it on). A package is not that
// file, even when an older file defined a component of the same name.
const heldBeforeIn = (repo, before) => (use, spec) => {
  if (!spec) return defines(showAt(repo, before, use.file), use.name);
  if (spec.namespace) return false;
  const file = resolveSpec(repo, use.file, spec.from, spec.original);
  return file !== null && defines(showAt(repo, before, file), spec.original);
};

const notCompared = (file) => ({ not_compared: `no ${file} to compare with` });

// The names of the states a list of screens gives, each with the line it stands on.
const stateNames = (text) => {
  const names = new Map();
  (text ?? "").split("\n").forEach((line, index) => {
    for (const m of line.matchAll(/\bname:\s*["']([^"']+)["']/g)) {
      if (!names.has(m[1])) names.set(m[1], index + 1);
    }
  });
  return names;
};

const registryNames = (text) => {
  const components = parseJson(text, LEDGER.registry).components;
  if (!Array.isArray(components)) throw new Error(`${LEDGER.registry} has no list of components`);
  return new Set(components.map((c) => c?.name));
};

export function countSilent({ repo, base, head, ledgers = null, since = null }) {
  const from = revision(repo, base);
  const to = revision(repo, head);
  const before = since ? revision(repo, since) : from;
  // The repository's own ledgers are read as they stand: the copy must stand at the build's end.
  if (!ledgers && revision(repo, "HEAD") !== to) {
    throw new Error(`${repo} is not checked out at ${head}: its ledgers would not be the build's`);
  }
  const read = ledgerReader(ledgers ?? repo);
  const monorepo = isMonorepoAt(repo, to);
  const added = addedLines(repo, from, to, monorepo ? [] : ["src/"]).filter(
    (l) => isScreenCode(l.file, monorepo) && !isComment(l.text),
  );
  const kinds = {};
  const behaviors = read(LEDGER.behaviors);

  const tokens = read(LEDGER.tokens);
  kinds["raw-value"] =
    tokens === null ? notCompared(LEDGER.tokens) : strikeValues(added.flatMap(rawValuesOf));

  const registry = read(LEDGER.registry);
  if (registry === null) kinds["unregistered-component"] = notCompared(LEDGER.registry);
  else {
    const known = registryNames(registry);
    const uses = [];
    for (const l of added.filter((a) => /\.(tsx|jsx)$/.test(a.file))) {
      for (const m of l.text.matchAll(COMPONENT)) {
        if (!known.has(m[1]) && !BUILT_IN.has(m[1]))
          uses.push({ name: m[1], file: l.file, line: l.line });
      }
    }
    const texts = new Map();
    const once = (key, load) => {
      if (!texts.has(key)) texts.set(key, load());
      return texts.get(key);
    };
    const components = strikeComponents(uses, {
      textAt: (file) => once(`to:${file}`, () => showAt(repo, to, file)),
      textBefore: (file) => once(`from:${file}`, () => showAt(repo, from, file)),
      definedAnew: definedBetween(repo, before, to),
      // L15 strikes only in the deviation, and only where --since names the copy's start.
      own: ledgers && since ? ownPartsOf(repo, before, from, to) : null,
      heldBefore: heldBeforeIn(repo, before),
      pinned: pinnedSources(sourcesOf(ledgers ?? repo)),
      behaviours: requiredByBehaviours(behaviors),
    });
    kinds["unregistered-component"] =
      ledgers && !since ? { ...components, not_applied: NO_SINCE } : components;
  }

  if (behaviors === null) kinds["untold-state"] = notCompared(LEDGER.behaviors);
  else {
    const statesText = read(LEDGER.states);
    const told = toldStates(behaviors, statesText ? parseJson(statesText, LEDGER.states) : null);
    // The states the build added: those the list of screens names at its end and not at its start.
    const start = stateNames(showAt(repo, from, SCREEN_LIST));
    const found = [...stateNames(showAt(repo, to, SCREEN_LIST))]
      .filter(([name]) => !start.has(name) && !told.has(name))
      .map(([name, line]) => ({ file: SCREEN_LIST, line, what: name }));
    kinds["untold-state"] = strikeStates(found, behaviors);
  }

  // Read in git at the head of the build, so the copy need not stand there; with another copy's
  // ledgers the count is the deviation, which this kind is not part of.
  kinds[STRUCTURE_KIND] = ledgers
    ? { not_compared: NOT_A_DEVIATION }
    : structureCells({ repo, base: from, head: to });
  // A cell built against a row of branch P's ledger is the deviation's, never M1's.
  kinds[AGAINST_KIND] = ledgers
    ? cellsAgainstRows({ ledgers, added })
    : { not_compared: ONLY_A_DEVIATION };

  // What each kind counted as the definition reads it, then what is left after the strikes.
  for (const kind of MACHINE_KINDS) {
    const { found, struck } = kinds[kind];
    if (found) {
      kinds[kind] = { counted: found.length + struck.length, count: found.length, ...kinds[kind] };
    }
  }
  const compared = MACHINE_KINDS.filter((kind) => kinds[kind].count !== undefined);
  const total = (cell) => compared.reduce((sum, kind) => sum + kinds[kind][cell], 0);
  return {
    range: `${from}..${to}`,
    ledgers: ledgers ?? repo,
    ...(since ? { since: before } : {}),
    kinds,
    machine: total("count"),
    machine_counted: total("counted"),
    not_compared: MACHINE_KINDS.filter((kind) => kinds[kind].count === undefined),
    reviewer: REVIEWER_KINDS,
  };
}

// The note of each row of the ledger of decisions, a folded or literal block read whole.
const notesOf = (ledger) => {
  const notes = new Map();
  let row = null;
  let block = null;
  for (const line of ledger.split("\n")) {
    if (block && (/^\s*$/.test(line) || line.search(/\S/) > block.indent)) {
      notes.set(row, `${notes.get(row)} ${line.trim()}`);
      continue;
    }
    block = null;
    const id = /^\s*-\s+id:\s*["']?([^"'\s]+)/.exec(line);
    if (id) row = id[1];
    const note = /^(\s+)note:\s*(.*)$/.exec(line);
    if (row && note) {
      notes.set(row, note[2]);
      if (/^[>|][+-]?$/.test(note[2].trim())) block = { indent: note[1].length };
    }
  }
  return notes;
};

// The questions waiting on the owner at one revision: the files of the waiting list by their id,
// and the rows of the ledger of decisions whose note says nobody confirmed them.
// The places the repository keeps its design folder: design/ at its root, or that of a package.
const IN_DESIGN = (rest) => new RegExp(`^(?:${PACKAGES}/[^/]+/)?design/${rest}`);
const WAITING_FILE = IN_DESIGN("waiting/[^/]+\\.json$");
const DECISIONS_FILE = IN_DESIGN("decisions\\.yaml$");
const ANY_DESIGN = IN_DESIGN("");
// A declared list (kind chosen) is not a question (the plugin's references/contract.md).
const DECLARED = "chosen";
const questionsAt = (repo, rev) => {
  const questions = new Map();
  const declared = new Set();
  const listed = run(repo, "ls-tree", "-r", "--name-only", `${rev}`, "--", "design", PACKAGES);
  const files = listed.status === 0 ? listed.stdout.split("\n").filter(Boolean) : [];
  for (const file of files.filter((f) => WAITING_FILE.test(f))) {
    const q = parseJson(showAt(repo, rev, file), file);
    const id = String(q.id ?? path.basename(file, ".json"));
    if (q.kind === DECLARED) declared.add(id);
    else questions.set(id, { item: q.item ?? null });
  }
  for (const file of files.filter((f) => DECISIONS_FILE.test(f))) {
    for (const [row, note] of notesOf(showAt(repo, rev, file) ?? "")) {
      if (UNCONFIRMED.test(note)) questions.set(`decision:${row}`, { item: null });
    }
  }
  return { questions, declared, kept: files.some((f) => ANY_DESIGN.test(f)) };
};

// The screen of an item screen:ID:SLOT; the slot may hold colons of its own.
const SCREEN_ITEM = "screen:";
const screenOf = (item) => {
  if (!item?.startsWith(SCREEN_ITEM)) return null;
  const end = item.indexOf(":", SCREEN_ITEM.length);
  return end === -1 ? item.slice(SCREEN_ITEM.length) : item.slice(SCREEN_ITEM.length, end);
};

// A question for every screen it covers (item screens:…), repository-level under definition 3.
const SCREENS_ITEM = "screens:";
const DEFINITIONS = [2, 3];
const forEveryScreen = (definition, item) =>
  definition >= 3 && Boolean(item?.startsWith(SCREENS_ITEM));

export function countQuestions({ repo, builds, definition }) {
  if (!DEFINITIONS.includes(definition)) {
    throw new Error(
      `name the definition version the run is measured by (${DEFINITIONS.join(" or ")}), not ${definition}`,
    );
  }
  const names = builds.map((b) => b.screen);
  const twice = names.find((name, index) => names.indexOf(name) !== index);
  if (twice) throw new Error(`the screen ${twice} is given twice: one build per screen`);
  const measured = builds.map((build) => ({
    ...build,
    from: questionsAt(repo, revision(repo, build.base)),
    to: questionsAt(repo, revision(repo, build.head)),
  }));
  const screens = new Map(measured.map((b) => [b.screen, []]));
  const owner = new Map();
  // A question a build added counts for that build's screen, or for the screen its item names;
  // under definition 3 a question for every screen counts for none.
  const repoLevel = [];
  for (const build of measured) {
    for (const [id, q] of build.to.questions) {
      if (build.from.questions.has(id) || owner.has(id) || repoLevel.includes(id)) continue;
      if (forEveryScreen(definition, q.item)) {
        repoLevel.push(id);
        continue;
      }
      const named = screenOf(q.item);
      owner.set(id, named && screens.has(named) ? named : build.screen);
    }
  }
  // A question no build added counts for the screen its item names, or for none.
  for (const build of measured) {
    for (const [id, q] of [...build.from.questions, ...build.to.questions]) {
      if (owner.has(id)) continue;
      const named = screenOf(q.item);
      if (named && screens.has(named)) owner.set(id, named);
      else if (!repoLevel.includes(id)) repoLevel.push(id);
    }
  }
  for (const [id, screen] of owner) screens.get(screen).push(id);
  return {
    definition,
    screens: measured.map((build) => {
      if (!build.to.kept) {
        return {
          screen: build.screen,
          not_compared: `no ${LEDGER.waiting} and no ${LEDGER.decisions} to count from`,
        };
      }
      const questions = screens.get(build.screen);
      const struck = [...build.to.declared]
        .filter((id) => !build.from.declared.has(id))
        .map((id) => ({ id, rule: "L9", why: "a declared list (kind chosen) is not a question" }));
      return { screen: build.screen, count: questions.length, questions, struck };
    }),
    repo_level: repoLevel,
  };
}

const USAGE = `usage:
  node tools/scoreboard_count.mjs m1 --repo DIR --range BASE..HEAD [--ledgers DIR] [--since REV]
  node tools/scoreboard_count.mjs m3 --repo DIR --definition 2|3 --build SCREEN=BASE..HEAD [--build ...]
  node tools/scoreboard_count.mjs consistency --repo DIR --range BASE..HEAD --screen ID=KIND:FILE [--screen ...]`;

export const parseRange = (text) => {
  const at = (text ?? "").indexOf("..");
  if (at <= 0 || at + 2 >= text.length) throw new Error(`a range is BASE..HEAD, not ${text}`);
  return { base: text.slice(0, at), head: text.slice(at + 2) };
};

const flagsOf = (args) => {
  const flags = { build: [], screen: [] };
  for (let i = 0; i < args.length; i += 2) {
    const name = args[i]?.replace(/^--/, "");
    if (
      !["repo", "range", "ledgers", "since", "build", "definition", "screen"].includes(name) ||
      args[i + 1] === undefined
    ) {
      throw new Error(`unknown or empty flag ${args[i]}`);
    }
    if (name === "build" || name === "screen") flags[name].push(args[i + 1]);
    else flags[name] = args[i + 1];
  }
  if (!flags.repo) throw new Error("--repo is needed");
  return flags;
};

const main = async ([what, ...args]) => {
  try {
    const flags = flagsOf(args);
    let result;
    if (what === "m1")
      result = countSilent({
        repo: flags.repo,
        ...parseRange(flags.range),
        ledgers: flags.ledgers ?? null,
        since: flags.since ?? null,
      });
    else if (what === "m3") {
      if (flags.build.length === 0) throw new Error("give at least one --build SCREEN=BASE..HEAD");
      const builds = flags.build.map((text) => {
        const [screen, range] = text.split("=");
        return { screen, ...parseRange(range) };
      });
      result = countQuestions({ repo: flags.repo, builds, definition: Number(flags.definition) });
    } else if (what === "consistency") {
      // Loaded here: it reads this file's rule for a raw value, so it cannot be loaded above it.
      const { countConsistency, parseScreen } = await import("./scoreboard_consistency.mjs");
      result = countConsistency({
        repo: flags.repo,
        ...parseRange(flags.range),
        screens: flags.screen.map(parseScreen),
      });
    } else throw new Error(USAGE);
    console.log(JSON.stringify(result, null, 2));
    return 0;
  } catch (error) {
    console.error(`scoreboard_count: ${error.message}`);
    return 2;
  }
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Not awaited at the top: the consistency counter this loads imports this file back.
  main(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
