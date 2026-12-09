// The owner's answer in the note of a row of the decision ledger: how the decision sheet writes it
// there, and what the guide keeps of it when it writes the row again (item 28.3, limit
// decide-guide-rewrites-an-answered-row; decision 0191). The guide derives its rows from the
// blueprint on every run. It carries the owner's answer onto the row it writes, the note byte for
// byte, only where both hold:
//   1. an answer of the owner holds the words, as the gate reads them (branchAnswers): a file of
//      design/answers/, or the same words on the main branch where this branch left it, which
//      decision 0186 takes as they are; words written by hand on a branch are not carried;
//   2. the row the guide writes says the very thing the owner answered: the same layer, kind and
//      source, the same words before the owner's mark, and the same value. A row whose source is
//      the blueprint alone does not say its value, so the sheet writes the choice and its value in
//      the note when the owner answers (`about <key> <value>`), and the answer is carried only onto
//      that value.
// Anything else is the guide's own row, as before: proposed and asked again, or with no name on it.
import {
  BLUEPRINT,
  diskReader,
  judgeAnswers,
} from "../templates/tools/design-assembly/answers.mjs";
import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { branchAnswers, ownerKeysOnMain } from "../templates/tools/design-assembly/owner-calls.mjs";
import { STAMP, UNCONFIRMED } from "../templates/tools/design-assembly/waiting.mjs";

// The note of a row with the clause that says nobody confirmed it taken out, and the answer put
// last. Whatever else the note says is kept.
export function answeredNote(note, stamp) {
  const parts = note.split(/(; |\. )/);
  for (let index = 0; index < parts.length; index += 2) {
    if (!UNCONFIRMED.test(parts[index])) continue;
    // The clause goes with the separator before it, or the one after it when it comes first.
    parts.splice(index === 0 ? 0 : index - 1, 2);
    index -= 2;
  }
  const rest = parts.join("").trim();
  return rest === "" ? stamp : `${rest}; ${stamp}`;
}

// What a row whose source is the blueprint alone is about: the choice its id names and the value
// the blueprint holds for it now, as a note says it. Null where the row says its value itself (in
// its source, or in its id as the row of a principle does); false where a note cannot hold the
// value, so no answer to the row is carried.
export function valueSaid(blueprint, row) {
  if (String(row?.source ?? "") !== BLUEPRINT) return null;
  const key = String(row.id).replaceAll("-", "_");
  const layer = Object.values(blueprint?.layers ?? {}).find((item) => item?.choice?.[key] != null);
  if (!layer) return null;
  const value = layer.choice[key];
  return typeof value === "string" && !/["\\]/.test(value) ? `about ${key} ${value}` : false;
}
// A note with what its row is about said last, in place of what it said of it before.
const ABOUT = /(?:^|; )about \S+ .*$/;
export function stating(note, said) {
  if (!said) return note;
  const rest = note.replace(ABOUT, "");
  return rest === "" ? said : `${rest}; ${said}`;
}

// Whether the owner's words on a row of the decision ledger at `root` stand, by the row's id, as
// the gate reads them; outside git, or before the first commit, against the files of answers alone.
export function standing(root) {
  let unheld = null;
  const nothing = { read: () => null, names: () => [] };
  const judged = () =>
    branchAnswers(root) ??
    judgeAnswers({ base: nothing, now: diskReader(root), keys: ownerKeysOnMain(root).main });
  return (id) => !(unheld ??= judged().unmatched).includes(`decision:${id}`);
}

// What the guide says of where a proposal came from, which it leaves out of a row the blueprint
// lists as confirmed.
const ORIGIN = /^(?:proposed by the guide|read from the repository)(?:\. The check: |; |$)/;
const SAME_ROW = ["layer", "kind", "source"];

// The note the ledger holds for a row the guide writes again, where the row says the very thing
// the owner answered (`said` as valueSaid gives it); null where the guide's own row stands:
//   - the row names another layer, kind, source or value, or the guide writes other words than the
//     owner answered: the answer was about another thing, and the row is asked again;
//   - the guide's row carries an answer of its own, the one the blueprint holds (`change --to`);
//   - a refusal or the owner's own words on a row the guide no longer proposes.
// A row a family core marks is never the guide's own words, so the core's commands write it.
function keptNote(before, row, said) {
  const note = typeof before?.note === "string" ? before.note : "";
  const stamped = STAMP.exec(note);
  if (!stamped || UNCONFIRMED.test(note) || said === false) return null;
  if (SAME_ROW.some((key) => String(before[key] ?? "") !== String(row[key] ?? ""))) return null;
  if (STAMP.test(String(row.note ?? ""))) return carriedNote(note, stamped, row, said);
  const now = stating(String(row.note ?? ""), said);
  const described = note.slice(0, stamped.index);
  const mark = note.slice(stamped.index).replace(/^; /, "");
  // Proposed again in the words the owner answered.
  if (UNCONFIRMED.test(now)) return answeredNote(now, mark) === note ? note : null;
  // Kept, and written now without the words of a proposal.
  return stamped[1] === "confirmed" && described.replace(ORIGIN, "") === now ? note : null;
}

// A value the owner answered on the sheet, which decide carried out into the blueprint (spec 0033,
// M11): the guide's row says who answered it, from the blueprint, and nothing more, so the note the
// ledger holds stands where it is that very answer: by the same person on the same day, in words
// that are the value, and about the value the blueprint holds now. Else the guide's own row stands.
function carriedNote(note, stamped, row, said) {
  const own = STAMP.exec(String(row.note ?? ""));
  if (!own || own.index !== 0 || own[4] !== undefined || stamped[1] !== "answered" || !said) {
    return null;
  }
  const value = said.slice(said.indexOf(" ", "about ".length) + 1).toLowerCase();
  const same = own[2] === stamped[2] && own[3] === stamped[3];
  const words =
    String(stamped[4] ?? "")
      .trim()
      .toLowerCase() === value;
  return same && words && note.slice(0, stamped.index).endsWith(said) ? note : null;
}

// The rows the guide writes, each with what it keeps for the people who use the product (`serves`,
// by the row's id) and with the owner's answer where `ledgerBefore`, the ledger's text or null,
// holds one for it that `stands(id)` says an answer of the owner holds (see standing).
export function keepingAnswers(ledgerBefore, rows, serves, blueprint, stands) {
  const before = new Map(
    (ledgerBefore === null ? [] : parseLedger(ledgerBefore)).map((row) => [String(row.id), row]),
  );
  return rows.map((row) => {
    const kept = keptNote(before.get(String(row.id)), row, valueSaid(blueprint, row));
    const note = kept !== null && stands(String(row.id)) ? kept : null;
    return {
      ...row,
      ...(note === null ? {} : { note }),
      ...(serves?.[row.id] ? { serves: serves[row.id] } : {}),
    };
  });
}
