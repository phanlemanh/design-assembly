// The review reaches a screen the way a person does (specification 0037): a file of the repository,
// design/reach.json, says how a state is reached where the application keeps no screen list the
// review reads (a record opened as a panel by its address, on another screen), and names a session
// file the repository's own browser tests wrote, for a screen behind a sign-in. The review never
// reads a password and never writes a session; a page that opens on a sign-in page is said, never
// drawn under the screen's name.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { EXIT } from "../scripts/command.mjs";
import { readReach } from "../scripts/reach.mjs";
import { canDraw, reviewRepository, WIDTHS } from "./helpers/review-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REVIEW = path.join(PLUGIN, "scripts/review.mjs");

const removals = [];
after(() => removals.forEach((remove) => remove()));
const folder = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "design-reach-"));
  removals.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const sample = (options) => {
  const made = reviewRepository(options);
  removals.push(made.remove);
  return made.dir;
};
const review = (dir, args = []) =>
  spawnSync(execPath, [REVIEW, "orders", "--target", dir, "--json", ...args], {
    encoding: "utf8",
  });
const reachFile = (reach) => ({ "design/reach.json": `${JSON.stringify(reach, null, 2)}\n` });

// The session a repository's browser tests write once signed in: one cookie, for this machine by
// the other of its two names, as a test run on another port would leave it.
const SESSION = "e2e/.auth/user.json";
const sessionFile = () => ({
  [SESSION]: `${JSON.stringify({
    cookies: [
      {
        name: "signed",
        value: "yes",
        domain: "127.0.0.1",
        path: "/",
        expires: -1,
        httpOnly: false,
        secure: false,
        sameSite: "Lax",
      },
    ],
    origins: [],
  })}\n`,
});

function tree(dir, at = "") {
  return readdirSync(path.join(dir, at))
    .sort()
    .filter((name) => !(at === "" && ["node_modules", ".git"].includes(name)))
    .flatMap((name) => {
      const relative = path.posix.join(at, name);
      const full = path.join(dir, relative);
      if (lstatSync(full).isDirectory()) return [`${relative}/`, ...tree(dir, relative)];
      return [`${relative} ${createHash("sha256").update(readFileSync(full)).digest("hex")}`];
    });
}
const hashOf = (dir) => createHash("sha256").update(tree(dir).join("\n")).digest("hex");

// A run that draws, or a skip where this machine has nothing to draw with.
function drawn(t, called) {
  if (/Executable doesn't exist|browserType\.launch/.test(called.stderr)) {
    t.skip("the browser of this machine is not installed");
    return false;
  }
  return true;
}
const states = (result) => [...new Set(result.shots.map((shot) => shot.state))];

test("reach.json is read with each state's way in, and a file that says it wrong is refused with what is wrong", () => {
  const dir = sample({
    listed: false,
    files: reachFile({
      version: 1,
      session: SESSION,
      screens: { orders: [{ name: "record", path: "/?record=7", shows: "Record 7" }] },
    }),
  });
  const read = readReach(dir);
  assert.equal(read.problem, undefined);
  assert.equal(read.session, SESSION);
  assert.deepEqual(read.statesOf("orders"), [
    { name: "record", path: "/?record=7", shows: "Record 7" },
  ]);
  assert.deepEqual(read.statesOf("returns"), []);
  assert.deepEqual(readReach(sample({})).statesOf("orders"), []);

  for (const [reach, words] of [
    [{ version: 1, screens: { orders: [{ name: "record", path: "?record=7" }] } }, /path/],
    [{ version: 1, session: "/Users/someone/state.json", screens: {} }, /session/],
    [{ version: 1, session: "../state.json", screens: {} }, /session/],
    [{ version: 1, screens: { orders: [{ path: "/" }] } }, /name/],
    [{ version: 1, screens: { orders: [{ name: "a", steps: [{ open: "x" }] }] } }, /step/],
    [{ version: 2, screens: {} }, /version/],
  ]) {
    const bad = sample({ listed: false, files: reachFile(reach) });
    assert.match(readReach(bad).problem, words, JSON.stringify(reach));
    const called = review(bad);
    assert.equal(called.status, EXIT.wrong, called.stderr);
    assert.equal(JSON.parse(called.stdout).refused.code, "reach-refused");
  }
});

