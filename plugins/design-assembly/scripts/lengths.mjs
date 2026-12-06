// The lengths the plugin lays and the owner's defaults they carry (plan item 26.8, decision 0176):
// every value the setup writes is a token, and the token is used. The stylesheet gets one block of
// its own, apart from the generated block of colours, with the width of a focus ring and the height
// of a row of a list; the library's table rows take that height from it. `design/defaults.json`
// says where each default comes from, and the rules page names the token a builder writes. Every
// route writes them: the guide, init's setup on the new and adopt routes (adopt.mjs itself keeps
// the stylesheet as it is), and upgrade, so a repository on any route carries them.
import {
  indentOf,
  inIndent,
  LENGTHS_END,
  LENGTHS_START,
} from "../templates/tools/design-assembly/theme.mjs";

export { LENGTHS_END, LENGTHS_START };
const LENGTHS_HEADER = `${LENGTHS_START} - the plugin's lengths; design/defaults.json says where each comes from. */`;
// Where the generated block of colours starts (theme.mjs): the lengths stand just before it.
const TOKENS_START = "/* design-assembly:tokens:start";
export const DEFAULTS_FILE = "design/defaults.json";
export const LENGTHS_SECTION = "Lengths and defaults";
export const RULES_TITLE = "# Design rules the gate holds";

// The height of a clear row, as the owner chose it on a phone (2026-12-04), and the width of the
// floor library's focus ring (its `ring-3`).
export const LIST_ROW = "2.75rem";
export const FOCUS_RING = "3px";
const OWNER = "owner-verdicts-2026-12-04";
const OWNER_DAY = "2026-12-04";
// The owner's taste of 2026-12-05 on the orders list of the sample application (item 26.8): a
// list's search and its filters are clearly apart. No token holds it: the rules page says it, in
// its section of what every screen does the same way, in these words.
const LATER_OWNER = "owner-verdicts-2026-12-05";
const LATER_DAY = "2026-12-05";
export const SEARCH_AND_FILTERS =
  "A list's search and its filters are clearly apart, so a person tells at a glance which narrows by words and which by values: the search is one field of its own, named as a search; the filters stand together as their own group, never drawn like the search, and say which are on";
// The rows of the library's table, by the parts its components mark: only the body's rows, and in
// the base layer, so a component of the repository's own that sets a row's height still wins.
const LIBRARY_ROWS = '[data-slot="table-body"] [data-slot="table-row"]';

// Where the height of a row comes from when the repository's screens already draw the library's
// table (spec 0030, the machine's choice M8): the height those rows have, kept, so no row that
// exists changes; a new screen takes the same token, so old and new match.
export const KEPT_ROW = "repository";
const KEPT_SAID =
  "the height the rows of the library's table already have on the screens that exist, kept so none of them changes (spec 0030, M8)";

// The row of the height of a row of a list: the owner's words, or the height the repository's
// screens already give it.
const listRowDefault = (listRow, kept) => ({
  id: "list-row",
  token: "--list-row",
  value: listRow,
  use: "h-(--list-row)",
  where: "the stylesheet's lengths block; the library's table rows take it there",
  ...(kept
    ? { source: KEPT_ROW, said: KEPT_SAID }
    : {
        source: OWNER,
        said: "a-orders: nhận B, bổ sung chiều cao từng hàng rõ ràng hơn của A",
        on: OWNER_DAY,
      }),
});

// The defaults, each with its token, how a builder writes it and the words it rests on. `kept`
// says the height of a row is the one the repository's screens already have.
export function defaultsOf(listRow = LIST_ROW, kept = false) {
  return [
    listRowDefault(listRow, kept),
    {
      id: "row-name-colour",
      token: "--foreground",
      use: "text-foreground",
      where: "the floor's own colour of text; the gate holds the name of a row in it",
      source: OWNER,
      said: "Tôi đổi a-customers: nhận A, nhưng phần màu chữ tên khách hàng nên màu trung tính đen.",
      on: OWNER_DAY,
    },
    {
      id: "search-and-filters",
      use: SEARCH_AND_FILTERS,
      where: "the rules page, its section «The same on every screen»",
      source: LATER_OWNER,
      said: "Tôi chọn A, nhưng hệ thống filter nên bố trí lại ví dụ như hiện tại màn A khó phân biệt giữa filer và search",
      on: LATER_DAY,
    },
    {
      id: "focus-ring-width",
      token: "--focus-ring-width",
      value: FOCUS_RING,
      use: "ring-(length:--focus-ring-width)",
      where: "the stylesheet's lengths block",
      source: "library",
      said: "the width of the floor library's own focus ring (ring-3)",
    },
  ];
}

export const defaultsText = (listRow = LIST_ROW, kept = false) =>
  `${JSON.stringify({ version: 1, defaults: defaultsOf(listRow, kept) }, null, 2)}\n`;

// Whether the defaults a repository keeps say its height of a row is the one its screens already
// had, at that height: a later writer keeps saying so.
export function keptRowIn(text, listRow) {
  try {
    const row = JSON.parse(text ?? "null")?.defaults?.find((item) => item?.id === "list-row");
    return row?.source === KEPT_ROW && row.value === listRow;
  } catch {
    return false;
  }
}

