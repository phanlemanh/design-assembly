// The readers of a screen brief: one for each slot of references/brief-slots.json that a ledger
// holds. A reader is given what brief-slots.mjs read of the repository for one screen and gives
// back `answer`, each line with the file and the row or line it comes from, and `why`, each reason
// the slot is still open; a slot with no reason is settled. `data` is what the answer for a
// machine carries beside the slots. A reader says what the repository says and decides nothing:
// what a row leaves unsaid is a reason the slot is open, never read as "nothing". Beside the
// readers stand three more things, each by the slot's id: what the sheet measures for the
// recommendation of an open slot (MEASURES), what stands in the repository now against a question
// that waits (STANDS), and where a choice of the screen hides that no slot holds (PLACES).
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { TYPES_FILE } from "../templates/tools/design-assembly/columns.mjs";
import {
  REGISTRY as COMPONENTS,
  regenerated,
} from "../templates/tools/design-assembly/components.mjs";
import { LEDGER, literally, readLedger } from "../templates/tools/design-assembly/ledger.mjs";
import {
  readScreens,
  REGISTRY,
  STATES_FILE,
} from "../templates/tools/design-assembly/patterns.mjs";
import {
  MODEL,
  offersOf,
  screenActions,
} from "../templates/tools/design-assembly/screen-actions.mjs";
import {
  KEY as PAGE,
  KINDS_FOLDER,
  readKinds,
  readPages,
  SIZES_FILE,
} from "../templates/tools/design-assembly/screens.mjs";
import {
  Refusal as StructureRefusal,
  structureFactsOf,
} from "../templates/tools/design-assembly/structure-facts.mjs";
import {
  EVERY_ENTITY,
  readStructure,
  STRUCTURE_FOLDER,
  STRUCTURE_SHARED,
} from "../templates/tools/design-assembly/screen-ledger.mjs";
import { readWaiting } from "../templates/tools/design-assembly/waiting.mjs";
import { builderPlugsOf } from "./builder-plugs.mjs";
import { ACTION_MARK, NO_NAME_EACH, ownedFileOf, TOAST_BUTTON, WAITING_WORDS } from "./apply.mjs";
import { MARK } from "../templates/tools/design-assembly/screen-actions-seen.mjs";
import { Refusal } from "./command.mjs";
import { plural } from "./document.mjs";
import { ROW_PREFIX } from "./principles.mjs";
import { verdictRows } from "./verdict.mjs";

const BLUEPRINT = "design/blueprint.json";
const ACTIONS = `${MODEL}/actions.yaml`;
const ROLES = `${MODEL}/roles.yaml`;
const GLOSSARY = `${MODEL}/glossary.md`;
// The slots an answer of another slot may wait on, by their id in the catalogue.
const KIND_SLOT = "kind";
const MODEL_SLOT = "model-changes";

// One line of an answer. `waits` is the number of the slot it waits on, where what it would say
// is that slot's to settle: one thing missing opens one slot, and the others point at it.
const answer = (says, source, waits) => ({
  says,
  source,
  ...(waits === undefined ? {} : { waits_on: waits }),
});
const settled = (said, data) => ({ answer: said, why: [], ...(data ? { data } : {}) });
const list = (value) => (Array.isArray(value) ? value.map(String) : []);
const named = (value) =>
  value === null || value === undefined || value === "" || value === "null" ? null : String(value);
const json = (target, file) => {
  const full = path.join(target, file);
  if (!existsSync(full)) return null;
  try {
    return JSON.parse(readFileSync(full, "utf8"));
  } catch {
    throw new Refusal(`${file} cannot be read: it is not JSON`);
  }
};
// Whether a file a page names lies inside the repository, and is there.
function insideAndThere(target, file) {
  const relative = path.relative(target, path.resolve(target, file));
  const inside = relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative);
  return { inside, there: inside && existsSync(path.join(target, relative)) };
}
// The line of a text the first match of `pattern` is on, or nothing.
function lineOf(text, pattern) {
  const at = String(text)
    .split(/\r?\n/)
    .findIndex((line) => pattern.test(line));
  return at === -1 ? {} : { line: at + 1 };
}
// Where the rules page says something, by words it holds: the page, the line and its section, or
// null where no line of the page holds them.
function rulesLine({ facts }, words) {
  const found = (facts.rules.lines ?? []).find((line) => String(line.text).includes(words));
  return found ? { file: facts.rules.file, line: found.line, section: found.section } : null;
}
// A source with its comments blanked and every line kept, strings left as they are: a line found
// in it is the line of the file, and a path named only in a comment is not found.
function uncommented(text) {
  let out = "";
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (char === '"' || char === "'" || char === "`") {
      let end = i + 1;
      while (end < text.length && text[end] !== char) end += text[end] === "\\" ? 2 : 1;
      out += text.slice(i, end + 1);
      i = end;
    } else if (char === "/" && text[i + 1] === "/") {
      const end = text.indexOf("\n", i);
      i = (end === -1 ? text.length : end) - 1;
    } else if (char === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      const stop = end === -1 ? text.length : end + 2;
      out += text.slice(i, stop).replace(/[^\n]/g, "");
      i = stop - 1;
    } else out += char;
  }
  return out;
}
// The line of the screen list that names a route.
const routeLine = (registry, route) =>
  lineOf(uncommented(registry), new RegExp(`\\bpath:\\s*["']${literally(route)}["']`));
// Where a key of the page of a kind is read from: the page, the key, and the line it is on.
const pageAt = (page, key) => ({
  file: page.file,
  key,
  ...lineOf(page.text, new RegExp(`^${literally(key)}:`)),
});
const ORDINALS = ["first", "second", "third", "fourth", "fifth"];
const ordinal = (place) => ORDINALS[place - 1] ?? `in place ${place}`;

// The reference screen the page of a kind names: a line of the answer where the file is there,
// else the reason the screen cannot be built like it.
function referenceOf({ target, screen, kind: page, drawn }) {
  if (page.reference === "") {
    return { why: `${page.file} names no reference screen to build the screen like` };
  }
  const { inside, there } = insideAndThere(target, page.reference);
  if (!inside) {
    return { why: `${page.file} names ${page.reference}, a file outside the repository` };
  }
  if (!there) {
    return {
      why: `${page.file} names ${page.reference} as its reference screen, and there is no such file`,
    };
  }
  const like = drawn().find((item) => item.file === page.reference);
  return {
    line: answer(
      page.reference === screen.file
        ? `The reference screen of the kind is this screen, ${page.reference}`
        : `Build the screen like the reference screen of the kind, ${page.reference}`,
      pageAt(page, PAGE.reference),
    ),
    data: { file: page.reference, screen: like?.id ?? null, route: like?.path ?? null },
  };
}

