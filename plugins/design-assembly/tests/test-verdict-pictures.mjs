// The owner's taste travels as a picture (spec 0034, item 29.4). The review keeps the pictures of a
// built screen in the folder git shares between every worktree of a copy (--keep-shots); the owner's
// verdict copies into design/shots/ the pictures a row of the repository uses, and nothing else; the
// brief of a screen of the same kind hands each row from a verdict its pictures to follow and to
// avoid, with the part each names; a reading of such a row names the picture it followed; the pack
// of a review lists them for the eyes. The words of a verdict gain two places: praise inside a
// verdict not taken, and «nhận: lời» with a reading, each a row. Every test runs on a throwaway
// repository, and keeps its pictures in that repository's own git folder; nothing calls a model or
// the network, and a test that draws a screen skips on a machine with no build or browser to draw
// with, as the review's own tests do.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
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
import { inflateSync } from "node:zlib";

import { EXIT } from "../scripts/command.mjs";
import { VERSION } from "../scripts/stamp.mjs";
import { eyeDeclarations, lookedAt } from "../scripts/review-eyes.mjs";
import { parseLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { sheetProblem } from "../templates/tools/design-assembly/owner-calls.mjs";
import {
  readWaiting,
  rowProblems,
  WAITING_FOLDER,
} from "../templates/tools/design-assembly/waiting.mjs";
import { briefRepository, BUILT, commitAll, git, PLANNED } from "./helpers/brief-repo.mjs";
import { adopted, cleanup, gate } from "./helpers/core-family.mjs";
import { cleanupFixed, gitOf, run as fixedRun } from "./helpers/fixed-result.mjs";
import { repoAt, runAt } from "./helpers/released-repo.mjs";
import { canDraw, reviewRepository } from "./helpers/review-repo.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const BRIEF = path.join(PLUGIN, "scripts/brief.mjs");
const REVIEW = path.join(PLUGIN, "scripts/review.mjs");
const LEDGER = "design/decisions.yaml";
const SHOTS = "design/shots";
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
// The states each sample's screen list reaches, and the widest width the review sample declares.
const STATES = ["empty", "ready"];
const WIDEST = 1280;
const OWNER = "Owner";
const [D1, D2, D3, D4] = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"];
// The owner's words on the orders screen of the sample application, round 26.8.
const WORDS = "Chọn B, tôi không thích filter của A, nhưng thích màu status của A";
const LATER = "Chữ rỗng phải nói bước kế tiếp";
// What the builder of the orders screen declared, as the lists of round 26.8 say it.
const FILTER = "The status filter is one Select in a group named Filters";
const COLOURS = "The status badges take the tone of each state";
const COUNT = "The count of orders stands right of the filter";
const BUTTONS = "The status filter is a row of buttons under Filter by status";
const ORDERS_AT = "src/screens/Orders.tsx:12";
// The rows a verdict writes, and the lists of the planted history.
const FILTERS_ROW = "filters-apart";
const PRAISE_ROW = "status-colours-kept";
const BARE_ROW = "empty-says-next";
const AVOID = `chosen-${BUILT}-1`;
const FOLLOW = `chosen-${BUILT}-2`;
const BARE = `chosen-${PLANNED}-1`;
const LONE_ROW = "count-beside-the-title";
const LONE = `chosen-${PLANNED}-2`;
const ALONE = "Số đơn đứng cạnh tiêu đề";

const removals = [];
after(() => {
  removals.forEach((remove) => remove());
  cleanup();
  cleanupFixed();
});
const sample = (change) => {
  const made = briefRepository(change);
  removals.push(made.remove);
  return made.dir;
};
const node = (script, ...args) => spawnSync(execPath, [script, ...args], { encoding: "utf8" });
const decide = (dir, ...args) => node(DECIDE, "--target", dir, ...args);
const said = (ran) => `${ran.stdout}\n${ran.stderr}`;
const put = (dir, file, content) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), content);
};
const text = (dir, file) =>
  existsSync(path.join(dir, file)) ? readFileSync(path.join(dir, file), "utf8") : null;
const json = (data) => `${JSON.stringify(data, null, 2)}\n`;
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const listOf = (dir, id) => JSON.parse(text(dir, `${WAITING_FOLDER}/${id}.json`));
const reading = (data) => JSON.stringify(data);
const choice = (kind, what, where = ORDERS_AT) =>
  JSON.stringify({ kind, what, where, basis: "no ledger says it" });
const pngsIn = (folder) =>
  existsSync(folder)
    ? readdirSync(folder)
        .filter((name) => name.endsWith(".png"))
        .sort()
    : [];

// Declares a list for a screen on a day, as a builder does once the screen is built.
function declare(dir, screen, on, ...choices) {
  const ran = decide(
    dir,
    "--chosen",
    "--screen",
    screen,
    ...choices.flatMap((one) => ["--choice", one]),
    "--on",
    on,
    "--json",
  );
  assert.notEqual(ran.status, EXIT.wrong, ran.stderr);
  return JSON.parse(ran.stdout).chosen.id;
}
// Gives the owner's answers on a day, one line each, as the decision sheet takes them.
function answer(dir, on, ...lines) {
  const file = path.join(mkdtempSync(path.join(tmpdir(), "design-answers-")), "answers.txt");
  removals.push(() => rmSync(path.dirname(file), { recursive: true, force: true }));
  writeFileSync(file, `${lines.join("\n")}\n`);
  return decide(dir, "--answers", file, "--by", OWNER, "--on", on, "--json");
}
// A list as a repository keeps it, written straight to the folder: each choice [kind, what, mark],
// the mark a verdict, or quiet.
function writeList(dir, { id, screen, on, choices, verdict = null, words = null, at = ORDERS_AT }) {
  put(
    dir,
    `${WAITING_FOLDER}/${id}.json`,
    json({
      id,
      kind: "chosen",
      item: `chosen:${screen}`,
      choices: choices.map(([kind, what, mark]) => ({
        kind,
        what,
        where: at,
        basis: "no ledger says it",
        ...(mark === "quiet" ? { quiet: true } : mark ? { verdict: mark } : {}),
      })),
      chosen_on: on,
      ...(verdict ? { verdict, ...(words ? { said: words } : {}), by: OWNER, on } : {}),
    }),
  );
}
const noteOf = (words, on) => `answered by ${OWNER} on ${on}: «${words}»`;
// A judgment of the decisions ledger a verdict wrote, as lines of the ledger.
const judgment = (id, list, note) => [
  `  - id: ${id}`,
  "    layer: patterns",
  "    kind: judgment",
  `    source: "${WAITING_FOLDER}/${list}.json"`,
  `    note: "${note}"`,
];

// ---- where pictures are kept -----------------------------------------------------------------------

// The folder git shares between every worktree of the copy a repository is in.
const commonDir = (dir) =>
  realpathSync(path.resolve(dir, git(dir, "rev-parse", "--git-common-dir").trim()));
