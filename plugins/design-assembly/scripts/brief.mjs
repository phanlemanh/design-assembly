// The screen brief (specification 0010): one sheet for the builder of one screen, read once. It
// takes a screen of the ledger of screens, built or declared ahead, and says of each of its
// slots, a closed list, one of three things. Settled: the repository answers it, with the file and
// the row or line the answer comes from, or the owner answered a question about it, with their
// name and the day the answer carries. Asked: a question about that slot of that screen waits on
// the owner, with its recommendation. Open: nothing says, and the sheet gives the very call of the
// decision sheet that asks it, with a recommendation and what it rests on. The slots are
// the choices every screen meets and not every question of one screen: the sheet says so, names
// where other choices of this screen hide, and gives the call that asks any of them. What the
// working tree says is compared with where the branch left the main one: a line read from a row
// this branch wrote says so, what this branch wrote into the data model opens its slot, and a
// question that waits is held against what stands now. The sheet asks no question itself and
// answers none: every question goes through the decision sheet. No model is
// called and no clock is read for the sheet, so the same repository gives the same sheet, byte
// for byte; the one day a clock gives is the day a queued question says it was asked.
// It writes nothing into the repository but for one flag, and leaves one mark outside it: a file of
// the machine's temporary folder that says this screen's brief was read, which the hook asking for
// the brief before a screen is built looks for (brief-marks.mjs). With --out it writes the sheet as a
// document into that folder and nowhere else. Only with --queue does anything reach the repository: each open slot as one new
// file of the waiting list, made by the decision sheet's own code, all of them or none, and never
// over a file that is there; that file carries the day the question was asked, as every question
// of the waiting list does.
// Usage: node brief.mjs <screen id> [--target DIR] [--queue] [--json] [--out DIR [--format html|pdf]]
// Exit: 0 all the slots are settled; 1 a slot is asked or open, or the document was written in
// fewer formats than asked; 2 a wrong call, a screen the ledger does not have, a question that
// cannot be asked, or a repository that cannot be read.
import { readFileSync } from "node:fs";
import path from "node:path";
import { stdout } from "node:process";
import { fileURLToPath } from "node:url";

import { readKinds, readPages } from "../templates/tools/design-assembly/screens.mjs";
import {
  FOUNDATION_KEY,
  foundationLaid,
} from "../templates/tools/design-assembly/template-sources.mjs";

import { SLOTS_IN_WORDS, writeFiles, writtenFiles } from "./apply.mjs";
import { older } from "./asking.mjs";
import { markBrief } from "./brief-marks.mjs";
import { fromVerdicts } from "./brief-readers.mjs";
import {
  beyondNote,
  briefLimits,
  CHOSEN,
  DECIDE,
  sheetOf,
  sourceWords,
  standOf,
} from "./brief-sheet.mjs";
import { slotsOf } from "./brief-slots.mjs";
import { finish, readCall, Refusal, refuse, start } from "./command.mjs";
import { DOCUMENT_FLAGS, handOver, plural, requested } from "./document.mjs";
import { askAll, callOf, chosenCallOf } from "./queue.mjs";
import { factsOf } from "./review-pack.mjs";
import { readStamp } from "./stamp.mjs";
import { filesOf, pictureLines, rowPictures } from "./verdict-pictures.mjs";
import {
  CHOICE_KINDS,
  chosenScreenProblem,
  hardToUndo,
  MODEL_CHANGES,
  readWaiting,
} from "../templates/tools/design-assembly/waiting.mjs";

const USAGE =
  "usage: node brief.mjs <screen id> [--target DIR] [--queue] [--json] [--out DIR [--format html|pdf]]\n";
const FLAGS = { ...DOCUMENT_FLAGS, "--queue": "switch" };
// The first version of the tool whose waiting list reads a question about a slot of a screen.
const QUESTIONS_SINCE = "0.24.0";
// The release whose tool first reads a question about the layout of a screen.
const LAYOUT_SINCE = "0.93.0";

