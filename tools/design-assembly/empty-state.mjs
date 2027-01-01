// An empty state never dresses a link as a button: it offers a button only where a person can fill
// the list from that screen, and at most a link inside its words (design/behaviors.md, empty state).
// Read from the source, in two steps:
//
//   - a link that looks like a button, however it is written: a link with the classes of a button, a
//     button that draws a link or takes one as its child, a button with an address of its own;
//   - inside an `<Empty>`, or handed to one through a prop, by however many blocks it passes: the
//     place that hands it over is the one named.
//
// An `<Empty>` that holds the page's own heading (`<h1>`) is the state of a whole page (not found, no
// right to see it), not of a list, and is left alone. What this reading does not follow is in
// references/limits.json (`empty-state-*`).
import path from "node:path";

import { closing, openingTag } from "./components.mjs";
import { readSources } from "./governance.mjs";
import { pastTypeArguments } from "./jsx-text.mjs";
import { literally } from "./ledger.mjs";
import { aliasesAt, localNames, readingFrom } from "./template-uses.mjs";

const MARKUP = /\.[jt]sx$/;

// The elements a text draws under one tag: the attributes as written, and what stands inside.
function elements(text, tag) {
  const found = [];
  const name = literally(tag);
  for (const open of text.matchAll(new RegExp(`<${name}(?=[\\s/>]|<)`, "g"))) {
    // A name written as a type (`useRef<Name>`) draws nothing.
    if (/[\w$.)\]]/.test(text[open.index - 1] ?? "")) continue;
    const from = pastTypeArguments(text, open.index + open[0].length);
    const attributes = openingTag(text, from);
    const start = from + attributes.length + 1;
    if (attributes.trimEnd().endsWith("/")) {
      found.push({ attributes, inside: "" });
      continue;
    }
    // The tag that closes it: one of the same name opened inside is passed over with its own.
    let depth = 1;
    let end = text.length;
    for (const next of text.slice(start).matchAll(new RegExp(`<(/?)${name}(?=[\\s/>]|<)`, "g"))) {
      const at = start + next.index;
      if (next[1]) depth -= 1;
      else if (
        !openingTag(text, at + next[0].length)
          .trimEnd()
          .endsWith("/")
      )
        depth += 1;
      if (depth === 0) {
        end = at;
        break;
      }
    }
    found.push({ attributes, inside: text.slice(start, end) });
  }
  return found;
}

// The value of each attribute as written: what is in its braces, or the string.
function valuesOf(attributes) {
  const values = {};
  for (let at = 0; at < attributes.length; at += 1) {
    if (attributes[at] === "{") {
      const end = closing(attributes, at);
      if (end === -1) break;
      at = end;
      continue;
    }
    const name = /^[A-Za-z_$][\w$:-]*/.exec(attributes.slice(at))?.[0];
    if (!name) continue;
    at += name.length;
    const sign = /^\s*=\s*/.exec(attributes.slice(at))?.[0];
    if (sign === undefined) {
      values[name] = "";
      continue;
    }
    at += sign.length;
    const end =
      attributes[at] === "{" ? closing(attributes, at) : attributes.indexOf(attributes[at], at + 1);
    if (end === -1) break;
    values[name] = attributes.slice(at, end + 1);
    at = end;
  }
  return values;
}

