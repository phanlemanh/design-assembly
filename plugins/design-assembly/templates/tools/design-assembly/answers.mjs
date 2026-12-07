// The owner's answers channel (spec 0031, mechanisms 1 and 2; the default layer). The owner's words
// reach the ledgers through two commands only, decide --answers and structure-record --said, and
// each time the owner answers, the command writes one file of design/answers/ (change and core
// --settle, which carry out words the owner said there, write theirs through answersFilesFor):
//
//   design/answers/<day>-<n>.json   { n, by, on, entries: [{ where, of, answer, said, count? }], mark }
//
// `where` is the place the words go: decision:<id> (the note of a row of the decision ledger),
// waiting:<id> (the answer of a question of the waiting list), structure:<entity>/<task> (the
// decided of a row of the structure ledger), escape:<day> <key> (an acceptance in the
// record of escapes, its key a hash of the line without it) or blueprint:<key> (who answered a choice of the blueprint). `of` is a hash of
// what was answered: the question's words as filed, or the row (decisionOf, structureOf). `answer` is
// keep, refuse or other, and `said` the owner's words as said. `count`, only where it is more than
// one, is how many lines of the record of escapes the same word for word one acceptance holds: the
// lines the owner saw. `mark` is a hash of the other keys'
// values with a fixed word, as the mark of what decide files to the waiting list: anyone who reads
// the code can compute it, so it catches words written by hand and a file changed after, never a
// builder who computes it. A file is never changed: answering again writes a new one. For each
// place, only the newest entry (by `on`, then `n`) is the answer.
//
// The gate reads it on what a branch adds (the decision sheet's check): every word of the owner a
// branch adds or changes at the five places must match the newest entry for that place, in a file
// with its mark: the same `of`, day and words, and the same person where the place names one.
// Words the main branch already has are taken as they are, and never asked again (the machine's
// choice M4), unless the branch changes what they answered under them. The wall, the record of escapes and the structure ledger read only words that match.
// What the default layer does not hold: an agent that runs decide itself, in the owner's name, or
// that computes the mark. The signed layer (signatures.mjs) is where a repository holds more: where
// its main branch holds design/owner-keys, a file a branch adds names the code of the repository
// (`repo`) and is taken only with a signature beside it, <name>.sig, by a key of the person it
// names in the keys on the main branch.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { coreMarkOf, PINNED_CORE } from "./contract.mjs";
import { readSlips, slipOf, slipPlace, SLIPS_FILE } from "./governance.mjs";
import { lineWidth, renderJson } from "./json.mjs";
import { LEDGER, parseLedger } from "./ledger.mjs";
import { STRUCTURE_FOLDER, STRUCTURE_LEDGER, structureOfText } from "./screen-ledger.mjs";
import {
  answerSignatureProblem,
  judgeKeys,
  OWNER_KEYS,
  readOwnerKeys,
  sayOnStderr,
  SIG,
  signAnswers,
  SignRefusal,
} from "./signatures.mjs";
import { filedMark, isDay, STAMP, UNCONFIRMED, WAITING_FOLDER, WAITING_LIST } from "./waiting.mjs";

export const ANSWERS_FOLDER = "design/answers";
export const BLUEPRINT = "design/blueprint.json";
export const ANSWER_KINDS = ["keep", "refuse", "other"];
export const PLACES = ["decision", "waiting", "structure", "escape", "blueprint"];
// `repo` is the signed layer's: the code of the repository its owner's keys name.
const FILE_KEYS = ["n", "by", "on", "entries", "mark", "repo"];
const ENTRY_KEYS = ["where", "of", "answer", "said", "count"];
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