// How the slots of a sheet stand, counted: how many are settled, asked and open, how many of the
// settled ones the owner's answer settled, and how many hold a line that waits on another slot.
// One thing missing opens one slot, so such a slot is settled; the count says it is not whole.
// Two more counts say what a settled or an asked slot rests on: how many settled slots hold a
// line read from what this branch wrote, and how many questions that wait recommend what the
// repository no longer does.
export function summaryOf(slots) {
  const settled = slots.filter((slot) => slot.state === "settled");
  const count = (state) => slots.filter((slot) => slot.state === state).length;
  return {
    slots: slots.length,
    settled: settled.length,
    asked: count("asked"),
    open: count("open"),
    settled_by_answer: settled.filter((slot) => slot.settled_by).length,
    settled_waiting: settled.filter((slot) =>
      slot.answer.some((item) => item.waits_on !== undefined),
    ).length,
    settled_on_branch: settled.filter((slot) => slot.written_on_branch).length,
    against: slots.filter((slot) => (slot.asked ?? slot.waits)?.against.length > 0).length,
  };
}

// What the sheet says of the choices no slot holds: that the slots are not every question of the
// screen, how any other choice is declared once it is made, as the command a person types and as
// the call a builder runs, and where such choices hide on this screen. `rules` are the lines of
// the rules page.
function beyondOf(target, screen, rules, places) {
  return {
    note: beyondNote(rules),
    ask: CHOSEN,
    call: chosenScreenProblem(screen) ? null : chosenCallOf({ screen, kind: "other" }, { target }),
    places,
  };
}

// Whether the question of an open slot waits on the owner before the screen is built (spec 0024):
// only where its item is on the closed list of what is hard to undo, a change to the data model
// among it where this branch changes or drops what the main branch has.
const asksFirst = (ask, data) =>
  hardToUndo(ask.item) ||
  (String(ask.item).startsWith(MODEL_CHANGES) &&
    (data.model_changes?.written ?? []).some((item) => item.change !== "added"));

const withoutKey = (item, name) =>
  Object.fromEntries(Object.entries(item).filter(([key]) => key !== name));

// An open slot as the builder meets it: one that waits on the owner keeps the call that asks it,
// and says it is hard to undo; any other gives the call that declares the choice once it is made,
// and no call that asks.
function chooseOrAsk(target, screen, slot, data) {
  if (slot.state !== "open" || !slot.ask) return slot;
  const rest = withoutKey(slot, "call");
  if (asksFirst(slot.ask, data)) {
    const ask = { ...slot.ask, hard_to_undo: true };
    return { ...rest, ask, call: callOf({ ...ask, basis: ask.basis.text }, { target }) };
  }
  // A screen whose id cannot name a list of what was chosen alone gets no call that would be refused.
  const problem = chosenScreenProblem(screen);
  if (problem) {
    const bare = Object.fromEntries(Object.entries(rest).filter(([key]) => key !== "ask"));
    return { ...bare, cannot_ask: `the list of what is chosen alone cannot take it: ${problem}` };
  }
  return { ...rest, chosen: chosenCallOf({ screen, kind: slot.id }, { target }) };
}

// The same for a place beyond the slots that carries a question of its own.
function placeChosen(target, screen, place) {
  if (!place.call || hardToUndo(place.ask?.item)) return place;
  const rest = withoutKey(place, "call");
  if (chosenScreenProblem(screen)) return rest;
  const kind = CHOICE_KINDS.includes(place.slot) ? place.slot : "other";
  return { ...rest, chosen: chosenCallOf({ screen, kind }, { target }) };
}

// The rows the owner's verdicts wrote that this screen meets, each with a reading ready to declare
// once the screen is built (spec 0024, answer 4a): every judgment, and each row for every entity
// that decides a pair of the screen. A row is offered until a later list declares its reading.
function readingsOf(target, id, layout, pictured) {
  let lists;
  try {
    lists = readWaiting(target)?.chosen ?? [];
  } catch {
    return [];
  }
  const meets = (row) =>
    row.kind === "judgment" ||
    layout.some(
      (pair) =>
        pair.status === "decided" &&
        pair.task === row.task &&
        pair.row?.decided === row.row.decided,
    );
  const declared = (row) =>
    lists.some(
      (list) =>
        list.id !== row.list &&
        list.choices.some((entry) => entry.kind === "reading" && entry.where === row.where),
    );
  return fromVerdicts(target)
    .filter((row) => meets(row) && !declared(row))
    .map((row) => {
      const as =
        row.kind === "judgment"
          ? `the judgment ${row.id} (${row.layer})`
          : `surface ${row.row.surface}, mode ${row.row.mode} for every entity × ${row.task}`;
      const choice = {
        kind: "reading",
        what: `«${row.said}» read as ${as}, followed on this screen as: SAY HOW`,
        where: row.where,
        basis: `the owner's words on ${row.on}, ${row.verdict === "not-taken" ? "not taking" : "taking"} the screen of ${row.list}; the reading is the machine's, and the owner's next verdict corrects it`,
      };
      const pictures = pictured.find((one) => one.row.where === row.where)?.pictures;
      return {
        row: row.where,
        said: row.said,
        on: row.on,
        choice: JSON.stringify(choice),
        call: chosenScreenProblem(id) ? null : chosenCallOf({ screen: id, ...choice }, { target }),
        ...(pictures === undefined ? {} : { pictures }),
      };
    });
}

