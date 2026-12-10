// The branches of the pictures a verdict carries (spec 0034, step 3) that the tests of the spec's
// table leave out: where the pictures cannot be kept, a dry run, a list that only declares the
// eyes, and a reading for a screen of another kind. Each asserts what is not written. Every test
// runs on a throwaway repository, whose own git folder holds the pictures; nothing calls a model,
// a browser or the network.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { EXIT } from "../scripts/command.mjs";
import { keepShots, keptLines, listMark, sharedShots } from "../scripts/kept-shots.mjs";
import { WAITING_FOLDER } from "../templates/tools/design-assembly/waiting.mjs";
import { briefRepository, BUILT, git, PLANNED } from "./helpers/brief-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const SHOTS = "design/shots";
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const WORDS = "Chọn B, tôi không thích filter của A";
const FILTER = "The status filter is one Select in a group named Filters";

const removals = [];
after(() => removals.forEach((remove) => remove()));
const sample = (change) => {
  const made = briefRepository(change);
  removals.push(made.remove);
  return made.dir;
};
const decide = (dir, ...args) =>
  spawnSync(execPath, [DECIDE, "--target", dir, ...args], { encoding: "utf8" });
const said = (ran) => `${ran.stdout}\n${ran.stderr}`;
const choice = (kind, what, basis = "no ledger says it") =>
  JSON.stringify({ kind, what, where: "src/screens/Orders.tsx:12", basis });
function declare(dir, screen, ...choices) {
  const ran = decide(
    dir,
    "--chosen",
    "--screen",
    screen,
    ...choices.flatMap((one) => ["--choice", one]),
    "--on",
    "2026-12-01",
    "--json",
  );
  assert.notEqual(ran.status, EXIT.wrong, ran.stderr);
  return JSON.parse(ran.stdout).chosen.id;
}
function answers(...lines) {
  const folder = mkdtempSync(path.join(tmpdir(), "design-answers-"));
  removals.push(() => rmSync(folder, { recursive: true, force: true }));
  const file = path.join(folder, "answers.txt");
  writeFileSync(file, `${lines.join("\n")}\n`);
  return file;
}
// The shared folder of a list's pictures, by the real path of the folder git shares.
const kept = (dir, id) =>
  path.join(
    realpathSync(path.dirname(path.dirname(sharedShots(dir)))),
    "design-assembly",
    "shots",
    id,
  );
function plant(dir, id) {
  const folder = kept(dir, id);
  assert.ok(folder.startsWith(`${realpathSync(dir)}${path.sep}`), folder);
  mkdirSync(folder, { recursive: true });
  writeFileSync(path.join(folder, "ready.png"), Buffer.concat([PNG, Buffer.from(id)]));
  writeFileSync(path.join(folder, "taken.json"), "{}\n");
  return folder;
}
const reading = `{"changed": [1], "judgment": {"id": "filters-apart", "layer": "patterns"}}`;

test("spec 0034: a repository outside git keeps no picture: the review says why, and writes nothing", () => {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), "design-no-git-")));
  removals.push(() => rmSync(dir, { recursive: true, force: true }));
  assert.equal(sharedShots(dir), null);
  const list = { id: "chosen-orders-1", choices: [] };
  const done = keepShots(dir, {
    list,
    screen: { id: "orders", file: null },
    widths: [320, 1280],
    shots: [{ state: "ready", width: 1280, theme: "light", file: "shots/a.png" }],
    pictures: [{ file: "shots/a.png", bytes: PNG }],
  });
  assert.match(done.problem, /not in git/);
  assert.match(done.problem, /design-assembly\/shots/);
  assert.equal(done.files, undefined);
  assert.deepEqual(readdirSync(dir), []);
});

test("spec 0034: a dry run of a verdict copies, clears and deletes no picture", () => {
  const dir = sample();
  const list = declare(dir, BUILT, choice("components", FILTER));
  const folder = plant(dir, list);
  const file = answers(`${list} chưa nhận: ${WORDS}`, `${list} reading ${reading}`);
  const ran = decide(dir, "--answers", file, "--by", "Owner", "--on", "2026-12-01", "--dry-run");
  assert.notEqual(ran.status, EXIT.wrong, said(ran));
  assert.equal(existsSync(path.join(dir, SHOTS)), false);
  assert.deepEqual(readdirSync(folder).sort(), ["ready.png", "taken.json"]);
  assert.equal(
    JSON.parse(readFileSync(path.join(dir, WAITING_FOLDER, `${list}.json`))).verdict,
    undefined,
  );
});

