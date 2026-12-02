// A question queued the way the plugin's own commands queue theirs, through queue.mjs, and not
// through the builder's `decide --ask`, which since spec 0024 refuses a question that is easy to
// undo. For tests whose subject is the waiting list, not the builder's rule of what it asks.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Refusal } from "../../scripts/command.mjs";
import { askAll } from "../../scripts/queue.mjs";

// `ask` as queue.mjs takes it: question, recommendation, basis, hard_to_undo, item, id, replaces.
// The answer reads like a run of decide: status 1 and the question's file where it was written,
// status 2 and the refusal on stderr where it was not, and then nothing is written.
export function queueQuestion(target, ask, { on } = {}) {
  let made;
  try {
    made = askAll(target, [ask], { on, who: "the test" });
  } catch (error) {
    if (error instanceof Refusal) return { status: 2, stdout: "", stderr: `${error.message}\n` };
    throw error;
  }
  for (const [file, content] of Object.entries(made.files)) {
    mkdirSync(path.dirname(path.join(target, file)), { recursive: true });
    writeFileSync(path.join(target, file), content);
  }
  return { status: 1, stdout: JSON.stringify(made.queued[0]), stderr: "", queued: made.queued[0] };
}
