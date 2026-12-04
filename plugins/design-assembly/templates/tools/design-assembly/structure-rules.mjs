// Two standard decisions of the structure tier, read in a browser.
//   button-verbs-by-task: the buttons of create, attach and edit, the one that opens the task and the
//     one that commits it, take the verb of their own task. Red where a button of one task begins
//     with a word a button of another task begins with: a shared first word always counts as a
//     clash. The words are the names the person sees on the controls marked with an action
//     (data-model-action); the task of an action is the task of the structure ledger's row that
//     lists it. No list of verbs is kept: the verbs are the repository's own, in its own language,
//     and only their clash is red.
//   way-back: every dialog or panel open as a built screen first shows, or opened by pressing the
//     button that opens a task, has a control to close it or go back that a person can see: one
//     marked `data-close`, one whose name says close, cancel, back or dismiss, or one drawn as an
//     icon alone with a name. The page of one record reached by its own route is not read yet
//     (limit structure-rules-record-pages-not-read).
// Beside the decisions, the surface the structure ledger decides (spec 0024, answer 5a): the test
// presses the button on the screen that opens each task whose row puts it on a dialog or a panel,
// where the row's entry is the screen or the frame (or says none), and reads what opens: a dialog
// where the row says panel, or a panel where it says dialog, is red. A press that opens neither is
// said, not red: the task may open a page or happen in place.
//   errors-after-input: as a built screen first shows, no field is marked wrong (aria-invalid): an
//     error waits until the person has typed in the field and left it, or sent the form.
//   submit-not-disabled: the button that sends a form is not disabled as the screen first shows:
//     what is wrong is said when it is pressed.
//   form-field-layout: the fields of a form keep the layout the repository chose in the blueprint's
//     patterns layer: one column (or two only from a wide screen), each label above its field (or
//     beside it in a panel), and a field's help beneath its label, never as placeholder text.
//   commit-place-by-container: the button that sends a form sits where the repository chose for
//     the container the form is in (a page, a dialog, a panel), at the start of the form, at its end
//     or across it. The choice is the blueprint's (patterns layer); a container left as `any`, or a
//     repository without a blueprint, holds no place.
// The browser test that collects them all is the plugin's (tests/e2e/structure-rules.spec.ts, two lines
// that call adapters/playwright-structure-rules.mjs); the rules here hold what it collected.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { readStructure } from "./screen-ledger.mjs";
import { structureFactsOf } from "./structure-facts.mjs";

export const VERBS_DECISION = "button-verbs-by-task";
export const WAY_BACK_DECISION = "way-back";
export const RULES_TEST = "tests/e2e/structure-rules.spec.ts";
export const RULES_CHECK = { kind: "structure-rules", test: RULES_TEST };
export const ERRORS_DECISION = "errors-after-input";
export const SUBMIT_DECISION = "submit-not-disabled";
export const COMMIT_DECISION = "commit-place-by-container";
export const FORM_DECISION = "form-field-layout";
// Every decision the browser test holds, each named in it as decision:<id>.
export const RULES_DECISIONS = [
  VERBS_DECISION,
  WAY_BACK_DECISION,
  ERRORS_DECISION,
  SUBMIT_DECISION,
  COMMIT_DECISION,
  FORM_DECISION,
];
export const RULES_TEMPLATE = "templates/owned/structure-rules.spec.ts.template";
// The blueprint's choice of the commit button's place, by container, and the places it can name.
export const COMMIT_CHOICES = {
  page: "commit_on_page",
  dialog: "commit_in_dialog",
  panel: "commit_in_panel",
};
export const COMMIT_PLACES = ["start", "end", "full"];
// The blueprint's keys for the layout of a form's fields (item 17.2).
export const FORM_CHOICES = {
  columns: "form_columns",
  labels: "form_labels",
  hints: "field_hints",
};
// The values each key can name; `any`, or a key not set, checks nothing.
const FORM_VALUES = {
  columns: ["one", "two-from-wide"],
  labels: ["above", "beside-in-panel"],
  hints: ["beneath"],
};
// From this width a screen is wide enough for a second column, as `two-from-wide` says.
export const WIDE_PX = 1024;
// A label smaller than this, in either direction, is read by a screen reader only: no place.
const SEEN_LABEL_PX = 2;
// Two boxes share a row when they overlap vertically by more than this.
const ROW_OVERLAP_PX = 2;
const shareRow = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > ROW_OVERLAP_PX;

