// The JSX of a source, for D2 of the consistency measures (definition 4, item 26.4): the elements a
// source draws, where each opens and ends, and what each holds. Read from the text, comments blanked;
// no parser is installed for tools/. Used by tools/scoreboard_screens.mjs and its helpers.
import { withoutComments as blankComments } from "../plugins/design-assembly/templates/tools/design-assembly/patterns.mjs";

// ---- the JSX of a source ----

// The end of a tag that starts at `from`: the `>` outside braces and quotes, and whether it closes
// itself.
const tagEnd = (code, from) => {
  let depth = 0;
  for (let i = from; i < code.length; i += 1) {
    const char = code[i];
    if (char === '"' || char === "'" || char === "`") {
      let end = i + 1;
      while (end < code.length && code[end] !== char) end += code[end] === "\\" ? 2 : 1;
      i = end;
    } else if (char === "{") depth += 1;
    else if (char === "}") depth -= 1;
    else if (char === ">" && depth === 0) return { end: i, closes: code[i - 1] === "/" };
  }
  return { end: code.length, closes: true };
};

// The braces left open between two places of a source: above 0, the second is inside an expression.
const openBraces = (code, from, to) => {
  let depth = 0;
  for (let i = from; i < to; i += 1) {
    if (code[i] === "{") depth += 1;
    else if (code[i] === "}") depth -= 1;
  }
  return depth;
};

// The JSX of a source as a forest of named nodes: where each starts (at), and, for a child, whether
// it is drawn inside an expression of its parent ({open ? <Picker /> : null}). The tags inside an
// opening tag (a prop that holds JSX) are not nodes; the kit's check of forbidden components reads
// the imports instead, so a component drawn in a prop is still seen there.
export const jsxForest = (text) => {
  const code = blankComments(text);
  const roots = [];
  const stack = [];
  const add = (node) => {
    const parent = stack.at(-1);
    if (!parent) return roots.push(node);
    node.inExpression = openBraces(code, parent.inner, node.at) > 0;
    return parent.children.push(node);
  };
  const OPEN =
    /(?<![\w$.)\]])<(?:([A-Za-z][A-Za-z0-9]*)(?:\.[A-Za-z0-9.]+)?(?!\s+extends\b)(?=[\s/>])|>)/y;
  const CLOSE = /<\/([A-Za-z][A-Za-z0-9.]*)?\s*>/y;
  for (let i = code.indexOf("<"); i !== -1; i = code.indexOf("<", i + 1)) {
    CLOSE.lastIndex = i;
    const closing = CLOSE.exec(code);
    if (closing) {
      const name = (closing[1] ?? "").split(".")[0];
      const at = stack.map((node) => node.name).lastIndexOf(name);
      if (at !== -1) {
        stack[at].empty = code.slice(stack[at].inner, i).trim() === "";
        for (const open of stack.slice(at)) open.end = i + closing[0].length;
        stack.length = at;
      }
      continue;
    }
    OPEN.lastIndex = i;
    const opening = OPEN.exec(code);
    if (!opening) continue;
    const node = {
      name: opening[1] ?? "",
      at: i,
      inner: i + 2,
      children: [],
      inExpression: false,
      empty: false,
      end: code.length,
    };
    add(node);
    if (opening[1] === undefined) {
      stack.push(node);
      continue;
    }
    const { end, closes } = tagEnd(code, i + opening[0].length);
    node.inner = end + 1;
    node.empty = closes;
    if (closes) node.end = end + 1;
    if (!closes) stack.push(node);
    i = end;
  }
  return roots;
};

export const size = (node) => node.children.reduce((total, child) => total + 1 + size(child), 0);
