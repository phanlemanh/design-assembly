// The inputs of the setup (spec 0030, mechanism 1): a closed list, printed before the run in the
// draft's `inputs:` block and carried by the setup's commit, one line each, with the hash of them
// (`Design-Assembly-Inputs:`). The setup's result is a function of these and of nothing else: no
// hour of the day, no path of the copy, no variable of the environment, no name of a skill no plug
// file declares. A file is named by its name and the hash of its bytes, never by a path of the
// machine.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { env } from "node:process";

import { matchesName } from "./capabilities.mjs";
import { VERSION } from "./stamp.mjs";

// The twelve inputs, in the order the draft and the commit say them.
export const INPUT_KEYS = [
  "plugin",
  "base",
  "route",
  "person",
  "skills",
  "servers",
  "design-file",
  "registry",
  "check",
  "default-branch",
  "on",
  "answers",
];
// What an input not used says.
export const NONE = "none";
// The first characters of a hash a line keeps: enough to tell two apart, short enough to read.
const SHORT = 16;
const SHA = 12;

const git = (root, args) => spawnSync("git", ["-C", root, ...args], { encoding: "utf8", env });
export const shortHash = (text) => createHash("sha256").update(text).digest("hex").slice(0, SHORT);

// The commit the repository stands on, as a line names it, or null where it has none.
export function headOf(root) {
  const ran = git(root, ["rev-parse", "--verify", "--quiet", "HEAD"]);
  return ran.status === 0 ? ran.stdout.trim() : null;
}

// The default branch where the session does not say: the one the remote's HEAD names, or none.
export function remoteDefault(root) {
  const ran = git(root, ["symbolic-ref", "-q", "refs/remotes/origin/HEAD"]);
  const ref = ran.status === 0 ? ran.stdout.trim() : "";
  return /^refs\/(?:remotes\/origin|heads)\//.test(ref)
    ? ref.replace(/^refs\/(?:remotes\/origin|heads)\//, "")
    : null;
}

// The names the gate takes for the default branch where nothing names it, as its checks look for
// them (origin/HEAD is the remote's own word, read above).
const MAINS = ["main", "master"];
const knownBranch = (root, name) =>
  [`refs/heads/${name}`, `refs/remotes/origin/${name}`].some(
    (ref) => git(root, ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]).status === 0,
  );

// Why the setup cannot tell the default branch the gate compares each branch with, or null (spec
// 0030, item 27.3): a branch the session named that git does not know, or none named where the
// remote names none and git knows neither main nor master. Asked of a repository with a commit.
export function defaultBranchProblem(root, given) {
  if (headOf(root) === null) return null;
  if (given) {
    return knownBranch(root, given)
      ? null
      : `--default-branch ${given} is not a branch git knows here, nor one of the remote named origin. Nothing was written`;
  }
  if (remoteDefault(root) !== null || MAINS.some((name) => knownBranch(root, name))) return null;
  return "the remote names no default branch (origin/HEAD) and git knows neither main nor master, so the gate would have no branch to compare each branch with: give the default branch with --default-branch NAME. Nothing was written";
}

// The branches the gate will compare each branch with where nothing names the default branch: the
// remote names none and the session gave none, so the gate takes main or master, whichever git
// knows (the newest fork point where it knows both). Null where something names it, or where the
// repository stands on one of them. A guess the draft says, with the way to name another (item 27.3):
// a stale master beside the CRM's onehub would be compared with in silence.
export function guessedDefault(root, given) {
  if (given || headOf(root) === null || remoteDefault(root) !== null) return null;
  const branches = MAINS.filter((name) => knownBranch(root, name));
  const current = git(root, ["branch", "--show-current"]).stdout.trim();
  return branches.length > 0 && !branches.includes(current) ? branches : null;
}

// The names a session listed that a plug file declares, as the plug file names them, in order.
function declaredOf(listed, declared) {
  return [
    ...new Set(declared.filter((name) => (listed ?? []).some((each) => matchesName(each, name)))),
  ].sort();
}

const joined = (values) => (values.length > 0 ? values.join(", ") : NONE);

// A design file the owner gave from outside the repository: its name and the hash of its bytes.
function designFileInput(file) {
  if (!file) return NONE;
  const bytes = readFileSync(path.resolve(file));
  return `${path.basename(file)} sha256:${createHash("sha256").update(bytes).digest("hex").slice(0, SHORT)}`;
}

// The registries the session named, each with the variable that keeps its key.
const registryInput = (registries) =>
  registries.length > 0
    ? registries
        .map((each) => `${each.name}=${each.url}${each.key ? ` key ${each.key}` : ""}`)
        .join("; ")
    : NONE;

// The inputs of a setup, but the owner's answers, which only --finish knows. `git` is whether the
// repository is in git; `changedBefore`, the files changed before the setup started; `check`, the
// repository's check found (or null).
export function setupInputs({
  root,
  git: inGit,
  changedBefore = [],
  route,
  starter,
  flags,
  caps,
  check,
  registries,
  on,
}) {
  const head = inGit ? headOf(root) : null;
  const plugs = caps.plugs ?? [];
  const skills = declaredOf(
    flags["--skill"],
    plugs.flatMap((plug) => plug.skills ?? []),
  );
  const servers = plugs.flatMap((plug) => plug.mcp_servers ?? []);
  const there = declaredOf(flags["--server"], servers);
  const waiting = declaredOf(flags["--needs-sign-in"], servers);
  const base = !inGit
    ? "not a git repository"
    : `${head ? head.slice(0, SHA) : "no commit yet"}${changedBefore.length > 0 ? `, changed before: ${changedBefore.join(", ")}` : ""}`;
  return {
    plugin: VERSION,
    base,
    route,
    person: starter ? "no" : "yes",
    skills: joined(skills),
    servers: `${joined(there)}${waiting.length > 0 ? `; waiting for a sign-in: ${waiting.join(", ")}` : ""}`,
    "design-file": designFileInput(flags["--design-file"]),
    registry: registryInput(registries),
    check: check ? check.command : NONE,
    "default-branch": flags["--default-branch"] ?? (inGit ? remoteDefault(root) : null) ?? NONE,
    on,
    answers: starter ? NONE : "the owner's, on the sheet, read by --finish",
  };
}

// The inputs, one `key: value` line each, in order.
export const inputLines = (inputs) => INPUT_KEYS.map((key) => `${key}: ${inputs[key] ?? NONE}`);
// The hash the commit carries of them.
export const inputsHash = (inputs) => shortHash(inputLines(inputs).join("\n"));

// The owner's answers the setup carries: each answered card of the sheet whose file the setup
// changed, by its id, its answer and its words, hashed; none where no card was answered.
export function answersInput(rows, files) {
  const changed = new Set(files);
  const answered = rows
    .filter((row) => row && row.answer !== undefined && changed.has(row.file))
    .map((row) => ({ id: row.id, answer: row.answer, said: row.said ?? null }))
    .sort((a, b) => String(a.id).localeCompare(String(b.id)));
  return answered.length > 0
    ? `${answered.length} card(s), sha256:${shortHash(JSON.stringify(answered))}`
    : NONE;
}