// Slot 1: the kind the screen's row names, the page of that kind, and the reference screen the
// page names. Open where the row names no kind, no page describes it, or the page's reference
// screen is not there.
function kind(context) {
  const { screen, at, kind: page } = context;
  const none = { kind: null, reference: null };
  if (screen.family === null) {
    return {
      answer: [],
      why: ["the screen's row names no kind: its `family` is empty"],
      data: none,
    };
  }
  const said = [answer(`The screen is of the kind ${screen.family}`, at("family"))];
  if (page === null) {
    return {
      answer: said,
      why: [`no page under ${KINDS_FOLDER} describes the kind ${screen.family}`],
      data: none,
    };
  }
  said.push(
    answer(
      `The page of the kind is ${page.file}: read it before the screen is built`,
      pageAt(page, PAGE.kind),
    ),
  );
  if (page.task) said.push(answer(taskWords(page, screen), pageAt(page, PAGE.task)));
  const template = templateOf(page);
  if (template.file) said.push(answer(templateWords(template), pageAt(page, PAGE.frame)));
  const reference = referenceOf(context);
  return {
    answer: [...said, ...(reference.line ? [reference.line] : [])],
    why: reference.why ? [reference.why] : [],
    data: {
      kind: {
        name: screen.family,
        page: page.file,
        task: page.task || null,
        // The screen the page says it of: the page of a kind describes its reference screen.
        task_of: page.task ? page.reference || null : null,
        // The template the screen is built on, its file and where it comes from (spec 0026).
        template,
      },
      reference: reference.data ?? null,
    },
  };
}

// The template a page of a kind names: its component, the file that holds it and the kind of its
// source (spec 0026), each null where the page does not say.
function templateOf(page) {
  return {
    name: page.template?.name || null,
    file: page.source?.file ?? null,
    source: page.source?.kind ?? null,
  };
}

const SOURCE_SAID = {
  named: "the source the owner named",
  running: "the repository's running code",
  registry: "a registry the repository declares",
  plugin: "the plugin's owned templates",
};

function templateWords(template) {
  const from = SOURCE_SAID[template.source] ? `, from ${SOURCE_SAID[template.source]}` : "";
  return `The template of the kind is ${template.name ?? "named on the page"}, in ${template.file}${from}: build on it, never beside it`;
}

// What the page of a kind says a person comes for, said of the screen it is said of: the page
// describes its reference screen, so for any other screen of the kind the line is that screen's
// and not this one's.
function taskWords(page, screen) {
  if (page.reference !== "" && page.reference === screen.file) {
    return `What a person comes to this screen for: ${page.task}`;
  }
  const whose =
    page.reference === ""
      ? "a screen of the kind, as its page describes one,"
      : `the reference screen of the kind, ${page.reference},`;
  return `What a person comes to ${whose} for: ${page.task}. That is not said of this screen: no page says what a person comes to this one for`;
}

// What a field of an entity is shown as: the column type it names, said as missing where the
// table of column types does not list it.
function columnWords(display, types) {
  if (!display) return ", with no column type named";
  const listed = Object.hasOwn(types, display) ? "" : `, which ${TYPES_FILE} does not list`;
  return `, shown as the column type ${display}${listed}`;
}

// Whether the data model has an entity of that name: a file of its own, not a name every object has.
const hasEntity = (raw, name) => Object.hasOwn(raw.entities, name) && Boolean(raw.entities[name]);

// One entity the row says the screen shows: a line for each of its fields, or, where the data
// model has no such entity, one line that waits on the slot of changes to the model.
function entityLines(entity, { at, keys, raw, numberOf, inModel }, types) {
  if (!hasEntity(raw, entity)) {
    const slot = numberOf(MODEL_SLOT);
    return [
      answer(
        `${entity}: the data model has no such entity, so its fields wait on slot ${slot}`,
        at(keys.shows),
        slot,
      ),
    ];
  }
  const file = `${MODEL}/entities/${entity}.yaml`;
  const { properties } = raw.entities[entity];
  const fields = Object.entries(properties && typeof properties === "object" ? properties : {});
  if (fields.length === 0) {
    return [answer(`${entity}: the data model names no field of it`, { file, key: "properties" })];
  }
  return fields.map(([name, field]) =>
    answer(
      `${entity}.${name}: ${field?.type ?? "of no type named"}${columnWords(field?.display, types)}`,
      { file, row: name, ...inModel("field", `${entity}.${name}`) },
    ),
  );
}

// Slot 2: the entities the row says the screen shows, each with its fields and the column type
// each field names. Open where the row says nothing of it, or says it as something other than a
// list. An entity the data model lacks is said here and opens the slot of changes to the model.
function shows(context) {
  const { target, row, keys, at } = context;
  if (!(keys.shows in row)) {
    return {
      answer: [],
      why: [`the screen's row does not say what the screen shows: it has no \`${keys.shows}\``],
    };
  }
  if (!Array.isArray(row[keys.shows])) {
    return {
      answer: [],
      why: [`the screen's row does not list what it shows: its \`${keys.shows}\` is not a list`],
    };
  }
  const entities = list(row[keys.shows]);
  if (entities.length === 0) {
    return settled([answer("The screen shows no record of the data model", at(keys.shows))]);
  }
  const types = json(target, TYPES_FILE)?.types ?? {};
  return settled(entities.flatMap((entity) => entityLines(entity, context, types)));
}

// The roles the data model gives an action to, as its file writes them: a list of roles, or one
// scope a role.
function givenTo(raw, name) {
  const written = raw.actions.find((item) => item && String(item.name) === name);
  return [
    ...list(written?.roles),
    ...(written?.scope && typeof written.scope === "object" ? Object.keys(written.scope) : []),
  ];
}

// An action the row names and the data model does not have: the line waits on the slot of changes
// to the model.
function unknownAction(name, as, told, { at, keys, numberOf }) {
  const slot = numberOf(MODEL_SLOT);
  return {
    data: { name, as, in_model: false, kind: null, entity: null, roles: [], planned: false },
    line: answer(
      `${told} ${name}, which the data model does not have: who may run it waits on slot ${slot}`,
      at(as === "entry" ? keys.entry : keys.actions),
      slot,
    ),
  };
}

// One action the row names, as the entry of the screen or a button on it: what the data model
// says of it and who holds it, or that the model does not have it. `why` is a reason the slot is
// open: the model gives the action to a role its list of roles does not have.
function actionOf(name, as, context) {
  const { model, raw } = context;
  const action = model.actions.find((item) => item.name === name);
  const told = as === "entry" ? "Opens with" : "A button for";
  if (!action) return unknownAction(name, as, told, context);
  const given = givenTo(raw, name);
  const unlisted = given.filter((role) => !model.roles.includes(role));
  const what = `${action.kind}${action.entity ? ` of ${action.entity}` : ""}${action.planned ? ", planned in the model" : ""}`;
  const who =
    action.holders.length > 0
      ? `held by ${action.holders.join(", ")}`
      : given.length > 0
        ? `given to ${given.join(", ")}`
        : "held by no role";
  return {
    data: {
      name,
      as,
      in_model: true,
      kind: action.kind,
      entity: action.entity,
      roles: action.holders,
      planned: action.planned,
    },
    line: answer(`${told} ${name} (${what}): ${who}`, {
      file: ACTIONS,
      row: name,
      ...context.inModel("action", name),
    }),
    ...(unlisted.length > 0
      ? {
          why: `the data model gives ${name} to ${unlisted.join(", ")}, which ${ROLES} does not list`,
        }
      : {}),
  };
}

