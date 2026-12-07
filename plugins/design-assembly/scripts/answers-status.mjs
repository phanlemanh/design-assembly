// What the status says of the owner's answers and of the questions to the owner (spec 0031,
// mechanism 6): which layer holds the answers, how many came through the channel and how many stand
// from before it, and the questions the four places of the gate hold outside the waiting list. It
// says the truth of each layer: on the default layer an agent that runs decide itself still records
// words in the owner's name; on the signed layer the line of the owner's key says what kind of key
// signs, and whether the plugin can tell that it asks for a touch. A repository with no key has no
// such line.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { ANSWERS_FOLDER, channelCounts } from "../templates/tools/design-assembly/answers.mjs";
import {
  asksTouch,
  fingerprintOf,
  kindOf,
  OWNER_KEYS,
  readOwnerKeys,
  readSignature,
  SIG,
  sshKeygen,
} from "../templates/tools/design-assembly/signatures.mjs";
import { placeOf, standingQuestions } from "../templates/tools/design-assembly/questions.mjs";
import { releaseOf } from "./stamp.mjs";

// The default layer, as the status says it.
export const DEFAULT_LAYER =
  "the default layer: an answer written through decide is taken, whoever ran it";
// The signed layer, as the status says it.
export const SIGNED_LAYER = `signed: an answer is taken only with a signature of a key ${OWNER_KEYS} holds on the main branch`;
// How many commits the count of questions reads, newest first.
const COMMITS_READ = 5000;
// What the count of questions does not read.
export const NOT_READ = "pull requests, conversations, docs/ and other wiki pages are not read";

// The layer, the counts and, where the repository's copy of the tool is no release's tool, that the
// gate this repository runs may say anything of the answers.
export function answersState(root, tool) {
  const counts = channelCounts(root);
  const changed = tool?.copy != null && tool.copy !== tool.installed?.tree && !releaseOf(tool.copy);
  if (readText(root, OWNER_KEYS) === null) {
    return { layer: "default", ...counts, tool_changed: changed };
  }
  const ssh = sshKeygen();
  return { layer: "signed", ...counts, tool_changed: changed, ssh: ssh.ok ? null : ssh.why };
}

const readText = (root, file) => {
  const full = path.join(root, file);
  return existsSync(full) && statSync(full).isFile() ? readFileSync(full, "utf8") : null;
};

// The owner's keys, only where the repository holds them: each key's name, type and fingerprint,
// whether it asks for a touch (true for a security key; null where the plugin cannot tell), and of
// the files of answers on disk, how many carry a signature of one of these keys and how many of
// those a security key made without a touch.
export function ownerKeyState(root) {
  const text = readText(root, OWNER_KEYS);
  if (text === null) return null;
  const { people } = readOwnerKeys(text);
  const folder = path.join(root, ANSWERS_FOLDER);
  const signatures =
    existsSync(folder) && statSync(folder).isDirectory()
      ? readdirSync(folder)
          .filter((name) => name.endsWith(`.json${SIG}`))
          .map((name) => readSignature(readFileSync(path.join(folder, name), "utf8")))
          .filter(
            (read) =>
              read && people.some((person) => person.type === read.type && person.key === read.key),
          )
      : [];
  return {
    keys: people.map((person) => ({
      name: person.name,
      type: person.type,
      fingerprint: fingerprintOf(person.key),
      touch: asksTouch(person.type) ? true : null,
    })),
    answers_signed: signatures.length,
    without_touch: signatures.filter((read) => read.touched === false).length,
  };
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
export function answersLines(answers, questions, ownerKey = null) {
  const lines = [];
  if (answers) {
    const signed = answers.layer === "signed";
    lines.push(
      `answers: ${signed ? SIGNED_LAYER : DEFAULT_LAYER}; ${answers.answered} answered through design/answers/, ${answers.before} word(s) of the owner from before the channel${signed && answers.ssh ? `; ${answers.ssh}, so the signatures cannot be checked here: the signed layer needs ssh-keygen of OpenSSH 8.2 or later` : ""}${answers.tool_changed ? "; the copy of the tool here is no release's tool, so the gate it runs may say anything of the answers" : ""}`,
    );
  }
  for (const key of ownerKey?.keys ?? []) {
    lines.push(
      `owner key: ${key.name}, ${kindOf(key.type)} ${key.fingerprint}${touchSaid(key, ownerKey)}`,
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

// What the line of a key says of the touch.
function touchSaid(key, ownerKey) {
  if (key.touch !== true) return "; the plugin cannot tell whether the key asks for a touch";
  const count = ownerKey.without_touch;
  if (count === 0) return ": a key that asks for a touch; every answer was signed with a touch";
  return `: a key that asks for a touch; ${count} answer${count === 1 ? " was" : "s were"} signed without a touch, and the gate takes none of them`;
}
