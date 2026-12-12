// The record of references gathered for one kind of screen (spec 0035), read and checked: what
// each item is and where it came from, which points the items show, and where each point stands
// against the repository's page of that kind. The agent gathers and writes the record; this file
// only reads it, refuses one that does not hold, and sorts each point. It calls no model and
// fetches nothing.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { LEDGERS } from "../templates/tools/design-assembly/contract.mjs";
import { isDay } from "../templates/tools/design-assembly/waiting.mjs";
import { Refusal } from "./command.mjs";
import { sharedShots } from "./kept-shots.mjs";

// The kinds of source, each answering its own question. `library` only adds to the others: it
// never makes a gathering wide (M3).
export const SOURCE_KINDS = ["product", "research", "kit", "library", "users"];
export const WIDE_KINDS = ["product", "research", "kit", "users"];
export const WIDE_AT = 3;
// Where a point stands against the page of its kind.
export const PLACES = ["matches", "contradicts", "missing"];
// A point is a shared pattern from this many independent origins on (M5).
export const SHARED_AT = 2;
// The languages the questions and the sheet are written in; the record names its own (M12).
export const LANGUAGES = ["en", "vi"];
const ACCESS = ["public", "own-account"];
// What an asked point is about (spec 0036, M4): a look a picture shows, or a behaviour a page to
// click shows. Which of the two pictures of the repository's screen the point recommends.
export const ABOUT = ["look", "behaviour"];
export const RECOMMENDS = ["keep", "change"];
// The items that show a screen anyone can open: an asked point shows their picture (M1).
const SCREEN_KINDS = ["product", "library", "kit"];
export const isPictured = (entry) =>
  SCREEN_KINDS.includes(entry.source) && entry.access !== "own-account";
export const questionId = (kind, point) => `reference-${kind}-${point.id}`;
const NAME = /^[a-z0-9][a-z0-9-]*$/;

export const REFERENCES_FOLDER = "design/references";
export const recordFile = (kind) => `${REFERENCES_FOLDER}/${kind}.json`;
export const sheetFile = (kind) => `${REFERENCES_FOLDER}/${kind}.md`;
export const pageFile = (kind) => `${LEDGERS["screen-kinds"].folder}/${kind}.md`;
export const isKind = (kind) => typeof kind === "string" && NAME.test(kind);

const text = (value) => typeof value === "string" && value.trim() !== "";
const list = (value) => (Array.isArray(value) ? value : []);
// Two origins are one when they differ only by case or by the space around them (M4).
export const originKey = (origin) => origin.trim().toLowerCase();
// Each origin once, as it was first written.
function originsOf(names) {
  const seen = new Map();
  for (const name of names) if (!seen.has(originKey(name))) seen.set(originKey(name), name.trim());
  return [...seen.values()];
}
const squeeze = (words) => words.replace(/\s+/g, " ").trim();

// Why an item does not hold, or null.
function itemProblem(entry, kind, root) {
  const at = `item ${entry?.id ?? "(no id)"}`;
  if (!entry || typeof entry !== "object") return "an item is not an object";
  if (!text(entry.id) || !NAME.test(entry.id))
    return `${at}: id must be lower case words joined by -`;
  if (!SOURCE_KINDS.includes(entry.source)) {
    return `${at}: source ${entry.source} is no kind of source (${SOURCE_KINDS.join(", ")})`;
  }
  for (const key of ["origin", "where", "shows"]) {
    if (!text(entry[key])) return `${at}: no ${key}`;
  }
  if (!isDay(entry.on)) return `${at}: on must be the day it was gathered, YYYY-MM-DD`;
  if (entry.source === "product" && !ACCESS.includes(entry.access)) {
    return `${at}: a product says its access, ${ACCESS.join(" or ")}`;
  }
  if (entry.picture === undefined) return null;
  if (entry.access === "own-account") {
    return `${at}: what is behind the person's own sign-in (own-account) is described in words, never kept as a picture`;
  }
  const folder = `${REFERENCES_FOLDER}/${kind}/`;
  if (!text(entry.picture) || !entry.picture.startsWith(folder) || entry.picture.includes("..")) {
    return `${at}: a picture is kept under ${folder}`;
  }
  if (!existsSync(path.join(root, entry.picture)))
    return `${at}: the picture ${entry.picture} is not there`;
  return null;
}