// Slot 3: the action that opens the screen and the actions it has buttons for, each with the
// roles that hold it in the data model. Open where the row leaves either unsaid, or the model
// gives an action to a role it does not list.
function actions(context) {
  const { row, keys, at } = context;
  const why = [];
  // Each line of the answer in the order a person reads it: what opens the screen, then its
  // buttons. `data` is what the answer for a machine keeps of an action the row names.
  const told = [];
  const plain = (says, key) => told.push({ line: answer(says, at(key)), data: null });
  if (!(keys.entry in row)) {
    why.push(
      `the screen's row does not say which action opens the screen: it has no \`${keys.entry}\``,
    );
  } else if (named(row[keys.entry]) === null) {
    plain("Every role opens the screen: the row names no action to open it with", keys.entry);
  } else told.push(actionOf(named(row[keys.entry]), "entry", context));
  if (!(keys.actions in row)) {
    why.push(
      `the screen's row does not say which actions the screen has buttons for: it has no \`${keys.actions}\``,
    );
  } else if (!Array.isArray(row[keys.actions])) {
    why.push(`the screen's row does not list its buttons: its \`${keys.actions}\` is not a list`);
  } else if (row[keys.actions].length === 0) {
    plain("The screen has no button for an action of the data model", keys.actions);
  } else told.push(...list(row[keys.actions]).map((name) => actionOf(name, "button", context)));
  // What the gate takes as a button for an action, as the rules page says it: read from its line,
  // and said only where the page says it.
  const toast = Array.isArray(row[keys.actions]) ? rulesLine(context, TOAST_BUTTON) : null;
  if (toast) {
    told.push({
      line: answer(
        `A button for an action is any one a person presses on this screen, ${TOAST_BUTTON} among them: the gate reads \`${keys.actions}\` alone and cannot tell where a button is drawn`,
        toast,
      ),
      data: null,
    });
  }
  // How a browser test knows each of those buttons, as the rules page says it: by the mark the
  // control carries, never by its words. Said only where the page says it.
  const mark = rulesLine(context, ACTION_MARK);
  if (mark) {
    told.push({
      line: answer(
        `Each control of an action on this screen carries ${MARK}="<action name>" on itself, wherever it is drawn: a browser test knows the button by that mark, never by its words`,
        mark,
      ),
      data: null,
    });
  }
  return {
    answer: told.map((item) => item.line),
    why: [...why, ...told.map((item) => item.why).filter(Boolean)],
    data: { actions: told.map((item) => item.data).filter(Boolean) },
  };
}

// What the state table says of the screen: the line of the answer, the states it requires of the
// screen, and the reason the slot is open where the row lacks one of them. A repository with no
// state table says nothing here.
function tableOf(target, screen) {
  const table = json(target, STATES_FILE);
  if (table === null) return { lines: [], required: [], why: [] };
  const exempt = table.exempt && typeof table.exempt === "object" ? table.exempt : {};
  if (screen.route !== null && Object.hasOwn(exempt, screen.route)) {
    const excused = `The state table excuses ${screen.route} from the states every screen must have: ${exempt[screen.route]}`;
    return {
      lines: [answer(excused, { file: STATES_FILE, key: "exempt" })],
      required: [],
      why: [],
    };
  }
  const required = list(table.required);
  const missing = required.filter((state) => !screen.states.includes(state));
  return {
    lines: [
      answer(`Every screen must have: ${required.join(", ")}`, {
        file: STATES_FILE,
        key: "required",
      }),
    ],
    required,
    why:
      missing.length > 0
        ? [`the state table requires ${missing.join(", ")}, which the row does not list`]
        : [],
  };
}

// What the screen list of the application says of the screen's states: the states it names by
// name, and the line of the answer. Null where there is no list, or it does not name the screen.
function reachOf(screen, registry) {
  if (registry === null || screen.route === null) return null;
  const found = readScreens(registry).find((item) => item.path === screen.route);
  if (!found) return null;
  const unnamed = screen.states.filter((state) => !found.states.includes(state));
  const names =
    found.states.length === 0
      ? "it names the screen, and no state of it by name"
      : `it names ${found.states.join(", ")}${unnamed.length > 0 ? `, and not ${unnamed.join(", ")}` : ""}`;
  return {
    states: found.states,
    line: answer(
      `The way into each state is written in the screen list of the application: ${names}`,
      { file: REGISTRY, ...routeLine(registry, screen.route) },
    ),
  };
}

// Slot 4: the states the row lists, the states the state table asks of every screen, and where
// the way into each is written. Open where the row lists none, or lacks one the table requires.
function states({ target, screen, at, registry }) {
  if (screen.states.length === 0) {
    return { answer: [], why: ["the screen's row lists no state"], data: { states: [] } };
  }
  const table = tableOf(target, screen);
  const reach = reachOf(screen, registry);
  return {
    answer: [
      answer(`The screen has these states: ${screen.states.join(", ")}`, at("states")),
      ...table.lines,
      ...(reach ? [reach.line] : []),
    ],
    why: table.why,
    data: {
      states: screen.states.map((name) => ({
        name,
        required: table.required.includes(name),
        listed: reach ? reach.states.includes(name) : null,
      })),
    },
  };
}

// The components a ledger names, each with a name; a ledger that names them any other way cannot
// be read, and is refused by its file.
function componentsOf(data, file) {
  const found = data?.components;
  const usable =
    Array.isArray(found) && found.every((item) => item && typeof item.name === "string");
  if (!usable) {
    throw new Refusal(`${file} cannot be read: its components are not a list of named components`);
  }
  return found;
}

// The component ledger as the repository keeps it, or, where it keeps the file out of git, as
// its own command would write it now; null where the repository has none.
function componentLedger(target) {
  const kept = json(target, COMPONENTS);
  if (kept !== null) {
    return {
      components: componentsOf(kept, COMPONENTS),
      source: { file: COMPONENTS, key: "components" },
    };
  }
  const made = regenerated(target);
  if (made === null) return null;
  return {
    components: componentsOf(made.data, made.file),
    source: {
      file: made.read,
      key: "components",
      note: `read from the source as the repository's own command would write ${made.file}, which is not on disk`,
    },
  };
}

// The frame the page of the kind names, what it must be given and what may not be used outside
// it: lines of the answer, or the reason the page gives none. Where no page describes the kind
// the frame is not known, and the line waits on the slot of the kind.
function frameOf({ kind: page, at, numberOf }) {
  if (page === null) {
    const slot = numberOf(KIND_SLOT);
    const unknown = `The frame to build the screen in is not known: it waits on slot ${slot}, the page of the screen's kind`;
    return { lines: [answer(unknown, at("family"), slot)] };
  }
  const frame = page.front[PAGE.frame];
  const name = frame && typeof frame === "object" ? named(frame[PAGE.frameName]) : null;
  if (name === null) {
    return { lines: [], why: `${page.file} names no frame to build the screen in` };
  }
  const from = named(frame[PAGE.frameImport]);
  const more = [
    [PAGE.required, "The frame must be given"],
    [PAGE.forbidden, "Not to be used outside the frame"],
  ]
    .filter(([key]) => list(page.front[key]).length > 0)
    .map(([key, told]) =>
      answer(`${told}: ${list(page.front[key]).join(", ")}`, pageAt(page, key)),
    );
  return {
    lines: [
      answer(
        `Build the screen in the frame ${name}${from ? `, imported from ${from}` : ""}`,
        pageAt(page, PAGE.frame),
      ),
      ...more,
    ],
  };
}

// Slot 5: the components of the ledger, and the frame the page of the kind names with what it
// must be given and what may not be used outside it. Open where there is no component ledger, or
// the page of the kind names no frame.
function components(context) {
  const ledger = componentLedger(context.target);
  const found = ledger?.components ?? [];
  const frame = frameOf(context);
  const why = [];
  if (ledger === null) why.push(`the repository keeps no component ledger (${COMPONENTS})`);
  else if (found.length === 0) why.push("the component ledger names no component");
  if (frame.why) why.push(frame.why);
  const usable =
    found.length > 0
      ? [
          answer(
            `${plural(found.length, "component", "components")} can be used: ${found.map((item) => item.name).join(", ")}`,
            ledger.source,
          ),
        ]
      : [];
  return { answer: [...usable, ...frame.lines], why, data: { components: found } };
}

