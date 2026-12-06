// The release notes of a repository's design system (spec 0029, mechanism 3): one page,
// design/release-notes.md, newest entry first. It is no ledger: several commands write it, each
// adds one entry on top and keeps every byte of the entries below. Each entry says the day, what
// changed, why, who answered, the screens to bring over and the plugin's version; a line of the
// form `<!-- design-assembly: KIND [FROM -> TO | TO] -->` under its heading says what kind of
// change it records, so a reader in any language can count the upgrades it covers. The labels are
// English unless the repository's `design/book-words.json` gives its own under `releaseNotes`.
//
// The release of the system ("the design system's release N") is the count of entries: derived,
// never stored, so two branches that each add one never meet on a number.
//
// The check `release-notes`, under the ledger-shapes row, holds the page on a branch: a branch that
// changes a rule (a row of the decisions ledger, a row of the structure ledger, a choice of the
// blueprint, a block of the intake ledger retired, merged or widened, the tool stamp) and adds no
// entry is red, naming the change; so is a branch that changes or drops an entry already there. A
// base with no release notes holds nothing yet: the branch that brings the page is the setup's or
// an upgrade's, and writes its first entry.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { readIntakeLedger } from "./intake-ledger.mjs";
import { parseLedger } from "./ledger.mjs";
import { branchBase, fileAtBase } from "./owner-calls.mjs";
import { joinFound } from "./screen-fragments.mjs";
import { FRAGMENTS_SHARED, isFragment } from "./screen-ledger.mjs";
import { readYaml } from "./yaml.mjs";

export const RELEASE_NOTES = "design/release-notes.md";
// The check, as the ledger-shapes row holds it wherever the row is written.
export const RELEASE_NOTES_CHECK = { kind: "release-notes" };
// Where a repository gives the page's labels in its own language.
export const WORDS_FILE = "design/book-words.json";
export const LABELS = {
  title: "Release notes",
  lede: "What changed in this repository's design system, newest first.",
  what: "changed",
  why: "why",
  by: "answered by",
  screens: "screens to bring over",
  none: "none",
  plugin: "plugin",
  // The line of the first entry of a repository upgraded before the notes began; {n} is a count.
  beforeNotes: "{n} upgrade step(s) came before the release notes",
};

const DECISIONS = "design/decisions.yaml";
const BLUEPRINT = "design/blueprint.json";
const STAMP = "design/tool-stamp.json";
const STRUCTURE_FILE = "design/structure.yaml";
const STRUCTURE_FOLDER = "design/structure";
const INTAKE_FILE = "design/intake.yaml";
const INTAKE_FOLDER = "design/intake";
const NOT_IN_GIT =
  "not in a git repository: what a branch changes is not compared with the main branch";
const NO_COMMIT = "no commit yet: the repository starts here, so nothing is compared";
const MARKER = /^<!-- design-assembly: ([a-z][a-z-]*)(?: (\S+) -> (\S+)| (\S+))? -->$/;

const readText = (full) =>
  existsSync(full) && statSync(full).isFile() ? readFileSync(full, "utf8") : null;
const isMap = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

// The labels of the page: the plugin's, with any the repository gives in its own words.
export function labelsOf(root) {
  try {
    const own = JSON.parse(readText(path.join(root, WORDS_FILE)) ?? "null")?.releaseNotes;
    if (!isMap(own)) return LABELS;
    const given = Object.entries(own).filter(
      ([key, value]) => key in LABELS && typeof value === "string" && value.trim() !== "",
    );
    return { ...LABELS, ...Object.fromEntries(given) };
  } catch {
    return LABELS;
  }
}

// The line that says what kind of change an entry records.
export const markerText = ({ kind, from, to }) =>
  `<!-- design-assembly: ${kind}${from ? ` ${from} -> ${to}` : to ? ` ${to}` : ""} -->`;

