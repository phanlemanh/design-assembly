// The owner's verdicts on lists of what was chosen alone, recorded beside the answers to questions
// of one call of the decision sheet (spec 0024, mechanism 3): taken apart from them and after them,
// on the files those leave. Also what the pictures of those lists need before anything is written
// (spec 0034): which lists rows used before the call, and the note for a row written with no
// pictures to carry.
import { lineWidth, renderJson } from "../templates/tools/design-assembly/json.mjs";
import { LEDGER } from "../templates/tools/design-assembly/ledger.mjs";
import { STAMP } from "../templates/tools/design-assembly/waiting.mjs";
import { toolPredates } from "./tool-knows.mjs";
import { listsPart, verdictsOf } from "./verdict.mjs";
import { noPicturesNote, shotsBeforeOf } from "./verdict-pictures.mjs";

// The verdicts and readings of a call, put where each list lives, after the answers `asked`
// recorded: the files, what changes in each, the sheet once written, and the verdicts. Throws,
// and nothing is written, where one cannot be taken.
export function listVerdicts(root, state, onLists, { by, on, asked, ledger }) {
  const predates = toolPredates(root, {
    file: "waiting.mjs",
    word: "CHOICE_VERDICTS",
    part: "the owner's verdict on a list of what was chosen alone",
    what: "list",
  });
  if (predates) throw new Error(`${predates}, then give the verdict again`);
  const judged = verdictsOf(root, state, onLists, {
    by,
    on,
    texts: { [LEDGER]: ledger },
    lineWidth: lineWidth(root),
    render: renderJson,
    // A tool copy older than the lane of proposals does not know the key `repeats` of a list.
    marksRepeats: !toolPredates(root, {
      file: "waiting.mjs",
      word: "PROPOSAL_KEYS",
      part: "a complaint repeated",
      what: "list",
    }),
  });
  const changes = { ...asked.changes };
  const notes = judged.moved
    .filter((item) => item.wrote)
    .map((item) => noPicturesNote(root, item))
    .filter(Boolean)
    .map(({ file, said }) => [file, [said]]);
  for (const [file, said] of [...Object.entries(judged.changes), ...notes]) {
    changes[file] = [...(changes[file] ?? []), ...said];
  }
  const written = judged.judgments.map((row) => ({
    id: row.id,
    source: "ledger",
    answer: "value",
    said: STAMP.exec(row.note)[4],
    by,
    on,
  }));
  return {
    files: { ...asked.files, ...judged.files },
    changes,
    after: {
      ...asked.after,
      answered: [...asked.after.answered, ...written],
      ...listsPart(judged.lists, state.shots),
    },
    verdicts: judged.moved,
    // The lists rows used before the call, for the pictures a replaced row leaves unused.
    shotsBefore: shotsBeforeOf(root),
  };
}