// Slot 6: the rows of the decisions ledger in the content layer, which say where the words of a
// screen are kept and which terms it uses, and the key of the screen's title. Open where the
// ledger has no such row.
function words({ facts, screen, at }) {
  const rows = facts.decisions.filter((row) => row.layer === "content");
  if (rows.length === 0) {
    return {
      answer: [],
      why: [
        `the decisions ledger (${LEDGER}) has no row of the content layer: nothing says where the words of a screen are kept`,
      ],
    };
  }
  const said = rows.map((row) =>
    answer(
      `${row.id}: ${row.source}${row.check ? `, held by ${row.check}` : ", which no check holds"}`,
      { file: LEDGER, row: String(row.id) },
    ),
  );
  if (screen.title !== null) {
    said.push(
      answer(
        `The screen's title is the key ${screen.title} among the repository's words`,
        at("title"),
      ),
    );
  }
  return settled(said);
}

// The rows the owner's verdicts wrote (spec 0024, mechanism 1), each with where it stands: the
// judgments of the decisions ledger, and the rows for every entity of the structure ledger. None
// where the waiting list or a ledger cannot be read: the slots that read those say why.
export function fromVerdicts(target) {
  let lists;
  let structure;
  try {
    lists = readWaiting(target)?.chosen ?? [];
    structure = readStructure(target);
  } catch {
    return [];
  }
  const shared =
    structure?.file === STRUCTURE_FOLDER
      ? `${STRUCTURE_FOLDER}/${STRUCTURE_SHARED}`
      : (structure?.file ?? "the structure ledger");
  const rows = verdictRows(target, {
    ledgerRows: readLedger(target) ?? [],
    structureRows: structure?.rows ?? [],
    lists,
  });
  return rows.map((row) => ({
    ...row,
    where:
      row.kind === "judgment"
        ? `${LEDGER} (judgment ${row.id})`
        : `${shared} (${EVERY_ENTITY} × ${row.task})`,
  }));
}

// The judgments the owner's verdicts wrote, as lines of the rules slot: decided, with the owner's
// words as said.
const verdictRules = (target) =>
  fromVerdicts(target)
    .filter((row) => row.kind === "judgment")
    .map((row) =>
      answer(
        `«${row.said}»: the owner's words on ${row.on}, ${row.verdict === "not-taken" ? "not taking" : "taking"} the screen of ${row.list}${row.kept ? `, keeping ${row.kept}` : ""}, decided as the judgment ${row.id} (${row.layer}); how they read into this screen is yours to declare`,
        { file: LEDGER, row: row.id },
      ),
    );

// The rows of the decisions ledger written from the owner's answers to proposals that reach the
// screen (spec 0029): a change refused stays weighed, and is not proposed again; a change of a
// decision taken is built by.
function proposalRules(target, screen) {
  let proposals;
  try {
    proposals = readWaiting(target)?.proposals ?? [];
  } catch {
    return [];
  }
  return proposals
    .filter((one) => one.row && (one.scope ?? []).includes(screen))
    .map((one) =>
      answer(
        one.answer === "refused"
          ? `${one.rule} stays as decided: the owner refused «${one.to}» on ${one.on}${one.said ? `: «${one.said}»` : ""} (${one.id}). It was weighed: do not propose it again; build by the rule`
          : `${one.rule} was changed to «${one.to}» on ${one.on}${one.said ? `: «${one.said}»` : ""} (${one.id}): build by the change`,
        { file: LEDGER, row: one.row },
      ),
    );
}

// Slot 7: the lines of the rules page that apply to the screen, one rule a line, as the review
// reads them, and the judgments the owner's verdicts wrote. Open where there is no rules page, or
// its paths leave the screen's file out.
function rules({ facts, screen, target }) {
  const { file, present, covers, lines } = facts.rules;
  // The plugs from outside the owner chose at a builder's sockets, each a line with its row of the
  // decision ledger (spec 0027): a builder that is not told does not call them.
  const plugs = builderPlugsOf(target).map((plug) =>
    answer(plug.says, { file: LEDGER, row: plug.id }),
  );
  const owners = [...plugs, ...verdictRules(target), ...proposalRules(target, screen.id)];
  if (!present) return { answer: owners, why: [`the repository has no rules page (${file})`] };
  if (covers === false) {
    return {
      answer: owners,
      why: [`the rules page (${file}) does not take in ${screen.file}: its paths leave it out`],
    };
  }
  if (lines.length === 0) return { answer: owners, why: [`the rules page (${file}) has no rule`] };
  return settled([
    ...owners,
    ...lines.map((line) => answer(line.text, { file, line: line.line, section: line.section })),
  ]);
}

// Why the slot of principles is open where the owner fixed none: the ones that stand in the
// blueprint with nobody's confirmation are named, and settle nothing.
function unfixedWords(unfixed) {
  if (unfixed.length === 0) return "the owner fixed no design principle";
  const one = unfixed.length === 1;
  return `the owner fixed no design principle: ${unfixed.join(", ")} ${one ? "stands" : "stand"} in the blueprint with nobody's confirmation, and ${one ? "settles" : "settle"} nothing`;
}

// Slot 8: the principles the owner fixed and the direction they took, as the rules page and the
// review read them. Open where the owner fixed no principle or took no direction.
function principles({ facts }) {
  const { principles: fixed, unfixed_principles: unfixed, direction } = facts;
  const taken = direction
    ? [
        answer(`The direction the owner took is ${direction.id}: ${direction.character}`, {
          file: BLUEPRINT,
          key: "layers.foundations.direction",
        }),
      ]
    : [];
  return {
    answer: [
      ...fixed.map((principle) =>
        answer(`${principle.name}: ${principle.statement}`, {
          file: BLUEPRINT,
          key: "layers.context.principles",
          // The id as the blueprint writes it: the rules page and the ledger put a prefix before it.
          row: principle.id.slice(ROW_PREFIX.length),
        }),
      ),
      ...taken,
    ],
    why: [
      ...(fixed.length === 0 ? [unfixedWords(unfixed)] : []),
      ...(direction === null ? ["the owner took no direction"] : []),
    ],
  };
}

// The checks the rows of the decisions ledger name, each with the rows it holds, in the order the
// ledger first names them.
function checksOf(decisions) {
  const rows = new Map();
  for (const row of decisions.filter((item) => item.check)) {
    const check = String(row.check);
    rows.set(check, [...(rows.get(check) ?? []), String(row.id)]);
  }
  return [...rows].map(([check, held]) => {
    const [by, ...rest] = check.split(":");
    return { check, by, file: rest.join(":"), rows: held };
  });
}

