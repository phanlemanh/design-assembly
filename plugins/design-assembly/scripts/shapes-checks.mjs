// The checks under the ledger-shapes row that every repository holds, whatever its ledgers say. One
// list for the guide, adopt and upgrade, so that a check is not laid by one of them and forgotten by
// another. The checks a repository's own ledgers call for (an icon set, a mark, a pinned core, the
// floating parts of an item) are asked of the file that reads each.
import {
  RELEASE_NOTES,
  RELEASE_NOTES_CHECK,
} from "../templates/tools/design-assembly/release-notes.mjs";
import { KEY } from "../templates/tools/design-assembly/screens.mjs";
import { SIZES_KEY } from "../templates/tools/design-assembly/measured-sizes.mjs";
import { RULE_PLACES_CHECK, SCOPE_KEY } from "../templates/tools/design-assembly/rule-places.mjs";
import { TEMPLATE_USE_CHECK } from "../templates/tools/design-assembly/template-use.mjs";
import { toolPredates } from "./tool-knows.mjs";

// Each check with the word a copy of the tool that knows it names in check.mjs, what it is as a
// person reads it, and what it turns the gate red for.
const EVERYWHERE = [
  {
    // A branch that changes a rule adds an entry to the release notes (spec 0029).
    check: RELEASE_NOTES_CHECK,
    word: "releaseNotesProblem",
    part: "the check of the release notes",
    red: `when a branch changes a rule and adds no entry on top of ${RELEASE_NOTES}, or changes an entry already there`,
  },
  {
    // What a page says its template decides holds at every place that draws it (spec 0038).
    check: TEMPLATE_USE_CHECK,
    word: "TEMPLATE_USE_CHECK",
    part: "the check of what a template decides",
    red: `when a page of a kind of screen says in ${KEY.frame}.${KEY.props} what its template decides and a place that draws the template departs from it; a page that says nothing is read as before`,
  },
  {
    // The places a rule applies at, and how many of them its check reaches (spec 0038, slice 3).
    check: RULE_PLACES_CHECK,
    word: "RULE_PLACES_CHECK",
    part: "the check of the places of a rule",
    red: `when a row says in ${SCOPE_KEY} where it applies and what it says does not read, a place is let off with no reason or owed with no item, or a size a row states in ${SIZES_KEY} does not read; a place the check of the row does not reach is said, not red, and a row that says nothing is read as before`,
  },
];

export const SHAPES_CHECKS = EVERYWHERE.map(({ check }) => check);

// What each turns the gate red for, by its kind, as the preview of an upgrade says it.
export const SHAPES_CHECKS_RED = Object.fromEntries(
  EVERYWHERE.map(({ check, red }) => [check.kind, red]),
);

// The ones the repository's own copy of the tool knows: an older copy would read a check it never
// had as unknown, and upgrade lays it with the newer tool.
export const shapesChecksKnown = (root) =>
  EVERYWHERE.filter(
    ({ word, part }) => toolPredates(root, { file: "check.mjs", word, part }) === null,
  ).map(({ check }) => check);