// The shared folder of the pictures of a list. It lies under the throwaway repository itself, so a
// copy whose git folder could not be made never writes into the git folder of a repository around it.
function keptFolder(dir, id) {
  const common = commonDir(dir);
  assert.ok(common.startsWith(`${realpathSync(dir)}${path.sep}`), `${common} is not inside ${dir}`);
  return path.join(common, "design-assembly", "shots", id);
}
const pictureOf = (id, state) => Buffer.concat([PNG, Buffer.from(` ${id} ${state}`)]);
// What taken.json says of the moment the pictures were drawn. Its keys are the tests' own until
// step 3 writes them (provisional): the commit, whether the tree was clean, the screen's file and
// the hash of the bytes of the screen's file and of each file a choice names.
const takenOf = ({ commit = null, clean = null, screenFile = null, hashes = {} } = {}) => ({
  commit,
  clean,
  screen_file: screenFile,
  hashes,
});
// Pictures kept at the build, in the shared folder of the copy, as the review would keep them.
function plantKept(dir, id, taken = takenOf()) {
  const folder = keptFolder(dir, id);
  mkdirSync(folder, { recursive: true });
  for (const state of STATES)
    writeFileSync(path.join(folder, `${state}.png`), pictureOf(id, state));
  writeFileSync(path.join(folder, "taken.json"), json(taken));
  return folder;
}
// Pictures a row uses, committed in design/shots/, as a verdict would have copied them.
function plantCommitted(dir, id) {
  for (const state of STATES) put(dir, `${SHOTS}/${id}/${state}.png`, pictureOf(id, state));
  put(dir, `${SHOTS}/${id}/taken.json`, json(takenOf()));
}

// The history of a screen of the list kind once the owner judged it: AVOID not taken, with the
// owner's words (and their praise of the colours of the badges when `praise`), and a row from them
// with its pictures; FOLLOW, the first list of the same screen the owner took after, with its
// pictures; BARE, a list of the other screen of the kind not taken, whose row has no pictures; and,
// when `lone`, LONE, a list of that screen not taken whose row has pictures and no list taken after.
function pictured(dir, { praise = false, lone = false, at = ORDERS_AT } = {}) {
  writeList(dir, {
    id: AVOID,
    screen: BUILT,
    on: D1,
    verdict: "not-taken",
    words: WORDS,
    at,
    choices: [
      ["components", FILTER, "changed"],
      ["words", COLOURS, praise ? "agreed" : "no-verdict"],
      ["other", COUNT, "no-verdict"],
    ],
  });
  writeList(dir, {
    id: FOLLOW,
    screen: BUILT,
    on: D2,
    verdict: "taken",
    at,
    choices: [["components", BUTTONS, "agreed"]],
  });
  writeList(dir, {
    id: BARE,
    screen: PLANNED,
    on: D1,
    verdict: "not-taken",
    words: LATER,
    at,
    choices: [["words", "The empty list says it is empty", "changed"]],
  });
  const rows = [
    judgment(FILTERS_ROW, AVOID, noteOf(WORDS, D1)),
    ...(praise ? [judgment(PRAISE_ROW, AVOID, `${noteOf(WORDS, D1)} kept: ${COLOURS}`)] : []),
    judgment(BARE_ROW, BARE, noteOf(LATER, D1)),
    ...(lone ? [judgment(LONE_ROW, LONE, noteOf(ALONE, D2))] : []),
  ];
  if (lone) {
    writeList(dir, {
      id: LONE,
      screen: PLANNED,
      on: D2,
      verdict: "not-taken",
      words: ALONE,
      at,
      choices: [["components", COUNT, "changed"]],
    });
  }
  put(dir, LEDGER, `${text(dir, LEDGER)}${rows.flat().join("\n")}\n`);
  for (const id of [AVOID, FOLLOW, ...(lone ? [LONE] : [])]) plantCommitted(dir, id);
}

// Each `pictures` an answer gives a row, wherever it stands: on whatever names the row. The shape
// is the tests' own until step 3 writes it (provisional): { avoid: [...], follow: [...] }, each
// picture { file, part }; or, where there is none, words that say so, as a text or an object.
function picturesOf(data, row) {
  const found = [];
  const walk = (value) => {
    if (Array.isArray(value)) return value.forEach(walk);
    if (value === null || typeof value !== "object") return;
    if (Object.hasOwn(value, "pictures")) {
      const { pictures, ...rest } = value;
      const shaped =
        typeof pictures === "string" ||
        (pictures !== null && typeof pictures === "object" && !Array.isArray(pictures));
      if (shaped && JSON.stringify(rest).includes(row)) {
        found.push(pictures);
      }
    }
    Object.values(value).forEach(walk);
  };
  walk(data);
  return found;
}
const everyPicture = (data) => picturesOf(data, "");
// The pictures of one role, each a file of design/shots/ of the list, there, with its part.
function heldIn(dir, shots, list) {
  assert.ok(Array.isArray(shots) && shots.length > 0, JSON.stringify(shots));
  for (const shot of shots) {
    assert.ok(String(shot.file).startsWith(`${SHOTS}/${list}/`), JSON.stringify(shot));
    assert.ok(existsSync(path.join(dir, shot.file)), shot.file);
    assert.ok(
      shot.part !== undefined && JSON.stringify(shot.part).length > 2,
      JSON.stringify(shot),
    );
  }
}
const briefOf = (dir, screen) => {
  const ran = node(BRIEF, screen, "--target", dir, "--json");
  assert.notEqual(ran.status, EXIT.wrong, ran.stderr);
  return JSON.parse(ran.stdout);
};
const rulesLine = (brief, row) =>
  brief.slots.find((slot) => slot.id === "rules").answer.find((line) => line.source?.row === row);
// The lines of the decision sheet that stand for one list: from its own line to the next list's.
function segmentOf(sheet, id) {
  const lines = sheet.split("\n");
  const start = lines.findIndex((line) => line.startsWith(`  ${id}, the screen`));
  assert.notEqual(start, -1, sheet);
  const end = lines.findIndex(
    (line, index) =>
      index > start && (/^ {2}chosen-[^,]+, the screen/.test(line) || /^ {2}by kind/.test(line)),
  );
  return lines.slice(start, end === -1 ? undefined : end).join("\n");
}

// ---- a picture as a file ---------------------------------------------------------------------------

// The width of a picture and the colour of its first pixel, read from its bytes: the first row's
// first pixel is stored as it is under every filter.
function pictureFacts(bytes) {
  assert.ok(bytes.subarray(0, 8).equals(PNG), "not a picture");
  const width = bytes.readUInt32BE(16);
  const kind = bytes[25];
  const parts = [];
  for (let at = 8; at < bytes.length;) {
    const size = bytes.readUInt32BE(at);
    if (bytes.toString("latin1", at + 4, at + 8) === "IDAT") {
      parts.push(bytes.subarray(at + 8, at + 8 + size));
    }
    at += 12 + size;
  }
  const rows = inflateSync(Buffer.concat(parts));
  assert.ok([2, 6].includes(kind), `colour type ${kind}`);
  return { width, first: [rows[1], rows[2], rows[3]] };
}