// How many columns a form's fields stand in: the most fields side by side in one row, the parts of
// one group (one fieldset, such as the day, month and year of a date) counting as one. `fields`
// are the boxes the page measured, each with its `box` and its `group` (null when alone).
export function columnsOf(fields) {
  let most = 0;
  for (const one of fields) {
    const row = fields.filter((other) => shareRow(one.box, other.box));
    const kinds = new Set(
      row.map((other, i) => other.group ?? `alone-${fields.indexOf(other)}-${i}`),
    );
    most = Math.max(most, kinds.size);
  }
  return most;
}

// Where a label sits against its field: above it when it ends before the field starts and overlaps
// it from side to side, beside it
// when they share a row and the label ends before the field's side (or starts after it), and
// nowhere when it is too small to see, missing, or neither.
export function labelPlaceOf(label, field) {
  if (!label || label.width < SEEN_LABEL_PX || label.height < SEEN_LABEL_PX) return null;
  const sameColumn = label.left < field.right && label.right > field.left;
  if (sameColumn && label.bottom <= field.top + ROW_OVERLAP_PX) return "above";
  if (shareRow(label, field) && (label.right <= field.left + 2 || label.left >= field.right - 2)) {
    return "beside";
  }
  return null;
}
// A button this share of its form's width or wider spans the form.
const FULL_WIDTH = 0.9;
// One margin is nearer than the other only by this much, the larger of the two: a few pixels, or a
// share of the form's width.
const MARGIN_PX = 4;
const MARGIN_SHARE = 0.05;

// The tasks whose buttons take a verb of their own.
export const VERB_TASKS = ["create", "attach", "edit"];
// The surfaces read for a way back, and how each is found: one selector for both readings.
const DIALOG = '[role="dialog"], [role="alertdialog"], dialog[open]';
const PANEL = 'aside[aria-label], [role="complementary"][aria-label]';
// The English words a way out says; a control in another language is marked or drawn as an icon.
const WAY_OUT = /^(close|cancel|back|dismiss|done)\b|\b(close|go back)\b/i;
// The mark a repository may put on its own control that closes a surface.
export const CLOSE_MARK = "data-close";

// The surfaces a press can open, as the structure ledger decides them, and where a press is made
// from: a button on the screen or in the frame.
const OPENED = ["dialog", "panel"];
const PRESSED_FROM = ["screen", "frame"];
// How long a press is given to open what it opens, in milliseconds.
const PRESS_MS = 2000;
// The mark the test puts on each dialog and panel open before a press, so that what the press
// opens is told apart.
const SEEN_MARK = "data-structure-seen";

// What opening a record from a list is pressed as, where the structure ledger puts viewing a record
// on a dialog or a panel (spec 0027): not an action of the model, so it is no name an action takes.
export const VIEW_OPEN = "view a record";
// The mark the test puts on the first row of a list, to press it.
const ROW_MARK = "data-structure-row";

// The surface the structure ledger decides for viewing a record from a list: the row for every
// entity, else the one surface every entity's own row of viewing agrees on. Null where it is a
// page, or where nothing says.
function viewOpenOf(root) {
  let structure;
  try {
    structure = readStructure(root);
  } catch {
    return null;
  }
  const rows = (structure?.rows ?? []).filter((row) => String(row?.task) === "view");
  const every = rows.find((row) => String(row?.entity) === "*");
  const surfaces = [...new Set(rows.map((row) => String(row?.surface)))];
  const surface = every ? String(every.surface) : surfaces.length === 1 ? surfaces[0] : null;
  if (!OPENED.includes(surface)) return null;
  return {
    entity: every ? "*" : String(rows[0].entity),
    task: "view",
    surface,
    file: structure.file ?? "the structure ledger",
  };
}

