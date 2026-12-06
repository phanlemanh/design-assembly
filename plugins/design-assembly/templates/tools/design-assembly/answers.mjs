// The owner's answers channel (spec 0031, mechanisms 1 and 2; the default layer). The owner's words
// reach the ledgers through two commands only, decide --answers and structure-record --said, and
// each time the owner answers, the command writes one file of design/answers/:
//
//   design/answers/<day>-<n>.json   { n, by, on, entries: [{ where, of, answer, said }], mark }
//
// `where` is the place the words go: decision:<id> (the note of a row of the decision ledger),
// waiting:<id> (the answer of a question of the waiting list), structure:<entity>/<task> (the
// decided of a row of the structure ledger), escape:<day> <first words> (an acceptance in the
// record of escapes) or blueprint:<key> (who answered a choice of the blueprint). `of` is a hash of
// what was answered: the question's words as filed, or the row's keys but the words. `answer` is
// keep, refuse or other, and `said` the owner's words as said. `mark` is a hash of the other keys'
// values with a fixed word, as the mark of what decide files to the waiting list: anyone who reads
// the code can compute it, so it catches words written by hand and a file changed after, never a
// builder who computes it. A file is never changed: answering again writes a new one. For each
// place, only the newest entry (by `on`, then `n`) is the answer.
//
// The gate reads it on what a branch adds (the decision sheet's check): every word of the owner a
// branch adds or changes at the five places must match the newest entry for that place, in a file
// with its mark: the same `of`, day and words, and the same person where the place names one.
// Words the main branch already has are taken as they are, and never asked again (the machine's
// choice M4). The wall, the record of escapes and the structure ledger read only words that match.
// What the default layer does not hold: an agent that runs decide itself, in the owner's name, or
// that computes the mark. The signed layer (a later version) is where a repository holds more.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { coreMarkOf, PINNED_CORE } from "./contract.mjs";
import { firstWords, readSlips, SLIPS_FILE } from "./governance.mjs";
import { LEDGER, parseLedger } from "./ledger.mjs";
import { STRUCTURE_FOLDER, STRUCTURE_LEDGER, structureOfText } from "./screen-ledger.mjs";
import { filedMark, isDay, STAMP, UNCONFIRMED, WAITING_FOLDER, WAITING_LIST } from "./waiting.mjs";

export const ANSWERS_FOLDER = "design/answers";
export const BLUEPRINT = "design/blueprint.json";
export const ANSWER_KINDS = ["keep", "refuse", "other"];
export const PLACES = ["decision", "waiting", "structure", "escape", "blueprint"];
// `repo` is the signed layer's: the code of the repository its owner's keys name.
const FILE_KEYS = ["n", "by", "on", "entries", "mark", "repo"];
const ENTRY_KEYS = ["where", "of", "answer", "said"];
const NAME = /^(\d{4}-\d{2}-\d{2})-(\d+)\.json$/;
const HASH = /^[0-9a-f]{16}$/;
const WHERE = new RegExp(`^(${PLACES.join("|")}):\\S`);
const WORD = "design-assembly: the owner's answers, as a command of the plugin wrote them";

// A value with its keys in order and the empty ones left out, so that a hash does not hang on how
// a file is laid out, or on a key written as null.
const canonical = (value) => {
  if (Array.isArray(value)) return value.map(canonical);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .filter((key) => value[key] !== undefined && value[key] !== null)
      .map((key) => [key, canonical(value[key])]),
  );
};
const sha = (text) => createHash("sha256").update(text).digest("hex").slice(0, 16);
// The hash of what an answer is about.
export const hashOf = (value) => sha(JSON.stringify(canonical(value ?? null)) ?? "null");
// The mark of a file of answers: its keys but the mark, with the fixed word.
export const answersMark = (data) =>
  sha(
    `${JSON.stringify(
      canonical({
        n: data?.n,
        by: data?.by,
        on: data?.on,
        entries: data?.entries,
        repo: data?.repo,
      }),
    )}\n${WORD}`,
  );
const VERB_ANSWER = { confirmed: "keep", refused: "refuse", answered: "other" };
// A proposal is taken or refused (spec 0029); a question kept, refused or answered in words.
const LIST_ANSWER = {
  keep: "keep",
  refuse: "refuse",
  value: "other",
  taken: "keep",
  refused: "refuse",
};