// ---- reviews that keep pictures ---------------------------------------------------------------------

const SCREEN_LIST_WITH_FILE = [
  "export const SCREENS = [",
  "  {",
  '    path: "/",',
  '    load: () => import("./main.js"),',
  "    states: [",
  '      { name: "ready", shows: "Orders" },',
  '      { name: "empty", scenario: "empty", shows: "No orders yet" },',
  "    ],",
  "  },",
  "];",
  "",
].join("\n");
const MAIN_AT = "src/main.js:3";
const STYLES_AT = "src/index.css:1";
const OTHER_AT = "src/other.js:1";

// One run of review --keep-shots on a fresh copy of the review sample, kept for every test that
// asks for the same one. `prepare` lays the lists and commits, and may give another folder to run
// in. A machine with no build or browser to draw with skips the test instead of failing it.
const runs = {};
function keptReview(t, key, prepare) {
  if (!canDraw()) {
    t.skip("the repository this plugin lives in has no build or browser installed");
    return null;
  }
  if (!runs[key]) {
    const made = reviewRepository({ planted: [] });
    removals.push(made.remove);
    const { dir } = made;
    // The packages folder is where the sample's own build keeps what it prepared: not a file of it.
    put(dir, ".gitignore", "node_modules/\n");
    const more = prepare(dir) ?? {};
    const target = more.target ?? dir;
    const called = node(REVIEW, "orders", "--target", target, "--keep-shots", "--json");
    runs[key] = { dir, target, called, ...more };
  }
  const run = runs[key];
  if (/Executable doesn't exist|browserType\.launch/.test(run.called.stderr)) {
    t.skip("the browser of this machine is not installed");
    return null;
  }
  return run;
}
const again = (run) => node(REVIEW, "orders", "--target", run.target, "--keep-shots", "--json");
// The builder's list of the sample's orders screen, the sample committed with it.
// The choices name files other than the screen's own, so a hash of the screen's file is its own.
function builderList(dir, { file = true, choices = true } = {}) {
  if (file) put(dir, "src/screens.ts", SCREEN_LIST_WITH_FILE);
  put(dir, "src/other.js", "export const other = 1;\n");
  const id = choices
    ? declare(
        dir,
        "orders",
        D1,
        choice("components", FILTER, OTHER_AT),
        choice("words", COLOURS, STYLES_AT),
      )
    : declare(dir, "orders", D1);
  commitAll(dir, "The sample with its list");
  return { list: id };
}
// The list the review gives each eye chosen to declare it, declared: kind other, basis the plug's row.
function eyeList(dir) {
  const [declared] = eyeDeclarations({
    screen: "orders",
    eyes: [
      {
        id: "design-critique",
        socket: "design-review",
        row: "decision:plug-design-review",
        looked: false,
        says: "design-critique did not look: it was handed the pictures and the pack and gave no findings back; run the review again with --findings FILE for it",
      },
    ],
    looked_at: lookedAt(dir),
  });
  const ran = decide(dir, ...declared.args, "--on", D1, "--json");
  assert.notEqual(ran.status, EXIT.wrong, ran.stderr);
  return JSON.parse(ran.stdout).chosen.id;
}

// ---- criterion 1 -----------------------------------------------------------------------------------

test(
  "spec 0034, criterion 1: review --keep-shots keeps one light picture of each state at the widest width, and taken.json, in the shared git folder, under the id of the screen's list; the tree gains nothing, the answer names each file, and a second run keeps the same names",
  {
    todo: "spec 0034, step 3: review --keep-shots keeps the pictures in the shared folder of the copy",
  },
  (t) => {
    const run = keptReview(t, "kept", (dir) => builderList(dir));
    if (!run) return;
    const { dir, called, list } = run;
    assert.ok([EXIT.done, EXIT.work].includes(called.status), said(called));
    const folder = keptFolder(dir, list);
    assert.deepEqual(readdirSync(folder).sort(), [...STATES.map((s) => `${s}.png`), "taken.json"]);
    for (const state of STATES) {
      const facts = pictureFacts(readFileSync(path.join(folder, `${state}.png`)));
      assert.ok(facts.width >= WIDEST, `${state}: ${facts.width} pixels wide`);
      assert.ok(
        facts.first.every((value) => value >= 200),
        `${state}: drawn on ${facts.first} (light)`,
      );
      assert.ok(called.stdout.includes(`${list}/${state}.png`), called.stdout);
    }
    const taken = JSON.parse(readFileSync(path.join(folder, "taken.json"), "utf8"));
    assert.equal(taken.commit, git(dir, "rev-parse", "HEAD").trim());
    assert.equal(taken.clean, true);
    assert.equal(taken.screen_file, "src/main.js");
    assert.deepEqual(taken.hashes, {
      "src/main.js": sha(readFileSync(path.join(dir, "src/main.js"))),
      "src/other.js": sha(readFileSync(path.join(dir, "src/other.js"))),
      "src/index.css": sha(readFileSync(path.join(dir, "src/index.css"))),
    });
    // Nothing reached the repository's tree: git sees no new file, and no .gitignore was needed.
    assert.equal(git(dir, "status", "--porcelain", "--untracked-files=all"), "");
    const second = again(run);
    assert.ok([EXIT.done, EXIT.work].includes(second.status), said(second));
    assert.deepEqual(readdirSync(folder).sort(), [...STATES.map((s) => `${s}.png`), "taken.json"]);
  },
);

test(
  "spec 0034, criterion 1: an empty list: taken.json holds the hash of the screen's file alone, or, where the screen list names no file, says there is none and holds no hash",
  {
    todo: "spec 0034, step 3: review --keep-shots keeps the pictures in the shared folder of the copy",
  },
  (t) => {
    const found = keptReview(t, "empty-found", (dir) => builderList(dir, { choices: false }));
    if (!found) return;
    const lost = keptReview(t, "empty", (dir) => builderList(dir, { file: false, choices: false }));
    if (!lost) return;
    const takenIn = ({ dir, called, list }) => {
      assert.ok([EXIT.done, EXIT.work].includes(called.status), said(called));
      return JSON.parse(readFileSync(path.join(keptFolder(dir, list), "taken.json"), "utf8"));
    };
    const own = takenIn(found);
    assert.equal(own.screen_file, "src/main.js");
    assert.deepEqual(own.hashes, {
      "src/main.js": sha(readFileSync(path.join(found.dir, "src/main.js"))),
    });
    const none = takenIn(lost);
    assert.equal(none.screen_file, null);
    assert.deepEqual(none.hashes, {});
  },
);