// The tasks a press on a screen opens on a dialog or a panel, by action: each with its entity, its
// task, the surface its row decides and the ledger's file. A row whose entry is only the command
// menu or a parent's record is not pressed from the screen. Nothing where the ledger cannot be
// read: its own checks say why.
export function opensOf(root) {
  const opens = {};
  // Viewing a record is pressed on a row of the list, and is read whatever the data model says.
  const view = viewOpenOf(root);
  if (view) opens[VIEW_OPEN] = view;
  let facts;
  try {
    facts = structureFactsOf(root, {});
  } catch {
    return opens;
  }
  for (const pair of facts.pairs) {
    const row = pair.row;
    if (pair.status !== "decided" || !OPENED.includes(row?.surface)) continue;
    if (row.entry && !row.entry.some((place) => PRESSED_FROM.includes(place))) continue;
    for (const action of pair.actions) {
      opens[action] ??= {
        entity: pair.entity,
        task: pair.task,
        surface: row.surface,
        file: facts.ledger ?? "the structure ledger",
      };
    }
  }
  return opens;
}

// One sentence where a press opened a surface other than the one the row decides. `opened` are the
// surfaces the press opened, `open` what the row decides for the action, `control` the button.
export function surfaceProblems(opened, open, control) {
  const kinds = [...new Set(opened.map((one) => one.surface))];
  if (kinds.length === 0 || kinds.includes(open.surface)) return [];
  return [
    `structure: on ${control.screen} (${control.route}), pressing «${control.name}» (${control.action}) opens a ${kinds.join(" and a ")}, and the structure ledger decides a ${open.surface} for ${open.entity} × ${open.task} (${open.file}): open it on the surface the row says`,
  ];
}

// The task of each action the structure ledger lists for create, attach or edit. An action listed
// under two of those tasks takes neither, and is named.
export function tasksOfActions(root) {
  const seen = {};
  for (const row of readStructure(root)?.rows ?? []) {
    if (!VERB_TASKS.includes(String(row?.task))) continue;
    for (const action of Array.isArray(row.actions) ? row.actions : []) {
      const name = String(action);
      seen[name] = [...new Set([...(seen[name] ?? []), String(row.task)])];
    }
  }
  const tasks = {};
  const problems = [];
  for (const [action, found] of Object.entries(seen)) {
    if (found.length === 1) tasks[action] = found[0];
    else
      problems.push(
        `${VERBS_DECISION}: ${action} is listed under ${found.join(" and ")} in the structure ledger; an action is of one task, so its buttons are not read until one row keeps it`,
      );
  }
  return { tasks, problems };
}

// The verb of a button: the first word of its name that holds a letter or a digit, lower case,
// without marks around it.
export function firstWord(name) {
  const word = String(name ?? "")
    .trim()
    .split(/\s+/)
    .find((token) => /[\p{L}\p{N}]/u.test(token));
  return word ? word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").toLocaleLowerCase() : null;
}

// The name a person is given for a control: its aria-label, else its visible text.
export const nameOf = ({ label, text }) => String(label || text || "").trim();

// Whether a control is a way out of its surface.
const isWayOut = (control) =>
  control.close === true ||
  WAY_OUT.test(nameOf(control)) ||
  (Boolean(control.label) && !String(control.text ?? "").trim());

const where = (control) => `${control.screen} (${control.surface})`;

// One sentence per word that buttons of two tasks begin with, naming the first button of each.
export function verbClashes(controls, tasks) {
  const first = new Map(); // word -> task -> first control
  for (const control of controls) {
    const task = tasks[control.action];
    const word = firstWord(control.name);
    if (!task || !word) continue;
    const byTask = first.get(word) ?? new Map();
    if (!byTask.has(task)) byTask.set(task, control);
    first.set(word, byTask);
  }
  const problems = [];
  for (const [word, byTask] of first) {
    const found = VERB_TASKS.filter((task) => byTask.has(task));
    for (let i = 1; i < found.length; i += 1) {
      const [a, b] = [byTask.get(found[0]), byTask.get(found[i])];
      problems.push(
        `${VERBS_DECISION}: on ${where(a)}, the button «${a.name}» of ${a.action} begins with «${word}», as on ${where(b)} the button «${b.name}» of ${b.action} does: ${found[0]} and ${found[i]} are two tasks, and each takes its own verb, on the button that opens it and on the one that commits it`,
      );
    }
  }
  return problems;
}

// A route names one record when a part of it is a parameter: `:id`, `[id]` or `{id}`.
export const isListRoute = (route) =>
  !String(route ?? "")
    .split("/")
    .some((part) => /^:|^\[.+\]$|^\{.+\}$/.test(part));