// ---- the words of the owner at the five places ---------------------------------------------------

// The words of the structure ledger's decided: «the words as said», then the day.
const DECIDED = /^«([^«»]*[^«»\s][^«»]*)», (\d{4}-\d{2}-\d{2})$/;
const ACCEPTED = /`accepted:([^`\s]*)`\s*«([^«»]*)»/g;
const parsed = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};
const without = (row, key) => Object.fromEntries(Object.entries(row).filter(([k]) => k !== key));

// The answers of the family core a repository pinned, by id, read through the pin: a copy whose
// answers are not the bytes the pin holds gives none.
const CORE_ANSWERS = "answers.json";
function coreAnswers(read) {
  const source = parsed(read(PINNED_CORE.file) ?? "null");
  const pinned = Array.isArray(source?.pin?.files)
    ? source.pin.files.find((entry) => entry?.file === CORE_ANSWERS)
    : null;
  if (!pinned || typeof source.snapshot !== "string") return new Map();
  const text = read(path.posix.join(source.snapshot, CORE_ANSWERS));
  if (text === null || createHash("sha256").update(text).digest("hex") !== pinned.sha256) {
    return new Map();
  }
  const answers = parsed(text)?.answers;
  return new Map((Array.isArray(answers) ? answers : []).map((item) => [String(item?.id), item]));
}

// Whether the words of a row of the decision ledger are a copy of a word that lives elsewhere, and
// is read there: a row the guide writes from the blueprint says who answered it there; a row a
// family core marks says who answered it in the core (the family's owner, for an answer inherited)
// or who gave the reason to keep or change it, which the mark itself carries; a row of a family
// left keeps that mark in its note. Gives "blueprint",
// "core" (the core holds the same person and day), or null.
function copyOf(row, stamped, core) {
  if (stamped[1] !== "answered" || stamped[4] !== undefined) return null;
  const marked = coreMarkOf(row.note);
  if (marked.mark) {
    const held = marked.mark === "inherited" ? core().get(String(row.id)) : marked;
    return held?.by === stamped[2] && held?.on === stamped[3] ? "core" : null;
  }
  // A repository that left its family keeps the family's words as its own, the mark it carried
  // named in the note: the core is gone, and core --leave wrote the row.
  if (marked.left) return "core";
  return String(row.source ?? "").includes("blueprint") ? "blueprint" : null;
}

// Each word of the owner a repository holds at the five places, by its place. `read(file)` gives a
// file's text or null; `names(folder)` the names of the files directly in a folder. A file that
// cannot be read is another check's to say, and holds no words here.
export function ownerWords({ read, names }) {
  const words = new Map();
  const put = (word) => words.set(word.where, word);
  // The decision ledger: the note of a row a person answered on the sheet.
  let rows;
  try {
    rows = parseLedger(read(LEDGER) ?? "");
  } catch {
    rows = [];
  }
  let pinned = null;
  const core = () => (pinned ??= coreAnswers(read));
  for (const row of rows) {
    const note = String(row?.note ?? "");
    const stamped = STAMP.exec(note);
    if (!stamped || UNCONFIRMED.test(note)) continue;
    put({
      where: `decision:${row.id}`,
      file: LEDGER,
      of: hashOf(without(row, "note")),
      answer: VERB_ANSWER[stamped[1]],
      said: stamped[4] ?? null,
      by: stamped[2],
      on: stamped[3],
      copy: copyOf(row, stamped, core),
    });
  }
  // The waiting list: a question's answer, in either shape.
  const listed = names(WAITING_FOLDER)
    .filter((name) => name.endsWith(".json"))
    .map((name) => [`${WAITING_FOLDER}/${name}`, parsed(read(`${WAITING_FOLDER}/${name}`))]);
  const shared = parsed(read(WAITING_LIST) ?? "null");
  for (const row of Array.isArray(shared?.rows) ? shared.rows : [])
    listed.push([WAITING_LIST, row]);
  for (const [file, row] of listed) {
    if (!row || typeof row !== "object" || row.kind === "chosen" || row.answer === undefined) {
      continue;
    }
    put({
      where: `waiting:${row.id}`,
      file,
      of: filedMark(row),
      answer: LIST_ANSWER[row.answer] ?? "other",
      said: row.said ?? null,
      by: row.by ?? null,
      on: row.on ?? null,
    });
  }
  // The record of escapes: the owner's acceptance not to hold a fault.
  for (const cells of readSlips(read(SLIPS_FILE))) {
    const [date = "", what = "", layer = ""] = cells;
    const last = cells.length > 3 ? cells.at(-1) : "";
    for (const [, day, said] of last.matchAll(ACCEPTED)) {
      put({
        where: `escape:${date} ${firstWords(what)}`,
        file: SLIPS_FILE,
        of: hashOf([date, what, layer]),
        answer: "keep",
        said,
        by: null,
        on: day,
      });
    }
  }
  // The structure ledger: the owner's words at the scope gate, in one file or a folder.
  const structureFiles = [
    STRUCTURE_LEDGER,
    ...names(STRUCTURE_FOLDER)
      .filter((name) => name.endsWith(".yaml"))
      .map((name) => `${STRUCTURE_FOLDER}/${name}`),
  ];
  for (const file of structureFiles) {
    const text = read(file);
    if (text === null) continue;
    let read2;
    try {
      read2 = structureOfText(text, file).rows;
    } catch {
      continue;
    }
    for (const row of read2) {
      const found = DECIDED.exec(String(row?.decided ?? ""));
      if (!found) continue;
      put({
        where: `structure:${row.entity}/${row.task}`,
        file,
        of: hashOf(without(row, "decided")),
        answer: "keep",
        said: found[1],
        by: null,
        on: found[2],
      });
    }
  }
  // The blueprint: who answered a choice, layer by layer.
  const blueprint = parsed(read(BLUEPRINT) ?? "null");
  for (const layer of Object.values(blueprint?.layers ?? {})) {
    for (const [key, said] of Object.entries(layer?.answered ?? {})) {
      if (!said || typeof said !== "object") continue;
      put({
        where: `blueprint:${key}`,
        file: BLUEPRINT,
        of: hashOf(layer?.choice?.[key] ?? null),
        answer: "keep",
        said: null,
        by: said.by ?? null,
        on: said.on ?? null,
      });
    }
  }
  return words;
}

// The same words, as a person said them: the answer, the words, who and when.
const sameWords = (one, other) =>
  Boolean(other) &&
  one.answer === other.answer &&
  (one.said ?? null) === (other.said ?? null) &&
  (one.by ?? null) === (other.by ?? null) &&
  (one.on ?? null) === (other.on ?? null);

// The words of `after` that are not in `before`, or not the same there: what a branch, or a call of
// a command, adds or changes.
export const changedWords = (before, after) =>
  [...after.values()].filter((word) => !sameWords(word, before.get(word.where)));

// ---- the files of the channel --------------------------------------------------------------------

// One file of the channel as data, with every way it cannot be taken. `mark` false reads a file the
// main branch already has, whose mark is not judged again.
export function readAnswersFile(name, text, { mark = true } = {}) {
  const file = `${ANSWERS_FOLDER}/${name}`;
  const problems = [];
  const named = NAME.exec(name);
  const data = parsed(text);
  if (!named) problems.push(`${file}: a file of answers is named <day>-<n>.json`);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { name, file, data: null, problems: [...problems, `${file} is not a JSON object`] };
  }
  for (const key of Object.keys(data)) {
    if (!FILE_KEYS.includes(key)) problems.push(`${file}: unknown key '${key}'`);
  }
  if (!Number.isInteger(data.n) || data.n < 1) problems.push(`${file}: n is a whole number from 1`);
  if (typeof data.by !== "string" || data.by.trim() === "")
    problems.push(`${file}: by names who answered`);
  if (!isDay(data.on)) problems.push(`${file}: on is the day, written YYYY-MM-DD`);
  if (named && (named[1] !== data.on || Number(named[2]) !== data.n)) {
    problems.push(
      `${file}: its name says ${named[1]}, number ${named[2]}, and it holds ${data.on}, number ${data.n}`,
    );
  }
  const entries = Array.isArray(data.entries) ? data.entries : [];
  if (entries.length === 0) problems.push(`${file}: entries lists what was answered, at least one`);
  entries.forEach((entry, index) => {
    const at = `${file}, entry ${index + 1}`;
    for (const key of Object.keys(entry ?? {})) {
      if (!ENTRY_KEYS.includes(key)) problems.push(`${at}: unknown key '${key}'`);
    }
    if (!WHERE.test(String(entry?.where ?? ""))) {
      problems.push(`${at}: where is one of ${PLACES.map((place) => `${place}:…`).join(", ")}`);
    }
    if (!HASH.test(String(entry?.of ?? "")))
      problems.push(`${at}: of is the hash of what was answered`);
    if (!ANSWER_KINDS.includes(entry?.answer))
      problems.push(`${at}: answer is one of ${ANSWER_KINDS.join(", ")}`);
    if (entry?.said !== undefined && entry?.said !== null && typeof entry.said !== "string") {
      problems.push(`${at}: said is the owner's words, or null`);
    }
  });
  if (mark && data.mark !== answersMark(data)) {
    problems.push(
      `${file}: its mark is not the mark of its words, so a command of the plugin did not write it as it is (written by hand, or changed after): the owner's words come in only through decide --answers or structure-record --said`,
    );
  }
  return { name, file, data, problems };
}