// The rules slot with the pictures of each judgment from a verdict under its line (spec 0034): a
// screen of the kind of the screen judged follows them.
function withPictures(slot, pictured) {
  if (slot.id !== "rules" || pictured.length === 0) return slot;
  const answer = slot.answer.map((item) => {
    const found = pictured.find(
      (one) => one.row.kind === "judgment" && item.source?.row === one.row.id,
    );
    return found ? { ...item, pictures: found.pictures } : item;
  });
  return { ...slot, answer };
}

// The brief of one screen, as data: the screen, what the readers found for the keys a machine is
// promised, the slots, how they stand, the ones that are asked and the ones still open.
// Nothing is written. `catalogue` is the list of slots to read, the plugin's own when not given;
// `waiting` is the waiting list to look questions up on, the repository's own when not given.
// Whether the repository has its foundation: a page of a template that names its source, or the
// tool data's word that it was laid. Where it has none, the command that lays it.
function foundationOf(target) {
  const kinds = readKinds(readPages(target));
  const theme = readThemeData(target);
  if (foundationLaid(kinds, theme?.[FOUNDATION_KEY])) return { laid: true, command: null };
  const adopt = path.join(path.dirname(fileURLToPath(import.meta.url)), "adopt.mjs");
  return { laid: false, command: `node ${adopt} --target ${target} --starter` };
}

function readThemeData(target) {
  try {
    return JSON.parse(readFileSync(path.join(target, "design/theme.json"), "utf8"));
  } catch {
    return null;
  }
}

export function brief(target, id, { catalogue, waiting } = {}) {
  const facts = factsOf(target, id, { unbuilt: true });
  const found = slotsOf(target, facts, {
    ...(catalogue ? { catalogue } : {}),
    ...(waiting === undefined ? {} : { waiting }),
  });
  const { data, branch } = found;
  // The pictures of the rows from verdicts, for a screen of the kind judged (spec 0034).
  const pictured = rowPictures(target, fromVerdicts(target), id);
  const slots = found.slots.map((slot) =>
    withPictures(chooseOrAsk(target, id, slot, data), pictured),
  );
  const places = found.places.map((place) => placeChosen(target, id, place));
  const [own] = facts.ledger_rows;
  const readings = readingsOf(target, id, data.layout ?? [], pictured);
  // Every picture the rows name to open, each once: the picture trial of item 29.4 saw a builder
  // open two of three when they lay apart under their rows, and name the third in its readings.
  const toOpen = [
    ...new Set(
      pictured.flatMap(({ pictures }) =>
        typeof pictures === "object" ? (pictures.open ?? []) : [],
      ),
    ),
  ];
  const listed = (state, more) =>
    slots
      .filter((slot) => slot.state === state)
      .map(({ number, id: slot, name, question, why, ...rest }) => ({
        number,
        id: slot,
        name,
        question,
        why,
        ...more(rest),
      }));
  return {
    screen: {
      ...facts.screen,
      route: facts.screen.route ?? null,
      status: String(own.row.status ?? "built"),
      ledger: own.ledger,
    },
    kind: data.kind ?? null,
    reference: data.reference ?? null,
    // Whether the foundation is laid, and the command that lays it where it is not (spec 0026).
    foundation: foundationOf(target),
    components: data.components ?? [],
    states: data.states ?? [],
    // The lines of the rules page, the principles and the direction, as the review pack has them.
    rules: facts.rules.lines,
    actions: data.actions ?? [],
    checks: data.checks ?? [],
    principles: facts.principles,
    unfixed_principles: facts.unfixed_principles,
    direction: facts.direction,
    widths: facts.widths,
    widths_declared: facts.declared,
    model_changes: data.model_changes ?? { actions: [], entities: [], written: [] },
    // Each entity and task of the screen with its row of the structure ledger, or the question
    // and the candidates of one no row decides.
    layout: data.layout ?? [],
    // How the sheet stands against the main branch: whether anything was compared, and why not.
    branch,
    summary: summaryOf(slots),
    beyond: beyondOf(target, id, facts.rules.lines, places),
    // The rows the owner's verdicts wrote that this screen follows, each with its reading to
    // declare: only where there is one.
    ...(readings.length > 0 ? { readings } : {}),
    ...(toOpen.length > 0 ? { pictures_to_open: toOpen } : {}),
    slots,
    asked: listed("asked", ({ asked }) => ({ asked })),
    // An open slot gives its question with the call that asks it, where it waits on the owner; the
    // call that declares the builder's own choice, where it does not; or why it cannot be asked.
    open: listed("open", ({ ask, call, chosen, cannot_ask }) =>
      ask ? (call ? { ask, call } : { ask, chosen }) : { cannot_ask },
    ),
  };
}