// Slot 9: the widths the repository declares, and the checks the rows of the decisions ledger
// name. Open where no widths are declared, or no row names a check.
function widthsAndChecks({ facts }) {
  const checks = checksOf(facts.decisions);
  const widths = facts.declared
    ? [
        answer(`The widths every screen is checked at: ${facts.widths.join(", ")} pixels`, {
          file: SIZES_FILE,
          key: "widths",
        }),
      ]
    : [];
  return {
    answer: [
      ...widths,
      ...checks.map((check) =>
        answer(
          `${check.check} holds ${plural(check.rows.length, "row", "rows")} of the decisions ledger`,
          { file: LEDGER, key: "check", rows: check.rows },
        ),
      ),
    ],
    why: [
      ...(facts.declared
        ? []
        : [
            `the repository declares no widths (${SIZES_FILE}): ${facts.widths.join(" and ")} are the two every floor starts from, and nothing says they are this repository's`,
          ]),
      ...(checks.length > 0
        ? []
        : [
            `no row of the decisions ledger (${LEDGER}) names a check: nothing says what will grade the screen`,
          ]),
    ],
    data: { checks },
  };
}

// What of the data model this branch wrote has to do with the screen: an action the row names or
// one of an entity the row shows, an entity the row shows, and a field of such an entity.
function writtenFor({ branch, row, keys }) {
  return writtenOf(branch, row, keys);
}
function writtenOf(branch, row, keys) {
  const asked = [named(row[keys.entry]), ...list(row[keys.actions])].filter(Boolean);
  const shown = list(row[keys.shows]);
  return branch.model.filter(
    (item) =>
      (item.entity !== null && shown.includes(item.entity)) ||
      (item.what === "action" && asked.includes(item.name)),
  );
}

// Slot 10, computed: each action and entity the row names, looked up in the data model, and what
// this branch wrote into the data model for the screen, against where it left the main branch.
// Open where the row names one the model does not have, by name; where the row leaves unsaid what
// it shows, opens with or offers, since what the screen needs of the model is then not known; and
// where this branch wrote the action, the entity or the field itself: the repository had not
// settled it, and its name and its shape are the branch's own choice.
// What one row of the ledger of screens asks of the data model: the keys it leaves unsaid, the
// actions and entities it names that the model lacks, what this branch wrote that has to do with
// it, and every one of those names, sorted.
function concernOf({ keys, model, raw, branch }, row) {
  const unsaid = [keys.shows, keys.entry, keys.actions].filter(
    (key) => !(key in row) || (key !== keys.entry && !Array.isArray(row[key])),
  );
  const asked = [...new Set([named(row[keys.entry]), ...list(row[keys.actions])].filter(Boolean))];
  const shown = list(row[keys.shows]);
  const known = new Set(model.actions.map((action) => action.name));
  const lost = {
    actions: asked.filter((name) => !known.has(name)),
    entities: shown.filter((name) => !hasEntity(raw, name)),
  };
  const written = writtenOf(branch, row, keys);
  const names = [
    ...new Set([...lost.actions, ...lost.entities, ...written.map((item) => item.name)]),
  ].sort();
  return { unsaid, asked, shown, lost, written, names };
}

// The question of slot 10 that is one for several screens: this screen's names, and those of
// every other screen of the ledger that shares one of them, and of the screens those share one
// with, until none is added. Read from the whole ledger, it is the same whichever of those
// screens asks it first. A row that leaves a key unsaid is the screen's own question, and is not
// in it. `why` and `case` are said of the whole group, as the slot's own are of one row.
function sharedConcern(context, own) {
  const { others, branch } = context;
  const rows = others
    .map((item) => concernOf(context, item))
    .filter((item) => item.unsaid.length === 0 && item.names.length > 0);
  const group = [own];
  let names = new Set(own.names);
  for (let grew = true; grew;) {
    grew = false;
    for (const item of rows) {
      if (!group.includes(item) && item.names.some((name) => names.has(name))) {
        group.push(item);
        names = new Set([...names, ...item.names]);
        grew = true;
      }
    }
  }
  const union = (pick) => [...new Set(group.flatMap(pick))].sort();
  const actions = union((item) => item.lost.actions);
  const entities = union((item) => item.lost.entities);
  const wrote = new Set(group.flatMap((item) => item.written));
  const written = branch.model.filter((item) => wrote.has(item));
  const why = [
    ...actions.map(
      (name) =>
        `a row of the ledger of screens names the action ${name}, which the data model (${ACTIONS}) does not have`,
    ),
    ...entities.map(
      (name) =>
        `a row of the ledger of screens shows ${name}, which the data model (${MODEL}/entities) has no entity for`,
    ),
    ...(written.length > 0 ? [writtenWords(branch, written)] : []),
  ];
  return {
    names: [...names].sort(),
    why,
    ...(actions.length + entities.length === 0 && written.length > 0 ? { case: "written" } : {}),
  };
}

const writtenWords = (branch, written) =>
  `this branch wrote into the data model (${MODEL}) what ${branch.main} does not have: it ${written.map((item) => item.says).join(", ")}; each name and its shape is this branch's own choice, which nothing the repository had settles`;

function modelChanges(context) {
  const { row, at, branch } = context;
  const own = concernOf(context, row);
  const { unsaid, asked, shown, lost } = own;
  const lacking = [
    ...lost.actions.map(
      (name) => `the row names the action ${name}, which the data model (${ACTIONS}) does not have`,
    ),
    ...lost.entities.map(
      (name) => `the row shows ${name}, which the data model (${MODEL}/entities) has no entity for`,
    ),
    ...(unsaid.length > 0
      ? [
          `the row does not say its ${unsaid.map((key) => `\`${key}\``).join(", ")}, so what the screen needs of the data model is not known`,
        ]
      : []),
  ];
  const { written } = own;
  const why = [...lacking, ...(written.length > 0 ? [writtenWords(branch, written)] : [])];
  const nothing = `The row names nothing the data model lacks: its ${plural(asked.length, "action", "actions")} and ${plural(shown.length, "entity", "entities")} are in it`;
  // Where nothing was compared, what a builder wrote into the model a minute ago reads as the
  // repository's own: the line says so, with why.
  const uncompared = branch.compared
    ? []
    : [
        answer(
          `Not compared with a main branch (${branch.why}): an action or a field written for this screen just now reads as the repository's own`,
          at(),
        ),
      ];
  return {
    answer: why.length > 0 ? [] : [answer(nothing, at()), ...uncompared],
    why,
    // Only what this branch wrote keeps the slot open: the question is then about what is written.
    ...(lacking.length === 0 && written.length > 0 ? { case: "written" } : {}),
    // What the question is about, by name, where nothing of the row is unsaid: the same names
    // open the slot on the sheet of every screen that has them, and are one thing to decide.
    ...(why.length > 0 && unsaid.length === 0 ? { shared: sharedConcern(context, own) } : {}),
    data: {
      model_changes: {
        ...lost,
        written: written.map(({ what, name, change, says }) => ({ what, name, change, says })),
      },
    },
  };
}

// Slot 11, for a screen that is built: where it stands in the screen list of the application.
// Open where the application keeps no such list, or the list does not name the screen.
function navigation({ screen, registry }) {
  if (registry === null) {
    return {
      answer: [],
      why: [`the application keeps no screen list this command reads (${REGISTRY})`],
    };
  }
  if (screen.route === null) {
    return {
      answer: [],
      why: ["the screen's row names no route to look for in the screen list of the application"],
    };
  }
  const paths = readScreens(registry).map((item) => item.path);
  const place = paths.indexOf(screen.route);
  if (place === -1) {
    return {
      answer: [],
      why: [`the screen list of the application (${REGISTRY}) does not name ${screen.route}`],
    };
  }
  const beside = [
    place > 0 ? `after ${paths[place - 1]}` : null,
    place < paths.length - 1 ? `before ${paths[place + 1]}` : null,
  ]
    .filter(Boolean)
    .join(" and ");
  return settled([
    answer(
      `The screen stands ${ordinal(place + 1)} of ${paths.length} in the screen list of the application${beside ? `, ${beside}` : ""}`,
      { file: REGISTRY, ...routeLine(registry, screen.route) },
    ),
  ]);
}