// The answers files of a folder listing: each name with its text.
const answerTexts = ({ read, names }) =>
  new Map(
    names(ANSWERS_FOLDER)
      .filter((name) => name.endsWith(".json"))
      .map((name) => [name, read(`${ANSWERS_FOLDER}/${name}`)]),
  );

// What a word of the owner is, as the gate names it.
const what = (word) => `${word.file} (${word.where})`;

// Why a word does not match the newest answer for its place, or null.
function mismatch(word, entries) {
  const latest = entries.at(-1);
  const matches = (entry) =>
    entry.of === word.of &&
    entry.on === word.on &&
    entry.answer === word.answer &&
    (entry.said ?? null) === (word.said ?? null) &&
    (word.by === null || entry.by === word.by);
  if (latest && matches(latest)) return null;
  const how =
    "the owner's words come in only through decide --answers (or structure-record --said at the scope gate), which writes them and the file of answers; an agent never writes them";
  if (!latest) {
    return `${what(word)}: the owner's words this branch writes came through no file of ${ANSWERS_FOLDER}/: ${how}`;
  }
  if (entries.some(matches)) {
    return `${what(word)}: the words are those of an older answer; the newest for this place is in ${latest.file}, and it stands`;
  }
  if (latest.of !== word.of) {
    return `${what(word)}: what the owner answered in ${latest.file} has changed since (the question or the row is not the one answered): ask again`;
  }
  return `${what(word)}: the words are not those of the answer in ${latest.file} (${latest.answer}${latest.said ? ` «${latest.said}»` : ""}, by ${latest.by} on ${latest.on}): ${how}`;
}

