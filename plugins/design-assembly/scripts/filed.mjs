// The mark a writer of the plugin puts on what it files to the waiting list (item 26.8): every
// command that writes a question, a permission, a list of what a builder chose alone or a proposal
// puts it, so that the gate tells what the plugin filed from what a builder wrote by hand. A
// repository whose copy of the tool predates the mark would read the key as unknown: there the file
// is written without it, as before.
import { filedMark, isFiled } from "../templates/tools/design-assembly/waiting.mjs";
import { toolPredates } from "./tool-knows.mjs";

// The row as it is filed: with the mark, where the repository's tool reads it.
export function filed(root, row) {
  const predates = toolPredates(root, {
    file: "waiting.mjs",
    word: "filedMark",
    part: "the mark of what the plugin files",
    what: row?.kind === "chosen" ? "list" : row?.kind === "proposal" ? "proposal" : "question",
  });
  return predates ? row : { ...row, filed: filedMark(row) };
}

// A row the plugin writes again with more in it, as the setup adds lines to its open list: marked
// again only where the plugin's mark was on it, so that a file written by hand never takes the mark
// through a writer of the plugin.
export const refiled = (root, was, row) => (isFiled(was) ? filed(root, row) : row);