// Where the screen stands in the screen list of the application, with the list's paths; null
// where there is no list or it does not name the screen.
function placeOf({ screen, registry }) {
  if (registry === null || screen.route === null) return null;
  const paths = readScreens(registry).map((item) => item.path);
  const place = paths.indexOf(screen.route);
  return place === -1 ? null : { place, paths };
}

// What the sheet measures for the recommendation of a slot no ledger holds, by the slot's id:
// `text`, one or two sentences of what the ledgers that are there say, for the recommendation to
// rest on; `case`, which of the catalogue's recommendations for the slot that calls for, the
// slot's own where none is named; and `fill`, what the words of that recommendation leave room
// for. A slot with no measure rests on the catalogue's own words and on what its reader found.
function navigationMeasure({ registry }) {
  if (registry === null) return null;
  const paths = readScreens(registry).map((item) => item.path);
  if (paths.length === 0) {
    return { text: `The screen list of the application (${REGISTRY}) names no screen.` };
  }
  return {
    text: `The screen list of the application (${REGISTRY}) has ${plural(paths.length, "screen", "screens")}, the last at ${paths.at(-1)}.`,
  };
}

// The names a row of the ledger of screens gives: what it shows, opens with and has buttons for.
const namesOf = (item, keys) => [
  ...list(item?.[keys.shows]),
  ...[named(item?.[keys.entry])].filter(Boolean),
  ...list(item?.[keys.actions]),
];
const sentenceList = (items) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

// The actions this screen brings that no built screen has a button for yet: every button of a
// screen that is not built, and for a built one the buttons this branch gave its row.
function broughtBy({ row, keys, status, branch, others, model }) {
  const buttons = list(row[keys.actions]);
  const fresh = status !== "built" || branch.row.new || branch.row.changed.includes(keys.actions);
  if (!fresh) return [];
  const elsewhere = new Set(
    others
      .filter((item) => String(item?.status ?? "built") === "built")
      .flatMap((item) => list(item?.[keys.actions])),
  );
  return buttons
    .filter((name) => !elsewhere.has(name))
    .map((name) => model.actions.find((action) => action.name === name))
    .filter((action) => action?.entity);
}

// Slot 12: which other screens name what this one names, and what the rows and the data model say
// each must be looked at for. An action of the data model on a record this screen shows that no
// screen of the ledger has a button for, as the gate's own check of screens and actions finds
// one, must be offered by a screen that shows the record. An action this screen brings changes a
// record other screens show too. Where no other screen shares a name with this one, none has a
// reason to change, and the slot's own recommendation stands.
function touchedMeasure(context) {
  const { row, keys, others, ledger, model } = context;
  if (others.length === 0) return { text: "The ledger of screens has no other screen." };
  const own = new Set(namesOf(row, keys));
  const sharing = others
    .map((item) => ({
      id: String(item.id),
      shows: list(item?.[keys.shows]),
      shared: [...new Set(namesOf(item, keys))].filter((name) => own.has(name)),
    }))
    .filter((item) => item.shared.length > 0);
  const of = `Of the ${plural(others.length, "other screen", "other screens")} of the ledger`;
  if (sharing.length === 0) {
    return { text: `${of}, none names an action or an entity this screen names.` };
  }
  const shown = list(row[keys.shows]);
  const showing = (entity) => sharing.filter((item) => item.shows.includes(entity));
  const unoffered = screenActions(offersOf(ledger), model)
    .problems.filter((problem) => problem.rule === "unoffered")
    .map((problem) => model.actions.find((action) => action.name === problem.action))
    .filter((action) => action?.entity && shown.includes(action.entity));
  const look = [
    ...unoffered.map(
      (action) =>
        `the data model has ${action.name} (${action.kind} of ${action.entity}), which no screen of the ledger has a button for: a screen that shows ${action.entity} must offer it${
          showing(action.entity).length > 0
            ? ` (${showing(action.entity)
                .map((item) => item.id)
                .join(", ")}, or this one)`
            : ""
        }`,
    ),
    ...broughtBy(context)
      .filter((action) => showing(action.entity).length > 0)
      .map(
        (action) =>
          `this screen brings ${action.name} (${action.kind} of ${action.entity}), which no built screen has a button for: what ${sentenceList(showing(action.entity).map((item) => item.id))} ${showing(action.entity).length === 1 ? "shows" : "show"} of ${action.entity} may change once it runs`,
      ),
  ];
  const which = sharing.map((item) => `${item.id} (${item.shared.join(", ")})`).join("; ");
  return {
    case: "look",
    fill: { screens: sentenceList(sharing.map((item) => item.id)) },
    text: [
      `${of}, ${plural(sharing.length, "names", "name")} an action or an entity this screen names: ${which}.`,
      ...(look.length > 0 ? [`What to look at: ${look.join("; ")}.`] : []),
    ].join(" "),
  };
}

export const MEASURES = {
  navigation: navigationMeasure,
  "touched-screens": touchedMeasure,
};

// What stands in the repository now against a question that waits, by the slot's id, where the
// sheet can read it. Each is given what the readers are given, the recommendation that waits and
// the slot of the catalogue, and gives `against`, what goes against the recommendation, or
// `now`, what stands now beside a recommendation the sheet cannot judge: only the catalogue's
// own words for the slot are known to say one thing. A slot with none is not held this way.
function navigationStands(context, recommendation, slot) {
  const found = placeOf(context);
  if (found === null || found.place === found.paths.length - 1) return {};
  const stands = `the screen stands ${ordinal(found.place + 1)} of ${found.paths.length} in the screen list of the application (${REGISTRY})`;
  return recommendation === slot.ask.recommend
    ? { against: [`${stands}, and the recommendation that waits is the last place`] }
    : { now: [stands] };
}

