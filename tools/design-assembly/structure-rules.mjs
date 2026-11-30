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
// The browser test that collects both is the plugin's (tests/e2e/structure-rules.spec.ts, two lines
// that call adapters/playwright-structure-rules.mjs); the rules here hold what it collected.
import { readStructure } from "./screen-ledger.mjs";

export const VERBS_DECISION = "button-verbs-by-task";
export const WAY_BACK_DECISION = "way-back";
export const RULES_TEST = "tests/e2e/structure-rules.spec.ts";
export const RULES_CHECK = { kind: "structure-rules", test: RULES_TEST };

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
  const surfaces = [
    ...[...document.querySelectorAll(dialog)]
      .filter(seen)
      .map((el) => ({ surface: "dialog", ways: ways(el) })),
    ...[...document.querySelectorAll(panel)]
      .filter(seen)
      .filter((el) => !el.closest(dialog))
      .map((el) => ({ surface: "panel", ways: ways(el) })),
  ];
  return { controls, surfaces };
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
    screens: built.map((screen) => ({ id: screen.id, route: screen.path })),
  };
}
