// Plan item 26.8, the builder's contract met with the setup's lengths (decision 0176): one upgrade
// writes both sections of the rules page, «Lengths and defaults» and «The same on every screen»,
// the second on top of the first; and design/defaults.json — the one place the owner's defaults
// live — carries the owner's verdict of 2026-12-05 as the rules page says it. Every repository is
// a fixture in a temporary folder; the network is unreachable.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import path from "node:path";
import { after, test } from "node:test";

import { SEARCH_AND_FILTERS } from "../scripts/lengths.mjs";
import {
  cleanupSetupFloor,
  DEFAULTS,
  LATER_OWNER,
  pretty,
  put,
  RULES,
  run,
  sampleFloor,
  setUpAlone,
  text,
} from "./helpers/setup-floor-26-8.mjs";

after(cleanupSetupFloor);

const LENGTHS = "## Lengths and defaults";
const SAME = "## The same on every screen";
const section = (page, heading) => {
  const start = page.indexOf(heading);
  if (start === -1) return null;
  const next = page.indexOf("\n## ", start + heading.length);
  return page.slice(start, next === -1 ? page.length : next);
};

// A repository set up before both sections: its rules page without them, an older stamp.
function setUpBefore() {
  const dir = sampleFloor();
  setUpAlone(dir);
  const page = text(dir, RULES);
  const without = page
    .replace(/\n## Lengths and defaults\n[\s\S]*?(?=\n## |$)/, "")
    .replace(/\n## The same on every screen\n[\s\S]*?(?=\n## |$)/, "");
  put(dir, RULES, `${without.trimEnd()}\n\n## Our own note\n\n- Kept by hand.\n`);
  rmSync(path.join(dir, DEFAULTS));
  const stamp = JSON.parse(text(dir, "design/tool-stamp.json"));
  put(dir, "design/tool-stamp.json", pretty({ ...stamp, version: "0.124.0" }));
  put(
    dir,
    "tools/design-assembly/scale.mjs",
    `${text(dir, "tools/design-assembly/scale.mjs")}// older\n`,
  );
  return dir;
}

test("one upgrade writes both sections of the rules page and keeps the rest", () => {
  const dir = setUpBefore();
  const before = text(dir, RULES);
  assert.equal(section(before, LENGTHS), null);
  assert.equal(section(before, SAME), null);
  const ran = run("upgrade.mjs", ["--target", dir, "--json"]);
  assert.equal(ran.status, 0, ran.stderr);
  const page = text(dir, RULES);
  const lengths = section(page, LENGTHS);
  const same = section(page, SAME);
  assert.ok(lengths, "the upgrade dropped «Lengths and defaults»");
  assert.ok(same, "the upgrade wrote no «The same on every screen»");
  assert.match(lengths, /h-\(--list-row\)/);
  assert.ok(same.includes(SEARCH_AND_FILTERS), same);
  assert.match(page, /## Our own note\n\n- Kept by hand\./);
  // Each section once.
  assert.equal(page.split(LENGTHS).length, 2);
  assert.equal(page.split(SAME).length, 2);
});

test("the search-and-filters default is in design/defaults.json and on the rules page alike", () => {
  const dir = sampleFloor();
  setUpAlone(dir);
  const item = JSON.parse(text(dir, DEFAULTS)).defaults.find((d) => d.id === "search-and-filters");
  assert.ok(item, "design/defaults.json has no search-and-filters");
  assert.equal(item.source, LATER_OWNER);
  assert.equal(item.use, SEARCH_AND_FILTERS);
  assert.ok(section(text(dir, RULES), SAME).includes(item.use));
});
