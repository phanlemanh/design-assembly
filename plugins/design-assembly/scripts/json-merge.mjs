// Adds one member to an object of a JSON text and changes no other byte: the members already there
// keep their spacing, their order and their line breaks, as a person or a team wrote them. The text
// must be JSON that parses; the caller parses it first and refuses what does not.
const SPACE = /\s/;
// The indent of a file whose lines tell none.
const DEFAULT_STEP = 2;

const skip = (text, at) => {
  let index = at;
  while (index < text.length && SPACE.test(text[index])) index += 1;
  return index;
};

// Where a string that starts at `at` ends, past its closing quote.
function stringEnd(text, at) {
  let index = at + 1;
  while (index < text.length) {
    if (text[index] === "\\") index += 2;
    else if (text[index] === '"') return index + 1;
    else index += 1;
  }
  throw new Error("a string of the JSON text is not closed");
}

// Where a value that starts at `at` ends.
function valueEnd(text, at) {
  const first = text[at];
  if (first === '"') return stringEnd(text, at);
  if (first !== "{" && first !== "[") {
    let index = at;
    while (index < text.length && !/[,\]}\s]/.test(text[index])) index += 1;
    return index;
  }
  let depth = 0;
  let index = at;
  while (index < text.length) {
    const char = text[index];
    if (char === '"') {
      index = stringEnd(text, index);
      continue;
    }
    if (char === "{" || char === "[") depth += 1;
    if (char === "}" || char === "]") depth -= 1;
    index += 1;
    if (depth === 0) return index;
  }
  throw new Error("an object or a list of the JSON text is not closed");
}

// The members of the object that opens at `start`, each with its key and where its value lies, and
// where the object closes.
function objectAt(text, start) {
  const members = [];
  let index = skip(text, start + 1);
  while (text[index] !== "}") {
    const keyStart = index;
    const keyEnd = stringEnd(text, index);
    const key = JSON.parse(text.slice(keyStart, keyEnd));
    const valueStart = skip(text, skip(text, keyEnd) + 1);
    const end = valueEnd(text, valueStart);
    members.push({ key, keyStart, valueStart, valueEnd: end });
    index = skip(text, end);
    if (text[index] === ",") index = skip(text, index + 1);
  }
  return { members, close: index };
}

// Where the object reached by a path of keys from the root opens, or null when a key is missing or
// does not hold an object.
function openingOf(text, keys) {
  let start = skip(text, 0);
  for (const key of keys) {
    if (text[start] !== "{") return null;
    const member = objectAt(text, start).members.find((each) => each.key === key);
    if (!member) return null;
    start = member.valueStart;
  }
  return text[start] === "{" ? start : null;
}

// The members of the object reached by a path of keys from the root: empty when there is none.
export function membersOf(text, keys) {
  const start = openingOf(text, keys);
  return start === null ? [] : objectAt(text, start).members;
}

// The white space a line starts with, for the line that holds `at`.
function indentAt(text, at) {
  const lineStart = text.lastIndexOf("\n", at - 1) + 1;
  return /^[ \t]*/.exec(text.slice(lineStart))[0];
}

// The indent one level adds in this text: that of its first indented line.
function stepOf(text) {
  const indented = /\n([ \t]+)\S/.exec(text);
  return indented ? indented[1] : " ".repeat(DEFAULT_STEP);
}

// A value written at an indent, in the text's own step.
const rendered = (value, indent, step) =>
  JSON.stringify(value, null, step).split("\n").join(`\n${indent}`);

// The text with `key: value` added as the last member of the object a path of keys reaches. An
// object written on one line takes the member on that line; one written over several lines takes
// it on a line of its own, at the indent of its last member.
export function addMember(text, keys, key, value) {
  const start = openingOf(text, keys);
  if (start === null) throw new Error(`no object at ${keys.join(".") || "the root"}`);
  const { members, close } = objectAt(text, start);
  const step = stepOf(text);
  const name = JSON.stringify(key);
  if (members.length === 0) {
    const outer = indentAt(text, start);
    const inner = `${outer}${step}`;
    const body = `{\n${inner}${name}: ${rendered(value, inner, step)}\n${outer}}`;
    return `${text.slice(0, start)}${body}${text.slice(close + 1)}`;
  }
  const last = members.at(-1);
  const spread = text.slice(start, members[0].keyStart).includes("\n");
  const indent = indentAt(text, last.keyStart);
  const added = spread
    ? `,\n${indent}${name}: ${rendered(value, indent, step)}`
    : `, ${name}: ${JSON.stringify(value)}`;
  return `${text.slice(0, last.valueEnd)}${added}${text.slice(last.valueEnd)}`;
}
