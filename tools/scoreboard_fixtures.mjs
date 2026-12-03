// The books of the scoreboard of spec 0022 as the tests read them: the definition, the thresholds as
// they stand and as they stood before the owner settled them, and a verdict by its threshold. Shared by
// tools/scoreboard_test.mjs and tools/scoreboard_rules_test.mjs; not a test file itself.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const read = (name) =>
  JSON.parse(readFileSync(path.join(ROOT, "docs/scoreboard", name), "utf8"));
export const definition = () => read("definition.json");
export const realThresholds = () => read("thresholds.json");
// The thresholds as they stood before the owner settled them: the rules are tested from there, so
// they keep holding whatever the owner settles.
export const thresholds = () => {
  const book = realThresholds();
  book.thresholds = book.thresholds.map((t) => {
    const proposed = { ...t, status: "proposed" };
    delete proposed.settled;
    return proposed;
  });
  return book;
};
export const verdictOf = (verdicts, id) => verdicts.find((v) => v.id === id);
