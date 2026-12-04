// The list of what the setup chose alone (spec 0028, mechanism 2 and choice 4a): a choice that is
// easy to change again is not asked, it is chosen by the recommendation the plugin already has
// and declared, one line each, with what was chosen, what it rests on and the command that changes
// it. The list is one file of the waiting list, `chosen-setup-<n>.json`, item `chosen:setup`,
// beside the lists of the screens; the owner strikes a line there as on a screen's list.
// Every command of the setup writes its lines through here, so a line is declared once.
import { existsSync } from "node:fs";
import path from "node:path";

import { lineWidth, renderJson } from "../templates/tools/design-assembly/json.mjs";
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

// The file of a new list of the setup for the lines not declared yet, with its content, or null
// where every line already is. `files` is what the same run writes before this: a list it wrote
// already counts, so two writers of one run never take the same number.
export function setupListFile(root, lines, { on, files = {} } = {}) {
  const written = Object.entries(files)
    .filter(([file]) => /^design\/waiting\/chosen-setup-\d+\.json$/.test(file))
    .map(([, text]) => JSON.parse(text));
  const declared = new Set(setupChoices([...listsOf(root), ...written]).map((line) => line.where));
  const fresh = lines.filter(
    (line, index) =>
      !declared.has(line.where) && lines.findIndex((each) => each.where === line.where) === index,
  );
  if (fresh.length === 0) return null;
  let n = 1;
  while (
    existsSync(path.join(root, questionFile(chosenId(SETUP, n)))) ||
    questionFile(chosenId(SETUP, n)) in files
  ) {
    n += 1;
  }
  const id = chosenId(SETUP, n);
  const row = { id, kind: "chosen", item: SETUP_ITEM, choices: fresh, chosen_on: on };
  return { file: questionFile(id), content: renderJson(row, lineWidth(root)), lines: fresh };
}
