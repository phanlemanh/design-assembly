// Two standard decisions of the structure tier, read in a browser.
//   button-verbs-by-task: the buttons of create, attach and edit, the one that opens the task and the
//     one that commits it, take the verb of their own task. Red where a button of one task begins
//     with a word a button of another task begins with: a shared first word always counts as a
//     clash. The words are the names the person sees on the controls marked with an action
//     (data-model-action); the task of an action is the task of the structure ledger's row that
//     lists it. No list of verbs is kept: the verbs are the repository's own, in its own language,
//     and only their clash is red.
//   way-back: every dialog or panel open as a built screen first shows has a control to close it or
//     go back that a person can see: one marked `data-close`, one whose name says close, cancel,
//     back or dismiss, or one drawn as an icon alone with a name. The page of one record is not read
//     yet (limit structure-rules-record-pages-not-read).
//   errors-after-input: as a built screen first shows, no field is marked wrong (aria-invalid): an
//     error waits until the person has typed in the field and left it, or sent the form.
//   submit-not-disabled: the button that sends a form is not disabled as the screen first shows:
//     what is wrong is said when it is pressed.
//   commit-place-by-container: the button that sends a form sits where the repository chose for
//     the container the form is in (a page, a dialog, a panel), at the start of the form, at its end
//     or across it. The choice is the blueprint's (patterns layer); a container left as `any`, or a
//     repository without a blueprint, holds no place.
// The browser test that collects them all is the plugin's (tests/e2e/structure-rules.spec.ts, two lines
// that call adapters/playwright-structure-rules.mjs); the rules here hold what it collected.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { readStructure } from "./screen-ledger.mjs";

export const VERBS_DECISION = "button-verbs-by-task";
export const WAY_BACK_DECISION = "way-back";
export const RULES_TEST = "tests/e2e/structure-rules.spec.ts";
export const RULES_CHECK = { kind: "structure-rules", test: RULES_TEST };
export const ERRORS_DECISION = "errors-after-input";
export const SUBMIT_DECISION = "submit-not-disabled";
export const COMMIT_DECISION = "commit-place-by-container";
// Every decision the browser test holds, each named in it as decision:<id>.
export const RULES_DECISIONS = [
  VERBS_DECISION,
  WAY_BACK_DECISION,
  ERRORS_DECISION,
  SUBMIT_DECISION,
  COMMIT_DECISION,
];
export const RULES_TEMPLATE = "templates/owned/structure-rules.spec.ts.template";
// The blueprint's choice of the commit button's place, by container, and the places it can name.
export const COMMIT_CHOICES = {
  page: "commit_on_page",
  dialog: "commit_in_dialog",
  panel: "commit_in_panel",
};
export const COMMIT_PLACES = ["start", "end", "full"];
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

// The place the repository chose for each container, from the blueprint's patterns layer. A
// container left as `any`, or not named, is not read.
export function commitPlacesOf(root) {
  const file = path.join(root, "design/blueprint.json");
  if (!existsSync(file)) return {};
  let choice;
  try {
    choice = JSON.parse(readFileSync(file, "utf8"))?.layers?.patterns?.choice ?? {};
  } catch {
    return {};
  }
  return Object.fromEntries(
    Object.entries(COMMIT_CHOICES)
      .filter(([, key]) => COMMIT_PLACES.includes(choice[key]))
      .map(([surface, key]) => [surface, choice[key]]),
  );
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
export function collectInPage({ mark, close, dialog, panel }) {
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
  const surfaces = [
    ...[...document.querySelectorAll(dialog)]
      .filter(seen)
      .map((el) => ({ surface: "dialog", ways: ways(el) })),
    ...[...document.querySelectorAll(panel)]
      .filter(seen)
      .filter((el) => !el.closest(dialog))
      .map((el) => ({ surface: "panel", ways: ways(el) })),
  ];
  return { controls, surfaces, fields, submits };
}

// The check of one built screen, as the browser adapter runs it on a page: what it collects as the
// screen first shows, held by both rules. A screen whose route names one record is not opened.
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
  });
  const at = { screen: screen.id, route: screen.route };
  const named = (items = []) => items.map((one) => ({ ...one, ...at, name: nameOf(one) }));
  const submits = named(seen.submits);
  return {
    problems: [
      ...plan.problems,
      ...verbClashes(
        seen.controls.map((control) => ({ ...control, ...at, name: nameOf(control) })),
        plan.tasks,
      ),
      ...wayBackProblems(
        seen.surfaces.map((one) => ({ ...one, ...at, ways: one.ways.filter(isWayOut).length })),
      ),
      ...earlyErrors(named(seen.fields)),
      ...disabledSubmits(submits),
      ...commitPlaceProblems(submits, plan.places ?? {}),
    ],
    notes: [],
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
    screens: built.map((screen) => ({ id: screen.id, route: screen.path })),
  };
}