test("spec 0034: a list that only declares the eyes says on the decision sheet that it carries no pictures", () => {
  const dir = sample();
  const eye = declare(
    dir,
    BUILT,
    choice("other", "design-critique did not look", "decision:plug-design-review"),
  );
  const sheet = decide(dir);
  assert.notEqual(sheet.status, EXIT.wrong, sheet.stderr);
  const lines = sheet.stdout.split("\n");
  const at = lines.findIndex((line) => line.startsWith(`  ${eye}, the screen`));
  assert.notEqual(at, -1, sheet.stdout);
  assert.match(lines[at + 1], /no pictures: it only declares the eyes/);
  // Reading the sheet writes nothing, in the repository or in the shared folder.
  assert.equal(git(dir, "status", "--porcelain", "--untracked-files=all").includes(SHOTS), false);
  assert.equal(existsSync(kept(dir, eye)), false);
});

test("spec 0034: a reading for a screen of another kind than the screen judged need not name a picture", () => {
  const dir = sample({
    "design/screens.yaml": (screens) =>
      screens.replace(/(id: returns[\s\S]*?)family: list/, "$1family: detail"),
  });
  const list = declare(dir, BUILT, choice("components", FILTER));
  plant(dir, list);
  const file = answers(`${list} chưa nhận: ${WORDS}`, `${list} reading ${reading}`);
  const judged = decide(dir, "--answers", file, "--by", "Owner", "--on", "2026-12-01", "--json");
  assert.notEqual(judged.status, EXIT.wrong, said(judged));
  assert.ok(existsSync(path.join(dir, SHOTS, list, "ready.png")));
  const what = `«${WORDS}» read as the judgment filters-apart (patterns), followed on this screen as: a row of buttons`;
  const stated = JSON.stringify({
    kind: "reading",
    what,
    where: "design/decisions.yaml (judgment filters-apart)",
    basis: "the owner's words",
  });
  const ran = decide(dir, "--chosen", "--screen", PLANNED, "--choice", stated, "--json");
  assert.notEqual(ran.status, EXIT.wrong, said(ran));
  // On the screen of the kind judged the same reading is refused.
  const same = decide(dir, "--chosen", "--screen", BUILT, "--choice", stated, "--json");
  assert.equal(same.status, EXIT.wrong, said(same));
  assert.match(same.stderr, new RegExp(`${SHOTS}/${list}/ready.png`));
});

test("spec 0034: a shared folder kept for another list with the same id is neither copied nor emptied at the verdict, and the sheet and decide say so", () => {
  const dir = sample();
  const list = declare(dir, BUILT, choice("components", FILTER));
  const folder = plant(dir, list);
  // Another worktree of the copy numbered its own list the same and kept its pictures here.
  const theirs = { list, list_mark: "0".repeat(64) };
  writeFileSync(path.join(folder, "taken.json"), `${JSON.stringify(theirs)}\n`);
  const sheet = decide(dir);
  assert.notEqual(sheet.status, EXIT.wrong, sheet.stderr);
  const lines = sheet.stdout.split("\n");
  const at = lines.findIndex((line) => line.startsWith(`  ${list}, the screen`));
  assert.notEqual(at, -1, sheet.stdout);
  assert.match(lines[at + 1], /no pictures: .*another list with the id/);
  const file = answers(`${list} chưa nhận: ${WORDS}`, `${list} reading ${reading}`);
  const judged = decide(dir, "--answers", file, "--by", "Owner", "--on", "2026-12-01");
  assert.notEqual(judged.status, EXIT.wrong, said(judged));
  assert.equal(existsSync(path.join(dir, SHOTS, list)), false);
  assert.deepEqual(readdirSync(folder).sort(), ["ready.png", "taken.json"]);
  assert.deepEqual(JSON.parse(readFileSync(path.join(folder, "taken.json"), "utf8")), theirs);
  assert.match(said(judged), new RegExp(`${list}: [^\\n]*another list with the same id`));
});

