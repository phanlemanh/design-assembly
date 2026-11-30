// The sources of the standard decisions (references/standard-decisions.json). An internal source is
// a sentence; an outside standard is an object that names the pages read and the day they were read.
// A standard read only through someone else's summary ("reading": "secondary") is listed so that
// the reading is on record, and holds no decision: it never makes a decision core.

const DAY = /^\d{4}-\d{2}-\d{2}$/;

// Every line names the source or decision at fault; an empty list means the sources are sound.
export function sourceProblems(standard) {
  const problems = [];
  const sources = standard.sources ?? {};
  for (const [id, source] of Object.entries(sources)) {
    if (typeof source === "string") continue;
    if (!source || source.outside !== true) {
      problems.push(`${id}: a source is a sentence or an outside standard`);
      continue;
    }
    if (!source.name) problems.push(`${id}: no name`);
    const pages = Array.isArray(source.pages) ? source.pages : [];
    if (pages.length === 0) problems.push(`${id}: no page address`);
    for (const page of pages) {
      if (!String(page).startsWith("https://")) problems.push(`${id}: ${page} is not an address`);
    }
    if (!DAY.test(String(source.read ?? ""))) problems.push(`${id}: no day it was read`);
    if (!["page", "secondary"].includes(source.reading)) {
      problems.push(`${id}: reading is "page" or "secondary"`);
    }
  }
  for (const decision of standard.decisions ?? []) {
    for (const id of decision.sources ?? []) {
      if (sources[id]?.reading === "secondary") {
        problems.push(
          `${decision.id}: ${id} was read only through a summary and holds no decision`,
        );
      }
    }
  }
  return problems;
}