// A link: an anchor, or a component with an address. One whose address only changes the query or the
// place on the page stays on this screen, so what it opens is filled in here.
const isLink = (tag, values) => {
  const address = values.href ?? values.to;
  if (address === undefined) return tag === "a";
  return !/^\{?\s*["'`][?#]/.test(address);
};
const looksPlain = (values) => /["']link["']/.test(values.variant ?? "");
// The classes of a button, but for the ones that make it look like a link.
const buttonClasses = (text) =>
  /\bbuttonVariants\s*\((?![^()]*\bvariant:\s*["']link["'])/.test(text ?? "");

const tagsOf = (text) => [
  ...new Set([...text.matchAll(/<([A-Za-z][\w.]*)/g)].map((match) => match[1])),
];
const drawsLink = (text) =>
  tagsOf(text).some((tag) =>
    elements(text, tag).some((one) => isLink(tag, valuesOf(one.attributes))),
  );

// Whether a text draws a link that looks like a button.
function dressed(text) {
  return tagsOf(text).some((tag) =>
    elements(text, tag).some(({ attributes, inside }) => {
      const values = valuesOf(attributes);
      if (isLink(tag, values) && buttonClasses(attributes)) return true;
      if (!/(?:^|\.)\w*Button$/.test(tag) || looksPlain(values)) return false;
      if (values.href !== undefined && isLink(tag, values)) return true;
      return drawsLink(values.render ?? "") || ("asChild" in values && drawsLink(inside));
    }),
  );
}

// The code written in braces, with the words in quotes left out: where a name is read.
function codeIn(text) {
  let code = "";
  for (let at = text.indexOf("{"); at !== -1; at = text.indexOf("{", at)) {
    const end = closing(text, at);
    if (end === -1) break;
    code += ` ${text.slice(at + 1, end)} `;
    at = end + 1;
  }
  return code.replace(/"[^"\n]*"|'[^'\n]*'/g, '""');
}
const reads = (code, name) =>
  new RegExp(`(?<![\\w$.<-])${literally(name)}(?![\\w$:-]|\\s*=(?!=))`).test(code);

// The parts of a list split by commas, a comma inside brackets passed over.
function partsOf(text) {
  const parts = [""];
  let depth = 0;
  for (const char of text) {
    if ("({[".includes(char)) depth += 1;
    else if (")}]".includes(char)) depth -= 1;
    if (char === "," && depth === 0) parts.push("");
    else parts[parts.length - 1] += char;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
}

// The components a file declares at its top level: the text of each, and the props a piece of its
// code reads, by the name each is handed over under.
function componentsIn(code) {
  const starts = [
    ...code.matchAll(
      /^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function|const|let|class|type|interface|enum)\s+([\w$]+)/gm,
    ),
  ];
  return starts.flatMap((start, index) => {
    const name = start[1];
    if (!/^[A-Z]/.test(name)) return [];
    const text = code.slice(start.index + start[0].length, starts[index + 1]?.index ?? code.length);
    const first = /\(\s*(?:(?:async\s+)?function\s*[\w$]*\s*)?(?:\(\s*)?(\{|[A-Za-z_$][\w$]*)/.exec(
      text,
    );
    const opens = first === null ? -1 : first.index + first[0].length - first[1].length;
    let read = () => [];
    if (first?.[1] === "{") {
      const end = closing(text, opens);
      const names = partsOf(text.slice(opens + 1, end === -1 ? opens + 1 : end)).flatMap((part) => {
        const known = /^([\w$]+)(?:\s*:\s*([\w$]+))?/.exec(part);
        return known ? [{ prop: known[1], local: known[2] ?? known[1] }] : [];
      });
      read = (piece) => names.filter(({ local }) => reads(piece, local)).map(({ prop }) => prop);
    } else if (first) {
      const whole = new RegExp(`(?<![\\w$.])${literally(first[1])}\\.([\\w$]+)`, "g");
      read = (piece) => [...piece.matchAll(whole)].map((match) => match[1]);
    }
    return [{ name, text, read }];
  });
}

const emptyStates = (text) =>
  elements(text, "Empty").filter(({ inside }) => !/<h1(?=[\s>])/.test(inside));

// Every place an empty state gets a link that looks like a button, one line each. `files` is the
// source by path, `skip` the folders and files whose own lines are not told, and `aliases` the
// prefixes the build reads as a folder.
export function emptyStateProblem(files, skip = [], aliases = []) {
  const markup = Object.keys(files).filter((file) => MARKUP.test(file));
  const read = readingFrom(files, aliases);
  const found = new Set();
  const say = (file, words) => {
    if (!skip.some((prefix) => file.startsWith(prefix))) found.add(`${file}: ${words}`);
  };
  const DRESSED = "an empty state dresses a link as a button";
  // The blocks that put a prop of theirs in an empty state, each with those props; one is asked again
  // where it gains a prop.
  const blocks = new Map();
  const waiting = [];
  const gains = (file, name, props) => {
    const key = `${file}\n${name}`;
    const known = blocks.get(key) ?? new Set();
    const added = props.filter((prop) => !known.has(prop));
    if (added.length === 0) return;
    blocks.set(key, new Set([...known, ...added]));
    waiting.push({ file, name, props: added });
  };
  const declared = new Map();
  const componentsAt = (file) => {
    if (!declared.has(file)) declared.set(file, componentsIn(read.code[file]));
    return declared.get(file);
  };
  for (const file of markup) {
    if (!/<Empty(?=[\s>])/.test(read.code[file])) continue;
    if (emptyStates(read.code[file]).some(({ inside }) => dressed(inside))) say(file, DRESSED);
    for (const { name, text, read: propsRead } of componentsAt(file)) {
      gains(
        file,
        name,
        emptyStates(text).flatMap(({ inside }) => propsRead(codeIn(inside))),
      );
    }
  }
  while (waiting.length > 0) {
    const block = waiting.pop();
    for (const file of markup) {
      const names = file === block.file ? [block.name] : localNames(file, block, read);
      for (const name of names) {
        const handed = (text) =>
          elements(text, name).flatMap(({ attributes, inside }) => {
            const values = { children: inside, ...valuesOf(attributes) };
            return block.props.filter((prop) => values[prop]).map((prop) => [prop, values[prop]]);
          });
        for (const [prop, value] of handed(read.code[file]))
          if (dressed(value)) say(file, `${DRESSED}, handed to ${name} through ${prop}`);
        for (const own of componentsAt(file))
          gains(
            file,
            own.name,
            handed(own.text).flatMap(([, value]) => own.read(codeIn(value))),
          );
      }
    }
  }
  if (found.size === 0) return null;
  return `${[...found].slice(0, 5).join("; ")}: an empty state offers a button only where the person can fill the list here, and never a link dressed as one`;
}

// The same, of the repository on disk, as the guide and adopt ask before the row is written.
export const emptyStateAt = (root, skip) =>
  emptyStateProblem(readSources(root, "src"), skip, aliasesAt(root));

// The check as the gate runs it: `skipOf` gives the files a check leaves out.
export const emptyStateKind = (skipOf) => ({
  run: (state, check) =>
    emptyStateProblem(
      state.sources?.[check.sources] ?? {},
      skipOf(state, check),
      aliasesAt(state.root),
    ),
  change(state, check) {
    const added = path.posix.join(check.sources, "changed-copy.tsx");
    const source =
      'export const ChangedCopy = () => <Empty><a href="/" className={buttonVariants()}>{word}</a></Empty>;\n';
    const files = { ...state.sources?.[check.sources], [added]: source };
    return { ...state, sources: { ...state.sources, [check.sources]: files } };
  },
});
