// The layout question of an entity and task two screens carry is asked once (item 16.7, limit
// brief-layout-asked-per-screen): the sheet queues it under an item shared by every screen that
// carries the pair, `screens:layout:Entity.task`, the way the slot of changes to the data model
// shares its question. Queueing the sheets of both screens leaves one question, and its answer
// settles the slot on both. A repository whose tool is older than the release that reads the
// shared item is asked in the form its tool reads. Nothing calls a model or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  itemProblem,
  SHARED_SLOTS,
  sharedItem,
  sharedNames,
} from "../templates/tools/design-assembly/waiting.mjs";
import { BUILT, briefRepository, lines, PLANNED } from "./helpers/brief-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BRIEF = path.join(PLUGIN, "scripts/brief.mjs");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const WAITING = "design/waiting";
const VIEW = "screens:layout:Order.view";

const removals = [];
after(() => removals.forEach((remove) => remove()));
const sample = (change = {}) => {
  const made = briefRepository(change);
  removals.push(made.remove);
  return made.dir;
};
const run = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
const sheet = (dir, id) => {
  const called = run(BRIEF, id, "--target", dir, "--json");
  assert.ok([0, 1].includes(called.status), called.stderr);
  return JSON.parse(called.stdout).slots.find((slot) => slot.id === "layout");
};
const queue = (dir, id) => {
  const called = run(BRIEF, id, "--target", dir, "--queue");
  assert.notEqual(called.status, 2, called.stderr);
};
// The questions of the waiting list about the layout, each with its item.
const layoutQuestions = (dir) => {
  const folder = path.join(dir, WAITING);
  return readdirSync(folder)
    .filter((name) => name.endsWith(".json"))
    .map((name) => JSON.parse(readFileSync(path.join(folder, name), "utf8")))
    .filter((row) => /layout/.test(String(row.item)));
};
const stamped = (version) => ({
  "design/tool-stamp.json": `${JSON.stringify({ version, tree: "0".repeat(40) }, null, 2)}\n`,
});
// The structure ledger with the row of Order × edit alone: Order × view, which both screens open
// with, is the one pair nobody decided.
const EDIT_ONLY = lines(
  "version: 1",
  "rows:",
  "  - entity: Order",
  "    task: edit",
  "    surface: dialog",
  "    mode: edit",
  `    screen: ${BUILT}`,
);
// The release whose tool first reads the shared layout item.
const stampedNow = () => stamped("0.96.0");

test("the waiting list takes a layout question shared by the screens that carry the pair, named by entity and task", () => {
  assert.equal(SHARED_SLOTS.layout, true);
  assert.equal(sharedItem("layout", ["Order.view"]), VIEW);
  assert.equal(itemProblem(VIEW), null);
  assert.deepEqual(sharedNames("screens:layout:Order.edit+Order.view", "layout"), [
    "Order.edit",
    "Order.view",
  ]);
  assert.notEqual(itemProblem("screens:layout"), null);
});

test("a pair two screens carry is asked once: both sheets queued, one question; its answer settles both", () => {
  const dir = sample({ ...stampedNow(), "design/structure.yaml": EDIT_ONLY });
  const open = sheet(dir, BUILT);
  assert.equal(open.state, "open");
  assert.equal(open.ask.item, VIEW);
  assert.match(open.ask.question, /^For every screen that carries Order × view, slot 13, layout/);
  assert.match(open.ask.question, /one question for every such screen/);
  assert.equal(sheet(dir, PLANNED).ask.item, VIEW);
  queue(dir, BUILT);
  queue(dir, PLANNED);
  const asked = layoutQuestions(dir);
  assert.deepEqual(
    asked.map((row) => row.item),
    [VIEW],
  );
  const [first, second] = [sheet(dir, BUILT), sheet(dir, PLANNED)];
  assert.equal(first.state, "asked");
  assert.equal(second.state, "asked");
  assert.equal(first.asked.id, second.asked.id);
  // The owner answers the one question on the decision sheet: both sheets read it.
  const answers = path.join(mkdtempSync(path.join(tmpdir(), "layout-once-")), "answers.txt");
  removals.push(() => rmSync(path.dirname(answers), { recursive: true, force: true }));
  writeFileSync(answers, `${first.asked.id} A page of its own, read only\n`);
  const said = run(DECIDE, "--target", dir, "--answers", answers, "--by", "Owner Of The Sample");
  assert.ok([0, 1].includes(said.status), said.stderr);
  for (const id of [BUILT, PLANNED]) {
    const slot = sheet(dir, id);
    assert.equal(slot.state, "settled", id);
    assert.equal(slot.settled_by.id, first.asked.id);
  }
});

test("a screen that carries more pairs asks for them together, and a question about fewer never waits beside it", () => {
  // No structure ledger: the built screen carries Order × view and Order × edit, the planned one
  // Order × view alone. Whichever sheet is queued first, one question holds the pair they share.
  for (const order of [
    [BUILT, PLANNED],
    [PLANNED, BUILT],
  ]) {
    const dir = sample({ ...stampedNow(), "design/structure.yaml": null });
    assert.equal(sheet(dir, BUILT).ask.item, "screens:layout:Order.edit+Order.view");
    for (const id of order) queue(dir, id);
    const [first, second] = [sheet(dir, BUILT), sheet(dir, PLANNED)];
    assert.equal(first.state, "asked", order.join(" then "));
    assert.equal(second.state, "asked", order.join(" then "));
    assert.equal(first.asked.id, second.asked.id, order.join(" then "));
    const live = layoutQuestions(dir).filter(
      (row) => !layoutQuestions(dir).some((other) => (other.replaces ?? []).includes(row.id)),
    );
    assert.deepEqual(
      live.map((row) => row.item),
      ["screens:layout:Order.edit+Order.view"],
      order.join(" then "),
    );
  }
});

test("a repository whose tool is older than the shared layout item is asked in the form its tool reads", () => {
  const dir = sample({ ...stamped("0.95.0"), "design/structure.yaml": EDIT_ONLY });
  assert.equal(sheet(dir, BUILT).ask.item, `screen:${BUILT}:layout`);
  queue(dir, BUILT);
  assert.deepEqual(
    layoutQuestions(dir).map((row) => row.item),
    [`screen:${BUILT}:layout`],
  );
});

test("a question asked under a screen's own item before this release is still the slot's question", () => {
  const dir = sample({ ...stamped("0.95.0"), "design/structure.yaml": EDIT_ONLY });
  queue(dir, BUILT);
  writeFileSync(path.join(dir, "design/tool-stamp.json"), Object.values(stampedNow())[0]);
  const slot = sheet(dir, BUILT);
  assert.equal(slot.state, "asked");
  assert.equal(slot.asked.id, `screen-${BUILT}-layout`);
});

test("the limit brief-layout-asked-per-screen is closed, naming what holds it", () => {
  const { limits } = JSON.parse(readFileSync(path.join(PLUGIN, "references/limits.json"), "utf8"));
  const row = limits.find((item) => item.id === "brief-layout-asked-per-screen");
  assert.equal(row.status, "closed");
  assert.match(row.closed_by, /screens:layout/);
});