// Whether the sheet leaves work for a person: a slot that is not settled.
export const workLeft = (result) => result.slots.some((slot) => slot.state !== "settled");

// The open slots of a sheet as new files of the waiting list, made in memory by the decision
// sheet's own code: the files, and the sheet as it is once they are written. Refused as a whole
// where one question cannot be asked. `on` is the day the questions are dated with, today where
// it is not given.
export function queueOf(target, id, { catalogue, on } = {}) {
  const before = brief(target, id, { catalogue });
  // Only what waits on the owner is queued: a slot the builder chooses is declared, never asked.
  const asking = before.open.filter((slot) => slot.call);
  // A tool copied in before the item kind was known reads such a question as broken, and its gate
  // would then read no question at all: none is written there until the repository upgrades.
  const stamp = asking.length > 0 ? readStamp(target) : null;
  const since = asking.some((slot) => slot.id === "layout") ? LAYOUT_SINCE : QUESTIONS_SINCE;
  if (stamp && older(stamp.version, since)) {
    throw new Refusal(
      `the tool of this repository is ${stamp.version}, which reads a question about ${since === LAYOUT_SINCE ? "the layout of a screen" : "a slot of a screen"} as broken: bring it up to ${since} or later with upgrade first, then ask again. Nothing was written`,
    );
  }
  const { files, list, queued } = askAll(
    target,
    asking.map((slot) => ({ ...slot.ask, basis: slot.ask.basis.text })),
    { on, who: "the brief" },
  );
  // A slot the sheet reads as open has no question of its own on the list. Where the decision
  // sheet finds one all the same, it is a question about something else under the slot's id.
  const taken = asking.filter((slot, index) => !queued[index].file);
  if (taken.length > 0) {
    throw new Refusal(
      `${taken.map((slot) => slot.ask.id).join(", ")} is in the waiting list already, as a question about something else: the brief cannot ask ${plural(taken.length, "that slot", "those slots")} under ${taken.length === 1 ? "that id" : "those ids"}. Nothing was written`,
    );
  }
  return {
    files,
    result: asking.length === 0 ? before : brief(target, id, { catalogue, waiting: list }),
  };
}

const numbered = (slot) => String(slot.number).padStart(2);

// What stands in the repository now beside a question that waits, one line each.
const standLines = ({ against, now }) => [
  ...against.map((line) => `     goes against the recommendation that waits: ${line}`),
  ...now.map((line) => `     stands now, beside the recommendation that waits: ${line}`),
];

function slotLines(slot) {
  const unsaid = slot.state === "open" ? "open" : "not said by the repository";
  return [
    `${numbered(slot)} ${slot.name}: ${slot.state}`,
    ...slot.answer.flatMap((item) => [
      `     ${item.says}  [${sourceWords(item.source)}]`,
      ...pictureLines(item.pictures, "       "),
    ]),
    ...slot.why.map((reason) => `     ${unsaid}: ${reason}`),
    ...(slot.waits
      ? [
          `     a question about this slot still waits (${slot.waits.id}, ${slot.waits.file}), with the recommendation: ${slot.waits.recommendation ?? "none given"}`,
          ...standLines(slot.waits),
        ]
      : []),
    ...(slot.asked ? standLines(slot.asked) : []),
  ];
}