test(
  "spec 0034, criterion 1: run in a worktree of the copy, review --keep-shots keeps the pictures in the folder the main checkout sees, and the worktree's tree gains nothing",
  {
    todo: "spec 0034, step 3: review --keep-shots keeps the pictures in the shared folder of the copy",
  },
  (t) => {
    const run = keptReview(t, "tree", (dir) => {
      const made = builderList(dir);
      const tree = `${dir}-tree`;
      git(dir, "worktree", "add", "--quiet", "--detach", tree);
      removals.push(() => rmSync(tree, { recursive: true, force: true }));
      return { ...made, target: tree };
    });
    if (!run) return;
    const { dir, target, called, list } = run;
    assert.ok([EXIT.done, EXIT.work].includes(called.status), said(called));
    assert.equal(commonDir(target), commonDir(dir));
    assert.deepEqual(
      pngsIn(keptFolder(dir, list)),
      STATES.map((s) => `${s}.png`),
    );
    assert.equal(git(target, "status", "--porcelain", "--untracked-files=all"), "");
  },
);

test(
  "spec 0034, criterion 1: where the shared folder cannot be written, review --keep-shots ends with 1 and says so",
  {
    todo: "spec 0034, step 3: review --keep-shots keeps the pictures in the shared folder of the copy",
  },
  (t) => {
    const run = keptReview(t, "blocked", (dir) => {
      const made = builderList(dir);
      // A file stands where the folder of the pictures would go.
      const common = commonDir(dir);
      writeFileSync(path.join(common, "design-assembly"), "in the way\n");
      return { ...made, common, names: readdirSync(common).sort() };
    });
    if (!run) return;
    const { called, common, names } = run;
    assert.equal(called.status, EXIT.work, said(called));
    // The words name the shared folder of the pictures, not only the plugin's own prefix.
    assert.match(said(called), /design-assembly[\\/]shots|\.git[\\/]design-assembly/);
    assert.equal(readFileSync(path.join(common, "design-assembly"), "utf8"), "in the way\n");
    assert.deepEqual(readdirSync(common).sort(), names);
  },
);

test(
  "spec 0034, criterion 1: a screen with no list, or whose only list declares an eye, ends with 2 and says to declare the list first",
  {
    todo: "spec 0034, step 3: review --keep-shots keeps the pictures in the shared folder of the copy",
  },
  (t) => {
    const none = keptReview(t, "none", (dir) => void commitAll(dir, "The sample"));
    if (!none) return;
    const eyes = keptReview(t, "eye-only", (dir) => {
      commitAll(dir, "The sample");
      eyeList(dir);
    });
    for (const [name, run] of [
      ["no list", none],
      ["an eye's list alone", eyes],
    ]) {
      assert.equal(run.called.status, EXIT.wrong, `${name}: ${said(run.called)}`);
      assert.match(said(run.called), /--chosen/, name);
      assert.doesNotMatch(said(run.called), /is not a flag/, name);
    }
  },
);

test(
  "spec 0034, criteria 1 and 5: with an eye's list declared after the builder's, the pictures are kept under the builder's list, twice the same, and the verdict copies them from it",
  {
    todo: "spec 0034, step 3: review --keep-shots keeps the pictures, and decide copies them at the verdict",
  },
  (t) => {
    const run = keptReview(t, "eyes", (dir) => {
      const made = builderList(dir);
      return { ...made, eye: eyeList(dir) };
    });
    if (!run) return;
    const { dir, called, list, eye } = run;
    assert.ok([EXIT.done, EXIT.work].includes(called.status), said(called));
    const folder = keptFolder(dir, list);
    assert.deepEqual(
      pngsIn(folder),
      STATES.map((s) => `${s}.png`),
    );
    assert.equal(existsSync(keptFolder(dir, eye)), false);
    // The eye's list was declared after the commit: the tree held a change not committed.
    const taken = JSON.parse(readFileSync(path.join(folder, "taken.json"), "utf8"));
    assert.equal(taken.clean, false);
    const second = again(run);
    assert.ok([EXIT.done, EXIT.work].includes(second.status), said(second));
    assert.deepEqual(
      pngsIn(folder),
      STATES.map((s) => `${s}.png`),
    );
    assert.equal(existsSync(keptFolder(dir, eye)), false);
    const bytes = STATES.map((state) => readFileSync(path.join(folder, `${state}.png`)));
    const judged = answer(
      dir,
      D2,
      `${list} chưa nhận: ${WORDS}`,
      `${list} reading ${reading({ changed: [1], judgment: { id: FILTERS_ROW, layer: "patterns" } })}`,
    );
    assert.notEqual(judged.status, EXIT.wrong, said(judged));
    STATES.forEach((state, index) =>
      assert.ok(readFileSync(path.join(dir, SHOTS, list, `${state}.png`)).equals(bytes[index])),
    );
    assert.ok(existsSync(path.join(dir, SHOTS, list, "taken.json")));
    assert.equal(existsSync(path.join(dir, SHOTS, eye)), false);
  },
);

// ---- criterion 2 -----------------------------------------------------------------------------------

test(
  "spec 0034, criterion 2: the decision sheet names, under each list waiting for a verdict, the folder of its pictures, the commit they were drawn at and the files changed since, or that it cannot tell where the screen's file has no hash; or «no pictures» and why",
  { todo: "spec 0034, step 3: the decision sheet's line of the pictures" },
  () => {
    const labels = "src/lib/labels.ts";
    const dir = sample({ [labels]: "export const LABELS = {};\n" });
    const stale = declare(dir, BUILT, D1, choice("components", FILTER, `${labels}:1`));
    const fresh = declare(dir, BUILT, D1, choice("components", BUTTONS, `${labels}:1`));
    const unhashed = declare(dir, PLANNED, D1, choice("words", COUNT, `${labels}:1`));
    const bare = declare(dir, PLANNED, D1, choice("words", COLOURS, `${labels}:1`));
    commitAll(dir, "The sample");
    const head = git(dir, "rev-parse", "HEAD").trim();
    const file = "src/screens/Orders.tsx";
    const hashed = () => ({
      [file]: sha(readFileSync(path.join(dir, file))),
      [labels]: sha(readFileSync(path.join(dir, labels))),
    });
    plantKept(
      dir,
      stale,
      takenOf({ commit: head, clean: true, screenFile: file, hashes: hashed() }),
    );
    plantKept(
      dir,
      unhashed,
      takenOf({ commit: head, clean: true, hashes: { [labels]: hashed()[labels] } }),
    );
    // The screen's file changes after the first pictures were drawn; the file the choice names does
    // not. The second list's pictures are drawn after the change.
    put(dir, file, "export const Orders = () => 'changed';\n");
    plantKept(
      dir,
      fresh,
      takenOf({ commit: head, clean: false, screenFile: file, hashes: hashed() }),
    );
    const sheet = decide(dir);
    assert.notEqual(sheet.status, EXIT.wrong, sheet.stderr);
    const own = segmentOf(sheet.stdout, stale);
    assert.ok(own.includes(`design-assembly/shots/${stale}`), own);
    assert.ok(own.includes(head.slice(0, 7)), own);
    assert.ok(own.includes(file), own);
    const kept = segmentOf(sheet.stdout, fresh);
    assert.ok(kept.includes(`design-assembly/shots/${fresh}`), kept);
    assert.ok(!kept.includes(file), `${file} is named as changed: ${kept}`);
    const unknown = segmentOf(sheet.stdout, unhashed);
    assert.ok(unknown.includes(`design-assembly/shots/${unhashed}`), unknown);
    assert.match(unknown, /cannot tell/i);
    // «no pictures» with why: words follow it on its line.
    assert.match(segmentOf(sheet.stdout, bare), /no pictures[^\n]*?\w+[ \t]+\w+[ \t]+\w+/i);
  },
);