// The page as data: what comes before the first entry, and each entry with its text, its heading
// and the kinds of change it records. Each entry's text runs to the next entry, so the page is the
// head and the entries' texts, one after the other.
export function parseNotes(text) {
  if (text === null || text === undefined) return { head: null, entries: [] };
  const starts = [...text.matchAll(/^## /gm)].map((found) => found.index);
  const head = starts.length === 0 ? text : text.slice(0, starts[0]);
  const entries = starts.map((start, index) => {
    const body = text.slice(start, starts[index + 1] ?? text.length);
    const markers = body
      .split("\n")
      .map((line) => MARKER.exec(line.trim()))
      .filter(Boolean)
      .map(([, kind, from, to, only]) => ({
        kind,
        ...(from ? { from } : {}),
        ...(to || only ? { to: to ?? only } : {}),
      }));
    return { text: body, heading: body.split("\n")[0].slice(3), markers };
  });
  return { head, entries };
}

// The release of the system: how many entries the page has.
export const systemRelease = (text) => parseNotes(text).entries.length;

// One entry as the page writes it. `entry` has `on`, `title`, and may have `what`, `why`, `by`,
// `screens` (a list, said as none when empty), `lines` (more lines, each its own), `plugin`, and
// `marker` or `markers`.
export function renderEntry(entry, labels = LABELS) {
  const markers = entry.markers ?? (entry.marker ? [entry.marker] : []);
  const item = (label, value) => `- ${label}: ${value}`;
  const lines = [
    `## ${entry.on}: ${entry.title}`,
    "",
    ...markers.map(markerText),
    ...(markers.length > 0 ? [""] : []),
    ...(entry.what ? [item(labels.what, entry.what)] : []),
    ...(entry.why ? [item(labels.why, entry.why)] : []),
    ...(entry.by ? [item(labels.by, entry.by)] : []),
    ...(entry.screens !== undefined
      ? [item(labels.screens, entry.screens.length > 0 ? entry.screens.join(", ") : labels.none)]
      : []),
    ...(entry.lines ?? []).map((line) => `- ${line}`),
    ...(entry.plugin ? [item(labels.plugin, `design-assembly ${entry.plugin}`)] : []),
  ];
  // Markdown keeps a list item on one line: what a person said may hold a line break.
  return `${lines.map((line) => line.replace(/\s*\r?\n\s*/g, " ")).join("\n")}\n`;
}

// The page with one entry added on top: the head as it was (or a new one), the entry, then every
// older entry, each byte kept.
export function addEntry(text, entry, labels = LABELS) {
  const { head, entries } = parseNotes(text);
  const top = head ?? `# ${labels.title}\n\n${labels.lede}\n\n`;
  const before = top === "" || top.endsWith("\n\n") ? top : `${top.replace(/\n*$/, "")}\n\n`;
  const rest = entries.map((one) => one.text).join("");
  return `${before}${renderEntry(entry, labels)}${rest === "" ? "" : `\n${rest}`}`;
}

// The page of the repository at `root` with one entry added, as text to write.
export function notesWith(root, entry) {
  return addEntry(readText(path.join(root, RELEASE_NOTES)), entry, labelsOf(root));
}

// ---- the rules a branch may change ----------------------------------------------------------------

// The rules a repository holds, by name, each with what it says, read through `at`: `at.text(file)`
// gives a file's text or null, `at.list(folder)` the names of its files.
export function rulesOf(at) {
  const rules = new Map();
  // What a row serves is said about the rule, not part of it, and the ledger's shape number is no
  // row: a branch that only writes `serves` and raises the shape changes no rule.
  for (const row of parseLedger(at.text(DECISIONS) ?? "")) {
    if (row.id) rules.set(`decision:${row.id}`, JSON.stringify({ ...row, serves: undefined }));
  }
  for (const row of structureRows(at)) {
    rules.set(`structure:${row.entity}/${row.task}`, JSON.stringify(row));
  }
  try {
    const blueprint = JSON.parse(at.text(BLUEPRINT) ?? "null");
    for (const layer of Object.values(blueprint?.layers ?? {})) {
      for (const [key, value] of Object.entries(isMap(layer?.choice) ? layer.choice : {})) {
        rules.set(`choice:${key}`, JSON.stringify(value));
      }
    }
  } catch {
    // A blueprint that is not JSON is the shapes check's to say.
  }
  try {
    const stamp = JSON.parse(at.text(STAMP) ?? "null");
    if (typeof stamp?.version === "string") rules.set("tool stamp", stamp.version);
  } catch {
    // The same for a stamp that is not JSON.
  }
  for (const block of intakeBlocks(at)) {
    const marks = ["retired", "merged_into", "changed"].filter((key) => block[key] !== undefined);
    if (marks.length > 0 && block.need) {
      rules.set(
        `block:${block.need}`,
        JSON.stringify(Object.fromEntries(marks.map((key) => [key, block[key]]))),
      );
    }
  }
  return rules;
}

function structureRows(at) {
  const rowsIn = (text) => {
    const data = text === null ? null : readYaml(text);
    return Array.isArray(data?.rows) ? data.rows.filter(isMap) : [];
  };
  const names = at.list(STRUCTURE_FOLDER);
  if (names.includes(STRUCTURE_SHARED_NAME)) {
    return names
      .filter((name) => name.endsWith(".yaml"))
      .flatMap((name) => rowsIn(at.text(`${STRUCTURE_FOLDER}/${name}`)));
  }
  return rowsIn(at.text(STRUCTURE_FILE));
}
const STRUCTURE_SHARED_NAME = "_shared.yaml";

function intakeBlocks(at) {
  const names = at.list(INTAKE_FOLDER);
  const text = names.includes(FRAGMENTS_SHARED)
    ? joinFound({
        ledger: "intake",
        shared: at.text(`${INTAKE_FOLDER}/${FRAGMENTS_SHARED}`),
        fragments: names
          .filter(isFragment)
          .sort()
          .map((name) => ({
            name,
            file: `${INTAKE_FOLDER}/${name}`,
            text: at.text(`${INTAKE_FOLDER}/${name}`) ?? "",
          })),
      })
    : at.text(INTAKE_FILE);
  try {
    const ledger = readIntakeLedger(text);
    return Array.isArray(ledger?.blocks) ? ledger.blocks.filter(isMap) : [];
  } catch {
    return [];
  }
}

// Reading a repository on disk.
const onDisk = (root) => ({
  text: (file) => readText(path.join(root, file)),
  list: (folder) => {
    const full = path.join(root, folder);
    return existsSync(full) && statSync(full).isDirectory() ? readdirSync(full).sort() : [];
  },
});

// What the check compares: the release notes and the rules where this branch left the main one,
// and now. `note` where nothing is compared, `problem` where git is there and cannot say.
export function notesFacts(root, { main = null, fetch = true } = {}) {
  const found = branchBase(root, { main, fetch });
  // With no release notes yet there is nothing to compare, and nothing to say about why not.
  const kept = existsSync(path.join(root, RELEASE_NOTES));
  if (found === null) return kept ? { note: NOT_IN_GIT } : {};
  if (found.problem) return { problem: found.problem };
  if (found.unborn) return kept ? { note: NO_COMMIT } : {};
  const { git, base } = found;
  // A file the base has that git cannot read, as in a partial clone read with nothing fetched, is
  // said, never taken as missing: the readers below would take a null for a file not there.
  const unread = [];
  const atBase = {
    text: (file) => {
      try {
        return fileAtBase(git, base, file);
      } catch (error) {
        unread.push(error.message);
        return null;
      }
    },
    list: (folder) => {
      const run = git("ls-tree", "--name-only", "-z", base, "--", `${folder}/`);
      return run.status === 0
        ? run.stdout
            .split("\0")
            .filter(Boolean)
            .map((name) => path.posix.basename(name))
            .sort()
        : [];
    },
  };
  const now = onDisk(root);
  const atStart = { notes: atBase.text(RELEASE_NOTES), rules: [...rulesOf(atBase)] };
  if (unread.length > 0) return { problem: unread[0] };
  return {
    base: atStart,
    now: { notes: now.text(RELEASE_NOTES), rules: [...rulesOf(now)] },
    ...(found.fetched ? { fetched: found.fetched } : {}),
  };
}

// The rules a branch changed: each name added, dropped or saying something else.
export function changedRules(base, now) {
  const before = new Map(base);
  const after = new Map(now);
  return [...new Set([...before.keys(), ...after.keys()])]
    .filter((name) => before.get(name) !== after.get(name))
    .sort();
}

// What is wrong with the release notes on this branch, or null.
export function releaseNotesProblem(facts) {
  if (facts?.problem) return `release-notes: ${facts.problem}`;
  if (!facts?.base) return null;
  // A base with no release notes holds nothing yet.
  if (facts.base.notes === null) return null;
  const before = parseNotes(facts.base.notes).entries;
  const after = parseNotes(facts.now.notes).entries;
  const kept = after.slice(after.length - before.length).map((one) => one.text);
  const same = before.length <= after.length && before.every((one, i) => one.text === kept[i]);
  if (!same) {
    return `release-notes: an entry of ${RELEASE_NOTES} the main branch has was changed or taken away; an entry is added on top, and the ones below keep every byte`;
  }
  const changed = changedRules(facts.base.rules, facts.now.rules);
  if (changed.length === 0 || after.length > before.length) return null;
  const shown = changed.slice(0, 5).join(", ");
  return `release-notes: this branch changes ${changed.length} rule(s) (${shown}${changed.length > 5 ? ", …" : ""}) and adds no entry on top of ${RELEASE_NOTES}: say what changed, why and who answered there`;
}