// Why the place of a point against the page does not hold, or null. `lines` are the page's lines,
// or null when the repository has no page of the kind.
function placeProblem(entry, shared, lines, page) {
  const at = `point ${entry.id}`;
  if (entry.page === undefined) {
    return shared && lines ? `${at} is shared and says no place against ${page}` : null;
  }
  if (!PLACES.includes(entry.page)) return `${at}: page must be one of ${PLACES.join(", ")}`;
  if (entry.page === "missing") {
    if (entry.line !== undefined || entry.quote !== undefined) {
      return `${at} is missing from the page, so it cites no line of it`;
    }
  } else {
    if (!lines) return `${at} cites ${page}, which is not there`;
    if (!Number.isInteger(entry.line) || entry.line < 1) {
      return `${at} ${entry.page} the page, so it names the line of ${page} it rests on`;
    }
    if (!text(entry.quote)) return `${at}: no quote of line ${entry.line}`;
    const said = lines[entry.line - 1];
    if (said === undefined || !squeeze(said).includes(squeeze(entry.quote))) {
      return `${at}: «${entry.quote}» is no longer at line ${entry.line} of ${page}; sort it again`;
    }
  }
  if (shared && lines && entry.page !== "matches") {
    for (const key of ["recommend", "because"]) {
      if (!text(entry[key])) {
        return `${at} becomes a question, so it says what it recommends and what that rests on (no ${key})`;
      }
    }
  }
  return null;
}

// Why the pictures of the repository's screen an asked point names do not hold, or null: names of
// files in the folder git shares (spec 0034), each one there.
function shotsProblem(at, shots, folder) {
  const plain = (value) =>
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((name) => text(name) && !/[\\/]/.test(name) && !name.startsWith("."));
  if (!shots || typeof shots !== "object" || !plain(shots.keep)) {
    return `${at}: shots.keep names the pictures of the screen as it stands, drawn as review draws it`;
  }
  if (shots.change !== undefined && !plain(shots.change)) {
    return `${at}: shots.change names the pictures of the change`;
  }
  if (folder === null) {
    return `${at}: the pictures of the screen wait in the folder git shares between worktrees, and the repository is no git copy`;
  }
  const gone = [...shots.keep, ...(shots.change ?? [])].find(
    (name) => !existsSync(path.join(folder, name)),
  );
  return gone ? `${at}: the picture ${gone} is not in ${folder}` : null;
}

// Why what an asked point shows the owner does not hold, or null (spec 0036): the pictures of its
// sources, of the screen as it stands and of the change, and a page to click for a behaviour.
function shownProblem(entry, byId, root, kind) {
  const at = `point ${entry.id} becomes a question`;
  const bare = list(entry.items).find(
    (id) => isPictured(byId.get(id)) && byId.get(id).picture === undefined,
  );
  if (bare) return `${at}, so the item ${bare} it rests on keeps its picture`;
  if (!ABOUT.includes(entry.about)) {
    return `${at}, so it says whether it is about ${ABOUT.join(" or ")} (about)`;
  }
  if (!RECOMMENDS.includes(entry.recommends)) {
    return `${at}, so it says which pictures it recommends, ${RECOMMENDS.join(" or ")} (recommends)`;
  }
  const shared = sharedShots(root);
  const folder = shared === null ? null : path.join(shared, questionId(kind, entry));
  const shots = shotsProblem(at, entry.shots, folder);
  if (shots) return shots;
  const why = entry.no_trial;
  if (
    (entry.shots.change === undefined) === (why === undefined) ||
    (why !== undefined && !text(why))
  ) {
    return `${at}: it shows the change (shots.change), or says why it does not (no_trial); one of the two`;
  }
  if (entry.trial === undefined) {
    return entry.about === "behaviour" && why === undefined
      ? `${at} about a behaviour, so it names a page to click (trial), or why there is none (no_trial)`
      : null;
  }
  const { path: route, file } = entry.trial ?? {};
  if (!text(route) || !text(file) || file.includes("..") || !existsSync(path.join(root, file))) {
    return `${at}: trial names the path of the page to click and its file, a file of the repository`;
  }
  return null;
}