// ---- criterion 3 -----------------------------------------------------------------------------------

test(
  "spec 0034, criterion 3: a reading with kept marks those choices agreed on a list not taken, and the praise becomes a second judgment of the same list, its note the owner's words then «kept:» and what was praised",
  { todo: "spec 0034, step 2: kept in the reading, praise as a row (answer 2a)" },
  () => {
    const dir = sample();
    const list = declare(
      dir,
      BUILT,
      D1,
      choice("components", FILTER),
      choice("words", COLOURS),
      choice("other", COUNT),
    );
    const ran = answer(
      dir,
      D1,
      `${list} chưa nhận: ${WORDS}`,
      `${list} reading ${reading({ changed: [1], kept: [2], judgment: { id: FILTERS_ROW, layer: "patterns" } })}`,
    );
    assert.notEqual(ran.status, EXIT.wrong, said(ran));
    const after = listOf(dir, list);
    assert.equal(after.verdict, "not-taken");
    assert.deepEqual(
      after.choices.map((one) => one.verdict),
      ["changed", "agreed", "no-verdict"],
    );
    assert.deepEqual(rowProblems(after, list), []);
    const rows = parseLedger(text(dir, LEDGER)).filter(
      (row) => row.source === `${WAITING_FOLDER}/${list}.json`,
    );
    assert.equal(rows.length, 2, JSON.stringify(rows));
    const blame = rows.find((row) => row.id === FILTERS_ROW);
    assert.equal(blame.note, noteOf(WORDS, D1));
    const praise = rows.find((row) => row.id !== FILTERS_ROW);
    assert.equal(praise.kind, "judgment");
    assert.ok(praise.note.startsWith(noteOf(WORDS, D1)), praise.note);
    assert.ok(praise.note.indexOf("kept:") > praise.note.indexOf(WORDS), praise.note);
    assert.ok(praise.note.slice(praise.note.indexOf("kept:")).includes(COLOURS), praise.note);
    // The gate's decision-sheet line is green on both rows.
    const held = sheetProblem({
      ledger: parseLedger(text(dir, LEDGER)),
      branch: {
        base: "abc",
        main: "main",
        pages_added: [],
        colour: { base: null, now: null },
        judgments: rows.map((row) => String(row.id)),
      },
      waiting: readWaiting(dir),
      blueprint: null,
      sources: {},
      tagged: [],
    });
    assert.equal(held, null);
  },
);

// ---- criterion 4 -----------------------------------------------------------------------------------

// Five lists the owner took, each with one choice of components: the kind is quiet after.
const fiveTaken = (dir) => {
  for (let n = 1; n <= 5; n += 1) {
    writeList(dir, {
      id: `chosen-${BUILT}-${n}`,
      screen: BUILT,
      on: `2026-11-2${n}`,
      verdict: "taken",
      choices: [["components", `components chosen alone ${n}`, "agreed"]],
    });
  }
};

test(
  "spec 0034, criterion 4: «nhận: lời» with a reading writes the row as «chưa nhận» does, marks the choices it names changed and the others shown agreed, leaves a quiet one unmarked, and the list is sound at the gate",
  { todo: "spec 0034, step 2: «nhận: lời» with a reading becomes a row (answer 3a)" },
  () => {
    const dir = sample();
    fiveTaken(dir);
    const list = declare(
      dir,
      PLANNED,
      D1,
      choice("words", COLOURS),
      choice("other", COUNT),
      choice("components", FILTER),
    );
    assert.equal(listOf(dir, list).choices[2].quiet, true);
    const ran = answer(
      dir,
      D1,
      `${list} nhận: ${WORDS}`,
      `${list} reading ${reading({ changed: [1], judgment: { id: FILTERS_ROW, layer: "patterns" } })}`,
    );
    assert.notEqual(ran.status, EXIT.wrong, said(ran));
    const after = listOf(dir, list);
    assert.equal(after.verdict, "taken");
    assert.equal(after.said, WORDS);
    assert.deepEqual(
      after.choices.map((one) => one.verdict),
      ["changed", "agreed", undefined],
    );
    assert.equal(after.choices[2].quiet, true);
    assert.deepEqual(rowProblems(after, list), []);
    const row = parseLedger(text(dir, LEDGER)).find((one) => one.id === FILTERS_ROW);
    assert.equal(row.kind, "judgment");
    assert.equal(row.source, `${WAITING_FOLDER}/${list}.json`);
    assert.equal(row.note, noteOf(WORDS, D1));
    const held = sheetProblem({
      ledger: parseLedger(text(dir, LEDGER)),
      branch: {
        base: "abc",
        main: "main",
        pages_added: [],
        colour: { base: null, now: null },
        judgments: [FILTERS_ROW],
      },
      waiting: readWaiting(dir),
      blueprint: null,
      sources: {},
      tagged: [],
    });
    assert.equal(held, null);
  },
);

test(
  "spec 0034, criterion 4: «nhận: lời» whose row replaces the row of an earlier verdict marks its list repeats",
  { todo: "spec 0034, step 2: «nhận: lời» with a reading becomes a row (answer 3a)" },
  () => {
    const dir = sample();
    const first = declare(dir, BUILT, D1, choice("components", FILTER));
    const blamed = answer(
      dir,
      D1,
      `${first} chưa nhận: ${WORDS}`,
      `${first} reading ${reading({ changed: [1], judgment: { id: FILTERS_ROW, layer: "patterns" } })}`,
    );
    assert.notEqual(blamed.status, EXIT.wrong, said(blamed));
    const second = declare(dir, BUILT, D2, choice("components", BUTTONS));
    const ran = answer(
      dir,
      D2,
      `${second} nhận: ${LATER}`,
      `${second} reading ${reading({ changed: [1], judgment: { id: FILTERS_ROW, layer: "patterns" } })}`,
    );
    assert.notEqual(ran.status, EXIT.wrong, said(ran));
    const after = listOf(dir, second);
    assert.equal(after.repeats, FILTERS_ROW);
    assert.deepEqual(rowProblems(after, second), []);
    const row = parseLedger(text(dir, LEDGER)).find((one) => one.id === FILTERS_ROW);
    assert.equal(row.source, `${WAITING_FOLDER}/${second}.json`);
    assert.equal(row.note, noteOf(LATER, D2));
  },
);

