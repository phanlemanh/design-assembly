// A list declared again (spec 0032, criterion 7): the review gives each eye chosen the call of the
// decision sheet that declares it, and a builder that runs the same call twice, the same day or
// later, means the one list. So a list whose screen and choices are those of a list this branch
// already added to the waiting list writes nothing, and the answer names the list that is there. A
// list the base the branch left had already is not reused: the gate counts only this branch's.
import { branchBase } from "../templates/tools/design-assembly/owner-calls.mjs";
import { questionFile } from "../templates/tools/design-assembly/waiting.mjs";
import { fromVerdicts } from "./brief-readers.mjs";
import { holdReadings } from "./verdict-pictures.mjs";

// Whether the file of a list was there already where the branch left the main one; false where
// there is no base to compare with, as the gate then compares nothing either.
function onBase(root, file) {
  const found = branchBase(root, { fetch: false });
  if (!found?.git || !found.base) return false;
  return found.git("cat-file", "-e", `${found.base}:./${file}`).status === 0;
}

const said = ({ kind, what, where, basis }) => JSON.stringify([kind, what, where, basis]);
const sameChoices = (one, other) =>
  one.length === other.length && one.every((entry, index) => said(entry) === said(other[index]));

// The list already on the waiting list that says what this one says, or null.
export function sameList(lists, row) {
  return (
    lists.find((list) => list.item === row.item && sameChoices(list.choices ?? [], row.choices)) ??
    null
  );
}

// What the call writes: the new list, or nothing when the same list is there, and then the sheet
// as it stands, and the answer names that list, kept. A reading of a row with pictures that names
// none of them is refused first, and nothing is written (spec 0034, mechanism 6).
export function keptList(root, state, made, sheetOf) {
  // A list the owner gave a verdict on is history: the same choices declared again are a new list.
  const lists = (state.list?.chosen ?? []).filter((list) => list.verdict === undefined);
  const row = JSON.parse(made.content);
  if (row.choices?.some((entry) => entry.kind === "reading")) {
    holdReadings(root, row, fromVerdicts(root));
  }
  const there = sameList(lists, row);
  const file = there === null ? null : questionFile(there.id);
  if (there === null || onBase(root, file))
    return { ...made, files: { [made.file]: made.content } };
  return {
    ...made,
    file,
    files: {},
    chosen: { ...made.chosen, id: there.id, file, kept: true },
    after: sheetOf(state),
  };
}