// The family core a repository pinned, read through the pin: its answers by id, and the pin as a
// note names it (the first digits of the hash of the copied answers). A copy whose answers are not
// the bytes the pin holds gives none, and no pin: a repository of no family has neither.
const CORE_ANSWERS = "answers.json";
const PIN_DIGITS = 12;
const NO_CORE = { answers: new Map(), pin: null };
function pinnedCore(read) {
  const source = parsed(read(PINNED_CORE.file) ?? "null");
  const pinned = Array.isArray(source?.pin?.files)
    ? source.pin.files.find((entry) => entry?.file === CORE_ANSWERS)
    : null;
  if (!pinned || typeof source.snapshot !== "string") return NO_CORE;
  const text = read(path.posix.join(source.snapshot, CORE_ANSWERS));
  if (text === null || createHash("sha256").update(text).digest("hex") !== pinned.sha256) {
    return NO_CORE;
  }
  const answers = parsed(text)?.answers;
  return {
    answers: new Map(
      (Array.isArray(answers) ? answers : []).map((item) => [String(item?.id), item]),
    ),
    pin: pinned.sha256.slice(0, PIN_DIGITS),
  };
}

// The choice of the blueprint a row the guide writes from it says, where the row's id is not the
// choice's key with dashes for underscores: the typeface row says the text typeface first (the
// first key of ROW_CHOICES of the plugin's apply.mjs).
const BLUEPRINT_KEY = { typeface: "text_font" };

// Whether the words of a row of the decision ledger are a copy of a word that lives elsewhere, and
// is read there (the review of 0.131.0 closed the ways a builder wrote one by hand):
//   core       a row a family core marks, in a repository that pins that same core: the core holds
//              who answered (the family's owner, for an answer inherited), or the mark carries who
//              gave the reason to keep or change it
//   left       a row of a family left, the mark it carried named in its note: judged against the
//              core the main branch or the branch pins (see judgeAnswers)
//   blueprint  a row the guide writes from the blueprint, its source the blueprint: judged against
//              the word of its own choice there (see judgeAnswers)
// Gives { kind, … } or null; a family mark in a repository that pins no core, or another core, is
// no copy, nor a row that only names the blueprint somewhere in its source.
function copyOf(row, stamped, core) {
  if (stamped[1] !== "answered" || stamped[4] !== undefined) return null;
  const marked = coreMarkOf(row.note);
  if (marked.mark) {
    if (marked.pin !== core().pin) return null;
    const held = marked.mark === "inherited" ? core().answers.get(String(row.id)) : marked;
    return held?.by === stamped[2] && held?.on === stamped[3] ? { kind: "core" } : null;
  }
  if (marked.left) {
    // The mark the row carried in the family, read: its pin names the core the word came from.
    const pin = marked.left.once?.pin;
    return pin ? { kind: "left", pin } : null;
  }
  if (!String(row.source ?? "").startsWith(BLUEPRINT)) return null;
  const id = String(row.id);
  return { kind: "blueprint", key: BLUEPRINT_KEY[id] ?? id.replaceAll("-", "_") };
}

// What a word of the owner is about, the same for the gate and for the commands that write the
// file of answers: a row of the decision ledger by its id, layer, kind, source (the value the owner
// answered) and the words of its note before the owner's mark (what the row says the owner
// answered); a row of the structure ledger by every key but the words. The spec says every key of
// the row but the note; how the machine holds a row (its check, the screens it serves) is left out
// on purpose, so that a new version of the plugin that writes them again does not ask the owner
// again (decision 0186).
const describedBy = (note) => {
  const text = String(note ?? "");
  const stamped = STAMP.exec(text);
  return (stamped ? text.slice(0, stamped.index) : text) || null;
};
export const decisionOf = (row) =>
  hashOf({
    id: row?.id,
    layer: row?.layer,
    kind: row?.kind,
    source: row?.source,
    described: describedBy(row?.note),
  });
export const structureOf = (row) => hashOf(without(row ?? {}, "decided"));

