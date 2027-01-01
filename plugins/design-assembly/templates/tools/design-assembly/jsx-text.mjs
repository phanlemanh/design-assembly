// The words a screen shows are not code, and a reader of the source that takes them for code goes
// wrong: the apostrophe of "Don't" opens a string that never closes, and every prop written after
// it is lost without a word; an address holds the two slashes of a comment. This file blanks such
// marks out of the words, and out of nothing else, so that the readers after it can look for
// strings, brackets and comments as they always did.
//
// It follows the source as it nests: code, the tags in it, the words between two tags, and the code
// in braces inside those. A `<` opens a tag only where a value may stand and only when the tag's
// end is found; anything else is left as it is written. Every index stays where it was.

// What a reader of code would take for a string, a bracket or a comment.
const MARK = /["'`()[\]/*]/;
const CLOSES = { "{": "}", "(": ")", "[": "]" };
// The words after which a value stands, so that a `<` or a `/` after them opens one.
const BEFORE_A_VALUE = new Set(
  "await case default delete do else in instanceof new of return throw typeof void yield".split(
    " ",
  ),
);

// The index just past the type arguments that open at `at` (`<Row>`), or `at` when none open there.
export function pastTypeArguments(text, at) {
  if (text[at] !== "<") return at;
  let depth = 0;
  for (let i = at; i < text.length; i += 1) {
    if (text[i] === "<") depth += 1;
    else if (text[i] === ">" && text[i - 1] !== "=") {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  return at;
}

// The index past the string that opens at `at`. A string in quotes ends on its own line.
function pastString(text, at) {
  for (let i = at + 1; i < text.length && text[i] !== "\n"; i += 1) {
    if (text[i] === "\\") i += 1;
    else if (text[i] === text[at]) return i + 1;
  }
  return at + 1;
}

// The index past the comment that opens at `at`, or `at` when none does.
function pastComment(text, at) {
  const end = { "//": "\n", "/*": "*/" }[text.slice(at, at + 2)];
  if (!end) return at;
  const close = text.indexOf(end, at + 2);
  return close === -1 ? text.length : close + end.length;
}

// The index past the regular expression that opens at `at`, or `at` when its line ends first.
function pastPattern(text, at) {
  let listed = false;
  for (let i = at + 1; i < text.length && text[i] !== "\n"; i += 1) {
    if (text[i] === "\\") i += 1;
    else if (text[i] === "[") listed = true;
    else if (text[i] === "]") listed = false;
    else if (text[i] === "/" && !listed) return i + 1;
  }
  return at;
}

// Whether a value may open, seen from the code that ends at `end` and starts at `from`.
function valueMayFollow(text, from, end) {
  if (end <= from || !/[\w$)\]"'`]/.test(text[end - 1])) return true;
  const word = /[A-Za-z]+$/.exec(text.slice(Math.max(from, end - 12), end))?.[0];
  return BEFORE_A_VALUE.has(word) && !/[\w$.]/.test(text[end - 1 - word.length] ?? "");
}

export function withoutTextMarks(text) {
  if (!text.includes("</") && !text.includes("/>")) return text;
  const marks = [];
  // Where a `<` was tried and no tag was found, so that it is tried once.
  const noTag = new Set();

  // Past the template text that opens at `at`, the code inside it read as code.
  const pastTemplate = (at) => {
    for (let i = at + 1; i < text.length; i += 1) {
      if (text[i] === "\\") i += 1;
      else if (text[i] === "`") return i + 1;
      else if (text[i] === "$" && text[i + 1] === "{") {
        const end = pastCode(i + 2, "}");
        if (end === -1) return -1;
        i = end - 1;
      }
    }
    return -1;
  };

  // Past the code from `at` to the bracket that closes it; to the end where `closer` is null. -1
  // where that bracket is not found.
  function pastCode(at, closer) {
    let i = at;
    // Where the last thing that is neither space nor comment ends.
    let code = at;
    while (i < text.length) {
      const char = text[i];
      if (char === closer) return i + 1;
      let end = i;
      if (char === '"' || char === "'") end = pastString(text, i);
      else if (char === "`") end = pastTemplate(i);
      else if (CLOSES[char]) end = pastCode(i + 1, CLOSES[char]);
      else if (char === "/") {
        end = pastComment(text, i);
        if (end > i) {
          i = end;
          continue;
        }
        if (valueMayFollow(text, at, code)) end = pastPattern(text, i);
      } else if (char === "<" && valueMayFollow(text, at, code)) end = pastTag(i);
      if (end === -1 && closer !== null) return -1;
      i = end > i ? end : i + 1;
      if (/\S/.test(char)) code = i;
    }
    return closer === null ? i : -1;
  }

  // Past the tag that opens at `at` with all it holds, or `at` when it is no tag.
  function pastTag(at) {
    if (noTag.has(at)) return at;
    const kept = marks.length;
    const end = pastWholeTag(at);
    if (end !== -1) return end;
    marks.length = kept;
    noTag.add(at);
    return at;
  }

  function pastWholeTag(at) {
    const name = /^[A-Za-z_$][\w$.:-]*|^(?=>)/.exec(text.slice(at + 1, at + 200))?.[0];
    if (name === undefined) return -1;
    let i = pastTypeArguments(text, at + 1 + name.length);
    // `<T,>` and `<T extends X>` are the type parameters of a function.
    if (/^\s*(?:,|extends\b|=)/.test(text.slice(i, i + 40))) return -1;
    while (text[i] !== ">") {
      if (i >= text.length) return -1;
      const char = text[i];
      if (char === "/" && text[i + 1] === ">") return i + 2;
      let end = pastComment(text, i);
      if (char === '"' || char === "'") end = text.indexOf(char, i + 1) + 1;
      else if (char === "{") end = pastCode(i + 1, "}");
      else if (end === i && !/[\w$:.\-=\s]/.test(char)) return -1;
      if (end === -1 || (end === 0 && i > 0)) return -1;
      i = end > i ? end : i + 1;
    }
    return pastWords(i + 1, name);
  }

  // Past the words, the tags and the code in braces a tag holds, and past the end of that tag.
  function pastWords(at, name) {
    let i = at;
    while (i < text.length) {
      if (text[i] === "{") {
        i = pastCode(i + 1, "}");
        if (i === -1) return -1;
      } else if (text[i] === "<") {
        const close = /^<\/\s*([\w$.:-]*)\s*>/.exec(text.slice(i, i + 200));
        if (close) return close[1] === name ? i + close[0].length : -1;
        const end = pastTag(i);
        if (end === i) return -1;
        i = end;
      } else {
        if (MARK.test(text[i])) marks.push(i);
        i += 1;
      }
    }
    return -1;
  }

  pastCode(0, null);
  if (marks.length === 0) return text;
  let out = "";
  let from = 0;
  for (const at of marks) {
    out += `${text.slice(from, at)} `;
    from = at + 1;
  }
  return out + text.slice(from);
}
