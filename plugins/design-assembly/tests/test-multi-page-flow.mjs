// A task over several pages (item 17.5, the later part of candidate 4 of spec 0021): GOV.UK's task
// list, with the status of each task, and its page to check answers before a form is sent, read at
// their own pages. No repository has such a flow yet, so it is a question a repository answers,
// held by one outside source (not core), with an open row of limits saying nothing checks it.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { coreCount } from "./helpers/core-shift-0.88.0.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const json = (file) => JSON.parse(readFileSync(path.join(PLUGIN, file), "utf8"));
const ID = "multi-page-flow";

test("a task over several pages is a standard question of GOV.UK, read at its two pages, and not core", () => {
  const standard = json("references/standard-decisions.json");
  const row = standard.decisions.find((item) => item.id === ID);
  assert.ok(row, `${ID} is a standard decision`);
  assert.equal(row.kind, "standard");
  assert.deepEqual(row.sources, ["gov-uk"]);
  assert.match(row.question, /task list/);
  assert.match(row.question, /check/);
  assert.match(row.question, /\?$/);
  const pages = standard.sources["gov-uk"].pages.join(" ");
  assert.match(pages, /patterns\/complete-multiple-tasks/);
  assert.match(pages, /patterns\/check-answers/);
  // One source: the core does not move.
  assert.equal(coreCount(standard), standard.decisions.filter((d) => d.sources.length >= 2).length);
  assert.ok(row.sources.length < 2);
});

test("an open row of limits says nothing checks it until a repository has such a flow", () => {
  const { limits } = json("references/limits.json");
  const row = limits.find((item) => item.id === "multi-page-flow-unchecked");
  assert.ok(row);
  assert.equal(row.status, "open");
  assert.ok(row.where.some((where) => where.includes(ID)));
});