// How the sheet stands against the main branch, in one line under the counts.
function branchLine({ compared, main, on_main: onMain, why }) {
  if (!compared) {
    return `  not compared with a main branch: ${why}; what this branch wrote reads as the repository's own`;
  }
  if (onMain) return `  compared with ${main}: ${why}`;
  return `  compared with where this branch left ${main}: a line marked «written on this branch» is this branch's own, not what the repository had settled`;
}

// Where the question a place carries stands: the call that asks it, the question that waits, or
// the owner's answer.
function placeQuestion(place) {
  if (place.call) {
    return [`       recommendation: ${place.ask.recommendation}`, `       ask it: ${place.call}`];
  }
  if (place.chosen) {
    return [
      `       recommendation: ${place.ask.recommendation}`,
      `       choose it, build on it, then declare it: ${place.chosen}`,
    ];
  }
  if (place.asked) {
    return [
      `       asked (${place.asked.id}, ${place.asked.file}), waiting on the owner, with the recommendation: ${place.asked.recommendation ?? "none given"}`,
    ];
  }
  if (place.settled_by) {
    const { id, file, by, on } = place.settled_by;
    return [`       answered by ${by} on ${on} (${id}, ${file})`];
  }
  return [];
}

// The rows the owner's verdicts wrote that this screen follows: decided, with the owner's words,
// and the reading to declare once the screen is built.
function readingLines({ readings }) {
  if (!readings) return [];
  return [
    "decided by the owner's verdicts, with the words as said; declare how you read each, once the screen is built:",
    ...readings.flatMap((item) => [
      `  ${item.row}: «${item.said}», ${item.on}`,
      ...(item.pictures && filesOf(item.pictures).length > 0
        ? [
            `       with pictures: open each before you build, build the part each names like those to follow and unlike those to avoid, and name in the reading the one you followed: ${filesOf(item.pictures).join(", ")}`,
          ]
        : []),
      `       declare the reading: ${item.call ?? `--choice '${item.choice}'`}`,
    ]),
    "",
  ];
}

// The choices no slot holds: what the sheet says of them, the call that asks one, and where they
// hide on this screen.
function beyondLines({ beyond, screen }) {
  return [
    `beyond the ${SLOTS_IN_WORDS} slots:`,
    `  ${beyond.note}`,
    beyond.call
      ? `  declare it: ${beyond.call}`
      : `  declare it: not on this screen as it stands: ${chosenScreenProblem(screen.id)}`,
    "  (ask first, with decide --ask, only what is hard to undo by the closed list, or what two decided sources say two ways)",
    ...(beyond.places.length > 0
      ? [
          "  where such a choice hides on this screen, as the repository shows:",
          ...beyond.places.flatMap((place) => [
            `  ${numbered(place)} ${place.name}: ${place.says}  [${sourceWords(place.source)}]`,
            ...placeQuestion(place),
          ]),
        ]
      : []),
    "",
  ];
}

// The open slots, each with the question the decision sheet would be asked and the call that asks.
function openLines({ screen, open }) {
  if (open.length === 0) return [];
  const asking = open.filter((slot) => slot.call);
  const mine = open.filter((slot) => slot.chosen);
  return [
    `open, nothing settles these before the screen is ${screen.status === "built" ? "changed" : "built"}: what is hard to undo waits on the owner, anything else is yours to choose and declare:`,
    ...open.flatMap((slot) => [
      `  ${numbered(slot)} ${slot.name}: ${slot.question}`,
      ...(slot.ask
        ? [
            `       recommendation: ${slot.ask.recommendation}`,
            `       because: ${slot.ask.basis.text}`,
            slot.call
              ? `       hard to undo, ask it first: ${slot.call}`
              : `       choose it, build on it, then declare it: ${slot.chosen}`,
          ]
        : [`       cannot be asked: ${slot.cannot_ask}`]),
    ]),
    asking.length > 0
      ? `  nothing was written: run again with --queue to put ${plural(asking.length, "question", "questions")} on the waiting list, or run each call`
      : "  nothing was written, and --queue would write nothing: none of these waits on the owner",
    ...(mine.length > 0
      ? [
          `  ${plural(mine.length, "slot is", "slots are")} yours to choose: never queued, and declared in one list once the screen is built`,
        ]
      : []),
    "",
  ];
}

