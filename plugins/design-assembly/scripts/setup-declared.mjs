// The list of what the setup chose alone (spec 0028, mechanism 2 and choice 4a): a choice that is
// easy to change again is not asked, it is chosen by the recommendation the plugin already has
// and declared, one line each, with what was chosen, what it rests on and the command that changes
// it. The list is one file of the waiting list, `chosen-setup-<n>.json`, item `chosen:setup`,
// beside the lists of the screens; the owner strikes a line there as on a screen's list.
// Every command of the setup writes its lines through here, so a line is declared once.
import { existsSync } from "node:fs";
import path from "node:path";

import { lineWidth, renderJson } from "../templates/tools/design-assembly/json.mjs";
import { filed, refiled } from "./filed.mjs";
import {
  chosenId,
  questionFile,
  readWaiting,
  SETUP,
  SETUP_ITEM,
  setupChoices,
} from "../templates/tools/design-assembly/waiting.mjs";

// A line of the list: what was chosen, where (`decision:<row id>` for a row of the ledger), what it
// rests on and how to change it.
export const setupLine = ({ what, where, basis, change }) => ({
  kind: SETUP,
  what,
  where,
  basis,
  change,
});

// The lists the repository keeps, or none where the waiting list cannot be read: a list that cannot
// be read is the gate's to say, and the setup then declares every line again.
function listsOf(root) {
  try {
    return readWaiting(root)?.chosen ?? [];
  } catch {
    return [];
  }
}

const SETUP_FILE = /^design\/waiting\/chosen-setup-(\d+)\.json$/;

// The lists of the setup the repository keeps and the run wrote already, by their file: what the
// run wrote stands for the file it wrote.
function setupLists(root, files) {
  const lists = new Map();
  for (const list of listsOf(root).filter((each) => each?.item === SETUP_ITEM)) {
    lists.set(questionFile(list.id), list);
  }
  for (const [file, text] of Object.entries(files)) {
    if (SETUP_FILE.test(file)) lists.set(file, JSON.parse(text));
  }
  return lists;
}

// The file of the setup's list with the lines not declared yet, with its content, or null where
// every line already is. One setup keeps one list (the review of spec 0028): the lines go into the
// newest list the owner has given no verdict on, the one an earlier writer of the same setup
// opened; only where there is none, or the owner has judged it, is a new list opened. `files` is
// what the same run writes before this.
export function setupListFile(root, lines, { on, files = {} } = {}) {
  const lists = setupLists(root, files);
  const declared = new Set(setupChoices([...lists.values()]).map((line) => line.where));
  const fresh = lines.filter(
    (line, index) =>
      !declared.has(line.where) && lines.findIndex((each) => each.where === line.where) === index,
  );
  if (fresh.length === 0) return null;
  const width = lineWidth(root);
  const open = [...lists.entries()]
    .filter(([, list]) => list.verdict === undefined)
    .sort(([a], [b]) => Number(SETUP_FILE.exec(b)[1]) - Number(SETUP_FILE.exec(a)[1]))[0];
  if (open) {
    const [file, list] = open;
    const row = refiled(root, list, { ...list, choices: [...(list.choices ?? []), ...fresh] });
    return { file, content: renderJson(row, width), lines: fresh };
  }
  let n = 1;
  while (
    existsSync(path.join(root, questionFile(chosenId(SETUP, n)))) ||
    questionFile(chosenId(SETUP, n)) in files
  ) {
    n += 1;
  }
  const id = chosenId(SETUP, n);
  const row = filed(root, { id, kind: "chosen", item: SETUP_ITEM, choices: fresh, chosen_on: on });
  return { file: questionFile(id), content: renderJson(row, width), lines: fresh };
}
