// The allowance the recordings of older versions get for item 28.2 (plugin 0.131.0, spec 0031,
// mechanism 6): status says which layer holds the owner's answers and counts the questions to the
// owner outside the waiting list, two lines after a blank one, before the line of the tool; and
// with --json, the keys `answers` and `questions_outside`. `beforeAnswers` takes what status prints
// now and gives back what it printed before: those two lines and the blank line before them are
// taken out, and so are the two keys. Anything else that moved stays, so a recording still turns
// red on it.
const ANSWERS = /^answers: the (?:default|signed) layer/;
const QUESTIONS = /^questions outside the waiting list: /;

export function beforeAnswers(given) {
  if (typeof given !== "string") return given;
  if (given.trimStart().startsWith("{")) {
    try {
      const data = JSON.parse(given);
      if (data && typeof data === "object" && "answers" in data && "questions_outside" in data) {
        const { answers, questions_outside: questions, ...rest } = data;
        void answers;
        void questions;
        return `${JSON.stringify(rest, null, 2)}${given.endsWith("\n") ? "\n" : ""}`;
      }
    } catch {
      return given;
    }
    return given;
  }
  const lines = given.split("\n");
  const at = lines.findIndex((line) => ANSWERS.test(line) || QUESTIONS.test(line));
  if (at === -1) return given;
  let end = at;
  while (end < lines.length && (ANSWERS.test(lines[end]) || QUESTIONS.test(lines[end]))) end += 1;
  const start = at > 0 && lines[at - 1] === "" ? at - 1 : at;
  return [...lines.slice(0, start), ...lines.slice(end)].join("\n");
}
