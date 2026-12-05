// Spec 0021, item 16.1: outside standards are sources of the standard decisions. Each names the
// pages read and the day; one read only through someone else's summary holds no decision; the rule
// "core when seen in two or more sources" stays, so the count of core decisions moves.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { audit } from "../scripts/audit.mjs";
import { sourceProblems } from "../scripts/standard-sources.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STANDARD = JSON.parse(
  readFileSync(path.join(PLUGIN, "references/standard-decisions.json"), "utf8"),
);
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const outside = Object.entries(STANDARD.sources).filter(([, source]) => source?.outside);
const copy = () => JSON.parse(JSON.stringify(STANDARD));

test("the outside standards are sources, each with the pages read and the day", () => {
  assert.ok(outside.length >= 9, `only ${outside.length} outside sources`);
  assert.deepEqual(sourceProblems(STANDARD), []);
  for (const [, source] of outside) {
    assert.ok(
      source.pages.every((page) => page.startsWith("https://")),
      source.name,
    );
    assert.match(source.read, /^\d{4}-\d{2}-\d{2}$/, source.name);
  }
});

test("a source without an address or without a day is red", () => {
  const [id] = outside[0];
  const noPage = copy();
  noPage.sources[id].pages = [];
  assert.match(sourceProblems(noPage).join("\n"), new RegExp(`${id}: no page`));
  const noDay = copy();
  delete noDay.sources[id].read;
  assert.match(sourceProblems(noDay).join("\n"), new RegExp(`${id}: no day`));
});

test("a standard read only through someone else's summary holds no decision", () => {
  const secondary = outside.filter(([, source]) => source.reading === "secondary");
  assert.ok(secondary.length > 0);
  const [id] = secondary[0];
  const leaned = copy();
  leaned.decisions[0].sources.push(id);
  assert.match(sourceProblems(leaned).join("\n"), new RegExp(`${leaned.decisions[0].id}: ${id}`));
});

test("the core rule stands; the outside sources make the core grow from 40, each newly core decision named", () => {
  // The core of 40 was counted on the plugin's own sources before any outside page was read; the
  // owner's verdicts of the re-runs (2026-12-04 on) came long after, so they do not move it.
  const internal = (decision) =>
    decision.sources.filter(
      (id) => typeof STANDARD.sources[id] === "string" && !id.startsWith("owner-verdicts-"),
    );
  const before = STANDARD.decisions.filter((d) => internal(d).length >= 2).map((d) => d.id);
  const after = STANDARD.decisions.filter((d) => d.sources.length >= 2).map((d) => d.id);
  assert.equal(before.length, 40);
  assert.deepEqual(
    after.filter((id) => !before.includes(id)),
    // Item 16.1 made two decisions core; slices 16.3b, 16.3c and 16.3d added nine new ones their
    // outside sources hold; the reading of 2026-12-01 found outside pages for fifteen candidates;
    // item 17.2 added form-field-layout, read at the text-input pages of Carbon and GOV.UK; item
    // 17.1 gave the four foundation candidates the sources read on 2026-12-01.
    [
      "tonal-palette",
      "type-scale-values",
      "spacing-values",
      "radius-value",
      "typeface",
      "motion",
      "theme-modes",
      "status-tone",
      "icons",
      "component-level",
      "read-only-cell",
      "empty-state-actions",
      "navigation-in-frame",
      "focus-after-action",
      "button-verbs-by-task",
      "way-back",
      "errors-after-input",
      "submit-not-disabled",
      "commit-place-by-container",
      "form-field-layout",
      "one-save-per-entity",
      "leave-unsaved-asks",
      "child-saved-with-parent",
      "actions-follow-record-state",
      "feedback-by-delay",
      "paste-login-code",
      "search-filter-pagination",
      "focus-not-obscured",
      "mobile-navigation",
      "web-vitals",
      "page-layouts",
    ],
  );
  // On a repository the test builds, the audit counts the core the rule gives.
  const dir = mkdtempSync(path.join(tmpdir(), "outside-sources-"));
  made.push(dir);
  const result = audit(dir);
  assert.equal(result.coverage.core, after.length);
  assert.equal(result.coverage.core, 71);
});

