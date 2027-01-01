// The size a rule of the decision ledger states for what stands at one place (spec 0039, slice 2).
// A row may say under `measures` what the browser is to draw there:
//
//   - id: header-button-size
//     check: "e2e:tests/e2e/measured-places.spec.ts"
//     measures: "page/page-header/button height=28 radius=6, page/item/icon-button height=28|44"
//
// A place is written as the browser test prints it (measured-places.mjs). A size is in CSS pixels,
// as the browser computes it, and the weight of letters is its number; `24|28` allows both. The
// browser test is red where a screen draws another size. This file only reads the rows; it starts
// no browser.
import { MEASURES } from "./measured-places.mjs";

export const SIZES_KEY = "measures";
// Padding is four sizes, and is compared between the screens only.
const STATED = MEASURES.filter((measure) => measure !== "padding");
const PLACE = /^(?:page|record|layer)\/[^/\s]+\/[^/\s]+$/;

// What a row states: each place with its sizes, by measure; or why it does not read.
export function readSizes(text) {
  const items = [];
  const not = (problem) => ({ items, problem });
  for (const part of String(text ?? "").split(",")) {
    const [place = "", ...words] = part.trim().split(/\s+/);
    if (!PLACE.test(place)) return not(`${part.trim() || "(nothing)"} names no place`);
    if (words.length === 0) return not(`${place} states no size`);
    const sizes = {};
    for (const word of words) {
      const [, measure, said] = /^([a-z]+)=(\d+(?:\.\d+)?(?:\|\d+(?:\.\d+)?)*)$/.exec(word) ?? [];
      if (!STATED.includes(measure))
        return not(`${word} is no size: write one of ${STATED.join(", ")}, as height=28`);
      if (measure in sizes) return not(`${place} states ${measure} twice`);
      if (measure === "width" && !place.endsWith("/icon-button"))
        return not(`${place}: width is measured of an icon-button only`);
      sizes[measure] = said.split("|").map(Number);
    }
    items.push({ place, sizes });
  }
  return { items, problem: null };
}

// What all the rows state, an entry a row and a place, and what is wrong with them, a line each.
export function sizesOf(rows) {
  const found = { sizes: [], problems: [] };
  for (const row of rows ?? []) {
    if (row[SIZES_KEY] === undefined) continue;
    const rule = String(row.id);
    const { items, problem } = readSizes(row[SIZES_KEY]);
    if (problem) {
      found.problems.push(`${rule}: ${SIZES_KEY} «${row[SIZES_KEY]}» does not read: ${problem}`);
      continue;
    }
    for (const { place, sizes } of items) {
      for (const measure of Object.keys(sizes)) {
        const other = found.sizes.find((one) => one.place === place && measure in one.sizes);
        if (other)
          found.problems.push(
            other.rule === rule
              ? `${rule}: ${SIZES_KEY} states ${measure} of ${place} twice`
              : `${other.rule} and ${rule} both state ${measure} of ${place}: nothing says which holds`,
          );
      }
      found.sizes.push({ rule, place, sizes });
    }
  }
  return found;
}

// Whether the text of a browser test is one that measures the places of the screens.
export const measuresHere = (text) => /adapters\/playwright-places\.mjs/.test(text ?? "");
