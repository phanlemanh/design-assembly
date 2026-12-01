// Record states (item 17.4): the domain model may say which states a record of an entity goes
// through, which of them are drafts, and in which states each action runs. The block of an
// entity, as Repo Standards writes it:
//
//   states:
//     property: status          # the property that holds the state
//     initial: draft
//     draft: [draft]            # the states that are drafts
//     moves:
//       - { from: draft, to: active, by: activateCustomer }
//
// and an action's `states`, the list of the states it runs in (none: every state). A model that
// spells the key otherwise is read through the ledger of screens' `keys` (`states: <spelling>`).
//
// Two things are held. The browser test by role finds a control of an action enabled on a record
// in a state the action does not run in, or such a control on no element that says the record's
// state (data-record-state="<state>"). The gate row holds what can be read without a browser: a
// row of the structure ledger in draft mode names an entity with a draft state, and a repository
// whose built screens offer an action that runs only in some states has a browser test that reads
// the record's state. Whether such an action is then hidden, locked alone or locked with a reason
// is the repository's own answer; the test holds only that it is not enabled.
import { readFileSync } from "node:fs";
import path from "node:path";

import { MODEL, offersOf, readModel } from "./screen-actions.mjs";
import { ledgerText } from "./screen-fragments.mjs";
import { readScreenLedger, readStructure, SCREEN_LEDGER } from "./screen-ledger.mjs";

// The decision of the ledger the gate row holds, and its check.
export const RECORD_STATES = "record-states";
// The attribute on the element that shows a record, with the state the record is in.
export const RECORD_STATE_MARK = "data-record-state";
// The browser test by role, which reads the record's state beside each control it records.
export const SEEN_TEST_FILE = "tests/e2e/screen-actions-seen.spec.ts";
// What the browser test calls, so the gate can tell it reads the record's state.
export const RECORD_STATE_CALL = "recordStateProblems";
export const RECORD_STATES_CHECK = {
  kind: RECORD_STATES,
  file: SCREEN_LEDGER,
  model: MODEL,
  test: SEEN_TEST_FILE,
};

const names = (value) =>
  (Array.isArray(value) ? value : value === undefined || value === null ? [] : [value])
    .filter((item) => typeof item === "string" || typeof item === "number")
    .map(String);
// Names compared as written, or else whatever their case.
const sameName = (a, b) =>
  String(a) === String(b) || String(a).toLowerCase() === String(b).toLowerCase();
const isBlock = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

// The record states of a model as read (`readModel`): each entity that declares them, with its
// states in the order the block gives them, and each action that runs only in some states.
export function recordStatesOf(read, keys = {}) {
  const key = typeof keys.states === "string" && keys.states !== "" ? keys.states : "states";
  const entities = {};
  for (const [name, data] of Object.entries(read?.entities ?? {})) {
    const block = data?.[key];
    if (!isBlock(block)) continue;
    const moves = (Array.isArray(block.moves) ? block.moves : []).filter(isBlock);
    const initial =
      block.initial === undefined || block.initial === null ? null : String(block.initial);
    const draft = names(block.draft);
    const states = [
      ...new Set([
        ...(initial === null ? [] : [initial]),
        ...draft,
        ...moves.flatMap((move) => [...names(move.from), ...names(move.to)]),
      ]),
    ];
    entities[name] = {
      property:
        block.property === undefined || block.property === null ? null : String(block.property),
      initial,
      draft,
      states,
    };
  }
  const runsIn = {};
  for (const action of Array.isArray(read?.actions) ? read.actions : []) {
    const states = names(action?.[key]);
    if (action?.name && states.length > 0) runsIn[String(action.name)] = states;
  }
  return { entities, runsIn };
}

// Whether a model declares any record state at all.
export const declaresStates = (states) =>
  Object.keys(states.entities).length > 0 || Object.keys(states.runsIn).length > 0;

// For one screen of the walking plan: the actions it offers that run only in some states.
export function limitedOf(actions, states) {
  return Object.fromEntries(
    actions.filter((name) => states.runsIn[name]).map((name) => [name, states.runsIn[name]]),
  );
}

// What a screen offers, as the gate reads it: the actions of its row, its entry, and each query of
// an entity it shows. `read` is the model as read.
export function offeredBy(screen, read) {
  const shown = new Set(screen.shows ?? []);
  const queries = (Array.isArray(read?.actions) ? read.actions : [])
    .filter((action) => action?.name && action.kind === "query" && shown.has(String(action.entity)))
    .map((action) => String(action.name));
  return [
    ...new Set([...(screen.actions ?? []), ...(screen.entry ? [screen.entry] : []), ...queries]),
  ];
}

