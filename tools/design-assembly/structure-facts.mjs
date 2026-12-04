// The structure ledger as a delivery loop reads it at its gate (spec 0021, criterion 7): for each
// entity and task the work touches, named by screen, by entity or by action, the row the owner
// decided (surface, mode, screen, template, where the person lands, how it is saved, and who
// decided when), or `undecided` with a question written for the gate's card and the candidates the
// repository already has. Which pairs there are is read from the table of actions (the kind of
// each action gives the task) and from a block of each entity that names the actions of each task,
// as the model spells it (`--keys`). It only reads; the answer goes in through structure-record.mjs.
//
// Usage: node tools/design-assembly/structure-facts.mjs [--screens ID|ROUTE,...]
//          [--entities NAME,...] [--actions NAME,...] [--keys key=spelling,...] [--json]
//          [--target DIR]
// Ends with 0 whatever is decided and whatever names it does not know (`unknown` lists them), and
// with 2 on a wrong call, a ledger of a newer shape, or a repository it cannot read.
import { existsSync, readdirSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import process, { argv, cwd, stderr, stdout } from "node:process";
import { fileURLToPath } from "node:url";

import {
  KEYS,
  MODEL,
  NO_SOURCE,
  offersOf,
  readModel,
  structureRowProblems,
  TASK_OF_KIND,
} from "./screen-actions.mjs";
import { recordStatesOf } from "./record-states.mjs";
import { readKinds, readPages } from "./screens.mjs";
import { FOUNDATION_NEEDS } from "./template-sources.mjs";
import { ledgerText } from "./screen-fragments.mjs";
import {
  ENTRIES,
  EVERY_ENTITY,
  MODES,
  readScreenLedger,
  readStructure,
  REPOSITORY_TASKS,
  repositoryRow,
  STRUCTURE_LEDGER,
  STRUCTURE_VERSION,
  SAVE,
  SURFACES,
  THEN,
} from "./screen-ledger.mjs";
import { REPOSITORY_LAYOUT } from "./waiting.mjs";

// The shape of the answer, as the seam in references/contract.md states it.
export const STRUCTURE_FACTS_VERSION = 2;
// The keys this command reads, as the contract spells them: those of a screen, the block of an
// entity that says what is done to it, and the cell of that block for each task (named after the
// kinds of the table of actions).
export const STRUCTURE_KEYS = {
  entry: KEYS.entry,
  actions: KEYS.actions,
  lifecycle: "lifecycle",
  create: "create",
  view: "query",
  edit: "update",
  remove: "delete",
  attach: "attach",
  command: "command",
};
const CELLS = ["create", "view", "edit", "remove", "attach"];
const ACTIONS_FILE = `${MODEL}/actions.yaml`;
const PATTERNS = "design/patterns";
const USAGE =
  "Usage: structure-facts.mjs [--screens ID|ROUTE,...] [--entities NAME,...] [--actions NAME,...] [--keys key=spelling,...] [--json] [--target DIR]\n";

class Refusal extends Error {}

const empty = (value) => value === null || value === undefined || value === "" || value === "null";
const named = (value) => (empty(value) ? null : String(value));
const object = (value) => value && typeof value === "object" && !Array.isArray(value);
const orList = (values) => `${values.slice(0, -1).join(", ")} or ${values.at(-1)}`;
const ROW_KEYS = ["surface", "mode", "screen", "pattern", "then", "save", "entry", "decided"];

// A cell that says the task is never done, or later: no pair.
const exempt = (cell) =>
  (object(cell) && (cell.never !== undefined || cell.later !== undefined)) ||
  cell === "never" ||
  cell === "later";
// The names of the actions a cell gives: one name, or a list of them.
const namesIn = (cell) => {
  if (exempt(cell) || empty(cell)) return [];
  if (Array.isArray(cell)) return cell.filter((item) => !empty(item) && !object(item)).map(String);
  return object(cell) ? [] : [String(cell)];
};

// Every pair the model gives, in the order of the table of actions, then of the entities' blocks:
// each with its entity, task, actions and the entity it lives by.
export function pairsOf(raw, keys) {
  const pairs = new Map();
  const blockOf = (entity) => {
    const block = raw.entities[entity]?.[keys.lifecycle];
    return object(block) ? block : {};
  };
  const add = (entity, task, name) => {
    const key = `${entity}\u0000${task}`;
    const via = named(blockOf(entity).via);
    const pair = pairs.get(key) ?? { entity, task, actions: [], via };
    if (name && !pair.actions.includes(name)) pair.actions.push(name);
    pairs.set(key, pair);
  };
  for (const action of raw.actions) {
    if (!action?.name || empty(action.entity)) continue;
    const kind = String(action.kind ?? "command");
    const task = TASK_OF_KIND[kind] ?? String(action.name);
    if (CELLS.includes(task) && exempt(blockOf(String(action.entity))[keys[task]])) continue;
    add(String(action.entity), task, String(action.name));
  }
  for (const entity of Object.keys(raw.entities)) {
    const block = blockOf(entity);
    for (const task of CELLS)
      for (const name of namesIn(block[keys[task]])) add(entity, task, name);
    for (const name of namesIn(block[keys.command])) add(entity, name, name);
  }
  return [...pairs.values()];
}

// The screens of the ledger with what each opens with and offers, as the reader spells them.
function screensOf(root, keys) {
  const text = ledgerText(root);
  if (text === null) return { screens: [], routes: {}, carried: false };
  const ledger = readScreenLedger(text);
  const all = (Array.isArray(ledger.screens) ? ledger.screens : []).filter((item) => item?.id);
  const offers = offersOf(ledger, { entry: keys.entry, actions: keys.actions });
  return {
    screens: offers.screens.map((item) => ({
      id: item.id,
      names: [item.entry, ...item.actions].filter(Boolean),
    })),
    routes: Object.fromEntries(all.map((item) => [String(item.id), named(item.route)])),
    carried: all.some((item) => keys.entry in item || keys.actions in item),
  };
}

// The templates of the repository, by name.
function patternsOf(root) {
  const folder = path.join(root, PATTERNS);
  if (!existsSync(folder) || !statSync(folder).isDirectory()) return [];
  return readdirSync(folder)
    .filter((name) => /^[^_.].*\.md$/.test(name))
    .map((name) => name.replace(/\.md$/, ""))
    .sort();
}

// The template of the record sheet, by name: the page whose source answers the need of opening one
// record. Null where the foundation laid none.
function recordTemplateOf(root) {
  const page = readKinds(readPages(root, PATTERNS)).find(
    (kind) => kind.source?.need === FOUNDATION_NEEDS.record,
  );
  return page ? page.name : null;
}

// The row of a pair as the answer gives it: every key of the contract, null when unsaid; a part
// that lives by another is in-parent when its row names no surface.
function rowOf(row, via) {
  const { surface } = structureRowProblems(row, via);
  return Object.fromEntries(
    ROW_KEYS.map((key) => [
      key,
      key === "surface" ? surface : key === "entry" ? entryOf(row.entry) : named(row[key]),
    ]),
  );
}

// The surfaces and modes other entities already have for the same task.
function surfacesFor(pair, rows) {
  const found = [];
  for (const row of rows) {
    if (String(row.task) !== pair.task || String(row.entity) === pair.entity) continue;
    if (structureRowProblems(row, null).problems.length > 0) continue;
    const at = found.find((item) => item.surface === row.surface && item.mode === row.mode);
    if (at) {
      if (!at.used_by.includes(String(row.entity))) at.used_by.push(String(row.entity));
    } else
      found.push({
        surface: String(row.surface),
        mode: String(row.mode),
        used_by: [String(row.entity)],
      });
  }
  return found;
}

// Where creating starts, as a row writes it: a list, or one place, or nothing said.
function entryOf(value) {
  const list = (Array.isArray(value) ? value : empty(value) ? [] : [value]).map(String);
  return list.length === 0 ? null : list;
}

// Where the person lands, and how it is saved, as the surface makes them likely: a part edited in
// its parent is saved with it, a thing done in place is saved alone and read where it was done,
// steps go to the next one, and a page, panel or dialog goes back, saved whole.
const THEN_BY_SURFACE = {
  inline: "same-surface-read",
  "in-parent": "same-surface-read",
  panel: "same-surface-read",
  steps: "next-step",
  page: "back",
  dialog: "back",
};
const SAVE_BY_SURFACE = { inline: "part", "in-parent": "with-parent" };

// The row this tool proposes for a pair not decided: what the row already says, else what the
// entity's parent or the other entities doing the same task have, and what follows from the
// surface; creating starts on the screen, or in the parent's record for a part that lives by it;
// nothing where there is nothing to go by. Only a proposal: the owner keeps or changes it.
export function proposalOf(pair, row, candidates) {
  const listed = (key, values) =>
    row && values.includes(String(row[key])) ? String(row[key]) : null;
  const first = candidates.surfaces[0] ?? null;
  const surface =
    listed("surface", SURFACES) ?? (pair.via ? "in-parent" : (first?.surface ?? null));
  const mode = listed("mode", MODES) ?? (first && first.surface === surface ? first.mode : null);
  const changes = ["create", "edit"].includes(pair.task);
  const known = (name) => candidates.patterns.includes(String(name).split("#")[0]);
  const pattern =
    row && !empty(row.pattern) && known(row.pattern)
      ? String(row.pattern)
      : candidates.patterns.length === 1
        ? candidates.patterns[0]
        : null;
  return {
    surface,
    mode,
    pattern,
    // Where the person lands and how it is saved follow only for what changes a record.
    then: listed("then", THEN) ?? (changes && surface ? (THEN_BY_SURFACE[surface] ?? null) : null),
    save:
      listed("save", SAVE) ?? (changes && surface ? (SAVE_BY_SURFACE[surface] ?? "whole") : null),
    entry:
      entryOf(row?.entry) ?? (pair.task === "create" ? [pair.via ? "parent" : "screen"] : null),
  };
}

// How many fields a dialog holds by the outside standards recorded as sources: Carbon's forms
// page puts fewer than five in a dialog, SAP Fiori allows a dialog up to eight. Hints for the
// question, not rules (spec 0021, open question 7, accepted on 2026-11-30).
const DIALOG_MOST = 4;
const FIORI_DIALOG_MOST = 8;
const TASK_MODE = { view: "read", remove: "read", edit: "edit" };

// The inputs of the actions that create or edit for a pair, the most of any of them, or null when
// none of them lists its inputs.
function inputsOf(pair, model) {
  const counts = (Array.isArray(model?.actions) ? model.actions : [])
    .filter((action) => pair.actions.includes(String(action?.name)))
    .map((action) => action.inputs ?? action.input)
    .filter(Array.isArray)
    .map((list) => list.length);
  return counts.length === 0 ? null : Math.max(...counts);
}

// The surface by the kind of task and the model, then the outside standards, with its reason; null
// where nothing says.
function surfaceByTask(pair, model) {
  if (pair.task === "view") {
    return ["page", "viewing reads records: a page, as sap-fiori's object page shows one"];
  }
  if (pair.task === "remove") {
    return [
      "inline",
      "removing fills nothing in: done where the record is shown, this tool's default",
    ];
  }
  if (!["create", "edit"].includes(pair.task))
    return [null, "nothing in the repository or the model says which"];
  const count = inputsOf(pair, model);
  if (count === null || count === 0) {
    return [null, "nothing says how many inputs it has, and so which surface holds them"];
  }
  if (count <= DIALOG_MOST) {
    return [
      "dialog",
      `${count} inputs: a dialog takes no more than four (carbon), up to eight (sap-fiori); a hint, not a rule`,
    ];
  }
  if (count <= FIORI_DIALOG_MOST) {
    return [
      "panel",
      `${count} inputs: more than carbon's four for a dialog, within sap-fiori's eight; a side panel is this tool's choice between the two, a hint`,
    ];
  }
  return [
    "page",
    `${count} inputs: more than eight, the most sap-fiori lets a dialog take; a page is this tool's choice, a hint`,
  ];
}

// The row this tool recommends for a pair not decided, each cell with one value and the reason for
// it, or null and why nothing supports one. It rests, in order, on the row itself, the entity's
// parent and its own rows for the other of create and edit, the other entities doing the same task,
// the kind of task and what the model says of its action, and the outside standards recorded as
// sources. A recommendation is never written as a decision: the pair stays undecided until the
// owner's word is recorded.
export function recommendedRow(pair, row, candidates, context = {}) {
  const proposal = proposalOf(pair, row, candidates);
  const reasons = {};
  const valid = (key, values) => row && values.includes(String(row[key]));
  const rows = (Array.isArray(context.rows) ? context.rows : []).filter(object);
  if (valid("surface", SURFACES)) reasons.surface = "the row says so";
  else if (pair.via) reasons.surface = `${pair.entity} lives by ${pair.via}`;
  // The entity's own row for the other of create and edit: one home for both (sap-fiori).
  const sibling =
    pair.task === "create" || pair.task === "edit"
      ? rows.find(
          (item) =>
            String(item.entity) === pair.entity &&
            String(item.task) === (pair.task === "create" ? "edit" : "create") &&
            SURFACES.includes(String(item.surface)),
        )
      : undefined;
  if (!reasons.surface && sibling) {
    // The entity's own row wins: the cells a candidate of another entity filled go with it.
    const own = `as ${pair.entity} × ${sibling.task} decides`;
    proposal.surface = String(sibling.surface);
    reasons.surface = `${own}: creating and editing share one home (sap-fiori)`;
    if (!valid("mode", MODES)) {
      proposal.mode = MODES.includes(String(sibling.mode)) ? String(sibling.mode) : null;
      if (proposal.mode !== null) reasons.mode = own;
    }
    if (!valid("then", THEN)) proposal.then = null;
    if (!valid("save", SAVE)) proposal.save = null;
  } else if (!reasons.surface && proposal.surface !== null) {
    const first = candidates.surfaces[0];
    reasons.surface = `as ${first.used_by.join(", ")} already ${pair.task} on it`;
  } else if (!reasons.surface) {
    const [surface, why] = surfaceByTask(pair, context.model);
    proposal.surface = surface;
    reasons.surface = why;
  }
  if (valid("mode", MODES)) reasons.mode = "the row says so";
  else if (reasons.mode) {
    // Already said: the entity's own row gave it.
  } else if (proposal.mode !== null) reasons.mode = "as the others on that surface";
  else {
    const drafts = recordStatesOf(context.model ?? {}).entities[pair.entity]?.draft ?? [];
    if (pair.task === "create" && drafts.length > 0) {
      proposal.mode = "draft";
      reasons.mode = `a new ${pair.entity} starts as a draft (${drafts.join(", ")}), as its model says`;
    } else if (pair.task === "create") {
      proposal.mode = "edit";
      reasons.mode = "to create is to fill in a new record";
    } else if (TASK_MODE[pair.task]) {
      proposal.mode = TASK_MODE[pair.task];
      reasons.mode =
        pair.task === "edit"
          ? "editing changes a record"
          : `${pair.task === "view" ? "viewing" : "removing"} fills nothing in`;
    } else reasons.mode = "nothing in the repository or the model says which";
  }
  if (proposal.pattern !== null) {
    reasons.pattern =
      row && String(row.pattern) === proposal.pattern
        ? "the row says so"
        : "the one template of the repository";
  }
  const changes = ["create", "edit"].includes(pair.task);
  if (changes && proposal.surface !== null) {
    if (proposal.then === null) proposal.then = THEN_BY_SURFACE[proposal.surface] ?? null;
    if (proposal.save === null) proposal.save = SAVE_BY_SURFACE[proposal.surface] ?? "whole";
    reasons.then = valid("then", THEN)
      ? "the row says so"
      : `what follows from ${/^[aeiou]/.test(proposal.surface) ? "an" : "a"} ${proposal.surface}`;
    reasons.save = valid("save", SAVE)
      ? "the row says so"
      : `what follows from ${/^[aeiou]/.test(proposal.surface) ? "an" : "a"} ${proposal.surface}`;
  }
  if (proposal.entry !== null) {
    reasons.entry = entryOf(row?.entry)
      ? "the row says so"
      : pair.via
        ? `a ${pair.entity} is made from its ${pair.via}`
        : "the button on the screen that offers it, this tool's default";
  }
  return { proposal, reasons };
}

// The question for the gate's card: one question for the whole row, its proposal to keep or
// change, the values each cell may take, and what is known.
function questionOf(pair, problems, candidates, proposal, reasons = {}) {
  const said = [...pair.actions];
  if (pair.screens.length > 0) said.push(`on ${pair.screens.join(", ")}`);
  const cell = (key, value) =>
    value === null
      ? `open${reasons[key] ? ` (${reasons[key]})` : ""}`
      : `${shown(value)}${reasons[key] ? ` (${reasons[key]})` : ""}`;
  const shown = (value) =>
    value === null ? "open" : Array.isArray(value) ? value.join(" and ") : value;
  // Where the person lands and how it is saved are cells of what changes a record only.
  const changes = ["create", "edit"].includes(pair.task);
  const proposed = [
    `surface ${cell("surface", proposal.surface)}`,
    `mode ${cell("mode", proposal.mode)}`,
    `template ${cell("pattern", proposal.pattern)}`,
    ...(changes
      ? [`then ${cell("then", proposal.then)}`, `save ${cell("save", proposal.save)}`]
      : []),
    ...(pair.task === "create" ? [`entry ${cell("entry", proposal.entry)}`] : []),
  ];
  const parts = [
    `${pair.entity} × ${pair.task}${said.length > 0 ? ` (${said.join(", ")})` : ""}: keep this row, or change any cell of it? Proposed: ${proposed.join("; ")}.`,
    ...(proposal.surface === null
      ? [
          problems.some((line) => line.startsWith("surface"))
            ? "There is no surface to propose: the row's own is not one of the list."
            : `There is no surface to propose: ${reasons.surface ?? `no other entity has a row for ${pair.task} yet`}.`,
        ]
      : []),
    `Surface: ${orList(SURFACES)}.`,
    `Mode: ${orList(MODES)}.`,
    ...(changes ? [`Then: ${orList(THEN)}.`, `Save: ${orList(SAVE)}.`] : []),
    ...(pair.task === "create" ? [`Entry, one or more: ${orList(ENTRIES)}.`] : []),
  ];
  if (pair.via) parts.push(`${pair.entity} lives by ${pair.via}: in-parent unless said otherwise.`);
  if (problems.length > 0) parts.push(`The row says: ${problems.join("; ")}.`);
  if (candidates.surfaces.length > 0) {
    const used = candidates.surfaces.map(
      (item) => `${item.surface}, ${item.mode} (${item.used_by.join(", ")})`,
    );
    parts.push(`Others already ${pair.task} on: ${used.join("; ")}.`);
  }
  if (candidates.patterns.length > 0) {
    parts.push(`Templates in the repository: ${candidates.patterns.join(", ")}.`);
  }
  return parts.join(" ");
}

// The one question for the layout of every entity (spec 0023): for each task of the five that a pair
// of the model has, with no row for every entity and some pair with no row of its own, the row this
// tool proposes, as for one pair, with its reasons. Null where no task is left to ask.
function repositoryQuestion(known, { rows, patterns, record, raw, everyRow, ownRow }) {
  const tasks = REPOSITORY_TASKS.filter(
    (task) =>
      everyRow(task) === undefined &&
      known.some((pair) => pair.task === task && !pair.via && ownRow(pair) === undefined),
  );
  if (tasks.length === 0) return null;
  const proposal = {};
  const lines = [];
  const open = [];
  for (const task of tasks) {
    const pair = {
      entity: EVERY_ENTITY,
      task,
      actions: known
        .filter((item) => item.task === task && !item.via)
        .flatMap((item) => item.actions),
      via: null,
      screens: [],
    };
    const candidates = { patterns, surfaces: surfacesFor(pair, rows) };
    const found = recommendedRow(pair, null, candidates, { rows, model: raw });
    // Viewing a record is the record sheet's, where the foundation laid its template (spec 0026).
    if (task === "view" && record !== null) {
      found.proposal.pattern = record;
      found.reasons.pattern = "the template of the record sheet the foundation laid";
    }
    proposal[task] = found.proposal;
    if (found.proposal.surface === null) {
      open.push(`There is no surface to propose: ${found.reasons.surface} (for ${task}).`);
    }
    const said = (key) =>
      found.proposal[key] === null
        ? "open"
        : `${[found.proposal[key]].flat().join(" and ")}${found.reasons[key] ? ` (${found.reasons[key]})` : ""}`;
    const changes = ["create", "edit"].includes(task);
    lines.push(
      `${task}: ${[
        `surface ${said("surface")}`,
        `mode ${said("mode")}`,
        `template ${said("pattern")}`,
        ...(changes ? [`then ${said("then")}`, `save ${said("save")}`] : []),
        ...(task === "create" ? [`entry ${said("entry")}`] : []),
      ].join("; ")}`,
    );
  }
  const question = [
    `Every entity of this repository × ${tasks.join(", ")}: one layout for each task, decided once for the repository and read by every screen after (${REPOSITORY_LAYOUT}); a row an entity has of its own still wins. For each task, keep this row, or change any cell of it? Proposed: ${lines.join(". ")}.`,
    ...open,
    `Surface: ${orList(SURFACES)}.`,
    `Mode: ${orList(MODES)}.`,
    `Then: ${orList(THEN)}.`,
    `Save: ${orList(SAVE)}.`,
    `Entry, one or more: ${orList(ENTRIES)}.`,
    ...(patterns.length > 0 ? [`Templates in the repository: ${patterns.join(", ")}.`] : []),
  ].join(" ");
  return { item: REPOSITORY_LAYOUT, tasks, question, proposal };
}

// The answer for the repository at `root`. `asked` names the work: { screens, entities, actions },
// each a list; nothing named is every pair. `callKeys` spells keys of STRUCTURE_KEYS otherwise.
export function structureFactsOf(root, asked = {}, callKeys = {}) {
  const keys = { ...STRUCTURE_KEYS, ...callKeys };
  const structure = readStructure(root);
  if (structure && typeof structure.version === "number" && structure.version > STRUCTURE_VERSION) {
    throw new Refusal(
      `${structure.file} has shape ${structure.version}, newer than this plugin's ${STRUCTURE_VERSION}: update the plugin`,
    );
  }
  const rows = (structure?.rows ?? []).filter(object);
  const raw = readModel(root);
  const fromModel = pairsOf(raw, keys);
  const blocks = Object.values(raw.entities).some((data) => object(data?.[keys.lifecycle]));
  const { screens, routes, carried } = screensOf(root, keys);
  const patterns = patternsOf(root);
  const file = structure?.file ?? STRUCTURE_LEDGER;
  // With nothing that says which pairs there are, the rows written by hand are all there is.
  const known = fromModel.map((pair) => ({ ...pair }));
  for (const row of rows) {
    // A row for every entity is no pair of its own: it answers the pairs of its task.
    if (String(row.entity) === EVERY_ENTITY) continue;
    if (
      known.some((pair) => pair.entity === String(row.entity) && pair.task === String(row.task))
    ) {
      continue;
    }
    const entityData = raw.entities[String(row.entity)]?.[keys.lifecycle];
    known.push({
      entity: String(row.entity),
      task: String(row.task),
      actions: Array.isArray(row.actions) ? row.actions.map(String) : [],
      via: object(entityData) ? named(entityData.via) : null,
    });
  }
  for (const pair of known) {
    pair.screens = screens
      .filter((screen) => pair.actions.some((name) => screen.names.includes(name)))
      .map((screen) => screen.id);
    const row = rows.find(
      (item) => String(item.entity) === pair.entity && String(item.task) === pair.task,
    );
    if (row && pair.screens.length === 0 && !empty(row.screen)) pair.screens = [String(row.screen)];
  }
  const want = {
    screens: [...new Set(asked.screens ?? [])],
    entities: [...new Set(asked.entities ?? [])],
    actions: [...new Set(asked.actions ?? [])],
  };
  const screenIds = want.screens.map(
    (name) => Object.keys(routes).find((id) => id === name || routes[id] === name) ?? null,
  );
  const unknown = {
    screens: want.screens.filter((_, index) => screenIds[index] === null),
    entities: want.entities.filter(
      (name) => !(name in raw.entities) && !known.some((pair) => pair.entity === name),
    ),
    actions: want.actions.filter(
      (name) =>
        !raw.actions.some((item) => String(item?.name) === name) &&
        !known.some((pair) => pair.actions.includes(name)),
    ),
  };
  const any = want.screens.length + want.entities.length + want.actions.length > 0;
  const chosen = known.filter(
    (pair) =>
      !any ||
      pair.screens.some((id) => screenIds.includes(id)) ||
      want.entities.includes(pair.entity) ||
      pair.actions.some((name) => want.actions.includes(name)),
  );
  // The repository's row of each task, where it reads whole; a pair with no row of its own reads it.
  // A part that lives by another is not one of every entity: its home is its parent's record.
  const everyRow = (task, via = null) => {
    if (via) return undefined;
    const row = repositoryRow(rows, task);
    return row && structureRowProblems(row, via).problems.length === 0 ? row : undefined;
  };
  const ownRow = (pair) =>
    rows.find((item) => String(item.entity) === pair.entity && String(item.task) === pair.task);
  const repository = repositoryQuestion(known, {
    rows,
    patterns,
    record: recordTemplateOf(root),
    raw,
    everyRow,
    ownRow,
  });
  const pairs = chosen.map((pair) => {
    const row = ownRow(pair);
    const problems = row ? structureRowProblems(row, pair.via).problems : [];
    const base = {
      entity: pair.entity,
      task: pair.task,
      actions: pair.actions,
      screens: pair.screens,
    };
    if (row && problems.length === 0) {
      return {
        ...base,
        status: "decided",
        row: rowOf(row, pair.via),
        shared_row: null,
        question: null,
        candidates: null,
        proposal: null,
      };
    }
    // An entity's own row wins the whole row; with none, the repository's row of the task.
    const every = row ? undefined : everyRow(pair.task, pair.via);
    if (every) {
      return {
        ...base,
        status: "decided",
        row: rowOf(every, pair.via),
        shared_row: { entity: EVERY_ENTITY, task: pair.task, file },
        question: null,
        candidates: null,
        proposal: null,
      };
    }
    const candidates = { patterns, surfaces: surfacesFor(pair, rows) };
    // Recommended, never decided: the pair stays undecided until the owner's word is written.
    const { proposal, reasons } = recommendedRow(pair, row ?? null, candidates, {
      rows,
      model: raw,
    });
    // A pair with no row at all is asked through the one question for the repository.
    const asked = !row && !pair.via && repository?.tasks.includes(pair.task);
    return {
      ...base,
      status: "undecided",
      row: row ? rowOf(row, pair.via) : null,
      shared_row: null,
      question: asked
        ? `${pair.entity} × ${pair.task}${pair.actions.length > 0 ? ` (${pair.actions.join(", ")})` : ""}: asked once for the repository. ${repository.question}`
        : questionOf(pair, problems, candidates, proposal, reasons),
      candidates,
      proposal,
    };
  });
  const keysNotFound = [];
  if (fromModel.length === 0 && !blocks && Object.keys(raw.entities).length > 0) {
    keysNotFound.push({ key: "lifecycle", looked_for: keys.lifecycle });
  }
  if (
    want.screens.length > 0 &&
    screens.length === 0 &&
    Object.keys(routes).length > 0 &&
    !carried
  ) {
    keysNotFound.push({ key: "actions", looked_for: keys.actions });
  }
  const source = raw.present ? ACTIONS_FILE : blocks ? `${MODEL}/entities` : null;
  return {
    version: STRUCTURE_FACTS_VERSION,
    ledger: structure === null ? null : file,
    source,
    note:
      source === null
        ? `${NO_SOURCE}: ${ACTIONS_FILE} is missing, so only the ${rows.length} row(s) written by hand in ${file} are read`
        : null,
    pairs,
    // The one question for every entity, or null where every task has its row or needs none.
    repository,
    unknown,
    keys_not_found: keysNotFound,
    // What the ledger's reader found wrong with the ledger itself, for the caller to say.
    faults: structure?.faults ?? [],
  };
}

// The call, read against this command's flags.
export function readStructureCall(args, known = STRUCTURE_KEYS) {
  if (args.includes("--help") || args.includes("-h")) return { help: true };
  const found = { screens: [], entities: [], actions: [], keys: {} };
  for (let index = 0; index < args.length; index += 1) {
    const flag = args[index];
    if (flag === "--json") {
      found.json = true;
      continue;
    }
    if (!["--target", "--screens", "--entities", "--actions", "--keys"].includes(flag)) {
      return { problem: `${flag} is not a flag of this command` };
    }
    const value = args[index + 1];
    if (value === undefined || value.startsWith("--")) return { problem: `${flag} needs a value` };
    index += 1;
    const names = value.split(",").filter(Boolean);
    if (flag === "--keys") {
      for (const pair of names) {
        const [key, spelled, ...rest] = pair.split("=");
        if (!(key in known) || !spelled || rest.length > 0) {
          return {
            problem: `--keys takes key=spelling pairs of ${Object.keys(known).join(", ")}: ${pair} is not one`,
          };
        }
        found.keys[key] = spelled;
      }
    } else if (flag === "--target") found.target = value;
    else found[flag.slice(2)].push(...names);
  }
  const target = path.resolve(found.target ?? cwd());
  if (!existsSync(target) || !statSync(target).isDirectory()) {
    return { problem: `${target} is not a folder` };
  }
  return { ...found, target };
}

// What a person reads: one line per pair, the question of each pair not decided.
function textOf(result) {
  const lines = [];
  if (result.note) lines.push(result.note);
  const open = result.pairs.filter((pair) => pair.status === "undecided").length;
  lines.push(`structure facts: ${result.pairs.length} pair(s), ${open} not decided`);
  for (const pair of result.pairs) {
    if (pair.status === "decided") {
      const { surface, mode, screen, decided } = pair.row;
      lines.push(
        `  ${pair.entity} × ${pair.task}: ${surface}, ${mode}${screen ? ` on ${screen}` : ""}${decided ? ` (${decided})` : ""}`,
      );
    } else if (result.repository && pair.question.endsWith(result.repository.question)) {
      lines.push(
        `  ${pair.entity} × ${pair.task}: not decided, asked once for the repository below`,
      );
    } else lines.push(`  ${pair.entity} × ${pair.task}: not decided. ${pair.question}`);
  }
  if (result.repository) lines.push(`for the repository: ${result.repository.question}`);
  for (const item of result.keys_not_found) {
    lines.push(
      `nothing carries the key ${item.looked_for} (${item.key}): if the model spells it otherwise, say so with --keys`,
    );
  }
  for (const [what, names] of Object.entries(result.unknown)) {
    if (names.length > 0) lines.push(`not known (${what}): ${names.join(", ")}`);
  }
  return `${lines.join("\n")}\n`;
}

function main(args) {
  const call = readStructureCall(args);
  if (call.problem) {
    stderr.write(`design-assembly: ${call.problem}\n${USAGE}`);
    return 2;
  }
  if (call.help) {
    stdout.write(USAGE);
    return 0;
  }
  const result = structureFactsOf(call.target, call, call.keys);
  stdout.write(call.json ? `${JSON.stringify(result, null, 2)}\n` : textOf(result));
  return 0;
}

// Runs only when this file is the script. Anything it cannot read ends with 2, never with a trace.
if (argv[1] && realpathSync(argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    process.exitCode = main(argv.slice(2));
  } catch (error) {
    stderr.write(
      `design-assembly: ${error instanceof Refusal ? error.message : `this repository cannot be read: ${String(error.message).split("\n")[0]}`}\n`,
    );
    process.exitCode = 2;
  }
}

export { Refusal };
