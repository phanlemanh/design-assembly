// A list declared again (spec 0032, criterion 7): the review gives each eye chosen the call of the
// decision sheet that declares it, and a builder that runs the same call twice, the same day or
// later, means the one list. So a list whose screen and choices are those of a list already on the
// waiting list writes nothing, and the answer names the list that is there.
import { questionFile } from "../templates/tools/design-assembly/waiting.mjs";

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
// as it stands, and the answer names that list, kept.
export function keptList(state, made, sheetOf) {
  const lists = state.list?.chosen ?? [];
  const row = JSON.parse(made.content);
  const there = sameList(lists, row);
  if (there === null) return { ...made, files: { [made.file]: made.content } };
  const file = questionFile(there.id);
  return {
    ...made,
    file,
    files: {},
    chosen: { ...made.chosen, id: there.id, file, kept: true },
    after: sheetOf(state),
  };
}