// Each word of the owner a repository holds at the five places, by its place. `read(file)` gives a
// file's text or null; `names(folder)` the names of the files directly in a folder. A file that
// cannot be read is another check's to say, and holds no words here.
export function ownerWords({ read, names }) {
  const words = new Map();
  const put = (word) => words.set(word.key ?? word.where, word);
  // The decision ledger: the note of a row a person answered on the sheet.
  let rows;
  try {
    rows = parseLedger(read(LEDGER) ?? "");
  } catch {
    rows = [];
  }
  let pinned = null;
  const core = () => (pinned ??= pinnedCore(read));
  for (const row of rows) {
    const note = String(row?.note ?? "");
    const stamped = STAMP.exec(note);
    if (!stamped || UNCONFIRMED.test(note)) continue;
    put({
      where: `decision:${row.id}`,
      file: LEDGER,
      of: decisionOf(row),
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
  // The record of escapes: the owner's acceptance not to hold a fault, one word for each line. Lines
  // the same word for word share a place; each is held by the answer on its own, and the answer says
  // how many such lines the owner saw (`count`): a line beyond them is asked again.
  const accepted = readSlips(read(SLIPS_FILE)).flatMap((cells) => {
    const marks = [...(cells.length > 3 ? cells.at(-1) : "").matchAll(ACCEPTED)];
    return marks.length === 0 ? [] : [{ cells, where: slipPlace(cells), mark: marks.at(-1) }];
  });
  const count = (where) => accepted.filter((line) => line.where === where).length;
  const seen = new Map();
  for (const { cells, where, mark } of accepted) {
    const nth = (seen.get(where) ?? 0) + 1;
    seen.set(where, nth);
    put({
      where,
      key: nth === 1 ? where : `${where} #${nth}`,
      file: SLIPS_FILE,
      of: slipOf(cells),
      answer: "keep",
      said: mark[2],
      by: null,
      on: mark[1],
      nth,
      count: count(where),
    });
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
        of: structureOf(row),
        answer: "keep",
        said: found[1],
        by: null,
        on: found[2],
      });
    }
  }
  // The blueprint: who answered a choice, layer by layer. A choice once inherited from a family the
  // repository left names who settled it in the core (core --leave writes it): a copy of the core's
  // word, judged against the core of that pin (see judgeAnswers).
  const blueprint = parsed(read(BLUEPRINT) ?? "null");
  for (const layer of Object.values(blueprint?.layers ?? {})) {
    for (const [key, said] of Object.entries(layer?.answered ?? {})) {
      if (!said || typeof said !== "object") continue;
      const own = layer?.own?.[key];
      put({
        where: `blueprint:${key}`,
        file: BLUEPRINT,
        of: hashOf(layer?.choice?.[key] ?? null),
        answer: "keep",
        said: null,
        by: said.by ?? null,
        on: said.on ?? null,
        copy:
          own?.once === "inherited" && typeof own.pin === "string"
            ? { kind: "left", pin: own.pin, settled: true }
            : null,
      });
    }
  }
  return words;
}

// The same words, as a person said them, about the same thing: what was answered (`of`), the
// answer, the words, who and when. Words kept over a row or a question that changed under them are
// not the same words: the owner answered something else.
const sameSaying = (one, other) =>
  Boolean(other) &&
  one.answer === other.answer &&
  (one.said ?? null) === (other.said ?? null) &&
  (one.by ?? null) === (other.by ?? null) &&
  (one.on ?? null) === (other.on ?? null);
const sameWords = (one, other) => sameSaying(one, other) && one.of === other.of;

// The words of `base` that `trusted` has the same, all of them where `trusted` is null: the words a
// base carries that the default branch has too.
const agreed = (base, trusted) =>
  trusted === null
    ? base
    : new Map([...base].filter(([key, word]) => sameWords(word, trusted.get(key) ?? {})));