// What a branch does to the channel and to the owner's words, judged: `base` and `now` are readers
// as for ownerWords, of the main branch where this branch left it and of the branch. Gives the
// problems, one line each, and the places whose words this branch writes and no answer holds.
export function judgeAnswers({ base, now }) {
  const problems = [];
  const filesBase = answerTexts(base);
  const filesNow = answerTexts(now);
  const taken = [];
  for (const [name, text] of filesBase) {
    if (!filesNow.has(name)) {
      problems.push(
        `${ANSWERS_FOLDER}/${name}: this branch takes away a file of answers the main branch has; an answer is never taken back so: the owner answers again with decide, which writes a new file`,
      );
    } else if (filesNow.get(name) !== text) {
      problems.push(
        `${ANSWERS_FOLDER}/${name}: this branch changes a file of answers the main branch has; such a file is never changed: the owner answers again with decide, which writes a new file`,
      );
    }
    const file = readAnswersFile(name, text, { mark: false });
    if (file.data && file.problems.length === 0) taken.push(file);
  }
  for (const [name, text] of filesNow) {
    if (filesBase.has(name)) continue;
    const file = readAnswersFile(name, text);
    problems.push(...file.problems);
    if (file.problems.length === 0) taken.push(file);
  }
  // Each place's entries, oldest first; two files of the same day and number cannot be ordered.
  const places = new Map();
  const numbered = new Map();
  for (const file of taken) {
    const key = `${file.data.on} ${file.data.n}`;
    if (numbered.has(key)) {
      problems.push(
        `${file.file} and ${numbered.get(key)} are both answers of ${file.data.on}, number ${file.data.n}: which one is newer cannot be told`,
      );
      continue;
    }
    numbered.set(key, file.file);
    for (const entry of file.data.entries) {
      const list = places.get(entry.where) ?? [];
      list.push({ ...entry, on: file.data.on, n: file.data.n, by: file.data.by, file: file.file });
      places.set(entry.where, list);
    }
  }
  for (const list of places.values()) {
    list.sort((a, b) => (a.on === b.on ? a.n - b.n : a.on < b.on ? -1 : 1));
  }
  const wordsBase = ownerWords(base);
  const wordsNow = ownerWords(now);
  const changed = changedWords(wordsBase, wordsNow);
  const unmatched = [];
  const judged = new Map();
  // A row a family core marks, whose words the pinned core holds (or the mark itself), is the core's
  // word, held by the check of the family core: it is not judged here.
  for (const word of changed.filter((item) => !item.copy)) {
    const why = mismatch(word, places.get(word.where) ?? []);
    judged.set(word.where, why);
    if (why) {
      problems.push(why);
      unmatched.push(word.where);
    }
  }
  // A row the guide writes from the blueprint carries a word of the blueprint: it stands where the
  // blueprint holds the same person and day for a choice whose word stands.
  const standing = [...wordsNow.values()].filter(
    (word) => word.where.startsWith("blueprint:") && !judged.get(word.where),
  );
  for (const word of changed.filter((item) => item.copy === "blueprint")) {
    if (standing.some((held) => held.by === word.by && held.on === word.on)) continue;
    const why = mismatch(word, places.get(word.where) ?? []);
    if (why) {
      problems.push(why);
      unmatched.push(word.where);
    }
  }
  return { problems, unmatched };
}