// One sentence per open dialog or panel that shows no way to close it.
export function wayBackProblems(surfaces) {
  return surfaces
    .filter((one) => ["dialog", "panel"].includes(one.surface) && one.ways === 0)
    .map(
      (one) =>
        `${WAY_BACK_DECISION}: on ${one.screen} (${one.route}), the ${one.surface} has no control to close it that a person can see. Give it a close or cancel control (named so, drawn as an icon with a name, or marked ${CLOSE_MARK}), not only the Escape key`,
    );
}

// The place of a button that sends a form, against the form's box: across it; else the side it is
// clearly nearer to, the start being the right side in a right-to-left form; else none, as for a
// button in the middle.
export function placeOf({ form, box, rtl = false }) {
  if (box.width >= FULL_WIDTH * form.width) return "full";
  const left = box.left - form.left;
  const right = form.right - box.right;
  const margin = Math.max(MARGIN_PX, MARGIN_SHARE * form.width);
  const side = left + margin < right ? "left" : right + margin < left ? "right" : null;
  if (side === null) return null;
  return (side === "left") !== rtl ? "start" : "end";
}

// The choices of the blueprint's patterns layer, or none where there is no blueprint to read.
function patternsChoice(root) {
  const file = path.join(root, "design/blueprint.json");
  if (!existsSync(file)) return {};
  try {
    const choice = JSON.parse(readFileSync(file, "utf8"))?.layers?.patterns?.choice;
    return choice && typeof choice === "object" ? choice : {};
  } catch {
    return {};
  }
}

// The place the repository chose for each container, from the blueprint's patterns layer. A
// container left as `any`, or not named, is not read.
export function commitPlacesOf(root) {
  const choice = patternsChoice(root);
  return Object.fromEntries(
    Object.entries(COMMIT_CHOICES)
      .filter(([, key]) => COMMIT_PLACES.includes(choice[key]))
      .map(([surface, key]) => [surface, choice[key]]),
  );
}

// The layout the repository chose for a form's fields, from the blueprint's patterns layer: each of
// columns, labels and hints that names a value; `any`, or a key not set, is not read.
export function formLayoutOf(root) {
  const choice = patternsChoice(root);
  return Object.fromEntries(
    Object.entries(FORM_CHOICES)
      .filter(([part, key]) => FORM_VALUES[part].includes(choice[key]))
      .map(([part, key]) => [part, choice[key]]),
  );
}

// One sentence per form, or per field, that departs from the layout chosen. `forms` are what the
// page collected, each with its screen and route: its surface, how many columns its fields stand
// in, whether the screen is wide, and each field's name, where its label sits (above, beside, or
// null when it has none) and whether it carries placeholder text.
export function formLayoutProblems(forms, layout = {}) {
  const problems = [];
  for (const one of forms) {
    const where = `${FORM_DECISION}: on ${one.screen} (${one.route}), the form in the ${one.surface}`;
    const most = layout.columns === "one" || !one.wide ? 1 : 2;
    if (layout.columns && one.columns > most) {
      problems.push(
        `${where} lays its fields in ${one.columns} columns, and the repository chose ${layout.columns} (blueprint, patterns, ${FORM_CHOICES.columns})${layout.columns === "one" ? "" : `: a second column only from ${WIDE_PX}px`}`,
      );
    }
    const placeholders = [];
    for (const item of one.fields ?? []) {
      const beside = item.label === "beside";
      const allowed = layout.labels === "beside-in-panel" && one.surface === "panel";
      if (layout.labels && beside && !allowed) {
        problems.push(
          `${where} puts the label of «${item.name}» beside its field, and the repository chose ${layout.labels} (blueprint, patterns, ${FORM_CHOICES.labels})`,
        );
      }
      if (layout.hints === "beneath" && item.placeholder) placeholders.push(`«${item.name}»`);
    }
    if (placeholders.length > 0) {
      problems.push(
        `${where} gives ${placeholders.join(", ")} placeholder text, and the repository chose help beneath the label (blueprint, patterns, ${FORM_CHOICES.hints}): placeholder text goes when the person types, so it holds no help`,
      );
    }
  }
  return problems;
}

// A form as the page measured it, read: its columns and where each field's label sits. A form
// already read (as a test gives it) is kept as it is.
export function formOf(one) {
  if (typeof one.columns === "number") return one;
  const fields = one.fields ?? [];
  return {
    surface: one.surface,
    wide: one.wide,
    columns: columnsOf(fields),
    fields: fields.map((item) => ({
      name: item.name,
      label: labelPlaceOf(item.labelBox, item.box),
      placeholder: item.placeholder,
    })),
  };
}

