// Where the frame and each template of a repository come from (spec 0026, «nguồn khuôn»). A page
// under design/patterns names its source in the plugin's own machine-read part of `khuon`, under
// `source`: which of four kinds, the need of the catalogue it answers, the block, the registry, the
// file and the pin. The four kinds are a fixed order, the first present wins: the source the owner
// named, the repository's running screens, a registry the repository declares and the owner did
// not name, and the plugin's own templates, the fallback.
//
// Once one page of the folder names a source, the foundation is laid, and from then on every page
// names one, and a block a page names has its row in the catalogue (the intake ledger, by need).
// A page that was there before the foundation and is kept byte for byte is the repository's running
// source: the tool data lists it under `foundation.running`, so it needs no key of its own.
import { readIntakeLedger } from "./intake-ledger.mjs";

// The key of the template's source inside `khuon`: { kind, need, block, registry, file, pin }. Kept
// apart from the table of the kit's keys, since the word is the plugin's own.
export const TEMPLATE_SOURCE = "source";
// The four kinds of source, in the order the foundation walks them.
export const SOURCE_KINDS = ["named", "running", "registry", "plugin"];
export const SOURCE_KEYS = ["kind", "need", "block", "registry", "file", "pin"];
// The needs of the catalogue the frame and the owned templates answer.
export const FOUNDATION_NEEDS = {
  frame: "application-frame",
  record: "open-one-record",
  table: "table-by-column-type",
  list: "list-load-retry-filter",
};
// What a person reads for each need, in a reason.
export const NEED_WORDS = {
  [FOUNDATION_NEEDS.frame]: "frame",
  [FOUNDATION_NEEDS.record]: "record sheet",
  [FOUNDATION_NEEDS.table]: "table by column type",
  [FOUNDATION_NEEDS.list]: "list",
};
// What the tool data keeps of the foundation.
export const FOUNDATION_KEY = "foundation";

const words = (value) => (value === undefined || value === null ? "" : String(value).trim());

// The source a page's `khuon.source` names, each key as text; null where it names none.
export function readSource(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return Object.fromEntries(SOURCE_KEYS.map((key) => [key, words(value[key]) || null]));
}

// The names of the blocks the catalogue holds, by need and by name: the rows of blocks taken in,
// and the components it lists as made before it was kept.
export function catalogueOf(intakeText) {
  if (intakeText === null || intakeText === undefined) return null;
  let data;
  try {
    data = readIntakeLedger(intakeText);
  } catch {
    return null;
  }
  const listed = (value) => (Array.isArray(value) ? value : []);
  const rows = [...listed(data?.blocks), ...listed(data?.before)].filter(
    (row) => row && typeof row === "object",
  );
  return {
    names: new Set(rows.map((row) => words(row.name)).filter(Boolean)),
    needs: new Set(rows.map((row) => words(row.need)).filter(Boolean)),
  };
}

// Whether the foundation is laid: some page names its source, or the tool data says it was laid.
export const foundationLaid = (kinds, foundation = {}) =>
  kinds.some((kind) => kind.source !== null) || Array.isArray(foundation?.running);

// A page that says its source is the one the owner named, when the owner named another or none:
// one line each. `named` is the source the tool data keeps as the owner's (`foundation.named`).
export function namedProblems(kinds, named) {
  return kinds
    .filter((kind) => kind.source?.kind === "named" && kind.source.registry !== (named ?? null))
    .map((kind) =>
      named
        ? `${kind.file} says the owner named ${kind.source.registry ?? "(no registry)"}, and the owner named ${named}`
        : `${kind.file} says the owner named ${kind.source.registry ?? "(no registry)"}, and there is no source named in the tool data: name it with adopt --named`,
    );
}

// What is wrong with the sources of the pages, one line each. Nothing before the foundation is
// laid. `foundation` is { intake, running, named }: the text of the intake ledger, the pages kept
// as the repository's own running source, and the source the owner named.
export function sourceProblems(kinds, foundation = {}) {
  if (!foundationLaid(kinds, foundation)) return [];
  const running = new Set(Array.isArray(foundation?.running) ? foundation.running : []);
  const catalogue = catalogueOf(foundation?.intake ?? null);
  const found = [...namedProblems(kinds, foundation?.named)];
  for (const kind of kinds) {
    if (kind.source === null) {
      if (!running.has(kind.file)) {
        found.push(
          `${kind.file} names no source: write khuon.source, one of ${SOURCE_KINDS.join(", ")}`,
        );
      }
      continue;
    }
    if (!SOURCE_KINDS.includes(kind.source.kind ?? "")) {
      found.push(
        `${kind.file}: the source ${kind.source.kind ?? "(none)"} is not one of ${SOURCE_KINDS.join(", ")}`,
      );
      continue;
    }
    const { block } = kind.source;
    if (block && !(catalogue?.names.has(block) ?? false)) {
      found.push(
        `${kind.file} names the block ${block}, which has no row in the intake ledger: take it in with intake, or name a block the intake ledger has`,
      );
    }
  }
  return found;
}
