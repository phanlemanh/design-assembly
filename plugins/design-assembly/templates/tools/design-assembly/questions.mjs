// A question to the owner has one place: the waiting list, through decide --ask (spec 0031,
// mechanism 5). This reads the other places a builder has written one, on a branch that builds a
// screen or runs the setup, so that the decision sheet's check turns red there:
//   pages       a page of wiki/entities/ (at the root of the repository or beside design/), and a
//               CONTEXT.md in any folder
//   comments    the comments of a file of code
//   commits     the messages of the branch's own commits, where a line that ends with a question
//               mark asks too
// Nothing the plugin writes is read: its copy of the tool, the ledgers under design/, and, in the
// plugin's own repository, the plugin's source. A sentence is compared with the whole text of the
// same file on the main branch, not line by line: a sentence the main branch has is old, even on a
// line the branch changes for another word. The detector is asksOwnerIn of waiting.mjs, in its mode
// for prose (the machine's choice M7). There is no mark to let a line off (M8): a sentence caught
// by mistake is written again in other words. Pull requests, conversations, docs/ and the other
// pages of the wiki are not read, and the status says so.
import { asksOwnerIn } from "./waiting.mjs";

const ENTITY_PAGE = /(?:^|\/)wiki\/entities\/[^/]+\.md$/;
const CONTEXT_PAGE = /(?:^|\/)CONTEXT\.md$/;
const SLASHES =
  /\.(?:[cm]?[jt]sx?|[cm]ts|css|scss|sass|less|vue|svelte|astro|go|java|kt|kts|swift|rs|php|c|h|cc|cpp|hpp|cs|scala|dart)$/;
const HASHES = /\.(?:py|rb|sh|bash|zsh)$/;
const MARKUP = /\.(?:html?)$/;
// What the plugin writes, and the plugin's own source in its repository: never read.
const WRITTEN_BY_PLUGIN = [
  /(?:^|\/)tools\/design-assembly\//,
  /(?:^|\/)design\//,
  /(?:^|\/)\.claude\/rules\//,
  /^plugins\/design-assembly\//,
];
// What the spec leaves out (M5), whatever its folders hold: docs/, and the folders of the
// acceptance kit.
const NOT_READ = [/(?:^|\/)docs\//, /(?:^|\/)_acceptance\//, /(?:^|\/)\.acceptance-runs\//];

// What kind of place a file of the repository is, or null where none of the four is read.
export function placeOf(file) {
  if ([...WRITTEN_BY_PLUGIN, ...NOT_READ].some((rule) => rule.test(file))) return null;
  if (ENTITY_PAGE.test(file) || CONTEXT_PAGE.test(file)) return "page";
  if (SLASHES.test(file)) return "slashes";
  if (HASHES.test(file)) return "hashes";
  if (MARKUP.test(file)) return "markup";
  return null;
}

// How the comments of a kind of file are written: a block's opening and closing marks, and whether
// two slashes open a comment to the end of the line.
const SYNTAX = {
  slashes: { opens: "/*", closes: "*/", line: true },
  markup: { opens: "<!--", closes: "-->", line: false },
};

// The comments of one line of a file of code, with whether a block comment is still open after it.
function commentsOfLine(line, open, syntax) {
  const said = [];
  let rest = line;
  let inBlock = open;
  while (rest.length > 0) {
    if (inBlock) {
      const end = rest.indexOf(syntax.closes);
      if (end === -1) {
        said.push(rest);
        rest = "";
      } else {
        said.push(rest.slice(0, end));
        rest = rest.slice(end + syntax.closes.length);
        inBlock = false;
      }
      continue;
    }
    // A line comment, not the two slashes of an address (https://).
    const slashes = syntax.line ? /(?:^|[^:\w])\/\//.exec(rest) : null;
    const block = rest.indexOf(syntax.opens);
    const at = slashes ? slashes.index + slashes[0].indexOf("//") : -1;
    if (at === -1 && block === -1) break;
    if (block !== -1 && (at === -1 || block < at)) {
      rest = rest.slice(block + syntax.opens.length);
      inBlock = true;
      continue;
    }
    said.push(rest.slice(at + 2));
    rest = "";
  }
  return { said: said.join(" ").replace(/^[\s*!/-]+/, ""), open: inBlock };
}

// The prose of a file, by line: the whole line of a page, the comments of a file of code.
export function proseOf(file, text) {
  const place = placeOf(file);
  if (place === null) return [];
  const lines = String(text ?? "").split(/\r?\n/);
  if (place === "page") return lines.map((said, index) => ({ line: index + 1, said }));
  if (place === "hashes") {
    return lines
      .map((said, index) => ({ line: index + 1, said: /(?:^|\s)#(.*)$/.exec(said)?.[1] ?? "" }))
      .filter((piece) => piece.said.trim() !== "");
  }
  const found = [];
  let open = false;
  lines.forEach((line, index) => {
    const read = commentsOfLine(line, open, SYNTAX[place]);
    open = read.open;
    if (read.said.trim() !== "") found.push({ line: index + 1, said: read.said });
  });
  return found;
}

const flat = (text) =>
  String(text ?? "")
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim();
// The sentences of a piece of prose: split after a full stop, a question or an exclamation mark.
const sentencesOf = (said) =>
  flat(said)
    .split(/(?<=[.!?…])\s+/)
    .filter(Boolean);

// The questions to the owner a file holds that its text on the main branch does not: each with its
// line and the words caught. `before` is the file's text on the main branch, null where it is new.
export function newQuestions(file, text, before) {
  const old = flat(before);
  const found = [];
  for (const { line, said } of proseOf(file, text)) {
    for (const sentence of sentencesOf(said)) {
      const caught = asksOwnerIn(sentence);
      if (caught && !old.includes(sentence)) found.push({ file, line, sentence, caught });
    }
  }
  return found;
}

// The questions to the owner in the messages of a branch's commits: each with its commit and the
// line. `commits` is a list of { commit, message }.
export function commitQuestions(commits) {
  const found = [];
  for (const { commit, message } of commits) {
    for (const line of String(message ?? "").split(/\r?\n/)) {
      const caught = asksOwnerIn(line, { commit: true });
      if (caught) found.push({ commit, sentence: flat(line), caught });
    }
  }
  return found;
}

// Every question to the owner a repository holds in the four places, old ones included: what the
// status counts, never red. `files` maps each file to its text; `commits` as for commitQuestions,
// read without the rule of the question mark, which only the branch's own commits answer to.
export function standingQuestions(files, commits = []) {
  const found = [];
  for (const [file, text] of Object.entries(files)) found.push(...newQuestions(file, text, null));
  for (const { commit, message } of commits) {
    for (const line of String(message ?? "").split(/\r?\n/)) {
      const caught = asksOwnerIn(line);
      if (caught) found.push({ commit, sentence: flat(line), caught });
    }
  }
  return found;
}

// What the gate says of one question written outside the waiting list.
export const questionLine = (question) =>
  `${question.file ? `${question.file}:${question.line}` : `commit ${String(question.commit).slice(0, 9)}`}: «${question.caught}» puts a question to the owner outside the waiting list (in «${question.sentence}»); the owner meets a question only on the decision sheet: where the answer is hard to undo, ask it with decide --ask … --hard-to-undo --item ITEM; else choose it yourself, build on it and declare it with decide --chosen, and write the sentence again with no question in it`;