function touchedStands({ branch }, recommendation, slot) {
  if (!branch.compared) return {};
  const touched = branch.touched();
  if (touched.length === 0) return {};
  const what = (item) =>
    [
      item.row.length > 0 ? `its row: ${item.row.map((key) => `\`${key}\``).join(", ")}` : null,
      item.file ? `its file ${item.file}` : null,
    ]
      .filter(Boolean)
      .join("; ");
  const stands = `this branch changes ${plural(touched.length, "other screen", "other screens")}, against where it left ${branch.main}: ${touched.map((item) => `${item.id} (${what(item)})`).join(", ")}`;
  return recommendation === slot.ask.recommend
    ? { against: [`${stands}, and the recommendation that waits is to change no other screen`] }
    : { now: [stands] };
}

export const STANDS = {
  navigation: navigationStands,
  "touched-screens": touchedStands,
};

// Where a choice of the screen hides that no slot holds, by the slot it stands nearest to: each a
// sentence of what the repository shows, with where it was read. Nothing is listed that the
// repository does not show: a place is there only while what it names is.
const NAMED = 3;

// Slot 1: the page of a kind says what a person comes to its reference screen for, and no page
// says it of any other screen of the kind.
function kindPlace({ kind: page, screen }) {
  if (page === null || !page.task || page.reference === screen.file) return [];
  return [
    {
      says: `What a person comes to this screen for is written on no page: ${page.file} says it of ${page.reference === "" ? "the kind" : `its reference screen, ${page.reference},`} alone`,
      source: pageAt(page, PAGE.task),
    },
  ];
}

// Slot 5: which variant a control takes. The component ledger says which components have any.
function componentsPlace({ target }) {
  const ledger = componentLedger(target);
  const varied = (ledger?.components ?? []).filter((item) => list(item.variants).length > 0);
  if (varied.length === 0) return [];
  const shown = varied
    .slice(0, NAMED)
    .map((item) => `${item.name} (${list(item.variants).join(", ")})`);
  const more = varied.length > NAMED ? `, and ${varied.length - NAMED} more` : "";
  return [
    {
      says: `Which variant a control of this screen takes is on no slot: ${plural(varied.length, "component has", "components have")} more than one look, ${shown.join("; ")}${more}`,
      source: ledger.source,
    },
  ];
}

// A file a row of the decisions ledger names as where something is kept: the path its source
// begins with, where it begins with one. Words that only look like a file name are not one: a
// name with no folder counts only where such a file is there.
function fileNamed(target, source) {
  const found = /^[\w@.-]+(\/[\w@.-]+)*\.[a-z]+/.exec(String(source))?.[0];
  if (!found) return null;
  return found.includes("/") || insideAndThere(target, found).there ? found : null;
}
const wordOf = (name) => name.split(".").at(-1);
const hasWord = (text, word) =>
  new RegExp(`(^|[^A-Za-z0-9_])${literally(word)}($|[^A-Za-z0-9_])`).test(text);

// Slot 6: a concept that is new to the data model, written by this branch or named by the row
// and not in the model yet, needs a name in code and a word a reader sees. The places the
// repository keeps its words in are read for each name; the ones none of them has are listed.
function wordsPlace(context) {
  const { target, facts, row, keys, model, raw } = context;
  const rows = facts.decisions.filter((item) => item.layer === "content");
  const fresh = [
    ...writtenFor(context)
      .filter((item) => item.change === "added")
      .map((item) => item.name),
    ...[named(row[keys.entry]), ...list(row[keys.actions])]
      .filter(Boolean)
      .filter((name) => !model.actions.some((action) => action.name === name)),
    ...list(row[keys.shows]).filter((name) => !hasEntity(raw, name)),
  ];
  const concepts = [...new Set(fresh)];
  if (concepts.length === 0) return [];
  const kept = [
    ...(existsSync(path.join(target, GLOSSARY)) ? [GLOSSARY] : []),
    ...rows.map((item) => fileNamed(target, item.source)).filter(Boolean),
  ];
  const files = [...new Set(kept)];
  const texts = files
    .filter(
      (file) => insideAndThere(target, file).there && statSync(path.join(target, file)).isFile(),
    )
    .map((file) => readFileSync(path.join(target, file), "utf8"));
  const unnamed = concepts.filter((name) => !texts.some((text) => hasWord(text, wordOf(name))));
  if (unnamed.length === 0) return [];
  const where =
    files.length > 0
      ? `none of the places the repository keeps its words in (${files.join(", ")}) names ${unnamed.length === 1 ? "it" : "them"} yet`
      : "the sheet found no file the repository keeps its words in to look for one";
  return [
    {
      says: `${sentenceList(unnamed)} ${unnamed.length === 1 ? "is" : "are"} new to the data model: each needs a name in code and a word a reader sees, and ${where}`,
      source: { file: LEDGER, key: "source", rows: rows.map((item) => String(item.id)) },
    },
  ];
}

// Slot 3: whether a toast's button counts among the actions of the row is on no page this sheet
// reads, where the rules page does not say it and the row lists its actions.
function actionsPlace(context) {
  const { row, keys, at } = context;
  if (!Array.isArray(row[keys.actions]) || rulesLine(context, TOAST_BUTTON)) return [];
  return [
    {
      says: `Whether a button on a toast the screen raises, such as an undo, counts among the actions of the screen's row is said on no page this sheet reads: the gate reads \`${keys.actions}\` alone, and cannot tell where a button is drawn`,
      source: at(keys.actions),
    },
  ];
}

// The components of the ledger that say a control is waiting by a name a screen reader hears
// alone, where the screen's row lists two or more actions: a row's two or more actions go behind
// one such button. The row does not say which of its actions are a row's and which stand beside
// the heading, so what the sheet says of it is said of a row's actions, where they go behind it.
// A component whose props are not a list is passed over.
function heardOnly({ target, row, keys }) {
  if (list(row[keys.actions]).length < 2) return null;
  const ledger = componentLedger(target);
  const found = (ledger?.components ?? []).filter(
    (item) => Array.isArray(item.props) && item.props.map(String).includes("busyName"),
  );
  return found.length === 0 ? null : { found, source: ledger.source };
}
const propsOf = (item) => item.props.map((prop) => `\`${prop}\``).join(", ");
const fileOf = (item) => (typeof item.file === "string" ? ` (${item.file})` : "");

// Slot 5, beside the variants: the spoken name of each button behind a row's actions button. The
// component takes a name for the row's button and its list, and none for each action in it.
function namesPlace(context) {
  const heard = heardOnly(context);
  if (heard === null) return [];
  const told = rulesLine(context, NO_NAME_EACH);
  return heard.found.map((item) => ({
    says: `Where a row's actions of this screen go behind ${item.name}${fileOf(item)}, as two or more do: it takes ${propsOf(item)}, the names a screen reader hears of a row's button, of its list and of the button while it waits. None of them names a button inside the list, so the name each action behind it is heard by is this screen's own choice${told ? ", as the rules page says" : ""}: where no page gives those words, ask it`,
    source: heard.source,
  }));
}

// The id of the question the sheet asks about a row's waiting state behind such a button: one for
// the repository, whichever screen asks it.
export const WAITING_QUESTION = "row-waiting-state-words";

// Slot 4: two rules pull against each other at a row's waiting state behind such a button. A state
// is listed with words it puts on the page, which the browser test waits for; the button says it
// is waiting only by a name a screen reader hears. Which gives way is the owner's: the place
// carries the question, asked once for every screen.
function statesPlace(context) {
  const heard = heardOnly(context);
  if (heard === null || context.registry === null) return [];
  const [item] = heard.found;
  const told = rulesLine(context, WAITING_WORDS);
  return [
    {
      says: `Where a row's actions of this screen go behind ${item.name}${fileOf(item)}, as two or more do: it says a row's action is waiting only by \`busyName\`, a name a screen reader hears that puts no word on the page, while every state of this screen is listed with words the page shows, which the browser test waits for. A row's waiting state behind it has no words of its own, and which rule gives way is the owner's${told ? ", as the rules page says" : ""}`,
      source: heard.source,
      ask: {
        id: WAITING_QUESTION,
        question: `A row's actions behind ${item.name} say they are waiting only by \`busyName\`, which a screen reader hears and which puts no word on the page, and every state of a screen is listed with words the page shows, which the browser test waits for. Which gives way for a row's waiting state: list it with words the screen puts on the page only while the row waits, leave it out of the screen's states, or have ${item.name} put its \`busyName\` on the page too?`,
        recommendation: `Leave a row's waiting state behind ${item.name} out of the screen's states until the owner answers, and say so in the change's description: listed with words the page shows before it is reached, such as the row's name, the state passes the browser test before it is reached, and tells nothing.`,
        basis: `The floor's rule that a state is listed with the words it puts on the page, which the browser test waits for; ${item.name}${fileOf(item)} takes ${propsOf(item)}, and none of them puts a word on the page while it waits.`,
        hard_to_undo: false,
      },
    },
  ];
}