test("spec 0034, criterion 4: «nhận» with no reading is as today: every choice shown agreed, and no row", () => {
  const dir = sample();
  const list = declare(dir, BUILT, D1, choice("components", FILTER), choice("words", COLOURS));
  const before = text(dir, LEDGER);
  const ran = answer(dir, D1, `${list} nhận: gọn và đúng ý`);
  assert.notEqual(ran.status, EXIT.wrong, said(ran));
  const after = listOf(dir, list);
  assert.equal(after.verdict, "taken");
  assert.deepEqual(
    after.choices.map((one) => one.verdict),
    ["agreed", "agreed"],
  );
  assert.equal(text(dir, LEDGER), before);
});

test(
  "spec 0034, criterion 4: the row of «nhận: lời» reaches the brief in the rules slot, not as words «not taking a screen», and is offered as a reading to declare",
  { todo: "spec 0034, step 2: «nhận: lời» with a reading reaches the brief (answer 3a)" },
  () => {
    const dir = sample();
    writeList(dir, {
      id: AVOID,
      screen: BUILT,
      on: D1,
      verdict: "taken",
      words: WORDS,
      choices: [
        ["components", FILTER, "changed"],
        ["words", COLOURS, "agreed"],
      ],
    });
    put(
      dir,
      LEDGER,
      `${text(dir, LEDGER)}${judgment(FILTERS_ROW, AVOID, noteOf(WORDS, D1)).join("\n")}\n`,
    );
    const brief = briefOf(dir, PLANNED);
    const line = rulesLine(brief, FILTERS_ROW);
    assert.ok(line, JSON.stringify(brief.slots.find((slot) => slot.id === "rules").answer));
    assert.ok(line.says.includes(WORDS), line.says);
    assert.doesNotMatch(line.says, /not taking a screen/);
    const offered = (brief.readings ?? []).find((one) =>
      JSON.parse(one.choice).where.includes(FILTERS_ROW),
    );
    assert.ok(offered, JSON.stringify(brief.readings));
    assert.equal(JSON.parse(offered.choice).kind, "reading");
    assert.doesNotMatch(offered.choice, /not taking/);
  },
);

// ---- criterion 5 -----------------------------------------------------------------------------------

test(
  "spec 0034, criterion 5: at the verdict decide copies into design/shots/ the set to avoid of the row it writes and the set to follow of the first list of the screen taken after, with taken.json, and takes every picture of a judged list out of the shared folder; a list taken that no row needs, or taken after the first, copies nothing",
  { todo: "spec 0034, step 3: decide copies and removes the pictures at the verdict" },
  () => {
    const dir = sample();
    const fresh = declare(dir, PLANNED, D1, choice("words", COLOURS));
    plantKept(dir, fresh);
    const taken = answer(dir, D1, `${fresh} nhận`);
    assert.notEqual(taken.status, EXIT.wrong, said(taken));
    assert.equal(existsSync(path.join(dir, SHOTS, fresh)), false, "no row needs it");
    assert.deepEqual(pngsIn(keptFolder(dir, fresh)), []);
    const avoid = declare(dir, BUILT, D1, choice("components", FILTER), choice("words", COLOURS));
    plantKept(dir, avoid);
    const blamed = answer(
      dir,
      D1,
      `${avoid} chưa nhận: ${WORDS}`,
      `${avoid} reading ${reading({ changed: [1], judgment: { id: FILTERS_ROW, layer: "patterns" } })}`,
    );
    assert.notEqual(blamed.status, EXIT.wrong, said(blamed));
    const follow = declare(dir, BUILT, D2, choice("components", BUTTONS));
    plantKept(dir, follow);
    assert.notEqual(answer(dir, D2, `${follow} nhận`).status, EXIT.wrong);
    const later = declare(dir, BUILT, D3, choice("components", BUTTONS));
    plantKept(dir, later);
    assert.notEqual(answer(dir, D3, `${later} nhận`).status, EXIT.wrong);
    for (const id of [avoid, follow]) {
      assert.deepEqual(
        readdirSync(path.join(dir, SHOTS, id)).sort(),
        [...STATES.map((s) => `${s}.png`), "taken.json"],
        id,
      );
      for (const state of STATES) {
        assert.ok(
          readFileSync(path.join(dir, SHOTS, id, `${state}.png`)).equals(pictureOf(id, state)),
          `${id} ${state}`,
        );
      }
      assert.deepEqual(pngsIn(keptFolder(dir, id)), [], id);
    }
    assert.equal(existsSync(path.join(dir, SHOTS, later)), false, "a later list taken adds none");
    assert.deepEqual(pngsIn(keptFolder(dir, later)), []);
  },
);

test(
  "spec 0034, criterion 5: where the list's pictures are not in the shared folder, the row is written in words and decide says there are no pictures",
  { todo: "spec 0034, step 3: decide copies and removes the pictures at the verdict" },
  () => {
    const dir = sample();
    const list = declare(dir, BUILT, D1, choice("components", FILTER));
    const ran = answer(
      dir,
      D1,
      `${list} chưa nhận: ${WORDS}`,
      `${list} reading ${reading({ changed: [1], judgment: { id: FILTERS_ROW, layer: "patterns" } })}`,
    );
    assert.notEqual(ran.status, EXIT.wrong, said(ran));
    assert.ok(parseLedger(text(dir, LEDGER)).some((row) => row.id === FILTERS_ROW));
    assert.equal(existsSync(path.join(dir, SHOTS, list)), false);
    assert.match(said(ran), new RegExp(`${list}[^\\n]*no pictures|no pictures[^\\n]*${list}`, "i"));
  },
);