test("criterion 1: with no screen list, a state reach.json opens by its address is drawn at every width, light and dark", (t) => {
  if (!canDraw())
    return void t.skip("the repository this plugin lives in has nothing to draw with");
  const dir = sample({
    planted: [],
    listed: false,
    files: reachFile({
      version: 1,
      screens: { orders: [{ name: "record", path: "/?record=7", shows: "Record 7" }] },
    }),
  });
  const before = hashOf(dir);
  const out = folder();
  const called = review(dir, ["--states", "--out", out]);
  if (!drawn(t, called)) return;
  assert.ok([EXIT.done, EXIT.work].includes(called.status), called.stderr);
  const result = JSON.parse(called.stdout);
  assert.deepEqual(states(result), ["ready", "record"]);
  assert.deepEqual(
    result.shots.filter((shot) => shot.state === "record").map((s) => [s.width, s.theme]),
    WIDTHS.flatMap((width) => ["light", "dark"].map((theme) => [width, theme])),
  );
  // What reach.json does not say is still named as not drawn.
  assert.ok(result.unjudged.some((item) => /The state empty was not drawn/.test(item.note)));
  assert.equal(hashOf(dir), before);
});

test("criterion 4: where the screen list says how a state is reached it goes first, and reach.json adds what it does not say", (t) => {
  if (!canDraw())
    return void t.skip("the repository this plugin lives in has nothing to draw with");
  const dir = sample({
    planted: [],
    files: reachFile({
      version: 1,
      screens: {
        orders: [
          { name: "empty", path: "/?record=never", shows: "Record never" },
          { name: "record", path: "/?record=7", shows: "Record 7" },
        ],
      },
    }),
  });
  const called = review(dir, ["--states"]);
  if (!drawn(t, called)) return;
  const result = JSON.parse(called.stdout);
  assert.deepEqual(states(result), ["ready", "empty", "record"]);
  assert.ok(!result.unjudged.some((item) => item.kind === "state-not-drawn"));
});

test("criterion 2: a screen behind a sign-in is drawn with the session the repository's tests wrote, and nothing of the repository changes", (t) => {
  if (!canDraw())
    return void t.skip("the repository this plugin lives in has nothing to draw with");
  const dir = sample({
    planted: [],
    signIn: true,
    files: { ...reachFile({ version: 1, session: SESSION, screens: {} }), ...sessionFile() },
  });
  const before = hashOf(dir);
  const out = folder();
  const called = review(dir, ["--out", out]);
  if (!drawn(t, called)) return;
  assert.ok([EXIT.done, EXIT.work].includes(called.status), called.stderr);
  const result = JSON.parse(called.stdout);
  assert.deepEqual(states(result), ["ready"]);
  assert.equal(result.shots.length, WIDTHS.length * 2);
  assert.equal(hashOf(dir), before);
});

test("criterion 2: a session file git keeps is refused before anything is drawn", () => {
  const dir = sample({
    signIn: true,
    files: { ...reachFile({ version: 1, session: SESSION, screens: {} }), ...sessionFile() },
  });
  spawnSync("git", ["add", SESSION], { cwd: dir });
  const out = folder();
  const called = review(dir, ["--out", out]);
  assert.equal(called.status, EXIT.wrong, called.stderr);
  const { refused } = JSON.parse(called.stdout);
  assert.equal(refused.code, "session-tracked");
  assert.match(refused.why, /e2e\/\.auth\/user\.json/);
  assert.deepEqual(readdirSync(out), []);
});

test("criterion 3: a screen that opens on a sign-in page is said, never drawn under its name", (t) => {
  if (!canDraw())
    return void t.skip("the repository this plugin lives in has nothing to draw with");
  for (const [files, words] of [
    [{}, /no session is declared in design\/reach\.json/],
    [
      reachFile({ version: 1, session: SESSION, screens: {} }),
      /e2e\/\.auth\/user\.json is not there/,
    ],
  ]) {
    const dir = sample({ planted: [], signIn: true, files });
    const out = folder();
    const called = review(dir, ["--out", out]);
    if (!drawn(t, called)) return;
    assert.equal(called.status, EXIT.wrong, called.stderr);
    const { refused } = JSON.parse(called.stdout);
    assert.equal(refused.code, "signed-out");
    assert.match(refused.why, /sign-in page \(\/login\)/);
    assert.match(refused.why, words);
    assert.deepEqual(readdirSync(out), []);
  }
});

test("the skill says how a screen is reached through reach.json and a session, and never with a password", () => {
  const skill = readFileSync(path.join(PLUGIN, "skills/review/SKILL.md"), "utf8");
  for (const words of [
    "design/reach.json",
    "session",
    "reach-refused",
    "session-tracked",
    "signed-out",
  ]) {
    assert.ok(skill.includes(words), words);
  }
  assert.match(skill, /never .{0,40}password/i);
});
