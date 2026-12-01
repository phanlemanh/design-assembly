// Structure first (spec 0021, the stage's second "done when" line): a screen or an action a branch
// adds is decided before it is built, even where the repository has no structure ledger yet. What
// the branch adds is read against where it left the main branch, with what is not committed yet,
// the way `owner-calls` and `choose-first` read it: a screen new to the ledger of screens, an action
// new to a screen's row, and an action of the domain model the branch adds or changes. Each gives
// its entity and task, read as `structure-facts.mjs` reads them, and the gate is red until the
// structure ledger has a row for the pair with a surface and a mode from the approved lists. What
// the main branch has is not held to it, so a repository never turns red by upgrading.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { branchBase } from "./owner-calls.mjs";
import { MODEL, modelOfFiles, offersOf, structureRowProblems } from "./screen-actions.mjs";
import {
  fragmentsFolder,
  ledgerOfFiles,
  readScreenLedger,
  SCREEN_LEDGER,
  STRUCTURE_LEDGER,
} from "./screen-ledger.mjs";
import { pairsOf, STRUCTURE_KEYS } from "./structure-facts.mjs";

// The row of the gate, and the kind of its check.
export const STRUCTURE_FIRST = "structure-first";
export const STRUCTURE_FIRST_CHECK = { kind: STRUCTURE_FIRST, file: SCREEN_LEDGER, model: MODEL };

const NOT_IN_GIT =
  "not in a git repository: what a branch adds is not compared with the main branch";
const NO_COMMIT = "no commit yet: the repository starts here, so what it adds is not compared";
const NO_SCREENS_BEFORE =
  "the main branch has no ledger of screens: this branch is where the screens meet the plugin, so what it adds is not compared";
// What to do, said once at the end of the line.
export const WHAT_TO_DO =
  "put the question structure-facts.mjs gives for the pair to the owner and write the answer with structure-record.mjs; an agent never writes or infers the owner's words";

const object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
// What a person fills in to run an action, as one text: what its form asks.
const inputsOf = (action) => JSON.stringify(ordered(action?.inputs ?? action?.input ?? null));
// A value with the keys of each of its objects in one order: two ways of writing the same input
// are then the same text.
function ordered(value) {
  if (Array.isArray(value)) return value.map(ordered);
  if (!object(value)) return value ?? null;
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, ordered(value[key])]),
  );
}

// The keys as the check's row of the tool data spells them, over the contract's own: only keys
// `structure-facts.mjs` knows, each a plain word.
export const keysOf = (check) => ({
  ...STRUCTURE_KEYS,
  ...Object.fromEntries(
    Object.entries(object(check?.keys) ? check.keys : {}).filter(
      ([key, spelling]) => key in STRUCTURE_KEYS && typeof spelling === "string" && spelling,
    ),
  ),
});

// One side of the comparison: the pairs the model gives, and what each screen opens with and
// offers. A ledger of screens that cannot be read gives no
// screen here; the check of its shape names it.
function sideOf(model, screensText, keys) {
  const raw = model ?? { actions: [], entities: {} };
  let screens;
  try {
    const ledger = screensText ? readScreenLedger(screensText) : null;
    screens = ledger
      ? offersOf(ledger, { entry: keys.entry, actions: keys.actions }).screens.map((screen) => ({
          id: screen.id,
          names: [screen.entry, ...screen.actions].filter(Boolean),
        }))
      : [];
  } catch {
    screens = [];
  }
  return {
    pairs: pairsOf(raw, keys),
    table: new Map(
      (raw.actions ?? [])
        .filter((action) => action?.name)
        .map((action) => [String(action.name), action]),
    ),
    screens,
  };
}

// What this branch touches: each pair a screen it adds carries, each pair of an action it adds to
// a screen's row, and each pair of an action of the model it adds or changes. Each pair with the
// actions that brought it, the screens that carry it now, and why, in a few words.
export function structureTouched({ base, screens, model, keys = STRUCTURE_KEYS }) {
  const [was, is] = [sideOf(base.model, base.screens, keys), sideOf(model, screens, keys)];
  const before = new Map(was.screens.map((screen) => [screen.id, screen.names]));
  const knewAction = (pair, name) =>
    was.pairs.some(
      (old) => old.entity === pair.entity && old.task === pair.task && old.actions.includes(name),
    );
  return is.pairs.flatMap((pair) => {
    const why = [];
    const actions = [];
    const bring = (name, words) => {
      if (!why.includes(words)) why.push(words);
      if (!actions.includes(name)) actions.push(name);
    };
    const carrying = is.screens.filter((screen) =>
      pair.actions.some((name) => screen.names.includes(name)),
    );
    for (const screen of carrying) {
      for (const name of pair.actions.filter((item) => screen.names.includes(item))) {
        if (!before.has(screen.id)) bring(name, `adds the screen ${screen.id}`);
        else if (!before.get(screen.id).includes(name)) {
          bring(name, `adds ${name} to the screen ${screen.id}`);
        }
      }
    }
    // An action new to its pair (a new name, or one moved to another entity or kind), or one whose
    // inputs change, so its form does. An edit of its roles, its states or its words asks nothing.
    for (const name of pair.actions) {
      if (!knewAction(pair, name)) bring(name, `adds the action ${name}`);
      else if (inputsOf(was.table.get(name)) !== inputsOf(is.table.get(name))) {
        bring(name, `changes the action ${name} (its inputs)`);
      }
    }
    return why.length === 0
      ? []
      : [{ ...pair, actions, screens: carrying.map((screen) => screen.id), why }];
  });
}

