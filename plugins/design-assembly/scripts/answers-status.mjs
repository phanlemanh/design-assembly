// What the status says of the owner's answers and of the questions to the owner (spec 0031,
// mechanism 6): which layer holds the answers, how many came through the channel and how many stand
// from before it, and the questions the four places of the gate hold outside the waiting list. It
// says the truth of the default layer: an agent that runs decide itself still records words in the
// owner's name. The line of the owner's key belongs to the signed layer, which a later version
// lays; a repository with no key has none.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { channelCounts } from "../templates/tools/design-assembly/answers.mjs";
import { placeOf, standingQuestions } from "../templates/tools/design-assembly/questions.mjs";
import { releaseOf } from "./stamp.mjs";

// The default layer, as the status says it.
export const DEFAULT_LAYER =
  "the default layer: an answer written through decide is taken, whoever ran it";
// How many commits the count of questions reads, newest first.
const COMMITS_READ = 5000;
// What the count of questions does not read.
export const NOT_READ = "pull requests, conversations, docs/ and other wiki pages are not read";

// The layer, the counts and, where the repository's copy of the tool is no release's tool, that the
// gate this repository runs may say anything of the answers.
export function answersState(root, tool) {
  const counts = channelCounts(root);
  const changed = tool?.copy != null && tool.copy !== tool.installed?.tree && !releaseOf(tool.copy);
  return { layer: "default", ...counts, tool_changed: changed };
}

const git = (root, args) =>
  spawnSync("git", ["-C", root, ...args], { encoding: "utf8", maxBuffer: 1 << 30 });

// The questions to the owner a repository holds in the four places, never red: the pages and the
// comments of the files git keeps, and the messages of its last commits.
export function questionsState(root) {
  const listed = git(root, ["ls-files", "-z"]);
  if (listed.status !== 0) return { count: 0, read: false };
  const files = {};
  for (const file of listed.stdout.split("\0").filter(Boolean)) {
    if (placeOf(file) === null) continue;
    const full = path.join(root, file);
    if (!existsSync(full) || !statSync(full).isFile()) continue;
    files[file] = readFileSync(full, "utf8");
  }
  const logged = git(root, ["log", `-n${COMMITS_READ}`, "--format=%H%x00%B%x01"]);
  const commits =
    logged.status !== 0
      ? []
      : logged.stdout
          .split("\x01")
          .map((entry) => entry.replace(/^\n+/, ""))
          .filter((entry) => entry.includes("\0"))
          .map((entry) => {
            const [commit, message] = entry.split("\0");
            return { commit, message };
          });
  const found = standingQuestions(files, commits);
  return {
    count: found.length,
    read: true,
    places: found
      .slice(0, 5)
      .map((item) =>
        item.file ? `${item.file}:${item.line}` : `commit ${String(item.commit).slice(0, 9)}`,
      ),
  };
}

// The lines of the report.
export function answersLines(answers, questions) {
  const lines = [];
  if (answers) {
    lines.push(
      `answers: ${DEFAULT_LAYER}; ${answers.answered} answered through design/answers/, ${answers.before} word(s) of the owner from before the channel${answers.tool_changed ? "; the copy of the tool here is no release's tool, so the gate it runs may say anything of the answers" : ""}`,
    );
  }
  if (questions) {
    lines.push(
      questions.read
        ? `questions outside the waiting list: ${questions.count} in wiki/entities/, CONTEXT.md, comments of code and commit messages${questions.places?.length ? ` (${questions.places.join(", ")}${questions.count > questions.places.length ? ", …" : ""})` : ""}; ${NOT_READ}`
        : `questions outside the waiting list: not counted, outside git; ${NOT_READ}`,
    );
  }
  return lines;
}