test("spec 0034: keeping the pictures marks the list, names a state the review drew no picture of, hashes no file outside the repository, and leaves the pictures kept before where the folder cannot be written", () => {
  const dir = sample();
  const list = {
    id: "chosen-orders-1",
    item: "chosen:orders",
    chosen_on: "2026-12-01",
    choices: [{ kind: "components", what: FILTER, where: "../outside.txt:1", basis: "none" }],
  };
  writeFileSync(path.join(path.dirname(dir), "outside.txt"), "not the repository's\n");
  removals.push(() => rmSync(path.join(path.dirname(dir), "outside.txt"), { force: true }));
  const call = (bytes) =>
    keepShots(dir, {
      list,
      screen: { id: "orders", file: null },
      widths: [320, 1280],
      shots: [
        { state: "ready", width: 1280, theme: "light", file: "shots/ready.png" },
        { state: "empty", width: 1280, theme: "light", file: "shots/empty.png" },
      ],
      pictures: [{ file: "shots/ready.png", bytes }],
    });
  const first = call(Buffer.concat([PNG, Buffer.from("first")]));
  assert.equal(first.problem, undefined, first.problem);
  assert.deepEqual(first.files, ["chosen-orders-1/ready.png"]);
  assert.deepEqual(first.missing, ["empty"]);
  assert.match(keptLines(first).join("\n"), /no picture kept of empty/);
  assert.equal(first.taken.list_mark, listMark(list));
  assert.deepEqual(first.taken.hashes, {});
  const folder = kept(dir, list.id);
  const shots = path.dirname(folder);
  chmodSync(shots, 0o555);
  let second;
  try {
    second = call(Buffer.concat([PNG, Buffer.from("second")]));
  } finally {
    chmodSync(shots, 0o755);
  }
  assert.match(second.problem ?? "", /cannot be written/);
  assert.deepEqual(readdirSync(folder).sort(), ["ready.png", "taken.json"]);
  assert.ok(
    readFileSync(path.join(folder, "ready.png")).equals(Buffer.concat([PNG, Buffer.from("first")])),
  );
  assert.deepEqual(readdirSync(shots), [list.id]);
});

test("spec 0034: at the verdict a picture of design/shots/ the kept pictures no longer hold is taken out, and decide names it", () => {
  const dir = sample();
  const list = declare(dir, BUILT, choice("components", FILTER));
  plant(dir, list);
  mkdirSync(path.join(dir, SHOTS, list), { recursive: true });
  writeFileSync(path.join(dir, SHOTS, list, "gone.png"), PNG);
  const file = answers(`${list} chưa nhận: ${WORDS}`, `${list} reading ${reading}`);
  const judged = decide(dir, "--answers", file, "--by", "Owner", "--on", "2026-12-01");
  assert.notEqual(judged.status, EXIT.wrong, said(judged));
  assert.deepEqual(readdirSync(path.join(dir, SHOTS, list)).sort(), ["ready.png", "taken.json"]);
  assert.ok(said(judged).includes(`${SHOTS}/${list}/gone.png`), said(judged));
});

test("spec 0034: keeping the pictures writes over neither the folder of another list with the same id nor, when the review drew no picture, the pictures kept before", () => {
  const dir = sample();
  const list = {
    id: "chosen-orders-1",
    item: "chosen:orders",
    chosen_on: "2026-12-01",
    choices: [
      { kind: "components", what: FILTER, where: "src/screens/Orders.tsx:12", basis: "none" },
    ],
  };
  const keep = (bytes) =>
    keepShots(dir, {
      list,
      screen: { id: "orders", file: null },
      widths: [1280],
      shots: [{ state: "ready", width: 1280, theme: "light", file: "shots/ready.png" }],
      pictures: bytes ? [{ file: "shots/ready.png", bytes }] : [],
    });
  const folder = plant(dir, list.id);
  const theirs = { list: list.id, list_mark: "0".repeat(64) };
  writeFileSync(path.join(folder, "taken.json"), `${JSON.stringify(theirs)}\n`);
  const refused = keep(Buffer.concat([PNG, Buffer.from("mine")]));
  assert.match(refused.problem ?? "", /another list with the id chosen-orders-1/);
  assert.deepEqual(JSON.parse(readFileSync(path.join(folder, "taken.json"), "utf8")), theirs);
  assert.ok(
    readFileSync(path.join(folder, "ready.png")).equals(Buffer.concat([PNG, Buffer.from(list.id)])),
  );
  // Pictures with no mark are taken as the list's own: they are written over.
  writeFileSync(path.join(folder, "taken.json"), "{}\n");
  const mine = keep(Buffer.concat([PNG, Buffer.from("mine")]));
  assert.equal(mine.problem, undefined, mine.problem);
  assert.equal(mine.taken.list_mark, listMark(list));
  const none = keep(null);
  assert.match(none.problem ?? "", /drew no picture[^;]*the pictures kept before stay/);
  assert.ok(
    readFileSync(path.join(folder, "ready.png")).equals(Buffer.concat([PNG, Buffer.from("mine")])),
  );
  assert.deepEqual(readdirSync(path.dirname(folder)), [list.id]);
});