// The touched pairs the structure ledger does not answer, each with what it lacks. `structure` is
// the ledger as `readStructure` reads it, or null where the repository has none. `said` lists the
// pairs another row of the gate already holds (`entity × task`): they are left to it.
export function structureUndecided({ base, screens, model, structure, keys, said = [] }) {
  const rows = (structure?.rows ?? []).filter(object);
  const file = structure?.file ?? STRUCTURE_LEDGER;
  return structureTouched({ base, screens, model, keys }).flatMap((pair) => {
    if (said.includes(`${pair.entity} × ${pair.task}`)) return [];
    const matching = rows.filter(
      (row) => String(row.entity) === pair.entity && String(row.task) === pair.task,
    );
    const lacks =
      structure === null || structure === undefined
        ? [`there is no ${file}`]
        : matching.length === 0
          ? [`no row in ${file}`]
          : matching.flatMap((row) => structureRowProblems(row, pair.via).problems);
    return lacks.length === 0 ? [] : [{ ...pair, lacks }];
  });
}

// For the gate: what is wrong, in one line, or null. Each pair with its screens, its actions and
// what the branch did, then what to do, once.
export function structureFirstProblem(input) {
  // Only what this branch made unreadable: a table the main branch already cannot read is that
  // branch's fault, and a branch that leaves it so, or mends it, is not held to it here.
  const before = input.base?.model?.unreadable ?? [];
  const unread = (input.model?.unreadable ?? [])
    .filter((file) => !before.includes(file))
    .map((file) => `${file} on this branch`);
  if (unread.length > 0) {
    return unreadLine(
      `${unread.join(" and ")} cannot be read as a table of actions: its actions key holds something other than a list, or the line that opens it is not the key`,
    );
  }
  const open = structureUndecided(input);
  if (open.length === 0) return null;
  const line = (pair) =>
    `${pair.entity} × ${pair.task} on ${pair.screens.length > 0 ? pair.screens.join(", ") : "no screen yet"} (this branch ${pair.why.join(", ")}): ${pair.lacks.join("; ")}`;
  const more = open.length > 3 ? `; and ${open.length - 3} more` : "";
  return `not decided before it is built: ${open.slice(0, 3).map(line).join("; ")}${more}; ${WHAT_TO_DO}`;
}

// Why nothing could be compared, as the gate says it when it is a fault.
export const unreadLine = (problem) =>
  `what this branch adds cannot be read, so a screen or an action it adds would pass with no surface decided: ${problem}`;

// What the check reads of the branch for the repository at `root`: the ledger of screens and the
// domain model where this branch left the main one. `base` is null where nothing is compared, with
// `note` saying why, or with `problem` where git is there and cannot say. `main` names the main
// branch where it has another name.
export function readStructureBranch(root, check = STRUCTURE_FIRST_CHECK, main = null) {
  const found = branchBase(root, { main: check.main ?? main });
  if (found === null) return { base: null, note: NOT_IN_GIT };
  if (found.problem) return { base: null, problem: found.problem };
  if (found.unborn) return { base: null, note: NO_COMMIT };
  const { git, base } = found;
  const ledgerFile = check.file ?? SCREEN_LEDGER;
  const model = check.model ?? MODEL;
  const listed = git(
    "ls-tree",
    "-r",
    "--name-only",
    "-z",
    base,
    "--",
    `${model}/`,
    ledgerFile,
    `${fragmentsFolder(ledgerFile)}/`,
  );
  if (listed.status !== 0) {
    return { base: null, problem: `git could not list ${ledgerFile} and ${model} at ${base}` };
  }
  const files = {};
  for (const name of listed.stdout.split("\0").filter(Boolean)) {
    const shown = git("show", `${base}:./${name}`);
    if (shown.status !== 0) {
      return { base: null, problem: `git could not read ${name} at ${base}` };
    }
    files[name] = shown.stdout;
  }
  const under = `${model}/`;
  const screens = ledgerOfFiles(
    Object.fromEntries(Object.entries(files).filter(([name]) => !name.startsWith(under))),
    ledgerFile,
  );
  if (screens === null) return { base: null, note: NO_SCREENS_BEFORE };
  return {
    base: {
      screens,
      model: modelOfFiles(
        Object.fromEntries(
          Object.entries(files)
            .filter(([name]) => name.startsWith(under))
            .map(([name, text]) => [name.slice(under.length), text]),
        ),
      ),
    },
    ...(found.fetched ? { note: found.fetched } : {}),
  };
}

// The main branch the tool data names, where the repository's has another name; null otherwise.
function namedMain(root) {
  const file = path.join(root, "design/theme.json");
  if (!existsSync(file)) return null;
  try {
    const checks = JSON.parse(readFileSync(file, "utf8"))?.checks;
    const found = Object.values(object(checks) ? checks : {})
      .flat()
      .find((check) => typeof check?.main === "string" && check.main !== "");
    return found?.main ?? null;
  } catch {
    return null;
  }
}

// Whether the row holds in the repository at `root` as it stands, for the guide and adopt, which
// lay it only where it does: what is wrong, in the gate's own line, or null. `screens`, `model` and
// `structure` are what the repository has now; `said` as for structureUndecided.
export function structureFirstToday(root, { screens, model, structure, said = [] }) {
  const branch = readStructureBranch(root, STRUCTURE_FIRST_CHECK, namedMain(root));
  if (branch.problem) return unreadLine(branch.problem);
  if (!branch.base) return null;
  return structureFirstProblem({ base: branch.base, screens, model, structure, said });
}
