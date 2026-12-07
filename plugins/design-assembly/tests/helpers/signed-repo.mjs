// Throwaway repositories with the owner's keys on their main branch (spec 0031, the signed layer),
// for the tests of the signed layer: two throwaway keys, the owner's and the agent's, made in a
// folder of the test's own, two homes (the owner's, holding both keys, and the agent's alone), the
// sample of the brief and the commands run with one of those homes. Nothing reads the keys or the
// ssh-agent of the person running the tests.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { env, execPath } from "node:process";
import { fileURLToPath } from "node:url";

import { readState, runChecks } from "../../templates/tools/design-assembly/check.mjs";
import { filedMark, WAITING_FOLDER } from "../../templates/tools/design-assembly/waiting.mjs";
import { branchRepository, commitAll, git } from "./brief-repo.mjs";

// Never the agent of the person running the tests: not here, not in anything a test starts.
delete env.SSH_AUTH_SOCK;

export const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const DECIDE = path.join(PLUGIN, "scripts/decide.mjs");
export const STATUS = path.join(PLUGIN, "scripts/status.mjs");
export const SK = path.join(PLUGIN, "tests/fixtures/owner-keys-sk");
export const DAY = "2026-12-06";
export const ANSWERS = "design/answers";
export const KEYS = "design/owner-keys";
export const KEYS_SIG = "design/owner-keys.sig";
export const THEME_FILE = "design/theme.json";
export const ESCAPES = "design/escapes.md";
export const ANSWER_SPACE = "design-assembly-answer";
export const KEYS_SPACE = "design-assembly-owner-keys";
export const CODE = "0123456789abcdef0123456789abcdef";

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
export const SSH = sshHere();
export const SIGNS = SSH
  ? {}
  : {
      skip: "ssh-keygen of OpenSSH 8.2 or later is not on this machine: the part that signs is skipped",
    };

const scratch = mkdtempSync(path.join(tmpdir(), "design-signed-base-"));
const removals = [() => rmSync(scratch, { recursive: true, force: true })];
export const cleanup = () => removals.forEach((remove) => remove());

export const HOME = path.join(scratch, "owner-home");
export const AGENT_HOME = path.join(scratch, "agent-home");
export const KEY = {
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
const pub = (who) =>
  readFileSync(`${KEY[who]}.pub`, "utf8").trim().split(" ").slice(0, 2).join(" ");

// A signature of `text`, as ssh-keygen makes it with a key file, in a namespace.
export function signed(text, key, namespace) {
  const ran = spawnSync("ssh-keygen", ["-Y", "sign", "-f", key, "-n", namespace], {
    input: text,
    encoding: "utf8",
  });
  assert.equal(ran.status, 0, ran.stderr);
  return ran.stdout;
}
export const keysText = (people, code = CODE) =>
  `# design-assembly repo ${code}\n${people.map(([name, who]) => `"${name}" ${pub(who)}`).join("\n")}\n`;

export const json = (data) => `${JSON.stringify(data, null, 2)}\n`;
export const put = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
export const read = (dir, file) => readFileSync(path.join(dir, file), "utf8");
export const THEME = {
  checks: {
    "decision-sheet": [
      { kind: "decision-sheet", blueprint: "design/blueprint.json", sources: "src" },
    ],
    "owner-calls": [{ kind: "owner-calls" }],
    escapes: [{ kind: "slips-closed", file: ESCAPES }],
  },
};
const TABLE = "| Date | What slipped | Layer | Done |\n| ---- | ------------ | ----- | ---- |\n";
export const QUESTION = {
  id: "pattern-board",
  question: "Do returns get a board, a kind of screen of their own?",
  recommendation: "A board",
  basis: "returns move through stages",
  hard_to_undo: true,
  item: "pattern:board",
  asked_on: "2026-12-01",
};
export const QUESTION_FILE = `${WAITING_FOLDER}/${QUESTION.id}.json`;
const filed = (row) => json({ ...row, filed: filedMark(row) });

// The remote's default branch as a clone keeps it, origin/HEAD, pointed at the local main so it
// follows what the test commits there: the signed layer compares with that one branch (spec 0031),
// and a repository with no remote and no origin/HEAD has no base the gate can tell.
export function keepOriginHead(dir, branch = "main") {
  git(dir, "symbolic-ref", "refs/remotes/origin/HEAD", `refs/heads/${branch}`);
}
// The sample of the brief on a branch of its own, with the three checks, an empty record of escapes
// and a question asked on the main branch, whose default branch is main.
export function sample(change = {}) {
  const made = branchRepository({
    [THEME_FILE]: json(THEME),
    [ESCAPES]: TABLE,
    [QUESTION_FILE]: filed(QUESTION),
    ...change,
  });
  removals.push(made.remove);
  keepOriginHead(made.dir);
  return made.dir;
}
// The owner's keys committed on the main branch as the owner writes them there.
export function keysOnMain(dir, people = [["Owner", "owner"]]) {
  git(dir, "checkout", "--quiet", "main");
  const text = keysText(people);
  put(dir, KEYS, text);
  put(dir, KEYS_SIG, signed(text, KEY[people[0][1]], KEYS_SPACE));
  commitAll(dir, "The owner's keys");
}
// The sample with the owner's keys on its main branch, and a branch `answers` that starts there.
export function signedRepo() {
  const dir = sample();
  keysOnMain(dir);
  git(dir, "checkout", "--quiet", "-b", "answers");
  return dir;
}
// The same with the sample of a security key's keys on the main branch, and its question asked.
export function skRepo() {
  const dir = sample({ [QUESTION_FILE]: read(SK, "pattern-board-asked.json") });
  git(dir, "checkout", "--quiet", "main");
  put(dir, KEYS, read(SK, "owner-keys"));
  put(dir, KEYS_SIG, read(SK, "owner-keys.sig"));
  commitAll(dir, "The owner's keys, a security key");
  git(dir, "checkout", "--quiet", "-b", "answers");
  return dir;
}
// The answer of the sk sample on its branch, signed with the touch.
export function skAnswer(dir) {
  put(dir, QUESTION_FILE, read(SK, "pattern-board-answered.json"));
  put(dir, `${ANSWERS}/${DAY}-1.json`, read(SK, `${DAY}-1.json`));
  put(dir, `${ANSWERS}/${DAY}-1.json.sig`, read(SK, `${DAY}-1.json.touched.sig`));
}

const held = (dir, id) => runChecks(readState(dir)).find((item) => item.id === id)?.problem ?? null;
export const sheet = (dir) => held(dir, "decision-sheet");
export const answersFiles = (dir) =>
  existsSync(path.join(dir, ANSWERS)) ? readdirSync(path.join(dir, ANSWERS)).sort() : [];
export const node = (script, args, home = HOME, more = {}) =>
  spawnSync(execPath, [script, ...args], {
    encoding: "utf8",
    env: { ...env, HOME: home, ...more },
  });
export const decide = (dir, args, home = HOME) => node(DECIDE, ["--target", dir, ...args], home);
// decide --answers with these lines, by a person, on DAY.
export function answer(dir, lines, { by = "Owner", home = HOME } = {}) {
  const file = path.join(mkdtempSync(path.join(scratch, "answers-")), "answers.txt");
  writeFileSync(file, `${lines.join("\n")}\n`);
  return decide(dir, ["--answers", file, "--by", by, "--on", DAY], home);
}
// status --json of a repository, with the owner's home.
export function status(dir) {
  const ran = node(STATUS, ["--target", dir, "--json"]);
  assert.notEqual(ran.status, 2, ran.stderr);
  return JSON.parse(ran.stdout);
}
export { commitAll, git };