// Slot 5 holds two places: the variants a control may take, and the name of each action behind a
// row's actions button.
const componentPlaces = (context) => [...componentsPlace(context), ...namesPlace(context)];

// The named slots of a template, as its page declares them, in words: none where the page
// declares none or the repository has no page of that name.
function slotsWords(kinds, pattern) {
  const slots = kinds.find((page) => page.name === pattern)?.slots ?? [];
  const named = slots.filter((slot) => slot.name);
  if (named.length === 0) return "";
  const each = named.map((slot) => (slot.place ? `${slot.name} (${slot.place})` : slot.name));
  return `, slot${named.length === 1 ? "" : "s"} ${each.join(", ")}`;
}

// What each surface of the structure ledger is, in the words a builder builds from (spec 0027): a
// row that says panel is not a sheet over a dimmed list.
const SURFACE_WORDS = {
  panel: "it stands beside the list, the list can still be pressed, and nothing dims or blocks it",
  dialog: "it covers the list and blocks it until it closes",
  page: "it takes the list's place, with a way back to it",
  inline: "it opens in place, inside the list",
  steps: "it goes one step at a time",
};
// The pages of a template that answer opening one record, by the need their source names or by
// their name (spec 0026).
const RECORD_NEED = "open-one-record";
const RECORD_PAGES = ["record-sheet", "ngan-ban-ghi"];

// The component the repository keeps for a pair: the one of the template its row names, else, for
// viewing a record, the record sheet the foundation laid or the plugin's own `WithRecord`. Null
// where the repository keeps none.
function keptFor(pair, kinds, target) {
  const named = kinds.find((page) => page.name === pair.row.pattern);
  const record =
    pair.task === "view"
      ? (kinds.find((page) => page.source?.need === RECORD_NEED) ??
        kinds.find((page) => RECORD_PAGES.includes(page.name)))
      : null;
  const page = named ?? record;
  if (page?.template?.name) {
    return { name: page.template.name, file: page.reference || page.globs?.[0] || null };
  }
  if (pair.task !== "view" || !["panel", "dialog"].includes(pair.row.surface)) return null;
  const file = ownedFileOf(target, "record-panel.tsx.template");
  return file && existsSync(path.join(target, file)) ? { name: "WithRecord", file } : null;
}

// What the row of one decided pair says, as one line that names the entity and the task, how its
// surface is built, and the component the repository keeps for it.
function pairLine(pair, kinds, target) {
  const { surface, mode, pattern, screen, then, save, decided } = pair.row;
  const kept = keptFor(pair, kinds, target);
  return [
    `${pair.entity} × ${pair.task}`,
    pair.actions.length > 0 ? ` (${pair.actions.join(", ")})` : "",
    `: surface ${surface}, mode ${mode}`,
    pattern ? `, template ${pattern}${slotsWords(kinds, pattern)}` : "",
    screen ? `, on ${screen}` : "",
    then ? `; then ${then}` : "",
    save ? `; saved ${save}` : "",
    decided ? `; decided ${decided}` : "",
    SURFACE_WORDS[surface] ? `. Build it so: ${SURFACE_WORDS[surface]}` : "",
    kept
      ? `; the repository keeps \`${kept.name}\`${kept.file ? ` (${kept.file})` : ""} for it`
      : "",
  ].join("");
}

// The layout of the screen: for each entity and task it opens with or offers, the row of the
// structure ledger, read by the very code structure-facts reads it with. A pair no row decides
// leaves the slot open with the question structure-facts writes for the owner, with what the
// repository already has; a screen that carries no pair has nothing to decide. A part of the
// ledger that cannot be read is said first, and no pair is then asked: that part may decide it.
// The ledger's faults come with the answer of structure-facts, version 2.
function layout({ target, screen, at, keys }) {
  let facts;
  try {
    facts = structureFactsOf(target, { screens: [screen.id] });
  } catch (error) {
    if (error instanceof StructureRefusal) return { answer: [], why: [String(error.message)] };
    throw error;
  }
  if (facts.unknown.screens.includes(screen.id)) {
    return {
      answer: [],
      why: [`${screen.id} is not a screen structure-facts knows in the ledger of screens`],
    };
  }
  const pairs = facts.pairs.map(({ entity, task, actions, screens, status, row, candidates }) => ({
    entity,
    task,
    actions,
    screens,
    status,
    row,
    candidates,
  }));
  const data = { layout: pairs };
  const faults = facts.faults ?? [];
  if (pairs.length === 0 && faults.length === 0) {
    const says =
      facts.source === null
        ? `Nothing in the repository says which entities and tasks the screen ${screen.id} carries (${facts.note}), so there is no layout to decide`
        : `The screen ${screen.id} carries no entity and task: its row opens with and offers no action the data model gives a task, so there is no layout to decide`;
    return settled([answer(says, at(keys.actions))], data);
  }
  const kinds = readKinds(readPages(target));
  const file = facts.ledger ?? "the structure ledger";
  const decided = facts.pairs.filter((pair) => pair.status === "decided");
  const said = decided.map((pair) =>
    answer(pairLine(pair, kinds, target), { file, row: pair.entity, key: pair.task }),
  );
  if (faults.length > 0) {
    return {
      answer: said,
      why: [
        ...faults,
        "until every part of the structure ledger reads, no entity and task of the screen is asked: a part that cannot be read may already decide it",
      ],
      data,
    };
  }
  const open = facts.pairs.filter((pair) => pair.status !== "decided");
  const why = open.map((pair) => pair.question);
  // The pairs nobody decided are one thing to decide for every screen that carries them: the
  // question is asked under their names, `Entity.task`, sorted, whichever sheet asks it first.
  const nameOf = (pair) => `${pair.entity}.${pair.task}`;
  const names = open.map(nameOf).sort();
  const shared =
    open.length > 0
      ? {
          shared: {
            names,
            labels: Object.fromEntries(
              open.map((pair) => [nameOf(pair), `${pair.entity} × ${pair.task}`]),
            ),
            why: [...open].sort((a, b) => (nameOf(a) < nameOf(b) ? -1 : 1)).map((p) => p.question),
            // Where every pair left is asked through the one question for the repository (spec
            // 0023), that question, for a tool that reads its item.
            ...(facts.repository && open.some((p) => p.question.endsWith(facts.repository.question))
              ? {
                  repository: {
                    names: [EVERY_ENTITY],
                    labels: {
                      [EVERY_ENTITY]: `every entity × ${facts.repository.tasks.join(", ")}`,
                    },
                    why: [
                      `${open
                        .filter((p) => p.question.endsWith(facts.repository.question))
                        .map((p) => `${p.entity} × ${p.task}`)
                        .join(", ")}: asked once for the repository. ${facts.repository.question}`,
                    ],
                  },
                }
              : {}),
          },
        }
      : {};
  return { answer: said, why, ...shared, data };
}

export const PLACES = {
  kind: kindPlace,
  actions: actionsPlace,
  states: statesPlace,
  components: componentPlaces,
  words: wordsPlace,
};

// One reader for each slot a ledger holds, by the slot's id in the catalogue.
export const READERS = {
  kind,
  shows,
  actions,
  states,
  components,
  words,
  rules,
  principles,
  "widths-and-checks": widthsAndChecks,
  "model-changes": modelChanges,
  navigation,
  layout,
};