// The block as it sits in the stylesheet: two spaces a level, the way Prettier leaves CSS, or
// `unit` a level, the stylesheet's own indentation (item 27.5).
export function lengthsBlock(listRow = LIST_ROW, unit = "  ") {
  const block = [
    LENGTHS_HEADER,
    ":root {",
    `  --focus-ring-width: ${FOCUS_RING};`,
    `  --list-row: ${listRow};`,
    "}",
    "",
    "@layer base {",
    `  ${LIBRARY_ROWS} {`,
    "    height: var(--list-row);",
    "  }",
    "}",
    LENGTHS_END,
  ].join("\n");
  return inIndent(block, unit);
}

// The stylesheet with the lengths block: where it stood, else just before the generated block,
// else at the end, in the stylesheet's own indentation, tabs or its width of spaces, so the
// repository's formatter finds nothing to change. The same stylesheet and height give the same text.
export function withLengths(css, listRow = LIST_ROW) {
  const block = lengthsBlock(listRow, indentOf(css));
  const at = css.indexOf(LENGTHS_START);
  const end = css.indexOf(LENGTHS_END);
  if (at !== -1 && end > at)
    return `${css.slice(0, at)}${block}${css.slice(end + LENGTHS_END.length)}`;
  const tokens = css.indexOf(TOKENS_START);
  if (tokens !== -1) return `${css.slice(0, tokens).trimEnd()}\n\n${block}\n\n${css.slice(tokens)}`;
  return `${css.trimEnd()}\n\n${block}\n`;
}

// The lines of the rules page that name the tokens.
export function lengthsSection(listRow = LIST_ROW, kept = false) {
  const whose = kept
    ? `${listRow}, the height the rows of the screens that exist already have`
    : `${listRow}, the owner's words of ${OWNER_DAY}`;
  return [
    `## ${LENGTHS_SECTION}`,
    "",
    `The stylesheet's lengths block holds these tokens, and \`${DEFAULTS_FILE}\` says where each comes from. A screen writes the token, never the value:`,
    "",
    "- The width of a focus ring is `--focus-ring-width`: write `ring-(length:--focus-ring-width)`, never `ring-[3px]` or another width written out.",
    `- A row of a list is \`--list-row\` tall (${whose}): the library's table rows take it from the stylesheet; a row of the repository's own writes \`h-(--list-row)\`, never a height written out.`,
    `- A record's name in its row reads in \`text-foreground\` (the owner's words of ${OWNER_DAY}), never in the brand colour.`,
  ].join("\n");
}

// The rules page with its lengths section said again, the rest kept byte for byte: in its place
// where it stands, else at the end. A page the scripts did not write is returned as it is.
export function withLengthsSection(page, listRow = LIST_ROW, kept = false) {
  if (typeof page !== "string" || !page.includes(RULES_TITLE)) return page;
  const heading = `\n## ${LENGTHS_SECTION}\n`;
  const section = lengthsSection(listRow, kept);
  const at = page.indexOf(heading);
  if (at !== -1) {
    const next = page.indexOf("\n## ", at + 1);
    return `${page.slice(0, at)}\n${section}\n${next === -1 ? "" : page.slice(next)}`;
  }
  return `${page.trimEnd()}\n\n${section}\n`;
}

// The files that carry the lengths and the defaults, as they should be: the stylesheet, the
// defaults and the rules page where the scripts wrote one. `read(file)` gives a file's text or null.
// `kept` says the height of a row is the one the repository's screens already have; not given, it
// is what the defaults the repository keeps say of that height.
export function lengthsFiles(read, { stylesheet, rules = null, listRow = LIST_ROW, kept }) {
  const files = {};
  const held = kept ?? keptRowIn(read(DEFAULTS_FILE), listRow);
  const css = read(stylesheet);
  if (css !== null) files[stylesheet] = withLengths(css, listRow);
  files[DEFAULTS_FILE] = defaultsText(listRow, held);
  const page = rules === null ? null : read(rules);
  if (page !== null && page.includes(RULES_TITLE))
    files[rules] = withLengthsSection(page, listRow, held);
  return files;
}

// The stylesheet with the lengths block taken out, as it stood before `withLengths` put it in.
export function withoutLengths(css) {
  const at = css.indexOf(LENGTHS_START);
  const end = css.indexOf(LENGTHS_END);
  if (at === -1 || end < at) return css;
  const head = css.slice(0, at).trimEnd();
  const rest = css.slice(end + LENGTHS_END.length).replace(/^\n+/, "");
  return rest === "" ? `${head}\n` : `${head}\n\n${rest}`;
}

// The height a row of a list is in the stylesheet's lengths block, or null where there is none.
export function listRowIn(css) {
  const at = css.indexOf(LENGTHS_START);
  const end = css.indexOf(LENGTHS_END);
  if (at === -1 || end < at) return null;
  return /--list-row:\s*([^;]+);/.exec(css.slice(at, end))?.[1].trim() ?? null;
}

// The rule plugin 0.124.0 wrote inside the generated block for the rows of the library's table,
// with the height it gave: its place is the lengths block now (decision 0176).
const OLD_ROW_RULE = new RegExp(
  `\\n\\n@layer base \\{\\n {2}${LIBRARY_ROWS.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\{\\n {4}height: ([^;]+);\\n {2}\\}\\n\\}(?=\\n/\\* design-assembly:tokens:end)`,
);

// The stylesheet without that rule, and the height it gave (null where it was not there).
export function withoutOldRowRule(css) {
  const found = OLD_ROW_RULE.exec(css);
  if (!found) return { css, listRow: null };
  return { css: css.replace(OLD_ROW_RULE, ""), listRow: found[1].trim() };
}