// The record of a kind, read and checked, with each point sorted; a Refusal when it does not hold.
export function readRecord(root, kind) {
  const file = recordFile(kind);
  const full = path.join(root, file);
  if (!existsSync(full)) {
    throw new Refusal(
      `no record of references for ${kind}: the agent writes ${file} first (skill references)`,
    );
  }
  let record;
  try {
    record = JSON.parse(readFileSync(full, "utf8"));
  } catch (error) {
    throw new Refusal(`${file} is not JSON: ${error.message}`);
  }
  const refuse = (why) => new Refusal(`${file}: ${why}. Nothing was written`);
  if (record?.kind !== kind) throw refuse(`kind is ${record?.kind}, not ${kind}`);
  if (!text(record.question)) throw refuse("no question the references answer");
  if (record.name !== undefined && !text(record.name)) {
    throw refuse("name is the kind of screen as people call it, written out");
  }
  if (record.language !== undefined && !LANGUAGES.includes(record.language)) {
    throw refuse(
      `language ${record.language} is none the sheet is written in (${LANGUAGES.join(", ")})`,
    );
  }
  const items = list(record.items);
  if (items.length === 0) throw refuse("no item");
  const seen = new Set();
  for (const entry of items) {
    const problem = itemProblem(entry, kind, root);
    if (problem) throw refuse(problem);
    if (seen.has(entry.id)) throw refuse(`two items have the id ${entry.id}`);
    seen.add(entry.id);
  }
  for (const source of new Set(items.map((entry) => entry.source))) {
    if (!text(record.asked?.[source])) {
      throw refuse(`items of the kind ${source} answer no question of their own (asked.${source})`);
    }
  }
  const page = pageFile(kind);
  const lines = existsSync(path.join(root, page))
    ? readFileSync(path.join(root, page), "utf8").split("\n")
    : null;
  const byId = new Map(items.map((entry) => [entry.id, entry]));
  const points = [];
  for (const entry of list(record.points)) {
    if (!text(entry?.id) || !NAME.test(entry.id))
      throw refuse("a point's id must be lower case words joined by -");
    if (points.some((other) => other.id === entry.id))
      throw refuse(`two points have the id ${entry.id}`);
    if (!text(entry.says)) throw refuse(`point ${entry.id} says nothing`);
    const named = list(entry.items);
    if (named.length === 0) throw refuse(`point ${entry.id} names no item`);
    const unknown = named.find((id) => !byId.has(id));
    if (unknown) throw refuse(`point ${entry.id} names ${unknown}, which is no item`);
    const origins = originsOf(named.map((id) => byId.get(id).origin));
    const shared = origins.length >= SHARED_AT;
    const problem = placeProblem(entry, shared, lines, page);
    if (problem) throw refuse(problem);
    const asked = shared && lines && entry.page !== "matches";
    const shown = asked ? shownProblem(entry, byId, root, kind) : null;
    if (shown) throw refuse(shown);
    points.push({
      ...entry,
      state: shared ? "shared" : "idea",
      origins,
      kinds: [...new Set(named.map((id) => byId.get(id).source))],
    });
  }
  const language = record.language ?? "en";
  // The kind as people call it: the record's name, else the heading of its page, else its code.
  const heading = (lines ?? []).find((line) => /^# \S/.test(line));
  const name = text(record.name) ? record.name.trim() : (heading?.slice(2).trim() ?? kind);
  return { record, language, name, items, points, page: lines ? page : null, lines };
}

// How many items of each kind of source, whether the gathering is wide, and which kinds it lacks.
export function breadthOf(items) {
  const sources = Object.fromEntries(
    SOURCE_KINDS.map((kind) => [kind, items.filter((entry) => entry.source === kind).length]),
  );
  const present = WIDE_KINDS.filter((kind) => sources[kind] > 0);
  const wide = present.length >= WIDE_AT;
  return {
    sources,
    wide,
    missing_kinds: wide ? [] : WIDE_KINDS.filter((kind) => sources[kind] === 0),
  };
}
