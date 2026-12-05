// The mark a writer of the plugin puts on a question it files (item 26.8): every command that
// writes a question to the waiting list puts it, so that the gate tells a question the plugin filed
// from one a builder wrote by hand. A repository whose copy of the tool predates the mark would read
// the key as unknown: there the question is written without it, as before.
import { filedMark } from "../templates/tools/design-assembly/waiting.mjs";
import { toolPredates } from "./tool-knows.mjs";

// The question as it is filed: with the mark, where the repository's tool reads it. A permission
// is no question, and is left as it is.
export function filed(root, row) {
  if (row?.kind === "permission") return row;
  const predates = toolPredates(root, {
    file: "waiting.mjs",
    word: "filedMark",
    part: "the mark of a filed question",
    what: "question",
  });
  return predates ? row : { ...row, filed: filedMark(row) };
}