test(
  "spec 0034, criterion 5: a row replaced by a later verdict takes its pictures with it: the old list's pictures no row uses leave design/shots/, and decide says so",
  { todo: "spec 0034, step 3: decide copies and removes the pictures at the verdict" },
  () => {
    const dir = sample();
    const first = declare(dir, BUILT, D1, choice("components", FILTER));
    plantKept(dir, first);
    const blamed = answer(
      dir,
      D1,
      `${first} chưa nhận: ${WORDS}`,
      `${first} reading ${reading({ changed: [1], judgment: { id: FILTERS_ROW, layer: "patterns" } })}`,
    );
    assert.notEqual(blamed.status, EXIT.wrong, said(blamed));
    assert.ok(existsSync(path.join(dir, SHOTS, first, "ready.png")));
    const second = declare(dir, BUILT, D4, choice("components", BUTTONS));
    plantKept(dir, second);
    const ran = answer(
      dir,
      D4,
      `${second} chưa nhận: ${LATER}`,
      `${second} reading ${reading({ changed: [1], judgment: { id: FILTERS_ROW, layer: "patterns" } })}`,
    );
    assert.notEqual(ran.status, EXIT.wrong, said(ran));
    assert.equal(listOf(dir, second).repeats, FILTERS_ROW);
    assert.ok(existsSync(path.join(dir, SHOTS, second, "ready.png")));
    assert.equal(existsSync(path.join(dir, SHOTS, first)), false);
    assert.ok(said(ran).includes(`${SHOTS}/${first}`), said(ran));
  },
);

test(
  "spec 0034, criterion 5: «nhận: lời» with a reading copies the list's pictures into design/shots/ as the set to avoid of its row, and clears the shared folder",
  {
    todo: "spec 0034, step 3: decide copies the pictures at the verdict, for the row of «nhận: lời» (step 2)",
  },
  () => {
    const dir = sample();
    const list = declare(dir, BUILT, D1, choice("components", FILTER), choice("words", COLOURS));
    plantKept(dir, list);
    const ran = answer(
      dir,
      D1,
      `${list} nhận: ${WORDS}`,
      `${list} reading ${reading({ changed: [1], judgment: { id: FILTERS_ROW, layer: "patterns" } })}`,
    );
    assert.notEqual(ran.status, EXIT.wrong, said(ran));
    assert.deepEqual(readdirSync(path.join(dir, SHOTS, list)).sort(), [
      ...STATES.map((s) => `${s}.png`),
      "taken.json",
    ]);
    for (const state of STATES) {
      assert.ok(
        readFileSync(path.join(dir, SHOTS, list, `${state}.png`)).equals(pictureOf(list, state)),
        state,
      );
    }
    assert.deepEqual(pngsIn(keptFolder(dir, list)), []);
    const brief = briefOf(dir, PLANNED);
    const [row] = picturesOf(brief, FILTERS_ROW);
    assert.ok(row, JSON.stringify(brief).slice(0, 2000));
    heldIn(dir, row.avoid, list);
  },
);

// ---- criterion 6 -----------------------------------------------------------------------------------

// The ledger of screens of the brief sample with two more screens declared ahead: one of another
// kind, and one whose kind is left empty.
const OTHER_KINDS = {
  "design/screens.yaml": (screens) =>
    `${screens}${[
      ["invoice", "/invoice", "    family: detail"],
      ["loose", "/loose", null],
    ]
      .flatMap(([id, route, family]) => [
        `  - id: ${id}`,
        `    route: ${route}`,
        `    title: ${id}Title`,
        ...(family ? [family] : []),
        "    status: planned",
        "    states:",
        "      - ready",
      ])
      .join("\n")}\n`,
};

test(
  "spec 0034, criterion 6: the brief of a screen of the same kind gives each row from a verdict its pictures, to avoid and to follow, each a file of design/shots/ with its part; a row with no list taken after only to avoid; the row of praise only to follow; a row whose list has no pictures says so; the text prints them",
  { todo: "spec 0034, step 3: the pictures of a row in the brief" },
  () => {
    const dir = sample();
    pictured(dir, { praise: true, lone: true });
    const brief = briefOf(dir, PLANNED);
    const [blame] = picturesOf(brief, FILTERS_ROW);
    assert.ok(blame, JSON.stringify(brief).slice(0, 2000));
    heldIn(dir, blame.avoid, AVOID);
    assert.ok(
      blame.avoid.some((shot) => JSON.stringify(shot.part).includes(FILTER)),
      JSON.stringify(blame.avoid),
    );
    heldIn(dir, blame.follow, FOLLOW);
    const [praise] = picturesOf(brief, PRAISE_ROW);
    assert.ok(praise, JSON.stringify(brief).slice(0, 2000));
    heldIn(dir, praise.follow, AVOID);
    assert.ok(
      praise.follow.some((shot) => JSON.stringify(shot.part).includes(COLOURS)),
      JSON.stringify(praise.follow),
    );
    assert.deepEqual(praise.avoid ?? [], []);
    // No list of the screen was taken after the row's: the row has its pictures to avoid alone.
    const [alone] = picturesOf(brief, LONE_ROW);
    assert.ok(alone, JSON.stringify(brief).slice(0, 2000));
    heldIn(dir, alone.avoid, LONE);
    assert.deepEqual(alone.follow ?? [], []);
    const [bare] = picturesOf(brief, BARE_ROW);
    assert.ok(bare, JSON.stringify(brief).slice(0, 2000));
    assert.match(JSON.stringify(bare), /no pictures/i);
    const printed = node(BRIEF, PLANNED, "--target", dir);
    assert.notEqual(printed.status, EXIT.wrong, printed.stderr);
    for (const id of [AVOID, FOLLOW, LONE]) {
      assert.ok(printed.stdout.includes(`${SHOTS}/${id}/ready.png`), printed.stdout);
    }
  },
);

test("spec 0034, criterion 6: a screen of another kind, or of none, gets the owner's words of a row from a verdict and no pictures", () => {
  const dir = sample(OTHER_KINDS);
  pictured(dir);
  for (const screen of ["invoice", "loose"]) {
    const brief = briefOf(dir, screen);
    assert.deepEqual(everyPicture(brief), [], screen);
    const line = rulesLine(brief, FILTERS_ROW);
    assert.ok(line, `${screen}: ${JSON.stringify(brief.slots.find((s) => s.id === "rules"))}`);
    assert.ok(line.says.includes(WORDS), line.says);
  }
});

// ---- criterion 7 -----------------------------------------------------------------------------------

// The reading the brief offers for a row, with how it is followed said, and the call's answer.
function declareReading(dir, row, how) {
  const brief = briefOf(dir, PLANNED);
  const offered = (brief.readings ?? []).find((one) => JSON.parse(one.choice).where.includes(row));
  assert.ok(offered, JSON.stringify(brief.readings));
  const made = JSON.parse(offered.choice);
  const stated = JSON.stringify({ ...made, what: made.what.replace("SAY HOW", how) });
  return decide(dir, "--chosen", "--screen", PLANNED, "--choice", stated, "--on", D3, "--json");
}

