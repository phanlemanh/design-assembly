// The signed layer of the owner's answers (spec 0031, item 28.2, mechanisms 3 and 4; tests 9 to 11).
// A repository whose main branch holds design/owner-keys (the allowed_signers of OpenSSH, its first
// line the code of the repository) takes a file of answers only with a signature of a key of that
// file on the main branch, over those very bytes, with that code; a key of the security kind (sk)
// must have signed with the owner's touch. The keys change only under a key the main branch holds.
// decide --answers, structure-record --said, change and core --settle sign what they write with the
// key of the person who answered, and write nothing when it cannot be signed.
//
// Every key is a throwaway one made in this test's own folder: one stands for the owner, one for
// the agent. The commands run with that folder as their home and with no ssh-agent, so nothing
// reads the keys of the person running the tests. The samples of a security key's signature, with
// and without the touch, are written once (tests/fixtures/owner-keys-sk) and only read: no test
// needs a device or a touch. Where ssh-keygen of OpenSSH 8.2 or later is not on this machine, the
// parts that sign or check a signature are skipped, and say so; the parts that fake its absence run.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { Buffer } from "node:buffer";
import path from "node:path";
import { env, execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { answersMark } from "../templates/tools/design-assembly/answers.mjs";
import { readState, runChecks } from "../templates/tools/design-assembly/check.mjs";
import { filedMark, WAITING_FOLDER } from "../templates/tools/design-assembly/waiting.mjs";
import { branchRepository, commitAll, git } from "./helpers/brief-repo.mjs";
import * as family from "./helpers/core-family.mjs";
import { answered } from "./helpers/owner-answers.mjs";

// Never the agent of the person running the tests: not here, not in anything this test starts.
delete env.SSH_AUTH_SOCK;

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
const STATUS = path.join(PLUGIN, "scripts/status.mjs");
const CHANGE = path.join(PLUGIN, "scripts/change.mjs");
const RECORD = path.join(PLUGIN, "templates/tools/design-assembly/structure-record.mjs");
const SK = path.join(PLUGIN, "tests/fixtures/owner-keys-sk");

const DAY = "2026-12-06";
const ANSWERS = "design/answers";
const KEYS = "design/owner-keys";
const KEYS_SIG = "design/owner-keys.sig";
const STRUCTURE = "design/structure.yaml";
const BLUEPRINT = "design/blueprint.json";
const ESCAPES = "design/escapes.md";
const ANSWER_SPACE = "design-assembly-answer";
const KEYS_SPACE = "design-assembly-owner-keys";
const CODE = "0123456789abcdef0123456789abcdef";
const OTHER_CODE = "fedcba9876543210fedcba9876543210";

// ---- ssh-keygen and the throwaway keys -----------------------------------------------------------

// Whether ssh-keygen of OpenSSH 8.2 or later is here: it signs and checks a signature.
function sshHere() {
  const probe = spawnSync("ssh-keygen", ["-?"], { encoding: "utf8" });
  if (probe.error) return false;
  if (!/-Y verify/.test(`${probe.stdout}${probe.stderr}`)) return false;
  const version = /OpenSSH_(\d+)\.(\d+)/.exec(
    spawnSync("ssh", ["-V"], { encoding: "utf8" }).stderr,
  );
  return !version || Number(version[1]) * 100 + Number(version[2]) >= 802;
}
const SSH = sshHere();
const SIGNS = SSH
  ? {}
  : {
      skip: "ssh-keygen of OpenSSH 8.2 or later is not on this machine: the part that signs is skipped",
    };

const scratch = mkdtempSync(path.join(tmpdir(), "design-signed-"));
const removals = [() => rmSync(scratch, { recursive: true, force: true })];
after(() => {
  removals.forEach((remove) => remove());
  family.cleanup();
});

// Two homes: the owner's, with the owner's key and the agent's; and the agent's alone.
const HOME = path.join(scratch, "owner-home");
const AGENT_HOME = path.join(scratch, "agent-home");
const KEY = {
  owner: path.join(HOME, ".ssh/owner"),
  agent: path.join(HOME, ".ssh/agent"),
};
mkdirSync(path.join(HOME, ".ssh"), { recursive: true });
mkdirSync(path.join(AGENT_HOME, ".ssh"), { recursive: true });
if (SSH) {
  for (const file of Object.values(KEY)) {
    const made = spawnSync("ssh-keygen", ["-q", "-t", "ed25519", "-N", "", "-C", "", "-f", file], {
      encoding: "utf8",
    });
    assert.equal(made.status, 0, made.stderr);
  }
  for (const end of ["", ".pub"]) {
    copyFileSync(`${KEY.agent}${end}`, path.join(AGENT_HOME, `.ssh/agent${end}`));
  }
}
const homed = (home, more = {}) => ({ ...env, HOME: home, ...more });
const pub = (who) =>
  readFileSync(`${KEY[who]}.pub`, "utf8").trim().split(" ").slice(0, 2).join(" ");

// A signature of `text`, as ssh-keygen makes it with a key file, in a namespace.
function signed(text, key, namespace) {
  const ran = spawnSync("ssh-keygen", ["-Y", "sign", "-f", key, "-n", namespace], {
    input: text,
    encoding: "utf8",
  });
  assert.equal(ran.status, 0, ran.stderr);
  return ran.stdout;
}
// Whether `signature` is one of `principal` over `text`, by the keys of `keys`.
function verifies(text, signature, keys, principal, namespace) {
  const dir = mkdtempSync(path.join(scratch, "verify-"));
  writeFileSync(path.join(dir, "keys"), keys);
  writeFileSync(path.join(dir, "sig"), signature);
  const ran = spawnSync(
    "ssh-keygen",
    [
      "-Y",
      "verify",
      "-f",
      path.join(dir, "keys"),
      "-I",
      principal,
      "-n",
      namespace,
      "-s",
      path.join(dir, "sig"),
    ],
    { input: text, encoding: "utf8" },
  );
  return ran.status === 0;
}
const keysText = (people, code = CODE) =>
  `# design-assembly repo ${code}\n${people.map(([name, who]) => `"${name}" ${pub(who)}`).join("\n")}\n`;

// A folder for PATH holding git alone, and one where ssh-keygen is of a release before 8.2.
function binWith(extra = {}) {
  const bin = mkdtempSync(path.join(scratch, "bin-"));
  const found = spawnSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).stdout.trim();
  symlinkSync(found, path.join(bin, "git"));
  for (const [name, script] of Object.entries(extra)) {
    writeFileSync(path.join(bin, name), `#!/bin/sh\n${script}\n`, { mode: 0o755 });
  }
  return bin;
}
const NO_SSH = binWith();
const OLD_SSH = binWith({
  ssh: 'echo "OpenSSH_8.1p1, LibreSSL 2.7.3" >&2',
  "ssh-keygen":
    'echo "usage: ssh-keygen [-q] [-b bits] [-C comment] [-f output_keyfile]" >&2; exit 1',
});
// The gate run in this process with another PATH.
function withPath(bin, run) {
  const kept = env.PATH;
  env.PATH = bin;
  try {
    return run();
  } finally {
    env.PATH = kept;
  }
}