// The words of `after` that are not in `before`, or not the same there: what a branch, or a call of
// a command, adds or changes.
export const changedWords = (before, after) =>
  [...after.values()].filter((word) => !sameWords(word, before.get(word.key ?? word.where)));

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
    if (entry?.count !== undefined && !(Number.isInteger(entry.count) && entry.count >= 2)) {
      problems.push(
        `${at}: count is how many lines the same word for word one answer holds, from 2`,
      );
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
// The names of the signatures of files of answers in a folder listing.
const signatureNames = ({ names }) =>
  names(ANSWERS_FOLDER).filter((name) => name.endsWith(`.json${SIG}`));

// What a word of the owner is, as the gate names it.
const what = (word) => `${word.file} (${word.where})`;

// The way out of words no answer holds, by place: a command that takes the owner's answer there,
// never one that refuses it. decide puts the words of a row, a question or a choice on its sheet
// again, and an acceptance of the record of escapes; the structure ledger takes the owner's words
// again at the scope gate.
function wayOut(word) {
  if (word.where.startsWith("structure:")) {
    return "the owner's words come in only through structure-record --said at the scope gate, which writes the row's words again and the file of answers; an agent never writes them";
  }
  return "the owner's words come in only through decide --answers, whose sheet asks these words again, and which writes them and the file of answers; an agent never writes them";
}

// Why a word does not match the newest answer for its place, or null. `before` is the word the main
// branch has at the same place, if any.
function mismatch(word, entries, before = null) {
  const latest = entries.at(-1);
  // A line of the record of escapes is one of the lines the same word for word the answer holds.
  const holds = (entry) => (word.nth ?? 1) <= (entry.count ?? 1);
  const same = (entry) =>
    entry.of === word.of &&
    entry.on === word.on &&
    entry.answer === word.answer &&
    (entry.said ?? null) === (word.said ?? null) &&
    (word.by === null || entry.by === word.by);
  const matches = (entry) => same(entry) && holds(entry);
  if (latest && matches(latest)) return null;
  const how = wayOut(word);
  if (latest && same(latest)) {
    return `${what(word)}: the answer in ${latest.file} holds ${latest.count ?? 1} ${(latest.count ?? 1) === 1 ? "line" : "lines the same word for word"}, and this is line ${word.nth} of them: a line the owner did not see is asked again; ${how}`;
  }
  if (!latest && sameSaying(word, before)) {
    return `${what(word)}: this branch changes what the owner answered on the main branch (the row or the question), and keeps the owner's words over it: the owner answered something else; ask again with decide --ask, and the owner answers with decide --answers`;
  }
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
// as for ownerWords, of the main branch where this branch left it and of the branch. `keys` is the
// text of the owner's keys on the main branch as it is now, or null where it has none: the keys a
// file of answers this branch adds is judged with, a branch cut before they came included (the
// review of PR 310); left out, the keys where this branch left the main branch. `trusted`, a reader
// of the default branch as it is now, is given where the pull request goes into another base: what
// that base carries and the default branch does not, a file of answers or the owner's words, is
// judged as this branch's own, as if the base were the default branch, so a base the person who
// opens the pull request may edit never carries in an answer the keys would not take (the review of
// PR 310 at 05537bd). Gives the problems, one line each, and the places whose words this branch
// writes and no answer holds.
export function judgeAnswers({ base, now, keys, trusted = null }) {
  const problems = [];
  const filesBase = answerTexts(base);
  const filesNow = answerTexts(now);
  const taken = [];
  // A file of answers the base has, as it is on the default branch too: one this branch did not
  // bring.
  const old = (name) =>
    filesBase.has(name) &&
    (trusted === null || trusted.read(`${ANSWERS_FOLDER}/${name}`) === filesBase.get(name));
  // The signed layer (spec 0031, mechanisms 3 and 4): the owner's keys change only under a key of
  // the main branch, and where the main branch holds them, a file of answers a branch adds is taken
  // only with its signature.
  const added = [...filesNow.keys()].filter((name) => !old(name));
  problems.push(...judgeKeys({ base, now, addsAnswers: added.length > 0 }));
  const keysMain = keys === undefined ? base.read(OWNER_KEYS) : keys;
  for (const name of signatureNames(base)) {
    const file = `${ANSWERS_FOLDER}/${name}`;
    const text = now.read(file);
    if (text !== base.read(file)) {
      problems.push(
        `${file}: this branch ${text === null ? "takes away" : "changes"} the signature of a file of answers the main branch has; such a file is never changed: the owner answers again with decide, which writes a new file`,
      );
    }
  }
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
    if (!old(name)) continue;
    const file = readAnswersFile(name, text, { mark: false });
    if (file.data && file.problems.length === 0) taken.push(file);
  }
  for (const [name, text] of filesNow) {
    if (old(name)) continue;
    const file = readAnswersFile(name, text);
    problems.push(...file.problems);
    if (file.problems.length > 0) continue;
    if (keysMain !== null) {
      const why = answerSignatureProblem({
        file: file.file,
        text,
        data: file.data,
        signature: now.read(`${file.file}${SIG}`),
        keysText: keysMain,
      });
      if (why) {
        problems.push(why);
        continue;
      }
    }
    taken.push(file);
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
  const wordsBase = agreed(ownerWords(base), trusted === null ? null : ownerWords(trusted));
  const wordsNow = ownerWords(now);
  const changed = changedWords(wordsBase, wordsNow);
  const unmatched = [];
  const judged = new Map();
  const judge = (word) => {
    const why = mismatch(word, places.get(word.where) ?? [], wordsBase.get(word.key ?? word.where));
    judged.set(word.where, why);
    if (why) {
      problems.push(why);
      unmatched.push(word.where);
    }
  };
  // A row a family core marks, in a repository that pins that core, is the core's word, held by the
  // check of the family core: it is not judged here. A row of a family left stands on the core the
  // main branch pinned, or the branch pins (a core that retired the answer): where neither pins the
  // core its mark names, the mark was written by hand.
  // A choice of the blueprint once inherited stands where that core holds an answer of the same
  // person and day: who settled it there.
  const cores = new Map(
    [pinnedCore(base.read), pinnedCore(now.read)]
      .filter((core) => core.pin)
      .map((core) => [core.pin, core]),
  );
  const settledThere = (word) =>
    [...(cores.get(word.copy.pin)?.answers.values() ?? [])].some(
      (answer) => answer?.by === word.by && answer?.on === word.on,
    );
  const copied = (word) =>
    word.copy?.kind === "core" ||
    (word.copy?.kind === "left" &&
      cores.has(word.copy.pin) &&
      (!word.copy.settled || settledThere(word)));
  for (const word of changed.filter((item) => !item.copy)) judge(word);
  for (const word of changed.filter((item) => item.copy && item.copy.kind !== "blueprint")) {
    if (!copied(word)) judge(word);
  }
  // A row the guide writes from the blueprint carries the word of its own choice there: it stands
  // where the blueprint holds that choice's word, standing, with the same person and day. A word of
  // another choice is no word for it.
  for (const word of changed.filter((item) => item.copy?.kind === "blueprint")) {
    const held = wordsNow.get(`blueprint:${word.copy.key}`);
    if (held && !judged.get(held.where) && held.by === word.by && held.on === word.on) continue;
    judge(word);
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
// answered and when. The number is the next free one of that day. `again` names the places the call
// asked again (decide's sheet): their words enter the file even where the owner's answer reads as
// the words written by hand before it, which no file held.
export function answersFileFor({ before, after, by, on, names, again = [] }) {
  const wordsAfter = ownerWords(after);
  const changed = changedWords(ownerWords(before), wordsAfter);
  const words = [
    ...changed,
    ...again
      .filter((where) => !changed.some((word) => word.where === where))
      .map((where) => wordsAfter.get(where))
      .filter(Boolean),
  ];
  if (words.length === 0) return null;
  return answersFile(names, { by, on, words });
}

const entryOf = (word) => ({
  where: word.where,
  of: word.of,
  answer: word.answer,
  said: word.said ?? null,
  ...(word.count > 1 ? { count: word.count } : {}),
});
// One file of answers with its mark, numbered after the files of its day that `names` lists and
// the numbers of that day in `more`.
function answersFile(names, { by, on, words }, more = []) {
  const taken = names(ANSWERS_FOLDER)
    .map((name) => NAME.exec(name))
    .filter((named) => named && named[1] === on)
    .map((named) => Number(named[2]))
    .concat(more);
  const n = taken.length === 0 ? 1 : Math.max(...taken) + 1;
  // One entry per place: the lines of the record of escapes the same word for word share theirs.
  const once = words.filter(
    (word, index) => words.findIndex((other) => other.where === word.where) === index,
  );
  const data = { n, by, on, entries: once.map(entryOf) };
  return { file: `${ANSWERS_FOLDER}/${on}-${n}.json`, data: { ...data, mark: answersMark(data) } };
}

// The files of answers a command writes that carries out words the owner said elsewhere (the
// change the owner kept, a reason given at core --settle, who settled each choice a repository
// that leaves its family inherited): one file per person and day the words name, `by` and `on`
// standing in where a place names neither. `before` and `after` as for answersFileFor. Gives a
// list, empty where the call writes no word of the owner.
export function answersFilesFor({ before, after, by = null, on = null }) {
  const groups = new Map();
  // A row that copies a word kept elsewhere (a family core, the blueprint) is judged where the word
  // lives, and has no entry of its own.
  for (const word of changedWords(ownerWords(before), ownerWords(after))) {
    if (word.copy) continue;
    const who = word.by ?? by;
    const day = word.on ?? on;
    if (!who || !isDay(day)) continue;
    const key = `${who}\u0000${day}`;
    groups.set(key, [...(groups.get(key) ?? []), word]);
  }
  const files = [];
  for (const [key, words] of groups) {
    const [who, day] = key.split("\u0000");
    const more = files.filter((file) => file.data.on === day).map((file) => file.data.n);
    files.push(answersFile(before.names, { by: who, on: day, words }, more));
  }
  return files;
}

// The texts a command writes for its files of answers (`channels`, each { file, data } as
// answersFileFor gives it), by path. In a repository whose main branch holds the owner's keys
// (spec 0031, the signed layer), each file names the code of the repository and comes with its
// signature, by a key of the person who answered, made here: nothing is given where one cannot be
// made (a SignRefusal is thrown), so the command writes nothing. `keysOf()` gives the owner's keys
// { main, base, disk }, each a text or null (ownerKeysOnMain of owner-calls.mjs): on the main
// branch as it is now, the keys each file is signed with; where this branch left it; and on disk.
// A branch whose keys on disk are not those where it left the main branch writes the keys, and
// carries no answer. It is read only where there is a file to write. With `dryRun` nothing is
// signed, and the signature is named as it would be written.
export function channelWrites(root, channels, { keysOf, dryRun = false, say = sayOnStderr }) {
  if (channels.length === 0) return { files: {}, channels };
  const keys = keysOf();
  const left = keys.base === undefined ? keys.main : keys.base;
  if ((left ?? null) !== (keys.disk ?? null)) {
    throw new SignRefusal(
      `this branch ${keys.disk === null ? "takes away" : "writes"} design/owner-keys, so it carries no answer: the keys go on a branch of their own, and the owner answers once they are on the main branch`,
    );
  }
  const width = lineWidth(root);
  if (keys.main === null) {
    return {
      files: Object.fromEntries(
        channels.map((channel) => [channel.file, renderJson(channel.data, width)]),
      ),
      channels,
    };
  }
  const { code } = readOwnerKeys(keys.main);
  const files = {};
  const signedChannels = channels.map((channel) => {
    const { mark, ...rest } = channel.data;
    void mark;
    const unmarked = { ...rest, repo: code };
    const data = { ...unmarked, mark: answersMark(unmarked) };
    const text = renderJson(data, width);
    files[channel.file] = text;
    files[`${channel.file}${SIG}`] = dryRun
      ? "(signed when it is written)\n"
      : signAnswers({ file: channel.file, text, data, keysText: keys.main, say });
    return { ...channel, data };
  });
  return { files, channels: signedChannels };
}

// The files a command writes, with the files of answers for the owner's words they carry: `writes`
// maps each file to its text (null where it is taken away), as writeFiles takes it. `keysOf` and
// `dryRun` as for channelWrites: every caller names where the keys are read.
export function withAnswersFiles(root, writes, { by = null, on = null, keysOf, dryRun = false }) {
  const files = answersFilesFor({
    before: diskReader(root),
    after: diskReader(root, writes),
    by,
    on,
  });
  return { ...writes, ...channelWrites(root, files, { keysOf, dryRun }).files };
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