// One sentence per field marked wrong as the screen first shows.
export function earlyErrors(fields) {
  return fields.map((field) =>
    field.alert
      ? `${ERRORS_DECISION}: on ${field.screen} (${field.route}), the ${field.surface} shows the message «${field.name}» in a form before the person has typed in it or sent it. Show an error once a field is left or the form is sent`
      : `${ERRORS_DECISION}: on ${field.screen} (${field.route}), the ${field.surface} shows the field «${field.name}» as wrong before the person has typed in it or sent the form. Show an error once the field is left or the form is sent`,
  );
}

// One sentence per button that sends a form and is disabled as the screen first shows.
export function disabledSubmits(submits) {
  return submits
    .filter((one) => one.disabled)
    .map(
      (one) =>
        `${SUBMIT_DECISION}: on ${one.screen} (${one.route}), the ${one.surface}'s button «${one.name}» that sends the form is disabled as the screen first shows. Keep it pressable, and say what is wrong when it is pressed`,
    );
}

// One sentence per button that sends a form away from the place chosen for its container.
export function commitPlaceProblems(submits, places) {
  return submits
    .filter((one) => places[one.surface] && ![null, places[one.surface]].includes(placeOf(one)))
    .map(
      (one) =>
        `${COMMIT_DECISION}: on ${one.screen} (${one.route}), the button «${one.name}» that sends the form in the ${one.surface} sits at the ${placeOf(one)} of the form, and the repository chose ${places[one.surface]} for a ${one.surface} (blueprint, patterns, ${COMMIT_CHOICES[one.surface]})`,
    );
}

// Why the browser test cannot hold one decision, or null: it is there, names the decision and calls
// the plugin's rules. A test copied before a decision was added names only the ones it holds.
export function rulesFilesProblem(test, decision, file = RULES_TEST) {
  if (test === null || test === undefined) {
    return `${file} is missing: it is the browser test that opens each built screen and holds the structure rules. Run the guide again to install it, copy it from this plugin's ${RULES_TEMPLATE}, or take the row away`;
  }
  if (!new RegExp(`decision:${decision}(?![\\w-])`).test(test)) {
    return `${file} does not name decision:${decision}: copy it again from this plugin's ${RULES_TEMPLATE}`;
  }
  if (!test.includes("rulesCheck")) return `${file} does not call the plugin's rules (rulesCheck)`;
  return null;
}