test(
  "spec 0034, criterion 7: decide --chosen refuses a reading of a row with pictures that names none of them, or names a picture that is not the row's, and writes nothing",
  { todo: "spec 0034, step 3: a reading names the picture it followed" },
  () => {
    const dir = sample();
    pictured(dir);
    const before = readdirSync(path.join(dir, WAITING_FOLDER)).sort();
    for (const how of [
      "the status filter is a row of buttons",
      `the status filter is a row of buttons, as in ${SHOTS}/chosen-${PLANNED}-9/ready.png`,
    ]) {
      const ran = declareReading(dir, FILTERS_ROW, how);
      assert.equal(ran.status, EXIT.wrong, `${how}\n${said(ran)}`);
      assert.match(ran.stderr, new RegExp(SHOTS), how);
      assert.deepEqual(readdirSync(path.join(dir, WAITING_FOLDER)).sort(), before, how);
    }
  },
);

test("spec 0034, criterion 7: decide --chosen takes a reading of a row with pictures that names one of them", () => {
  const dir = sample();
  pictured(dir);
  const ran = declareReading(
    dir,
    FILTERS_ROW,
    `the status filter is a row of buttons, as in ${SHOTS}/${FOLLOW}/ready.png`,
  );
  assert.notEqual(ran.status, EXIT.wrong, said(ran));
  const list = listOf(dir, JSON.parse(ran.stdout).chosen.id);
  assert.ok(list.choices[0].what.includes(`${SHOTS}/${FOLLOW}/ready.png`));
});

test("spec 0034, criterion 7: decide --chosen takes a reading of a row with no pictures that names none", () => {
  const dir = sample();
  pictured(dir);
  const ran = declareReading(dir, BARE_ROW, "the empty list says what to do next");
  assert.notEqual(ran.status, EXIT.wrong, said(ran));
  const list = listOf(dir, JSON.parse(ran.stdout).chosen.id);
  assert.equal(list.choices[0].kind, "reading");
});

// ---- criterion 8 -----------------------------------------------------------------------------------

test(
  "spec 0034, criterion 8: the pack of a review lists the pictures of each row from a verdict the screen meets, with the role and the part of each",
  { todo: "spec 0034, step 3: the review pack lists the pictures of the rows" },
  (t) => {
    if (!canDraw()) {
      t.skip("the repository this plugin lives in has no build or browser installed");
      return;
    }
    const made = reviewRepository({ planted: [] });
    removals.push(made.remove);
    const { dir } = made;
    pictured(dir, { at: MAIN_AT });
    const out = mkdtempSync(path.join(tmpdir(), "design-review-"));
    removals.push(() => rmSync(out, { recursive: true, force: true }));
    const called = node(REVIEW, "orders", "--target", dir, "--out", out, "--json");
    if (/Executable doesn't exist|browserType\.launch/.test(called.stderr)) {
      t.skip("the browser of this machine is not installed");
      return;
    }
    assert.ok([EXIT.done, EXIT.work].includes(called.status), said(called));
    const pack = JSON.parse(readFileSync(path.join(out, "review-pack.json"), "utf8"));
    const [row] = picturesOf(pack, FILTERS_ROW);
    assert.ok(row, JSON.stringify(pack).slice(0, 2000));
    heldIn(dir, row.avoid, AVOID);
    assert.ok(row.avoid.some((shot) => JSON.stringify(shot.part).includes(FILTER)));
    heldIn(dir, row.follow, FOLLOW);
  },
);

// ---- criterion 9 -----------------------------------------------------------------------------------

// The problems the gate names, one line each; none where it is green.
const problemsOf = (ran) =>
  /problem\(s\)/.test(ran.stdout)
    ? ran.stdout.split("\n").filter((line) => /^ {2}\S/.test(line) && !/debt:/.test(line))
    : [];

test("spec 0034, criterion 9: a repository with design/shots/ and lists and rows from verdicts is green at every check of the gate", () => {
  const dir = adopted();
  const before = gate(dir);
  assert.equal(before.status, 0, said(before));
  writeList(dir, {
    id: "chosen-home-1",
    screen: "home",
    on: D1,
    verdict: "not-taken",
    words: WORDS,
    choices: [["components", FILTER, "changed"]],
  });
  put(
    dir,
    LEDGER,
    `${text(dir, LEDGER)}${judgment(FILTERS_ROW, "chosen-home-1", noteOf(WORDS, D1)).join("\n")}\n`,
  );
  plantCommitted(dir, "chosen-home-1");
  const after = gate(dir);
  assert.equal(after.status, 0, said(after));
  assert.deepEqual(problemsOf(after), problemsOf(before));
});

// The plugin of the version just before step 2 of item 29.4: the commit the steps were cut from.
const BEFORE_STEP_2 = { version: "0.138.0", commit: "2df75990a54eb89efa80777d6aa080200562a383" };

test("spec 0034, criterion 9: upgrading a repository whose lists and rows from verdicts are of the form before step 2 turns no line of the gate red", () => {
  const dir = repoAt(BEFORE_STEP_2);
  const git = gitOf(dir);
  const old = (...args) => runAt(BEFORE_STEP_2, "decide.mjs", ["--target", dir, ...args]);
  const declared = old(
    "--chosen",
    "--screen",
    "home",
    "--choice",
    choice("components", FILTER, "src/app/page.tsx:1"),
    "--choice",
    choice("words", COLOURS, "src/app/page.tsx:1"),
    "--on",
    D1,
    "--json",
  );
  assert.notEqual(declared.status, EXIT.wrong, said(declared));
  const list = JSON.parse(declared.stdout).chosen.id;
  const taken = old(
    "--chosen",
    "--screen",
    "home",
    "--choice",
    choice("components", BUTTONS, "src/app/page.tsx:1"),
    "--on",
    D2,
    "--json",
  );
  assert.notEqual(taken.status, EXIT.wrong, said(taken));
  const next = JSON.parse(taken.stdout).chosen.id;
  const file = path.join(mkdtempSync(path.join(tmpdir(), "design-answers-")), "answers.txt");
  removals.push(() => rmSync(path.dirname(file), { recursive: true, force: true }));
  writeFileSync(
    file,
    [
      `${list} chưa nhận: ${WORDS}`,
      `${list} reading ${reading({ changed: [1], judgment: { id: FILTERS_ROW, layer: "patterns" } })}`,
      `${next} nhận`,
      "",
    ].join("\n"),
  );
  const answered = old("--answers", file, "--by", OWNER, "--on", D2, "--json");
  assert.notEqual(answered.status, EXIT.wrong, said(answered));
  assert.equal(git("add", "--all").status, 0);
  assert.equal(git("commit", "-qm", "chore: lists and a row from a verdict").status, 0);
  const before = gate(dir);
  assert.equal(before.status, 0, said(before));
  const upgraded = fixedRun("upgrade.mjs", ["--target", dir]);
  assert.notEqual(upgraded.status, EXIT.wrong, said(upgraded));
  assert.equal(JSON.parse(text(dir, "design/tool-stamp.json")).version, VERSION);
  const after = gate(dir);
  assert.equal(after.status, 0, said(after));
  assert.deepEqual(problemsOf(after), problemsOf(before));
});
