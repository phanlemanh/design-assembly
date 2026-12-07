// The owner's answer in the note of a row of the decision ledger: how the decision sheet writes it
// there, and what the guide keeps of it when it writes the row again (item 28.3, limit
// decide-guide-rewrites-an-answered-row). The guide derives its rows from the blueprint on every
// run; where it would write again the very row the owner answered, the note stays as the answer
// left it, byte for byte. The name, the day and the words stay, a refusal does not come back as a
// question, and the gate reads the word it read before: it holds a word by what its row says, the
// note before the owner's mark included (answers.mjs), so a note kept whole is the same word.
import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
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

// What the guide says of where a proposal came from, which it leaves out of a row the blueprint
// lists as confirmed.
const ORIGIN = /^(?:proposed by the guide|read from the repository)(?:\. The check: |; |$)/;
const SAME_ROW = ["layer", "kind", "source"];

// The note the ledger holds for a row the guide writes again, where it is the owner's answer to
// that very row; null where the guide's own row stands:
//   - the row names another layer, kind or source, or the guide writes other words than the owner
//     answered: the answer was about another thing, and the row is asked again;
//   - the guide's row carries an answer of its own, the one the blueprint holds (`change --to`);
//   - a refusal or the owner's own words on a row the guide no longer proposes.
// A row a family core marks is never the guide's own words, so the core's commands write it.
function keptNote(before, row) {
  const note = typeof before?.note === "string" ? before.note : "";
  const stamped = STAMP.exec(note);
  if (!stamped || UNCONFIRMED.test(note)) return null;
  if (SAME_ROW.some((key) => String(before[key] ?? "") !== String(row[key] ?? ""))) return null;
  const now = String(row.note ?? "");
  if (STAMP.test(now)) return null;
  const described = note.slice(0, stamped.index);
  const mark = note.slice(stamped.index).replace(/^; /, "");
  // Proposed again in the words the owner answered.
  if (UNCONFIRMED.test(now)) return answeredNote(now, mark) === note ? note : null;
  // Kept, and written now without the words of a proposal.
  return stamped[1] === "confirmed" && described.replace(ORIGIN, "") === now ? note : null;
}

// The rows the guide writes, each with what it keeps for the people who use the product (`serves`,
// by the row's id) and with the owner's answer where `ledgerBefore`, the ledger's text or null,
// holds one for it.
export function keepingAnswers(ledgerBefore, rows, serves = {}) {
  const before = new Map(
    (ledgerBefore === null ? [] : parseLedger(ledgerBefore)).map((row) => [String(row.id), row]),
  );
  return rows.map((row) => {
    const note = keptNote(before.get(String(row.id)), row);
    return {
      ...row,
      ...(note === null ? {} : { note }),
      ...(serves[row.id] ? { serves: serves[row.id] } : {}),
    };
  });
}
