// The rule of the choices of a list judged (spec 0024, mechanism 3; spec 0034, answers 2a and 3a):
// what the owner's verdict on a screen makes of each choice its builder declared, and when a list
// may say its verdict's row replaces an earlier one. The waiting list's reader (waiting.mjs) holds
// who gave the verdict, the day and the words; this file holds the marks. A list written before
// spec 0034 reads as it did: every mark it can hold is still one this rule takes.

// What a verdict makes of each choice: agreed where the owner saw it and took the screen, or praised
// it in words not taking the screen (the reading's `kept`); changed where the machine's reading of
// the owner's words touches it; and no verdict elsewhere on a screen not taken.
export const CHOICE_VERDICTS = ["agreed", "changed", "no-verdict"];

// The marks one choice may carry, by the list's verdict and whether the choice was kept off the
// sheet as quiet. Taken: agreed where the owner saw it, nothing where quiet, changed where words
// given with «nhận» touch it. Not taken: changed or no verdict, or agreed where the words praise it.
const MARKS = {
  taken: { shown: ["agreed", "changed"], quiet: [undefined, "changed"] },
  "not-taken": {
    shown: ["changed", "no-verdict", "agreed"],
    quiet: ["changed", "no-verdict", "agreed"],
  },
};

// Why the choices of a list judged are not marked as its verdict marks them, or null. `row.verdict`
// is one of the two verdicts; the caller has read it. A screen taken with a choice changed keeps the
// owner's words: no reading is taken without them.
export function choiceMarksProblem(row) {
  const allowed = MARKS[row.verdict];
  const choices = row.choices ?? [];
  const wrong = choices.findIndex(
    (entry) => !allowed[entry?.quiet ? "quiet" : "shown"].includes(entry?.verdict),
  );
  if (wrong !== -1) {
    return row.verdict === "taken"
      ? `choice ${wrong + 1}: a screen taken agrees every choice the owner saw and marks no quiet one, except a choice changed where the owner's words touch it`
      : `choice ${wrong + 1}: a screen not taken marks each choice changed, no-verdict, or agreed where the owner's words praise it`;
  }
  const changed = choices.some((entry) => entry?.verdict === "changed");
  if (row.verdict === "taken" && changed && !written(row.said)) {
    return "a screen taken with a choice changed keeps the owner's words";
  }
  return null;
}

// Why a list's `repeats` cannot be read, or null where it has none: the id of the row an earlier
// verdict wrote that this verdict's words replace, on a list judged with the owner's words (spec
// 0029; spec 0034, answer 3a).
export function repeatsProblem(row) {
  if (row.repeats === undefined) return null;
  return written(row.repeats) && row.verdict !== undefined && written(row.said)
    ? null
    : "repeats names the row an earlier verdict wrote, on a list judged with the owner's words";
}

const written = (value) => typeof value === "string" && value.trim() !== "";