// The slots whose question waits, each with its recommendation and whether a builder goes on.
function askedLines({ asked }) {
  if (asked.length === 0) return [];
  return [
    "asked, waiting on the owner's answer:",
    ...asked.flatMap((slot) => [
      `  ${numbered(slot)} ${slot.name}: ${slot.asked.id}, ${slot.asked.file}`,
      `       question: ${slot.asked.question}`,
      `       recommendation: ${slot.asked.recommendation ?? "none given"}`,
      `       ${standOf(slot.asked)}`,
    ]),
    `  the owner answers on the decision sheet, ${DECIDE}; the sheet answers nothing itself`,
    "",
  ];
}

// The answer for a person at a terminal.
export function report(result) {
  const { screen, slots, summary } = result;
  const built = screen.status === "built";
  const waiting =
    summary.settled_waiting > 0
      ? `; ${summary.settled_waiting} of the settled slots ${summary.settled_waiting === 1 ? "holds" : "hold"} a line that waits on another slot`
      : "";
  const mine =
    summary.settled_on_branch > 0
      ? `; ${summary.settled_on_branch} of the settled slots ${summary.settled_on_branch === 1 ? "rests" : "rest"} on what this branch wrote`
      : "";
  const against =
    summary.against > 0
      ? `; ${plural(summary.against, "question that waits recommends", "questions that wait recommend")} what the repository no longer does`
      : "";
  return [
    `screen brief: ${screen.id} (${screen.route ?? "no route"}), ${built ? "built" : "declared ahead, not built yet"}${result.foundation?.laid === false ? `; no foundation laid yet, so no template to build on: ${result.foundation.command} lays it` : ""}`,
    `  ${summary.settled} of ${plural(slots.length, "slot", "slots")} settled, ${summary.asked} asked, ${summary.open} open${waiting}${mine}${against}`,
    ...(result.pictures_to_open
      ? [
          `  before you build, open each of these ${plural(result.pictures_to_open.length, "picture", "pictures")} the owner's verdicts carry (a Read of each file; a reading names only pictures you opened): ${result.pictures_to_open.join(", ")}`,
        ]
      : []),
    branchLine(result.branch),
    "",
    ...slots.flatMap(slotLines),
    "",
    ...openLines(result),
    ...askedLines(result),
    ...readingLines(result),
    ...beyondLines(result),
    "what the sheet does not see:",
    ...briefLimits().map((limit) => `  ${limit.id}: ${limit.note}`),
    "",
  ].join("\n");
}

async function main(args) {
  const call = readCall(args, FLAGS, { words: true });
  if (call.problem) return refuse(call.problem, USAGE);
  if (call.help) return void stdout.write(USAGE);
  if (call.words.length === 0) {
    return refuse("say which screen to brief, by its id in the ledger of screens", USAGE);
  }
  if (call.words.length > 1) return refuse("a brief is of one screen at a time", USAGE);
  // A wrong call for a document is refused before anything is read.
  const asked = requested(call);
  const queue = call.flags["--queue"] === true;
  // The questions are made before anything is written: one that cannot be asked leaves nothing
  // behind, in the repository or in the folder of the document.
  const queued = queue ? queueOf(call.target, call.words[0]) : null;
  const result = queued ? queued.result : brief(call.target, call.words[0]);
  const handed = await handOver(asked, call.target, (origin) => sheetOf(result, origin));
  // The sheet was made and handed over: the mark the hook brief-first looks for, outside the
  // repository.
  markBrief(call.target, call.words[0]);
  // Only new files of the waiting list, only when asked, and last: once they are written nothing
  // else of the call can fail.
  const lines = queued ? writeFiles(call.target, queued.files, false) : [];
  const told = queued
    ? [
        lines.length > 0
          ? `queued: ${plural(lines.length, "question", "questions")}, each a new file of the waiting list`
          : "queued: nothing, no slot of this sheet is open and can be asked",
        ...lines.map((line) => `  ${line}`),
        // What was queued is the slots' own questions, and no more.
        `  these are the questions of the slots that wait on the owner: any other choice of this screen is yours to make, and is declared with ${CHOSEN}`,
        "",
        "",
      ].join("\n")
    : "";
  return finish({
    json: call.json,
    result: {
      ...result,
      ...handed.data,
      ...(queue ? { files: [...(handed.data.files ?? []), ...writtenFiles(lines)] } : {}),
    },
    text: `${told}${report(result)}${handed.text}`,
    work: workLeft(result) || handed.work,
  });
}

await start(import.meta.url, main);