// Every problem of what a walk saw on records: `controls` are the controls marked with an action,
// each with the state of the record it sits on (null when no element around it says one) and
// whether it could be pressed. A row of an older plan carries no `runsIn` and gives none.
export function recordStateProblems(row, controls, { width = null } = {}) {
  const runsIn = row?.runsIn;
  if (!runsIn || typeof runsIn !== "object") return [];
  const at = width === null ? "" : `, at ${width}px`;
  const who = `screen ${row.screen}, role ${row.role}${at}`;
  const problems = new Set();
  for (const control of Array.isArray(controls) ? controls : []) {
    const allowed = runsIn[control?.name];
    if (!allowed) continue;
    const runs = `${control.name} runs only in ${allowed.join(", ")}`;
    if (control.state === null || control.state === undefined || control.state === "") {
      problems.add(
        `${who}: a control marked data-model-action="${control.name}" is on no element marked ${RECORD_STATE_MARK}, and ${runs}. Put ${RECORD_STATE_MARK}="<the record's state>" on the element that shows the record`,
      );
    } else if (control.enabled && !allowed.some((state) => sameName(state, control.state))) {
      problems.add(
        `${who}: the control of ${control.name} can be pressed on a record in state ${control.state}, and ${runs}. Hide it or lock it there, as the repository answers actions-follow-record-state`,
      );
    }
  }
  return [...problems];
}

// The gate row: nothing to hold without record states; a draft row names an entity with a draft
// state; a repository whose built screens offer an action by state reads the state in its browser
// test. `screens` is the text of the ledger of screens, `model` the model as read, `structure` the
// structure ledger as read, `test` the text of the browser test (null when missing).
export function recordStatesProblem(
  { screens, model, structure, test },
  check = RECORD_STATES_CHECK,
) {
  if (!model?.present) return `${check.model}/actions.yaml is missing, so no record state is read`;
  if (screens === null || screens === undefined) return `${check.file} is missing`;
  const ledger = readScreenLedger(screens);
  const states = recordStatesOf(model, isBlock(ledger?.keys) ? ledger.keys : {});
  if (!declaresStates(states)) {
    return `the model declares no record states (an entity's states, or the states an action runs in), so the row proves nothing. Take it away, or declare them`;
  }
  const problems = [];
  for (const row of Array.isArray(structure?.rows) ? structure.rows : []) {
    if (row?.mode !== "draft") continue;
    const name = Object.keys(states.entities).find((entity) => sameName(entity, row.entity));
    if (name === undefined || states.entities[name].draft.length === 0) {
      problems.push(
        `${row.entity} × ${row.task} is in draft mode in ${structure.file ?? "the structure ledger"}, and the model gives ${row.entity} no draft state. Name its draft states in the model (states.draft), or choose another mode`,
      );
    }
  }
  const offered = offersOf(ledger)
    .screens.filter((screen) => screen.status === "built")
    .flatMap((screen) =>
      Object.entries(limitedOf(offeredBy(screen, model), states)).map(
        ([name, allowed]) =>
          `screen ${screen.id} offers ${name}, which runs only in ${allowed.join(", ")}`,
      ),
    );
  if (offered.length > 0) {
    if (test === null || test === undefined) {
      problems.push(
        `${check.test} is missing, and ${offered[0]}: it is the browser test that reads each record's state. Run the guide again to install it`,
      );
    } else if (
      !new RegExp(`\\b${RECORD_STATE_CALL}\\s*\\(`).test(test) ||
      !test.includes("RECORD_STATE_MARK")
    ) {
      problems.push(
        `${check.test} does not read the record's state (${RECORD_STATE_CALL}), and ${offered.join("; ")}. Record each control's record state and call ${RECORD_STATE_CALL}, as the plugin's template of the test does`,
      );
    }
  }
  return problems.length > 0 ? problems.join("; ") : null;
}

const readText = (file) => {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return null;
  }
};

// For the guide and adopt: whether the model declares record states (else nothing is laid nor
// said), and the problem of the row on the repository today.
export function recordStatesToday(root) {
  const model = readModel(root);
  const screens = ledgerText(root);
  const ledger = screens === null ? null : readScreenLedger(screens);
  if (!model?.present || ledger === null) return { declared: false, problem: null };
  const declared = declaresStates(recordStatesOf(model, isBlock(ledger?.keys) ? ledger.keys : {}));
  if (!declared) return { declared, problem: null };
  return {
    declared,
    problem: recordStatesProblem({
      screens,
      model,
      structure: readStructure(root),
      test: readText(path.join(root, SEEN_TEST_FILE)),
    }),
  };
}