test("the recordings' allowance covers the move from 40 to 71 and nothing else", async () => {
  const { CORE_SHIFT, beforeCoreShift, coreCount } =
    await import("./helpers/core-shift-0.88.0.mjs");
  assert.equal(coreCount(), CORE_SHIFT.to);
  const now = [
    "coverage: 3 of 71 core decisions answered",
    "      0 of 11 core decisions answered",
    "      no row    page-layouts: Which page layouts exist?",
    "      no row    wcag-aa: Does every page pass the automated accessibility checks?",
  ].join("\n");
  assert.equal(
    beforeCoreShift(now),
    [
      "coverage: 3 of 40 core decisions answered",
      "      0 of 10 core decisions answered",
      "      no row    wcag-aa: Does every page pass the automated accessibility checks?",
    ].join("\n"),
  );
  // Any other count is left as it is, so the recording still turns red on it.
  assert.equal(
    beforeCoreShift("coverage: 3 of 43 core decisions answered"),
    "coverage: 3 of 43 core decisions answered",
  );
  // A standard whose core moved by anything else gets no allowance at all.
  const moved = { decisions: [...STANDARD.decisions, { id: "x", sources: ["a", "b"] }] };
  assert.notEqual(coreCount(moved), CORE_SHIFT.to);
});

test("the allowance swallows only a no-row line of the two decisions, under their own tier", async () => {
  const { beforeCoreShift } = await import("./helpers/core-shift-0.88.0.mjs");
  for (const state of ["held", "claimed", "recorded"]) {
    const now = `      0 of 11 core decisions answered\n      ${state}      page-layouts: Which page layouts exist?`;
    assert.equal(beforeCoreShift(now), now, state);
  }
  // Under a count whose rows belong to another tier, the line stays and the count is not touched.
  const elsewhere = [
    "      0 of 5 core decisions answered",
    "      no row    color-role: Does the source use color roles only, never a raw colour?",
    "      no row    page-layouts: Which page layouts exist?",
  ].join("\n");
  assert.equal(beforeCoreShift(elsewhere), elsewhere);
});

// The answered gained decisions of each sample kind are written down, not read from the audit
// under test: an audit that starts to call one of them otherwise turns the recording red.
const NOW_ADOPTED = [
  "  core decisions: 7 held and re-run here, 0 claimed and not re-run",
  "coverage: 9 of 71 core decisions answered (7 held and re-run here, 0 claimed and not re-run, 2 recorded)",
  "  beyond the core, the ledger also answers: 4 held, 0 claimed, 0 recorded (design-tokens, ledger-shapes, decision-sheet, owner-calls)",
  "",
  "tiers:",
  "  foundations: not reached",
  "      8 of 17 core decisions answered",
].join("\n");
const BEFORE_ADOPTED = [
  "  core decisions: 3 held and re-run here, 0 claimed and not re-run",
  "coverage: 5 of 40 core decisions answered (3 held and re-run here, 0 claimed and not re-run, 2 recorded)",
  "  beyond the core, the ledger also answers: 8 held, 0 claimed, 0 recorded (design-tokens, type-scale-values, spacing-values, radius-value, typeface, ledger-shapes, decision-sheet, owner-calls)",
  "",
  "tiers:",
  "  foundations: not reached",
  "      4 of 13 core decisions answered",
].join("\n");

test("the allowance takes a sample kind's answered gained decisions back from a written table", async () => {
  const { beforeCoreShift, ANSWERED_BY_KIND } = await import("./helpers/core-shift-0.88.0.mjs");
  assert.deepEqual(ANSWERED_BY_KIND.adopted, [
    { id: "type-scale-values", state: "held" },
    { id: "spacing-values", state: "held" },
    { id: "radius-value", state: "held" },
    { id: "typeface", state: "held" },
  ]);
  assert.equal(beforeCoreShift(NOW_ADOPTED, "adopted"), BEFORE_ADOPTED);
  // A kind with nothing answered among the gained ones only has its count read back.
  assert.equal(
    beforeCoreShift("coverage: 3 of 71 core decisions answered", "bare"),
    "coverage: 3 of 40 core decisions answered",
  );
});

test("an audit that calls a gained decision otherwise than the table turns the recording red", async () => {
  const { beforeCoreShift } = await import("./helpers/core-shift-0.88.0.mjs");
  // The same ledger, with spacing-values now read as recorded instead of held.
  const changed = NOW_ADOPTED.replace(
    "(7 held and re-run here, 0 claimed and not re-run, 2 recorded)",
    "(6 held and re-run here, 0 claimed and not re-run, 3 recorded)",
  ).replace("core decisions: 7 held", "core decisions: 6 held");
  assert.notEqual(changed, NOW_ADOPTED, "the change is there to be read");
  assert.notEqual(beforeCoreShift(changed, "adopted"), BEFORE_ADOPTED);
});
