// The owner's answer as decide --answers leaves it since plugin 0.131.0 (spec 0031): the words at
// their place (a question's file, a row of the decision ledger), and a file of design/answers/ with
// the plugin's mark that holds the same words. A test of the wall that writes an answer straight
// into its place writes this file beside it, so that the gate reads the answer as one that came
// through the channel; a test of the channel itself writes neither by hand.
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { answersMark, hashOf } from "../../templates/tools/design-assembly/answers.mjs";
import { filedMark } from "../../templates/tools/design-assembly/waiting.mjs";

const FOLDER = "design/answers";
const ANSWER = { keep: "keep", refuse: "refuse", value: "other", taken: "keep", refused: "refuse" };

// Writes one file of answers, of the person `by` on the day `on`, numbered after the files of that
// day the folder has, with the plugin's mark. Gives the file written.
export function answered(dir, { by, on, entries }) {
  const folder = path.join(dir, FOLDER);
  mkdirSync(folder, { recursive: true });
  const taken = readdirSync(folder)
    .map((name) => new RegExp(`^${on}-(\\d+)\\.json$`).exec(name))
    .filter(Boolean)
    .map((found) => Number(found[1]));
  const n = taken.length === 0 ? 1 : Math.max(...taken) + 1;
  const data = { n, by, on, entries };
  const file = `${FOLDER}/${on}-${n}.json`;
  writeFileSync(
    path.join(dir, file),
    `${JSON.stringify({ ...data, mark: answersMark(data) }, null, 2)}\n`,
  );
  return file;
}

// The entry of a file of answers for a row of the decision ledger the owner kept, refused or
// answered in words: what it is about is the row but its note.
export const decisionEntry = (row, answer, said = null) => {
  const about = Object.fromEntries(Object.entries(row).filter(([key]) => key !== "note"));
  return { where: `decision:${row.id}`, of: hashOf(about), answer, said };
};

// Writes the file of answers for the answered questions `rows` (each as its file holds it), one file
// per person and day. Gives the files written.
export function throughChannel(dir, rows) {
  const groups = new Map();
  for (const row of rows.filter((one) => one?.answer !== undefined && one.kind !== "chosen")) {
    if (typeof row.on !== "string") throw new Error(`${row.id}: an answer carries its day`);
    const key = `${row.by ?? "the owner"}\u0000${row.on}`;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return [...groups].map(([key, group]) => {
    const [by, on] = key.split("\u0000");
    const entries = group.map((row) => ({
      where: `waiting:${row.id}`,
      of: filedMark(row),
      answer: ANSWER[row.answer] ?? "other",
      said: row.said ?? null,
    }));
    return answered(dir, { by, on, entries });
  });
}