// What a screen shows as it first loads, collected in the page, raw: each control marked with an
// action, with its aria-label and its visible text (icons and hidden parts left out), and each open
// dialog and panel with the controls of its own that run no action. Runs inside the browser.
export function collectInPage({ mark, close, dialog, panel, wide }) {
  const { document, getComputedStyle } = globalThis;
  const seen = (el) => {
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && getComputedStyle(el).visibility !== "hidden";
  };
  const textOf = (el) => {
    const copy = el.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"], svg').forEach((part) => part.remove());
    return (copy.textContent || "").trim();
  };
  const raw = (el) => ({
    label: el.getAttribute("aria-label"),
    text: textOf(el),
    close: el.hasAttribute(close),
  });
  const surfaceOf = (el) => (el.closest(dialog) ? "dialog" : el.closest(panel) ? "panel" : "page");
  const controls = [...document.querySelectorAll(`[${mark}]`)]
    .filter(seen)
    .map((el) => ({ action: el.getAttribute(mark), surface: surfaceOf(el), ...raw(el) }));
  const ways = (root) =>
    [...root.querySelectorAll("button, a[href], [role='button']")]
      .filter(seen)
      .filter((el) => !el.hasAttribute(mark))
      .map(raw);
  // Search and filter bars are not forms a person sends: one sent by GET, or a search region.
  const sent = [...document.querySelectorAll("form")]
    .filter(seen)
    .filter((form) => form.getAttribute("method")?.toLowerCase() !== "get")
    .filter((form) => form.getAttribute("role") !== "search");
  const fields = [
    ...[...document.querySelectorAll("input, select, textarea")]
      .filter(seen)
      .filter((el) => el.getAttribute("aria-invalid") === "true")
      .map((el) => ({
        surface: surfaceOf(el),
        label: el.getAttribute("aria-label"),
        text: el.labels?.[0] ? textOf(el.labels[0]) : el.getAttribute("name") || "",
      })),
    ...sent.flatMap((form) =>
      [...form.querySelectorAll('[role="alert"]')].filter(seen).map((el) => ({
        surface: surfaceOf(el),
        label: null,
        text: textOf(el),
        alert: true,
      })),
    ),
  ];
  const edges = (el) => {
    const { left, right, width } = el.getBoundingClientRect();
    return { left, right, width };
  };
  // The button that sends a form: its last submit button, inside it or joined to it by the form
  // attribute, as in a dialog's footer; a button such as «Save and add another» before it is not read.
  const buttons = [...document.querySelectorAll("button, input[type='submit']")].filter(seen);
  const submits = sent.flatMap((form) => {
    const el = buttons.filter((one) => one.form === form && one.type === "submit").at(-1);
    if (!el) return [];
    return [
      {
        surface: surfaceOf(el),
        label: el.getAttribute("aria-label"),
        text: el.tagName === "INPUT" ? el.value : textOf(el),
        disabled: el.matches(":disabled") || el.getAttribute("aria-disabled") === "true",
        rtl: getComputedStyle(form).direction === "rtl",
        form: edges(form),
        box: edges(el),
      },
    ];
  });
  // Each form a person sends, with the fields a person fills in, its own or joined to it by the
  // form attribute: each field's box, its label's box, the fieldset it belongs to and whether it
  // carries placeholder text. A field off the screen, or inside inert or aria-hidden, is a step the
  // person cannot see and is left out. Columns and the place of a label are reckoned outside.
  const filled = (el) =>
    !["hidden", "submit", "button", "reset", "image", "checkbox", "radio"].includes(
      (el.getAttribute("type") || "").toLowerCase(),
    );
  const onScreen = (el) => {
    const box = el.getBoundingClientRect();
    return box.right > 0 && box.left < globalThis.innerWidth;
  };
  const rectOf = (el) => {
    const { left, right, top, bottom, width, height } = el.getBoundingClientRect();
    return { left, right, top, bottom, width, height };
  };
  const groups = new Map();
  const groupOf = (el) => {
    const set = el.closest("fieldset");
    if (!set) return null;
    if (!groups.has(set)) groups.set(set, groups.size);
    return groups.get(set);
  };
  const forms = sent.map((form) => ({
    surface: surfaceOf(form),
    wide: globalThis.innerWidth >= wide,
    fields: [...form.elements]
      .filter((el) => ["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName))
      .filter(seen)
      .filter(onScreen)
      .filter((el) => el.closest("[inert], [aria-hidden='true']") === null)
      .filter(filled)
      .map((el) => ({
        name: el.labels?.[0]
          ? textOf(el.labels[0])
          : el.getAttribute("aria-label") || el.getAttribute("name") || "",
        box: rectOf(el),
        labelBox: el.labels?.[0] ? rectOf(el.labels[0]) : null,
        group: groupOf(el),
        placeholder: (el.getAttribute("placeholder") || "").trim() !== "",
      })),
  }));
  const surfaces = [
    ...[...document.querySelectorAll(dialog)]
      .filter(seen)
      .map((el) => ({ surface: "dialog", ways: ways(el) })),
    ...[...document.querySelectorAll(panel)]
      .filter(seen)
      .filter((el) => !el.closest(dialog))
      .map((el) => ({ surface: "panel", ways: ways(el) })),
  ];
  return { controls, surfaces, fields, submits, forms };
}

// Marks each dialog and panel that shows now, so that what a press opens is told apart. One kept
// in the page hidden is not marked: the press that shows it opens it. Shows as openedInPage reads
// it: a box with width and height, and not hidden. Runs inside the browser.
export function markSurfaces({ dialog, panel, seen }) {
  const { document, getComputedStyle } = globalThis;
  for (const el of document.querySelectorAll(`${dialog}, ${panel}`)) {
    const box = el.getBoundingClientRect();
    const shows = box.width > 0 && box.height > 0 && getComputedStyle(el).visibility !== "hidden";
    if (shows) el.setAttribute(seen, "");
  }
}

// Whether a dialog or a panel opened since the mark: one that shows and was not marked. Runs inside
// the browser.
export function hasOpened({ dialog, panel, seen }) {
  const { document, getComputedStyle } = globalThis;
  return [...document.querySelectorAll(`${dialog}, ${panel}`)].some((el) => {
    const box = el.getBoundingClientRect();
    const shows = box.width > 0 && box.height > 0 && getComputedStyle(el).visibility !== "hidden";
    return !el.hasAttribute(seen) && shows;
  });
}

// The dialogs and panels opened since the mark, each with the controls of its own that run no
// action, as a way back is read. Runs inside the browser.
export function openedInPage({ dialog, panel, seen, close, mark }) {
  const { document, getComputedStyle } = globalThis;
  const shows = (el) => {
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && getComputedStyle(el).visibility !== "hidden";
  };
  const textOf = (el) => {
    const copy = el.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"], svg').forEach((part) => part.remove());
    return (copy.textContent || "").trim();
  };
  const ways = (root) =>
    [...root.querySelectorAll("button, a[href], [role='button']")]
      .filter(shows)
      .filter((el) => !el.hasAttribute(mark))
      .map((el) => ({
        label: el.getAttribute("aria-label"),
        text: textOf(el),
        close: el.hasAttribute(close),
      }));
  const fresh = (el) => !el.hasAttribute(seen) && shows(el);
  return [
    ...[...document.querySelectorAll(dialog)]
      .filter(fresh)
      .map((el) => ({ surface: "dialog", ways: ways(el) })),
    ...[...document.querySelectorAll(panel)]
      .filter(fresh)
      .filter((el) => !el.closest(dialog))
      .map((el) => ({ surface: "panel", ways: ways(el) })),
  ];
}

// The first row of the first list on the page, marked to be pressed: its first control that runs
// no action, else the row itself. Its name, or null where the page shows no row. Runs inside the
// browser.
export function firstRowInPage({ mark, row: rowMark }) {
  const { document, getComputedStyle } = globalThis;
  const shows = (el) => {
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && getComputedStyle(el).visibility !== "hidden";
  };
  const rows = [
    ...document.querySelectorAll(
      "table tbody tr, [role='grid'] [role='row'], [role='table'] [role='row']",
    ),
  ]
    .filter(shows)
    .filter((el) => !el.querySelector("th, [role='columnheader']"));
  const first = rows[0];
  if (!first) return null;
  const control =
    [...first.querySelectorAll("button, a[href], [role='button']")]
      .filter(shows)
      .find((el) => !el.hasAttribute(mark)) ?? first;
  control.setAttribute(rowMark, "");
  const copy = control.cloneNode(true);
  copy.querySelectorAll('[aria-hidden="true"], svg').forEach((part) => part.remove());
  return { name: (control.getAttribute("aria-label") || copy.textContent || "").trim() };
}

// Presses the first row of the list, where the structure ledger puts viewing a record on a dialog
// or a panel, and reads what opens against the row (spec 0027, criterion 7). A screen with no row
// to press is said beside, and is not red.
async function rowPressProblems(page, screen, view, mark) {
  const marks = { dialog: DIALOG, panel: PANEL, seen: SEEN_MARK };
  await page.goto(screen.route);
  await page.waitForLoadState("networkidle");
  await page.evaluate(markSurfaces, marks);
  const row = await page.evaluate(firstRowInPage, { mark, row: ROW_MARK });
  const at = `${screen.id} (${screen.route})`;
  if (!row) {
    return {
      problems: [],
      notes: [`${at} has no row to press, so how a record opens from it was not read`],
    };
  }
  const said = `${at}: pressing the first row «${row.name}»`;
  try {
    await page.locator(`[${ROW_MARK}]`).first().click({ timeout: PRESS_MS });
  } catch {
    return { problems: [], notes: [`${said} could not be pressed, so what it opens was not read`] };
  }
  await page.waitForFunction(hasOpened, marks, { timeout: PRESS_MS }).catch(() => null);
  const opened = await page.evaluate(openedInPage, { ...marks, close: CLOSE_MARK, mark });
  const control = { screen: screen.id, route: screen.route, name: row.name, action: VIEW_OPEN };
  return {
    problems: [
      ...surfaceProblems(opened, view, control),
      ...wayBackProblems(
        opened.map((one) => ({
          ...one,
          screen: screen.id,
          route: screen.route,
          ways: one.ways.filter(isWayOut).length,
        })),
      ),
    ],
    notes:
      opened.length === 0
        ? [`${said} opened no dialog or panel, so the ${view.surface} the row decides was not seen`]
        : [],
  };
}

// Presses, on a screen opened afresh each time, the button of each action whose row puts its task
// on a dialog or a panel, as the screen first showed it on its page, and reads what opens: the
// surface against the row, and its way back. A press that cannot be made or opens nothing is said.
async function pressedProblems(page, screen, plan, controls, mark) {
  const opens = plan.opens ?? {};
  const pressable = controls.filter(
    (one) => one.surface === "page" && one.action !== VIEW_OPEN && opens[one.action],
  );
  const problems = [];
  const notes = [];
  const marks = { dialog: DIALOG, panel: PANEL, seen: SEEN_MARK };
  for (const action of [...new Set(pressable.map((one) => one.action))]) {
    const control = pressable.find((one) => one.action === action);
    const said = `${screen.id} (${screen.route}): pressing «${control.name}» (${action})`;
    await page.goto(screen.route);
    await page.waitForLoadState("networkidle");
    await page.evaluate(markSurfaces, marks);
    try {
      await page.locator(`[${mark}="${action}"]:visible`).first().click({ timeout: PRESS_MS });
    } catch {
      notes.push(`${said} could not be pressed, so what it opens was not read`);
      continue;
    }
    await page.waitForFunction(hasOpened, marks, { timeout: PRESS_MS }).catch(() => null);
    const opened = await page.evaluate(openedInPage, { ...marks, close: CLOSE_MARK, mark });
    if (opened.length === 0) {
      notes.push(
        `${said} opened no dialog or panel, so the ${opens[action].surface} its row decides was not seen`,
      );
    }
    problems.push(
      ...surfaceProblems(opened, opens[action], control),
      ...wayBackProblems(
        opened.map((one) => ({
          ...one,
          screen: screen.id,
          route: screen.route,
          ways: one.ways.filter(isWayOut).length,
        })),
      ),
    );
  }
  if (opens[VIEW_OPEN]) {
    const pressed = await rowPressProblems(page, screen, opens[VIEW_OPEN], mark);
    problems.push(...pressed.problems);
    notes.push(...pressed.notes);
  }
  return { problems, notes };
}

// The check of one built screen, as the browser adapter runs it on a page: what it collects as the
// screen first shows, held by both rules, then what each press of a task's button opens. A screen
// whose route names one record is not opened.
export async function checkRulesScreen(page, screen, plan, mark = "data-model-action") {
  if (!isListRoute(screen.route)) {
    return {
      problems: [],
      notes: [`${screen.id} (${screen.route}) is not opened: its route names one record`],
    };
  }
  await page.goto(screen.route);
  await page.waitForLoadState("networkidle");
  const seen = await page.evaluate(collectInPage, {
    mark,
    close: CLOSE_MARK,
    dialog: DIALOG,
    panel: PANEL,
    wide: WIDE_PX,
  });
  const at = { screen: screen.id, route: screen.route };
  const named = (items = []) => items.map((one) => ({ ...one, ...at, name: nameOf(one) }));
  const submits = named(seen.submits);
  const controls = named(seen.controls);
  const pressed = await pressedProblems(page, screen, plan, controls, mark);
  return {
    problems: [
      ...plan.problems,
      ...verbClashes(controls, plan.tasks),
      ...wayBackProblems(
        seen.surfaces.map((one) => ({ ...one, ...at, ways: one.ways.filter(isWayOut).length })),
      ),
      ...earlyErrors(named(seen.fields)),
      ...disabledSubmits(submits),
      ...commitPlaceProblems(submits, plan.places ?? {}),
      ...formLayoutProblems(
        (seen.forms ?? []).map((one) => ({ ...formOf(one), ...at })),
        plan.layout ?? {},
      ),
      ...pressed.problems,
    ],
    notes: pressed.notes,
  };
}

// The built screens to open, as the ledger's reader gives them (`path` is the route), the task of
// each action, and what the ledger says against reading them.
export function rulesPlanOf(root, built) {
  const { tasks, problems } = tasksOfActions(root);
  return {
    tasks,
    problems,
    places: commitPlacesOf(root),
    layout: formLayoutOf(root),
    opens: opensOf(root),
    screens: built.map((screen) => ({ id: screen.id, route: screen.path })),
  };
}