// ---- reading and writing on disk -----------------------------------------------------------------

// A reader of the repository at `root` as it is on disk, with `pending` texts by file over it: what
// a command is about to write.
export function diskReader(root, pending = {}) {
  const read = (file) =>
    Object.hasOwn(pending, file)
      ? pending[file]
      : existsSync(path.join(root, file))
        ? readFileSync(path.join(root, file), "utf8")
        : null;
  const names = (folder) => {
    const full = path.join(root, folder);
    const onDisk =
      existsSync(full) && statSync(full).isDirectory()
        ? readdirSync(full).filter((name) => statSync(path.join(full, name)).isFile())
        : [];
    const coming = Object.keys(pending)
      .filter((file) => path.posix.dirname(file) === folder)
      .map((file) => path.posix.basename(file));
    return [...new Set([...onDisk, ...coming])].sort();
  };
  return { read, names };
}

// The file of answers a command writes for the words a call adds or changes, or null where the
// call writes none: its path and its data, the mark in it. `before` and `after` are readers as for
// ownerWords, of the repository before the call and as the call leaves it; `by` and `on` say who
// answered and when. The number is the next free one of that day.
export function answersFileFor({ before, after, by, on, names }) {
  const words = changedWords(ownerWords(before), ownerWords(after));
  if (words.length === 0) return null;
  const entries = words.map((word) => ({
    where: word.where,
    of: word.of,
    answer: word.answer,
    said: word.said ?? null,
  }));
  const taken = names(ANSWERS_FOLDER)
    .map((name) => NAME.exec(name))
    .filter((named) => named && named[1] === on)
    .map((named) => Number(named[2]));
  const n = taken.length === 0 ? 1 : Math.max(...taken) + 1;
  const data = { n, by, on, entries };
  return { file: `${ANSWERS_FOLDER}/${on}-${n}.json`, data: { ...data, mark: answersMark(data) } };
}

// What the channel holds in a repository on disk, for the status: how many times the owner answered
// through it, and how many words of the owner stand at the five places with no answer for them, the
// words from before the channel.
export function channelCounts(root) {
  const reader = diskReader(root);
  const entries = new Set();
  let answered = 0;
  for (const [name, text] of answerTexts(reader)) {
    const file = readAnswersFile(name, text, { mark: false });
    if (!file.data || file.problems.length > 0) continue;
    answered += 1;
    for (const entry of file.data.entries) entries.add(entry.where);
  }
  const words = [...ownerWords(reader).values()];
  return {
    answered,
    words: words.length,
    before: words.filter((word) => !entries.has(word.where)).length,
  };
}