// ---- the sample ------------------------------------------------------------------------------------

const json = (data) => `${JSON.stringify(data, null, 2)}\n`;
const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
const read = (dir, file) => readFileSync(path.join(dir, file), "utf8");
const THEME = {
  checks: {
    "decision-sheet": [
      { kind: "decision-sheet", blueprint: "design/blueprint.json", sources: "src" },
    ],
    "owner-calls": [{ kind: "owner-calls" }],
    escapes: [{ kind: "slips-closed", file: ESCAPES }],
  },
};
const TABLE = "| Date | What slipped | Layer | Done |\n| ---- | ------------ | ----- | ---- |\n";
const QUESTION = {
  id: "pattern-board",
  question: "Do returns get a board, a kind of screen of their own?",
  recommendation: "A board",
  basis: "returns move through stages",
  hard_to_undo: true,
  item: "pattern:board",
  asked_on: "2026-12-01",
};
const QUESTION_FILE = `${WAITING_FOLDER}/${QUESTION.id}.json`;
const filed = (row) => json({ ...row, filed: filedMark(row) });

// The sample of the brief on a branch of its own, `work`, with the three checks, an empty record
// of escapes and a question asked on the main branch.
function sample(change = {}) {
  const made = branchRepository({
    "design/theme.json": json(THEME),
    [ESCAPES]: TABLE,
    [QUESTION_FILE]: filed(QUESTION),
    ...change,
  });
  removals.push(made.remove);
  // The remote's default branch as a clone keeps it, following the local main (see signed-repo.mjs).
  git(made.dir, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/heads/main");
  return made.dir;
}
// The sample with the owner's keys on its main branch, as the owner wrote them there, and a branch
// `answers` that starts from it.
function signedRepo({ people = [["Owner", "owner"]], code = CODE, keys = null, sig = null } = {}) {
  const dir = sample();
  git(dir, "checkout", "--quiet", "main");
  const text = keys ?? keysText(people, code);
  put(dir, KEYS, text);
  put(dir, KEYS_SIG, sig ?? signed(text, KEY[people[0][1]], KEYS_SPACE));
  commitAll(dir, "The owner's keys");
  git(dir, "checkout", "--quiet", "-b", "answers");
  return dir;
}
// The same with the sample of a security key's keys on the main branch, and its question asked.
function skRepo() {
  const dir = sample({ [QUESTION_FILE]: read(SK, "pattern-board-asked.json") });
  git(dir, "checkout", "--quiet", "main");
  put(dir, KEYS, read(SK, "owner-keys"));
  put(dir, KEYS_SIG, read(SK, "owner-keys.sig"));
  commitAll(dir, "The owner's keys, a security key");
  git(dir, "checkout", "--quiet", "-b", "answers");
  return dir;
}
// The answer of the sk sample on its branch, signed with the touch or without it.
function skAnswer(dir, touched) {
  put(dir, QUESTION_FILE, read(SK, "pattern-board-answered.json"));
  put(dir, `${ANSWERS}/${DAY}-1.json`, read(SK, `${DAY}-1.json`));
  put(
    dir,
    `${ANSWERS}/${DAY}-1.json.sig`,
    read(SK, `${DAY}-1.json.${touched ? "touched" : "untouched"}.sig`),
  );
}

const held = (dir, id) => runChecks(readState(dir)).find((item) => item.id === id)?.problem ?? null;
const sheet = (dir) => held(dir, "decision-sheet");
const wall = (dir) => held(dir, "owner-calls");
const answersFiles = (dir) =>
  existsSync(path.join(dir, ANSWERS)) ? readdirSync(path.join(dir, ANSWERS)).sort() : [];
const changedFiles = (dir) => git(dir, "status", "--porcelain", "--untracked-files=all").trim();
const node = (script, args, home = HOME, more = {}) =>
  spawnSync(execPath, [script, ...args], { encoding: "utf8", env: homed(home, more) });
const decide = (dir, args, home, more) => node(DECIDE, ["--target", dir, ...args], home, more);
const answer = (dir, lines, { by = "Owner", home = HOME, more = {} } = {}) => {
  const file = path.join(scratch, `answers-${Math.random().toString(36).slice(2)}.txt`);
  writeFileSync(file, `${lines.join("\n")}\n`);
  return decide(dir, ["--answers", file, "--by", by, "--on", DAY], home, more);
};
const asked = (dir) => JSON.parse(decide(dir, ["--json"]).stdout).questions.map((item) => item.id);
const fileOf = (dir, name) => JSON.parse(read(dir, `${ANSWERS}/${name}`));

// ---- test 9: the keys ------------------------------------------------------------------------------

test(
  "the owner's keys are written once by decide --owner-key: the code of the repository, the key, and its own signature",
  SIGNS,
  () => {
    const dir = sample();
    const ran = decide(dir, ["--owner-key", `${KEY.owner}.pub`, "--by", "Owner"]);
    assert.equal(ran.status, 0, `${ran.stdout}${ran.stderr}`);
    const keys = read(dir, KEYS);
    const found = /^# design-assembly repo ([0-9a-f]{32})\n"Owner" (ssh-ed25519 \S+)\n$/.exec(keys);
    assert.ok(found, keys);
    assert.equal(found[2], pub("owner"));
    assert.ok(
      verifies(keys, read(dir, KEYS_SIG), keys, "Owner", KEYS_SPACE),
      "the keys file is not signed by its own key",
    );
    // The advice the machine gives once: a key of its own for the answers, that asks for a touch.
    assert.match(ran.stdout, /a key of its own for the answers/);
    assert.match(ran.stdout, /asks for a touch/);
    // The branch that writes the keys is green, and writes nothing else.
    assert.equal(sheet(dir), null);
    assert.deepEqual(
      changedFiles(dir)
        .split("\n")
        .map((line) => line.slice(3))
        .sort(),
      [KEYS, KEYS_SIG],
    );
    // Another repository draws another code.
    const other = sample();
    assert.equal(decide(other, ["--owner-key", `${KEY.owner}.pub`, "--by", "Owner"]).status, 0);
    assert.notEqual(read(other, KEYS).split("\n")[0], keys.split("\n")[0]);
  },
);

test("the owner's keys are written on a branch that carries no answer", SIGNS, () => {
  // decide refuses the keys on a branch that already carries an answer, and writes nothing.
  const dir = sample();
  assert.notEqual(answer(dir, ["source-color giữ"]).status, 2);
  const before = changedFiles(dir);
  const refused = decide(dir, ["--owner-key", `${KEY.owner}.pub`, "--by", "Owner"]);
  assert.equal(refused.status, 2, refused.stdout);
  assert.match(refused.stderr, /answer/);
  assert.equal(changedFiles(dir), before);
  assert.equal(existsSync(path.join(dir, KEYS)), false);
  // Written by hand beside an answer, the keys turn the gate red.
  const keys = keysText([["Owner", "owner"]]);
  put(dir, KEYS, keys);
  put(dir, KEYS_SIG, signed(keys, KEY.owner, KEYS_SPACE));
  assert.match(sheet(dir) ?? "", /design\/owner-keys: .*answers/);
});

test("the owner's keys change only under a key of the main branch", SIGNS, () => {
  // Under the owner's key, the main branch's: green.
  const kept = signedRepo();
  const added = decide(kept, ["--owner-key", `${KEY.agent}.pub`, "--by", "Helper"]);
  assert.equal(added.status, 0, `${added.stdout}${added.stderr}`);
  const keys = read(kept, KEYS);
  assert.equal(keys.split("\n")[0], `# design-assembly repo ${CODE}`);
  assert.ok(keys.includes(`"Helper" ${pub("agent")}`), keys);
  assert.ok(keys.includes(`"Owner" ${pub("owner")}`), keys);
  const main = keysText([["Owner", "owner"]]);
  assert.ok(
    verifies(keys, read(kept, KEYS_SIG), main, "Owner", KEYS_SPACE),
    "not signed by the main branch's key",
  );
  assert.equal(sheet(kept), null);
  // Under a key the main branch does not hold, the one the branch adds: red.
  const other = signedRepo();
  const more = `${read(other, KEYS)}"Helper" ${pub("agent")}\n`;
  put(other, KEYS, more);
  put(other, KEYS_SIG, signed(more, KEY.agent, KEYS_SPACE));
  assert.match(
    sheet(other) ?? "",
    /design\/owner-keys: .*not signed by a key design\/owner-keys holds on the main branch/,
  );
  // decide does not sign the keys with a key the main branch does not hold.
  const away = signedRepo();
  const refused = decide(away, ["--owner-key", `${KEY.agent}.pub`, "--by", "Helper"], AGENT_HOME);
  assert.equal(refused.status, 2, refused.stdout);
  assert.equal(changedFiles(away), "");
});

test(
  "where the main branch holds the owner's keys, a branch cannot take them away, empty them, drop their signature or change the code",
  SIGNS,
  () => {
    const cases = {
      "taken away": (dir) => {
        rmSync(path.join(dir, KEYS));
        return /takes away design\/owner-keys/;
      },
      emptied: (dir) => {
        put(dir, KEYS, "");
        return /design\/owner-keys: .*no key/;
      },
      "only the first line": (dir) => {
        put(dir, KEYS, `# design-assembly repo ${CODE}\n`);
        return /design\/owner-keys: .*no key/;
      },
      "its signature taken away": (dir) => {
        rmSync(path.join(dir, KEYS_SIG));
        return /design\/owner-keys\.sig/;
      },
      "the code changed, signed by the owner's key": (dir) => {
        const text = keysText([["Owner", "owner"]], OTHER_CODE);
        put(dir, KEYS, text);
        put(dir, KEYS_SIG, signed(text, KEY.owner, KEYS_SPACE));
        return /code of the repository/;
      },
    };
    for (const [name, change] of Object.entries(cases)) {
      const dir = signedRepo();
      assert.equal(sheet(dir), null, name);
      const says = change(dir);
      assert.match(sheet(dir) ?? "", says, name);
    }
    // A first key written on a branch after the keys left the main branch is no first key: the
    // main branch holds them still where the branch left it.
    const again = signedRepo();
    const fresh = keysText([["Owner", "agent"]], OTHER_CODE);
    put(again, KEYS, fresh);
    put(again, KEYS_SIG, signed(fresh, KEY.agent, KEYS_SPACE));
    assert.match(sheet(again) ?? "", /design\/owner-keys/);
  },
);

// ---- test 10: the answers --------------------------------------------------------------------------

test(
  "in a signed repository decide signs the answers with the key of the person who answered",
  SIGNS,
  () => {
    const dir = signedRepo();
    const ran = answer(dir, ["source-color giữ"]);
    assert.notEqual(ran.status, 2, `${ran.stdout}${ran.stderr}`);
    assert.deepEqual(answersFiles(dir), [`${DAY}-1.json`, `${DAY}-1.json.sig`]);
    const text = read(dir, `${ANSWERS}/${DAY}-1.json`);
    const data = JSON.parse(text);
    assert.equal(data.repo, CODE);
    assert.equal(data.mark, answersMark(data));
    assert.ok(
      verifies(
        text,
        read(dir, `${ANSWERS}/${DAY}-1.json.sig`),
        read(dir, KEYS),
        "Owner",
        ANSWER_SPACE,
      ),
    );
    // What is signed is said before the key is asked: the file, and each entry.
    assert.match(ran.stderr, /design\/answers\/2026-12-06-1\.json/);
    assert.match(ran.stderr, /decision:source-color keep/);
    assert.equal(sheet(dir), null);
  },
);

test(
  "in a signed repository an answer that cannot be signed writes nothing, and the question still waits",
  SIGNS,
  () => {
    // The key of the person who answered is not on this machine.
    const dir = signedRepo();
    const ran = answer(dir, ["source-color giữ"], { home: AGENT_HOME });
    assert.equal(ran.status, 2, ran.stdout);
    assert.match(ran.stderr, /could not be signed/);
    assert.equal(changedFiles(dir), "");
    assert.ok(asked(dir).includes("source-color"));
    // The person who answered has no key in design/owner-keys.
    const nobody = answer(dir, ["source-color giữ"], { by: "Agent" });
    assert.equal(nobody.status, 2, nobody.stdout);
    assert.match(nobody.stderr, /Agent .*design\/owner-keys/);
    assert.equal(changedFiles(dir), "");
  },
);

test(
  "in a signed repository an unsigned answer is refused, and every way of forging one",
  SIGNS,
  async () => {
    const forged = {
      // Signed, then its signature taken away.
      "no signature": (dir) => {
        rmSync(path.join(dir, `${ANSWERS}/${DAY}-1.json.sig`));
        return /2026-12-06-1\.json: .*no signature/;
      },
      // The default layer's file: the right mark, no code, no signature.
      "the default layer's file": (dir) => {
        rmSync(path.join(dir, ANSWERS), { recursive: true });
        answered(dir, {
          by: "Owner",
          on: DAY,
          entries: [
            {
              where: "decision:source-color",
              of: fileOfFirst.entries[0].of,
              answer: "keep",
              said: null,
            },
          ],
        });
        return /2026-12-06-1\.json: .*no signature/;
      },
      "signed by the agent's key": (dir) => {
        const file = `${ANSWERS}/${DAY}-1.json`;
        put(dir, `${file}.sig`, signed(read(dir, file), KEY.agent, ANSWER_SPACE));
        return /2026-12-06-1\.json: .*not signed by Owner's key on the main branch/;
      },
      "signed by a key the branch adds": (dir) => {
        const more = `${read(dir, KEYS)}"Owner" ${pub("agent")}\n`;
        put(dir, KEYS, more);
        put(dir, KEYS_SIG, signed(more, KEY.agent, KEYS_SPACE));
        const file = `${ANSWERS}/${DAY}-1.json`;
        put(dir, `${file}.sig`, signed(read(dir, file), KEY.agent, ANSWER_SPACE));
        return /2026-12-06-1\.json: .*not signed by Owner's key on the main branch/;
      },
      "another code, signed by the owner's key": (dir) => {
        const file = `${ANSWERS}/${DAY}-1.json`;
        const data = { ...JSON.parse(read(dir, file)), repo: OTHER_CODE, mark: undefined };
        delete data.mark;
        const text = json({ ...data, mark: answersMark(data) });
        put(dir, file, text);
        put(dir, `${file}.sig`, signed(text, KEY.owner, ANSWER_SPACE));
        return /2026-12-06-1\.json: .*code/;
      },
      "changed after it was signed, its mark made again": (dir) => {
        const file = `${ANSWERS}/${DAY}-1.json`;
        const data = JSON.parse(read(dir, file));
        delete data.mark;
        data.entries[0].said = "keep it, and the agent may change it";
        put(dir, file, json({ ...data, mark: answersMark(data) }));
        return /2026-12-06-1\.json: .*signature/;
      },
    };
    const first = signedRepo();
    assert.notEqual(answer(first, ["source-color giữ"]).status, 2);
    const fileOfFirst = fileOf(first, `${DAY}-1.json`);
    for (const [name, forge] of Object.entries(forged)) {
      const dir = signedRepo();
      const ran = answer(dir, ["source-color giữ"]);
      assert.notEqual(ran.status, 2, `${name}: ${ran.stderr}`);
      assert.equal(sheet(dir), null, name);
      const says = forge(dir);
      assert.match(sheet(dir) ?? "", says, name);
      assert.match(
        sheet(dir) ?? "",
        /\(decision:source-color\)/,
        `${name}: the words stand on a file not taken`,
      );
    }
    // A signature carried over from another answer of the same repository.
    const two = signedRepo();
    put(two, "design/patterns/board.md", "---\nmain_task: move a return\n---\n# Board\n");
    assert.match(wall(two) ?? "", /pattern:board/);
    assert.notEqual(answer(two, ["source-color giữ"]).status, 2);
    assert.notEqual(answer(two, [`${QUESTION.id} giữ`]).status, 2);
    assert.equal(sheet(two), null);
    assert.equal(wall(two), null);
    copyFileSync(
      path.join(two, `${ANSWERS}/${DAY}-1.json.sig`),
      path.join(two, `${ANSWERS}/${DAY}-2.json.sig`),
    );
    assert.match(sheet(two) ?? "", /2026-12-06-2\.json: .*signature/);
    assert.match(wall(two) ?? "", /pattern:board|pattern-board/);
  },
);

test("a signature of a security key without the touch is refused, and with it taken", SIGNS, () => {
  const without = skRepo();
  skAnswer(without, false);
  assert.match(sheet(without) ?? "", /2026-12-06-1\.json: .*without a touch/);
  const withTouch = skRepo();
  skAnswer(withTouch, true);
  assert.equal(sheet(withTouch), null);
});

test(
  "in a signed repository every command that writes an answer signs it: the four sources of the sheet, the scope gate, change",
  SIGNS,
  () => {
    const signedBy = (dir, name) =>
      verifies(
        read(dir, `${ANSWERS}/${name}`),
        read(dir, `${ANSWERS}/${name}.sig`),
        read(dir, KEYS),
        "Owner",
        ANSWER_SPACE,
      );
    const newest = (dir) =>
      answersFiles(dir)
        .filter((name) => name.endsWith(".json"))
        .at(-1);
    // A question of the waiting list.
    const question = signedRepo();
    assert.notEqual(answer(question, [`${QUESTION.id} giữ`]).status, 2);
    assert.ok(signedBy(question, newest(question)));
    assert.equal(sheet(question), null);
    // An acceptance of the record of escapes.
    const escape = signedRepo();
    put(
      escape,
      ESCAPES,
      `${TABLE}| 2026-12-01 | A list lost its empty state | screens | Not ours |\n`,
    );
    const id = JSON.parse(decide(escape, ["--json"]).stdout).questions.find(
      (item) => item.source === "escapes",
    )?.id;
    assert.ok(id, "the line is not on the sheet");
    const kept = answer(escape, [`${id} keep we live with it`]);
    assert.notEqual(kept.status, 2, kept.stderr);
    assert.ok(signedBy(escape, newest(escape)));
    assert.equal(sheet(escape), null);
    // A choice of the blueprint asked again.
    const choice = signedRepo();
    const blueprint = JSON.parse(read(choice, BLUEPRINT));
    blueprint.layers.foundations.answered = { source_color: { by: "Owner", on: DAY } };
    put(choice, BLUEPRINT, json(blueprint));
    assert.notEqual(sheet(choice), null);
    const again = answer(choice, ["blueprint:source_color keep"]);
    assert.notEqual(again.status, 2, again.stderr);
    assert.ok(signedBy(choice, newest(choice)));
    assert.equal(sheet(choice), null);
    // structure-record --said, at the scope gate: signed, and nothing written where it cannot be.
    const said = [
      "--entity",
      "Order",
      "--task",
      "export",
      "--surface",
      "page",
      "--mode",
      "read",
      "--said",
      "an export page, as drawn",
      "--on",
      DAY,
      "--json",
    ];
    const gate = signedRepo();
    const refused = node(RECORD, ["--target", gate, ...said], AGENT_HOME);
    assert.equal(refused.status, 2, refused.stdout);
    assert.equal(changedFiles(gate), "");
    const recorded = node(RECORD, ["--target", gate, ...said]);
    assert.equal(recorded.status, 0, recorded.stderr);
    assert.deepEqual(Object.keys(JSON.parse(recorded.stdout)).sort(), [
      "file",
      "replaced",
      "row",
      "version",
    ]);
    assert.ok(signedBy(gate, newest(gate)));
    assert.equal(sheet(gate), null);
    assert.ok(read(gate, STRUCTURE).includes("an export page, as drawn"));
    // change carries out the change the owner kept.
    const changed = signedRepo();
    const ask = node(CHANGE, [
      "source-color",
      "--to",
      "#ff0000",
      "--why",
      "brighter",
      "--target",
      changed,
    ]);
    assert.notEqual(ask.status, 2, ask.stderr);
    const [waiting] = readdirSync(path.join(changed, WAITING_FOLDER)).filter((name) =>
      name.startsWith("change-source-color"),
    );
    assert.notEqual(answer(changed, [`${waiting.replace(/\.json$/, "")} giữ`]).status, 2);
    const done = node(CHANGE, ["source-color", "--target", changed]);
    assert.notEqual(done.status, 2, done.stderr);
    assert.equal(
      JSON.parse(read(changed, BLUEPRINT)).layers.foundations.choice.source_color,
      "#ff0000",
    );
    const names = answersFiles(changed).filter((name) => name.endsWith(".json"));
    assert.equal(names.length, 2, names.join(", "));
    assert.ok(names.every((name) => signedBy(changed, name)));
    assert.equal(sheet(changed), null);
  },
);

test("in a signed repository core --settle signs the reason it writes for the owner", SIGNS, () => {
  const dir = family.adopted();
  const place = family.coreFolder();
  const list = family.listIn();
  const pin = family.pinOf(place);
  family.git(dir, "init", "-q", "-b", "main");
  const keys = keysText([[family.MEMBER, "owner"]]);
  put(dir, KEYS, keys);
  put(dir, KEYS_SIG, signed(keys, KEY.owner, KEYS_SPACE));
  family.git(dir, "add", "-A");
  family.git(dir, "commit", "-q", "-m", "adopted, with the owner's keys");
  // The base branch the signed layer reads: the default branch, as a clone keeps it.
  family.git(dir, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/heads/main");
  family.git(dir, "checkout", "-q", "-b", "join-the-family");
  assert.equal(family.join(dir, place, list).status, 1);
  const settle = [
    "--target",
    dir,
    "--settle",
    "--why",
    "source-color=the product keeps its grey for its regulator",
    "--by",
    family.MEMBER,
    "--on",
    family.JOINED_ON,
  ];
  const away = family.core(settle, list, { env: { HOME: AGENT_HOME } });
  assert.equal(away.status, 2, away.stdout);
  assert.match(away.stderr, /could not be signed/);
  const settled = family.core(settle, list, { env: { HOME } });
  assert.notEqual(settled.status, 2, settled.stderr);
  assert.equal(
    JSON.parse(read(dir, `design/waiting/core-source-color-${pin}.json`)).answer,
    "refuse",
  );
  const names = readdirSync(path.join(dir, ANSWERS)).filter((name) => name.endsWith(".json"));
  assert.ok(names.length > 0);
  for (const name of names) {
    assert.ok(
      verifies(
        read(dir, `${ANSWERS}/${name}`),
        read(dir, `${ANSWERS}/${name}.sig`),
        keys,
        family.MEMBER,
        ANSWER_SPACE,
      ),
      name,
    );
  }
  const checked = family.gate(dir);
  assert.doesNotMatch(checked.stderr, /decision-sheet/, checked.stderr);
});

test(
  "where ssh-keygen is missing or older than OpenSSH 8.2, a signed repository says so plainly and is red",
  SIGNS,
  () => {
    const dir = signedRepo();
    assert.notEqual(answer(dir, ["source-color giữ"]).status, 2);
    assert.equal(sheet(dir), null);
    assert.match(
      withPath(NO_SSH, () => sheet(dir)) ?? "",
      /ssh-keygen is not on this machine.*cannot be checked/,
    );
    assert.match(withPath(OLD_SSH, () => sheet(dir)) ?? "", /older than OpenSSH 8\.2/);
    // decide does not write an answer it cannot sign.
    const other = signedRepo();
    const ran = answer(other, ["source-color giữ"], { more: { PATH: NO_SSH } });
    assert.equal(ran.status, 2, ran.stdout);
    assert.match(ran.stderr, /ssh-keygen is not on this machine/);
    assert.equal(changedFiles(other), "");
  },
);

test("a repository with no keys on its main branch takes the default layer's answer as before, unsigned", () => {
  const dir = sample();
  const ran = answer(dir, ["source-color giữ"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  assert.deepEqual(answersFiles(dir), [`${DAY}-1.json`]);
  assert.equal(fileOf(dir, `${DAY}-1.json`).repo, undefined);
  assert.equal(sheet(dir), null);
});

// ---- test 11: the status -----------------------------------------------------------------------------

const status = (dir, more = {}) => {
  const ran = node(STATUS, ["--target", dir, "--json"], HOME, more);
  assert.notEqual(ran.status, 2, ran.stderr);
  return JSON.parse(ran.stdout);
};
const statusText = (dir, more = {}) => node(STATUS, ["--target", dir], HOME, more).stdout;
const fingerprint = (line) =>
  `SHA256:${createHash("sha256")
    .update(Buffer.from(line.split(" ")[1], "base64"))
    .digest("base64")
    .replace(/=+$/, "")}`;

test(
  "status says what kind of key holds the answers: a key that may ask for no touch",
  SIGNS,
  () => {
    const dir = signedRepo();
    assert.notEqual(answer(dir, ["source-color giữ"]).status, 2);
    const said = status(dir);
    assert.equal(said.answers.layer, "signed");
    assert.deepEqual(said.owner_key.keys, [
      { name: "Owner", type: "ssh-ed25519", fingerprint: fingerprint(pub("owner")), touch: null },
    ]);
    const listed = spawnSync("ssh-keygen", ["-l", "-f", `${KEY.owner}.pub`], {
      encoding: "utf8",
    }).stdout;
    assert.ok(listed.includes(fingerprint(pub("owner"))), listed);
    const text = statusText(dir);
    assert.match(text, /^answers: signed: /m);
    assert.match(
      text,
      /^owner key: Owner, ED25519 SHA256:\S+; the plugin cannot tell whether the key asks for a touch/m,
    );
  },
);

test("status reads the touch of a security key's signatures", () => {
  const touched = skRepo();
  skAnswer(touched, true);
  const yes = status(touched);
  assert.equal(yes.owner_key.keys[0].type, "sk-ssh-ed25519@openssh.com");
  assert.equal(yes.owner_key.keys[0].touch, true);
  assert.equal(yes.owner_key.answers_signed, 1);
  assert.equal(yes.owner_key.without_touch, 0);
  assert.match(
    statusText(touched),
    /^owner key: Owner, ED25519-SK SHA256:\S+: a key that asks for a touch; every answer was signed with a touch/m,
  );
  const untouched = skRepo();
  skAnswer(untouched, false);
  const no = status(untouched);
  assert.equal(no.owner_key.without_touch, 1);
  assert.match(statusText(untouched), /^owner key: .*1 answer was signed without a touch/m);
});

test("status says when ssh-keygen is missing and the signatures cannot be checked here", () => {
  const dir = skRepo();
  skAnswer(dir, true);
  assert.match(
    statusText(dir, { PATH: NO_SSH }),
    /^answers: signed: .*ssh-keygen is not on this machine/m,
  );
  assert.match(statusText(dir, { PATH: OLD_SSH }), /^answers: signed: .*older than OpenSSH 8\.2/m);
});

test("status of a repository with no keys says the default layer and names no key", () => {
  const dir = sample();
  const said = status(dir);
  assert.equal(said.answers.layer, "default");
  assert.equal("owner_key" in said, false);
  assert.doesNotMatch(statusText(dir), /^owner key:/m);
});
