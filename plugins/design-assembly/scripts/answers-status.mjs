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

import {
  ANSWERS_FOLDER,
  channelCounts,
  diskReader,
  ownerWords,
} from "../templates/tools/design-assembly/answers.mjs";
import { readLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { ownerKeysOnMain } from "../templates/tools/design-assembly/owner-calls.mjs";
import {
  answerSignature,
  asksTouch,
  fingerprintOf,
  kindOf,
  OWNER_KEYS,
  readOwnerKeys,
  SIG,
  sshKeygen,
} from "../templates/tools/design-assembly/signatures.mjs";
import { placeOf, standingQuestions } from "../templates/tools/design-assembly/questions.mjs";
import { STAMP } from "../templates/tools/design-assembly/waiting.mjs";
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
// gate this repository runs may say anything of the answers. The layer is the gate's: signed where
// the main branch the gate compares with holds the owner's keys, whatever this branch holds (the
// review of PR 310).
export function answersState(root, tool) {
  const refused = notCarriedOut(root);
  const counts = {
    ...channelCounts(root),
    ...(refused.length ? { not_carried_out: refused } : {}),
  };
  const changed = tool?.copy != null && tool.copy !== tool.installed?.tree && !releaseOf(tool.copy);
  if (ownerKeysOnMain(root).main === null) {
    return { layer: "default", ...counts, tool_changed: changed };
  }
  const ssh = sshKeygen();
  return { layer: "signed", ...counts, tool_changed: changed, ssh: ssh.ok ? null : ssh.why };
}

// The rows of the decision ledger whose proposal the owner refused, or answered in words of their
// own, and that no command carried out (limit decide-records-a-refusal-and-changes-nothing): the
// repository holds the value still, where the row's source names it, and the audit counts the row
// as answered. A row whose note is the answer alone proposed no value (a proposal to go against a
// rule, taken or refused), and is not one of these.
function notCarriedOut(root) {
  let ledger;
  try {
    ledger = readLedger(root) ?? [];
  } catch {
    return [];
  }
  const rows = new Map(ledger.map((row) => [`decision:${row.id}`, row]));
  return [...ownerWords(diskReader(root)).values()].flatMap(({ where, answer, said, by, on }) => {
    const row = rows.get(where);
    const kept = answer === "keep" || (answer === "other" && said === null);
    if (!row || kept || !(STAMP.exec(String(row.note ?? ""))?.index > 0)) return [];
    return [{ id: String(row.id), answer, said, by, on, source: String(row.source ?? "") }];
  });
}

const readText = (root, file) => {
  const full = path.join(root, file);
  return existsSync(full) && statSync(full).isFile() ? readFileSync(full, "utf8") : null;
};

// Whether a file of answers on disk carries a signature the gate takes, by the owner's keys on the
// main branch: the signature as read, or null.
function checkedSignature(root, name, keysText) {
  const file = `${ANSWERS_FOLDER}/${name}`;
  const text = readText(root, file);
  const signature = readText(root, `${file}${SIG}`);
  if (text === null || signature === null) return null;
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  const checked = answerSignature({ file, text, data, signature, keysText });
  return checked.why === null ? checked : null;
}

// The owner's keys, only where the main branch the gate compares with holds them: each key's name,
// type and fingerprint, whether it asks for a touch (true for a security key; null where the plugin
// cannot tell), and of the files of answers on disk, how many carry a signature that checks over
// the file by one of these keys, as the gate checks it, and how many of those a security key made
// without a touch.
export function ownerKeyState(root) {
  const text = ownerKeysOnMain(root).main;
  if (text === null) return null;
  const { people } = readOwnerKeys(text);
  const folder = path.join(root, ANSWERS_FOLDER);
  const signatures =
    existsSync(folder) && statSync(folder).isDirectory()
      ? readdirSync(folder)
          .filter((name) => name.endsWith(".json"))
          .map((name) => checkedSignature(root, name, text))
          .filter(Boolean)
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
  if (answers?.not_carried_out) {
    const rows = answers.not_carried_out.map(
      (row) =>
        `${row.id} (${row.answer === "refuse" ? "refused" : "answered"} by ${row.by} on ${row.on}${row.said ? `: ${row.said}` : ""}; the row names ${row.source})`,
    );
    lines.push(
      `answers not carried out: ${rows.join(", ")}; no command changed the value, and the audit counts each row as answered. A choice of the blueprint changes with /design-assembly:change ID --to VALUE, which asks the owner once more (limit decide-records-a-refusal-and-changes-nothing)`,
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
