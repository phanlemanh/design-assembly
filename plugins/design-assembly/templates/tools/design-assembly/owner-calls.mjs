// The decision ledger stands in for the head of design: the machine chooses from the ledger and
// the components, and asks for what only the owner decides. Two checks of the gate hold it.
//
//   decision-sheet  every choice points at a row, and every judgment nobody confirmed waits on the
//                   decision sheet: red for a judgment this branch writes that no person answered
//                   and no question asks, for source that goes around a decided scale, and for a
//                   test that proves a decision the ledger has no row for
//   owner-calls     the wall: a branch that adds a page of a kind of screen, changes the root
//                   colour line, adds a logo row or changes a file of one, or adds an icon set
//                   row or makes one name another set, is red until the waiting list holds the
//                   owner's answer that keeps that very item; for a mark asked with candidates,
//                   the answer that chooses one of them, and a row that says it is that
//                   candidate's, or names none for the first
//
// What a branch adds is read from git, against where the branch left the main one, with what is
// not committed yet. A shallow checkout fetches the history it needs from the remote named origin.
// Outside git nothing is compared, and the checks say so instead of failing.
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs";
import { devNull, tmpdir } from "node:os";
import path from "node:path";
import { env } from "node:process";

import { diskReader, judgeAnswers } from "./answers.mjs";
import { inLibrary, VENDOR } from "./components.mjs";
import { importsOf, pastDay, resolveImport } from "./governance.mjs";
import { parseLedger } from "./ledger.mjs";
import { ledgerText } from "./screen-fragments.mjs";
import {
  fragmentsFolder,
  ledgerOfFiles,
  readScreenLedger,
  SCREEN_LEDGER,
} from "./screen-ledger.mjs";
import { NOT_A_KIND, screenFiles } from "./screens.mjs";
import { commitQuestions, newQuestions, placeOf, questionLine } from "./questions.mjs";
import { OWNER_KEYS, OWNER_KEYS_SIG } from "./signatures.mjs";
import { ICON_SET_KIND, LOGO_KIND, SOURCES_FOLDER } from "./sources-ledger.mjs";
import {
  choiceSaid,
  chosenCandidate,
  chosenItem,
  asksOwner,
  colourItem,
  CONVENTION,
  conventionProblem,
  iconSetItem,
  isConvention,
  isDeclared,
  isFiled,
  logoItem,
  markChoices,
  STAMP,
  UNCONFIRMED,
  WAITING_FOLDER,
  WAITING_LIST,
} from "./waiting.mjs";

// How source goes around a decision about using a scale: a raw value where a role or a step of
// the scale is decided. One detector, read by the audit and by the gate.
export const BYPASS = {
  "color-role": /\[#[0-9a-fA-F]{3,8}\]|["'`\s:]#[0-9a-fA-F]{6}\b/g,
  "type-scale": /\btext-\[[^\]]*(?:px|rem|em)\]/g,
  spacing: /\b(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|space-x|space-y)-\[[^\]]+\]/g,
  radius: /\brounded(?:-[a-z]{1,2})?-\[[^\]]+\]/g,
};
// Code the repository did not write: a vendor's components are not the repository's decisions.
export { VENDOR };
const MARKUP = /\.[jt]sx$/;
const vendor = (file) => VENDOR.test(file);

// For each decision of BYPASS, how many places in source go around it and in which files.
// `sources` maps a file to its text; `isLibrary` says which files are a component library's, by
// the usual folders when not given.
export function bypasses(sources, isLibrary = vendor) {
  const result = Object.fromEntries(Object.keys(BYPASS).map((id) => [id, { count: 0, files: [] }]));
  for (const [file, text] of Object.entries(sources ?? {})) {
    if (!MARKUP.test(file) || isLibrary(file)) continue;
    for (const [id, pattern] of Object.entries(BYPASS)) {
      const hits = (text ?? "").match(pattern)?.length ?? 0;
      if (hits > 0) {
        result[id].count += hits;
        result[id].files.push(`${file} (${hits})`);
      }
    }
  }
  return result;
}

// A repository's own test that names a decision with `decision:<id>` is a proof of it: the tag is
// how a ledger row points at a test. Read from the usual test folder.
export function taggedTests(root, folder = "tests") {
  const found = [];
  const walk = (dir) => {
    const full = path.join(root, dir);
    if (!existsSync(full)) return;
    for (const name of readdirSync(full).sort()) {
      const file = path.posix.join(dir, name);
      if (statSync(path.join(root, file)).isDirectory()) walk(file);
      else if (/\.(test|spec)\.[cm]?[jt]sx?$/.test(name)) {
        const text = readFileSync(path.join(root, file), "utf8");
        const kind = /(^|\/)e2e\/|\.spec\./.test(file) ? "e2e" : "test";
        for (const tag of text.matchAll(/decision:([a-z][a-z0-9-]*)/g)) {
          found.push({ id: tag[1], check: `${kind}:${file}` });
        }
      }
    }
  };
  walk(folder);
  return found;
}

// The root colour line of a stylesheet: the value of the last --primary declared in a top-level
// :root block, as written, its spaces made one. Null when there is none.
export function rootColour(css) {
  let value = null;
  for (const block of String(css ?? "").matchAll(/(?:^|\n)\s*:root\s*\{([^}]*)\}/g)) {
    for (const line of block[1].matchAll(/--primary\s*:\s*([^;]+);/g)) {
      value = line[1].replace(/\s+/g, " ").trim();
    }
  }
  return value;
}

// Where a main branch is, by the first of these names git knows.
// The remote's own names first: a local main that was not pulled lags behind where the branch left.
const MAINS = ["origin/HEAD", "origin/main", "origin/master", "main", "master"];
const NO_MAIN = `name the main branch with "main" on the check in design/theme.json, or fetch it (a shallow checkout fetches it from the remote named origin)`;
const pageName = (file) => path.posix.basename(file, ".md");

// The share of the lines of a page that must come again for a page to be the same one renamed, more
// than half as git itself takes for a rename, and the fewest lines that must: a line counts only
// when it says something (MEANING characters or more, the dashes around front matter never).
const SAME_PAGE = 0.5;
const FEWEST_SHARED = 3;
const MEANING = 8;

// How much a page that came is one that left, renamed, from 0 to 1: with the old name of the kind
// written as the new one, the share of the longer page's lines that say something found in both;
// 0 where fewer than FEWEST_SHARED such lines are.
function sameKind(was, text, from, to) {
  const lines = (page) =>
    page
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length >= MEANING && !/^-{3,}$/.test(line));
  const old = lines(was.replaceAll(from, to));
  const now = lines(text);
  const left = [...old];
  let shared = 0;
  for (const line of now) {
    const at = left.indexOf(line);
    if (at !== -1) {
      shared += 1;
      left.splice(at, 1);
    }
  }
  if (shared < FEWEST_SHARED) return 0;
  return shared / Math.max(old.length, now.length);
}
const isPage = (name) => name.endsWith(".md") && !NOT_A_KIND.includes(name);

// Git for a reader of branchBase: it never waits on a prompt for a password or a passphrase (a
// fetch that needs one fails, and says so), and `timed` gives up after a while, for a call that goes
// to the remote. With `fetch` false it leaves the git folder as it found it (readOnlyGit). It reads
// each commit as it is: never a replacement object (refs/replace/) or a graft in its place, which a
// branch's author could leave in a checkout for the main branch's commit (the sixth review of PR
// 310).
export const AS_IT_IS = Object.freeze({ GIT_NO_REPLACE_OBJECTS: "1", GIT_GRAFT_FILE: devNull });
function quietGit(root, { fetch }) {
  const quiet = { ...env, GIT_TERMINAL_PROMPT: "0", ...AS_IT_IS, ...sshOverride(root) };
  const run = fetch
    ? (timeout, args) =>
        spawnSync("git", ["-C", root, ...args], {
          encoding: "utf8",
          maxBuffer: 1 << 30,
          timeout,
          env: quiet,
        })
    : readOnlyGit(root, quiet);
  return Object.assign((...args) => run(undefined, args), {
    timed: (timeout, ...args) => run(timeout, args),
  });
}

// Where this branch left the main one, read from git: the commit they share (`base`), the name
// of the main branch (`main`, said to people), the commit it is at (`tip`, which git reads), and
// git itself for what is read next. Null outside git. With `problem` when git is there and cannot
// say. With `unborn` when the repository has no commit yet. `main` names the main branch where it
// has another name. `history` is how a shallow checkout's history is fetched, as for HISTORY; with
// `fetch` false nothing is fetched, and a shallow checkout that lacks the main branch is a problem,
// said as such. In a repository that shows the signed layer (spec 0031), the main branch is
// exactly the one ref chooseBase gives, and `main` is only checked against it; elsewhere it is
// found as before the signed layer. A branch is read by its full name only, once, as a commit: a
// tag or a local branch named origin/main never stands for the remote's branch (the fifth review of
// PR 310). `keysTip` is the commit the owner's keys are read at: the default branch's tip, whatever
// the pull request's base is (the final review of PR 310); `tip` where the signed layer does not show.
export function branchBase(root, { main: claimed = null, history = HISTORY, fetch = true } = {}) {
  const git = quietGit(root, { fetch });
  const inside = git("rev-parse", "--is-inside-work-tree");
  if (inside.error) return null;
  if (inside.status !== 0) {
    const said = (inside.stderr ?? "").trim();
    if (/not a git repository/i.test(said)) return null;
    return { problem: said.split("\n")[0] || "git gave no reason" };
  }
  if (git("rev-parse", "--verify", "--quiet", "HEAD").status !== 0) return { unborn: true };
  const named = claimed ?? diskMain(root);
  const chosen = chooseBase(root, git, { fetch });
  if (chosen.problem) return { problem: chosen.problem };
  if (chosen.legacy) {
    const found = forkOf(git, { named, history, fetch });
    return found.problem ? found : { ...found, keysTip: found.tip };
  }
  if (named !== null && bare(named) !== chosen.name) {
    return {
      problem: `design/theme.json on this branch names ${named} as the main branch, and the base branch is ${chosen.name} (${chosen.how}): "main" in design/theme.json only names the base branch, never chooses it; put ${chosen.name} back, or take "main" out`,
    };
  }
  const found = forkOf(git, {
    named: chosen.name,
    only: { tip: chosen.tip, label: shortOf(chosen.ref) },
    fetched: chosen.fetched,
    history,
    fetch,
  });
  return found.problem ? found : { ...found, keysTip: chosen.keysTip };
}

// The full names of the main branches git may know, in the order of MAINS.
const MAIN_REFS = [
  "refs/remotes/origin/HEAD",
  "refs/remotes/origin/main",
  "refs/remotes/origin/master",
  "refs/heads/main",
  "refs/heads/master",
];
// The full names a main branch the tool data names stands for, the remote's first.
function refsOfName(named) {
  if (named.startsWith("refs/")) return [named];
  if (named.startsWith(`${REMOTE}/`)) return [`refs/remotes/${named}`];
  return [`refs/remotes/${REMOTE}/${named}`, `refs/heads/${named}`];
}
// A branch's full name as people say it: origin/main, main.
const shortOf = (ref) => ref.replace(/^refs\/(?:heads|remotes)\//, "");
// The commit a full name or a commit's id is at, or null where git knows none.
function tipOf(git, ref) {
  const run = git("rev-parse", "--verify", "--quiet", "--end-of-options", `${ref}^{commit}`);
  return run.status === 0 ? run.stdout.trim() : null;
}

// Where this branch left the main branch: with `only`, that one commit (the signed layer, its
// `label` said to people); else each main branch git knows (MAIN_REFS, or the ones `named`
// stands for), the base the newest place this branch left one, as before the signed layer.
function forkOf(git, { named, only = null, fetched: before, history, fetch }) {
  const candidates = (refs) =>
    refs.map((ref) => ({ ref, tip: tipOf(git, ref) })).filter((one) => one.tip !== null);
  // Each main branch git knows, with where this branch left it. The newest of those is the base: a
  // fork point every other one is an ancestor of.
  const forksOf = (refs) =>
    candidates(refs)
      .map((one) => ({ ...one, base: git("merge-base", "HEAD", one.tip).stdout.trim() }))
      .filter((fork) => fork.base !== "");
  // A branch the tool data names is looked for on the remote first, as MAINS are: a checkout of
  // continuous integration keeps the remote's branch and no local one of that name (item 27.3).
  let refs = only !== null ? [only.tip] : named === null ? MAIN_REFS : refsOfName(named);
  let label = only?.label ?? null;
  // A shallow checkout, as continuous integration makes one, lacks the history: it is fetched, and
  // the main branch is then the one fetched.
  let fetched = before;
  if (forksOf(refs).length === 0 && isShallow(git)) {
    if (!fetch) {
      return {
        problem:
          "a shallow checkout that lacks the main branch, and nothing is fetched to read this",
      };
    }
    const got = fetchMain(git, named, history);
    if (got.problem) return { problem: got.problem };
    fetched = got.fetched;
    refs = only !== null || named !== null ? [got.ref] : [...new Set([...MAIN_REFS, got.ref])];
    label = null;
  }
  if (named !== null && candidates(refs).length === 0) {
    return {
      problem: `the main branch the tool data names, ${named}, is not one git knows: ${NO_MAIN}`,
    };
  }
  const forks = forksOf(refs);
  if (forks.length === 0) {
    const tried = candidates(refs).map((one) => label ?? shortOf(one.ref));
    return {
      problem:
        tried.length === 0
          ? `no main branch to compare with (none of ${MAINS.join(", ")}): ${NO_MAIN}`
          : `this branch shares no history with ${tried.join(" or ")}`,
    };
  }
  const isAncestor = (a, b) => git("merge-base", "--is-ancestor", a, b).status === 0;
  const { ref, tip, base } =
    forks.find((fork) => forks.every((other) => isAncestor(other.base, fork.base))) ?? forks[0];
  const main = label ?? shortOf(ref);
  return { git, base, main, tip, ...(fetched ? { fetched } : {}) };
}

// The file of the tool data, where the main branch is named when it has another name.
const THEME_FILE = "design/theme.json";

// The main branch a text of design/theme.json names on one of its checks, or null.
export function themeMainOf(text) {
  try {
    const checks = JSON.parse(text ?? "null")?.checks;
    const named = Object.values(checks && typeof checks === "object" ? checks : {})
      .flat()
      .find((check) => typeof check?.main === "string" && check.main !== "");
    return named?.main ?? null;
  } catch {
    return null;
  }
}
// The main branch the repository's design/theme.json on disk names, or null.
const diskMain = (root) => {
  const file = path.join(root, THEME_FILE);
  return existsSync(file) ? themeMainOf(readFileSync(file, "utf8")) : null;
};

// Whether a full name is a branch git keeps, here or of a remote: never a tag, a commit or HEAD.
function isBranchRef(git, ref) {
  if (!/^refs\/(?:heads|remotes)\//.test(ref)) return false;
  return git("show-ref", "--verify", "--quiet", ref).status === 0;
}
const bare = (name) => name.replace(/^refs\/heads\/|^refs\/remotes\/[^/]+\/|^origin\//, "");

// The text of a file of the tool data at a commit (its id, or a full name), or null where it has
// none.
function textAt(git, commit, file) {
  const run = git("show", `${commit}:./${file}`);
  return run.status === 0 ? run.stdout : null;
}

// Fetch a branch of the remote under its remote ref, its tip alone in a shallow checkout (the
// history back to where this branch left it is fetched after, as for any main branch) and all of
// it otherwise: { ref, fetched } or { problem }, with what git said. `what` says which branch.
function fetchBranch(git, name, what) {
  const ref = `refs/remotes/${REMOTE}/${name}`;
  const run = git.timed(
    NETWORK_MS,
    "fetch",
    ...QUIET,
    ...(isShallow(git) ? ["--depth=1"] : []),
    REMOTE,
    `+refs/heads/${name}:${ref}`,
  );
  return ok(run)
    ? { ref, fetched: `${name}, ${what}, was fetched from ${REMOTE}` }
    : { problem: `git could not fetch ${name}, ${what}, from ${REMOTE}: ${said(run)}` };
}

// Whether the remote is the repository the pull request of continuous integration belongs to:
// GITHUB_REPOSITORY, which the hosting service sets, at the end of the remote's address.
function remoteOfThisRun(git) {
  const repository = env.GITHUB_REPOSITORY ?? "";
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository)) return false;
  const url = git("remote", "get-url", REMOTE).stdout?.trim() ?? "";
  const escaped = repository.replace(/[.]/g, "\\.");
  return new RegExp(`[/:]${escaped}(?:\\.git)?/?$`).test(url);
}

// The pull request's base branch as the hosting service names it for this run: GITHUB_BASE_REF, or,
// for a run of a review or a comment of a pull request, which has no GITHUB_BASE_REF, the base the
// run's event file holds (pull_request.base.ref, written by the hosting service); or null.
function pullBase() {
  const set = env.GITHUB_BASE_REF ?? "";
  if (set !== "") return { name: set, how: "the pull request's base branch, GITHUB_BASE_REF" };
  if (!/^pull_request/.test(env.GITHUB_EVENT_NAME ?? "") || !env.GITHUB_EVENT_PATH) return null;
  try {
    const event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, "utf8"));
    const name = event?.pull_request?.base?.ref;
    return typeof name === "string" && name !== ""
      ? { name, how: "the pull request's base branch, as the run's event names it" }
      : null;
  } catch {
    return null;
  }
}

// The base branch, one ref by its full name: { ref, name, how, pull?, fetched? }, { unknown } with
// why, or { problem }. First the pull request's base branch the hosting service names
// (GITHUB_BASE_REF, for a remote that is the run's repository), fetched where missing, with `pull`;
// then the remote's default branch (defaultRef). Nothing a branch writes, no branch's name and no
// fork point chooses it.
function baseRef(git, { fetch }) {
  const named = remoteOfThisRun(git) ? pullBase() : null;
  if (named === null) return defaultRef(git, { fetch });
  const { name: pull, how } = named;
  const ref = `refs/remotes/${REMOTE}/${pull}`;
  if (isBranchRef(git, ref)) return { ref, name: pull, how, pull: true };
  if (!fetch) {
    return {
      problem: `${pull}, ${how}, is not fetched here, and nothing is fetched to read this`,
    };
  }
  const got = fetchBranch(git, pull, how);
  return got.problem ? got : { ...got, name: pull, how, pull: true };
}

// The remote's default branch, one ref by its full name: { ref, name, how, fetched? }, { unknown }
// with why, or { problem }; as the checkout keeps it (origin/HEAD) or, where things may be fetched,
// as the remote says it, fetched where missing.
function defaultRef(git, { fetch }) {
  const how = `the default branch of ${REMOTE}`;
  const kept = git("symbolic-ref", "--quiet", `refs/remotes/${REMOTE}/HEAD`);
  const pointed = kept.status === 0 ? kept.stdout.trim() : "";
  if (isBranchRef(git, pointed)) return { ref: pointed, name: bare(pointed), how };
  if (!fetch) return { unknown: `no ${REMOTE}/HEAD here` };
  if (!ok(git("remote", "get-url", REMOTE))) return { unknown: `no remote named ${REMOTE}` };
  const asked = git.timed(NETWORK_MS, "ls-remote", "--symref", REMOTE, "HEAD");
  if (!ok(asked)) {
    return { unknown: `git could not ask ${REMOTE} for its default branch: ${said(asked)}` };
  }
  const head = /^ref: refs\/heads\/(\S+)\tHEAD$/m.exec(asked.stdout)?.[1] ?? null;
  if (head === null) return { unknown: `${REMOTE} names no default branch` };
  const ref = `refs/remotes/${REMOTE}/${head}`;
  if (isBranchRef(git, ref)) return { ref, name: head, how };
  const got = fetchBranch(git, head, how);
  return got.problem ? got : { ...got, name: head, how };
}

// Whether the repository shows the signed layer anywhere git or the disk holds it: the owner's
// keys or a signature of a file of answers here, or the keys in any history git has.
function showsSignedLayer(root, git) {
  if (existsSync(path.join(root, OWNER_KEYS))) return true;
  const answers = path.join(root, "design/answers");
  if (existsSync(answers) && readdirSync(answers).some((name) => name.endsWith(".json.sig"))) {
    return true;
  }
  const logged = git("log", "--all", "-n1", "--format=%H", "--", OWNER_KEYS);
  return logged.status !== 0 || logged.stdout.trim() !== "";
}

// The branches git keeps, other than the base `base` (a full name, at the commit `tip`), whose tip
// holds the owner's keys: the keys off the base branch, by their full names, said short. Where this
// checkout holds the keys, the branch under check itself, which brings them to the base (decide
// --owner-key), is not counted: the commit checked out, or the pull request's branch of a merge
// commit whose first parent is the base, and what came before it. A merge commit of anything else
// counts every branch: its history never hides a branch with the keys (the sixth review of PR 310).
function keysOffBase(git, base, tip) {
  const own = textAt(git, "HEAD", OWNER_KEYS) === null ? null : branchUnderCheck(git, tip);
  const listed = git(
    "for-each-ref",
    "--format=%(refname)%09%(symref)",
    "refs/heads",
    "refs/remotes",
  );
  if (listed.status !== 0) return [];
  return listed.stdout
    .split("\n")
    .map((line) => line.split("\t"))
    .filter(([ref, symref]) => ref && !symref && ref !== base)
    .map(([ref]) => ref)
    .filter((ref) => textAt(git, ref, OWNER_KEYS) !== null)
    .filter((ref) => own === null || git("merge-base", "--is-ancestor", ref, own).status !== 0)
    .map(shortOf);
}
// The commit of the branch under check: HEAD; for the merge commit of a pull request into the base
// (its first parent the base's tip), the pull request's branch; null for any other merge commit.
function branchUnderCheck(git, tip) {
  const parents = git("rev-list", "--parents", "-n1", "HEAD").stdout.trim().split(" ").slice(1);
  if (parents.length <= 1) return "HEAD";
  return parents.length === 2 && parents[0] === tip ? parents[1] : null;
}

// A run of continuous integration that the signed layer does not judge: on the run's repository,
// one with no pull request's base branch is judged only where it is of the default branch itself
// (GITHUB_REF refs/heads/<default>), which then compares with itself. A push of another branch, a
// merge queue, a deployment, a run started by hand: the check of each shares its name with the
// pull request's run, and one compared with the default branch may stand for a red one.
function runElsewhere(git, found) {
  if (env.GITHUB_ACTIONS !== "true" || !remoteOfThisRun(git) || pullBase() !== null) return null;
  if (env.GITHUB_REF === `refs/heads/${found.name}`) return null;
  const what = `${env.GITHUB_EVENT_NAME || "a run"} of ${env.GITHUB_REF || "a ref the run does not name"}`;
  return {
    problem: `this run, ${what}, names no pull request's base branch and is not of ${found.name}, ${found.how}: the signed layer is checked on the pull request run (pull_request, with GITHUB_BASE_REF) or on the default branch itself; run push only on the default branch`,
  };
}

// The commit the owner's keys are read at, and with them whether the signed layer is on: the tip of
// the default branch, whatever the pull request's base is (the final review of PR 310). The person
// who opens a pull request may edit its base, and a base that holds the agent's keys would judge the
// agent's answers by them; editing it back starts no run of the default pull_request types. A base
// other than the default branch is taken only where its keys and their signature are the default
// branch's, byte for byte; the base still says what the branch changes. { tip } or { problem }.
function keysCommit(git, found, tip, { fetch }) {
  if (!found.pull) return { tip };
  const home = defaultRef(git, { fetch });
  if (home.problem) return home;
  if (home.unknown) {
    return {
      problem: `git cannot tell the default branch of ${REMOTE} here (${home.unknown}), and the keys are read on the default branch only, whatever the pull request's base (${found.name}) is: run where git knows it`,
    };
  }
  if (home.name === found.name) return { tip };
  const at = tipOf(git, home.ref);
  if (at === null) return { problem: `git cannot read ${home.name}, ${home.how}` };
  const differs = [OWNER_KEYS, OWNER_KEYS_SIG].filter(
    (file) => textAt(git, at, file) !== textAt(git, tip, file),
  );
  if (differs.length === 0) return { tip: at };
  return {
    problem: `${found.name}, ${found.how}, holds ${differs.join(" and ")} other than ${home.name}, ${home.how}, does: the keys are read on the default branch only, and a pull request into another branch is judged only where that branch holds them byte for byte; merge ${home.name} into ${found.name}, or open the pull request into ${home.name}`,
  };
}

// The base branch the signed layer compares with (spec 0031, the fourth review of PR 310): { ref,
// name, how, tip, keysTip, fetched? }, `tip` the commit its full name `ref` is at, read once,
// `keysTip` the commit the owner's keys are read at (keysCommit); { legacy } in
// a repository that shows no sign of the signed layer, which finds its main branch as before; or
// { problem }. Where the signed layer shows, a base that cannot be told is a problem; and a base
// that never held the owner's keys while another ref holds them is one too: the keys are on the
// base branch, removed there by the owner's own commit, or nowhere.
function chooseBase(root, git, { fetch }) {
  const found = baseRef(git, { fetch });
  if (!showsSignedLayer(root, git)) return { legacy: true };
  if (found.problem) return found;
  if (found.unknown) {
    return {
      problem: `git cannot tell the base branch here (${found.unknown}), and design/owner-keys is in what git or the disk holds here (the signed layer, or keys the owner took away since), so the base is never guessed: keep the remote's default branch with git remote set-head ${REMOTE} --auto, or run where git knows it`,
    };
  }
  const elsewhere = runElsewhere(git, found);
  if (elsewhere) return elsewhere;
  const tip = tipOf(git, found.ref);
  if (tip === null) return { problem: `git cannot read ${found.name}, ${found.how}` };
  const keys = keysCommit(git, found, tip, { fetch });
  if (keys.problem) return keys;
  const held = textAt(git, tip, OWNER_KEYS) !== null;
  const had = git("log", "-n1", "--format=%H", tip, "--", OWNER_KEYS).stdout?.trim();
  if (!held && !had) {
    const off = keysOffBase(git, found.ref, tip);
    if (off.length > 0) {
      return {
        problem: `${found.name}, ${found.how}, has never held design/owner-keys, and ${off.join(", ")} ${off.length === 1 ? "holds" : "hold"} them: the owner's keys are on the base branch or nowhere, and keys on another branch are never taken; merge them into ${found.name}, or take them away`,
      };
    }
  }
  return { ...found, tip, keysTip: keys.tip };
}

// Git that leaves the repository's git folder as it found it, for a reader that must: it never
// goes to a remote for an object a partial clone left out, and each call reads a copy of the index,
// taken for that call and removed after it, so a comparison that refreshes the index of files
// whose time changed refreshes the copy. What it shows is what git shows with the index itself.
function readOnlyGit(root, quiet) {
  const said = spawnSync("git", ["-C", root, "rev-parse", "--git-path", "index"], {
    encoding: "utf8",
    env: quiet,
  });
  const index =
    said.status === 0 && said.stdout.trim() !== "" ? path.resolve(root, said.stdout.trim()) : null;
  return (timeout, args) => {
    const folder = mkdtempSync(path.join(tmpdir(), "design-assembly-index-"));
    const copy = path.join(folder, "index");
    try {
      if (index && existsSync(index)) copyFileSync(index, copy);
      return spawnSync("git", ["-C", root, ...args], {
        encoding: "utf8",
        maxBuffer: 1 << 30,
        timeout,
        env: { ...quiet, GIT_NO_LAZY_FETCH: "1", GIT_OPTIONAL_LOCKS: "0", GIT_INDEX_FILE: copy },
      });
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  };
}

// A file at the base, named from the target: its text, or null where the base has no such file.
// Anything else git says is not an absence, and is thrown, never read as "nothing there": a partial
// clone that left the file's text out, read with nothing fetched, names the file in its tree.
export function fileAtBase(git, base, file) {
  const run = git("show", `${base}:./${file}`);
  if (run.status === 0) return run.stdout;
  const listed = git("ls-tree", "--name-only", base, "--", file);
  if (listed.status === 0 && listed.stdout.trim() === "") return null;
  throw new Error(
    `git could not read ${file} at ${base}: ${
      String(run.stderr || listed.stderr)
        .trim()
        .split("\n")[0]
    }`,
  );
}

// What this branch adds, read from git: its base, the pages of kinds of screen that were not there,
// the root colour line there and now, and the judgments of the ledger it writes or changes.
// Null outside git. With `problem` when git is there and cannot say. With `born` when the base has
// no decision ledger, and nothing else. `main` names the main branch where it has another name.
// `history` is how a shallow checkout's history is fetched, as for HISTORY; with `fetch` false
// nothing is fetched, for a reader that must leave the repository's git folder as it found it.
export function branchFacts(
  root,
  { pages, stylesheet, ledger, main: named = null, history, fetch = true },
) {
  const found = branchBase(root, { main: named, fetch, ...(history ? { history } : {}) });
  if (found === null || found.problem) return found;
  // No commit yet: the repository starts here, with the person who answers, and there is nothing
  // before it to compare with.
  if (found.unborn) return unborn(null, null);
  const { git, base, main, tip, keysTip, fetched } = found;
  const atBase = (file) => fileAtBase(git, base, file);
  const trusted = trustedReader(git, tip, keysTip);
  try {
    const facts = compare({
      root,
      git,
      base,
      main,
      keysTip,
      trusted,
      pages,
      stylesheet,
      ledger,
      atBase,
    });
    return fetched && !facts.problem ? { ...facts, fetched } : facts;
  } catch (error) {
    return { problem: error.message };
  }
}

// The ssh command git runs for the remote, told never to ask for a password, only where the machine
// names none of its own. An environment variable wins over git's settings, so setting one over a
// command the machine configured (`GIT_SSH_COMMAND`, `GIT_SSH`, or `core.sshCommand`, such as a
// key a continuous integration checkout names) would drop that command and its key. A configured
// command is left alone: a call to the remote still gives up after NETWORK_MS.
function sshOverride(root) {
  if (env.GIT_SSH_COMMAND || env.GIT_SSH) return {};
  const configured = spawnSync("git", ["-C", root, "config", "--get", "core.sshCommand"], {
    encoding: "utf8",
  });
  if (configured.status === 0 && configured.stdout.trim() !== "") return {};
  return { GIT_SSH_COMMAND: "ssh -o BatchMode=yes" };
}

// How a shallow checkout's history is fetched: `step` commits first, a step doubled each later
// round, and after the last round the whole history.
const HISTORY = Object.freeze({ step: 50, rounds: 5 });
const REMOTE = "origin";
// How long one call to the remote may take before the check gives up and fails.
const NETWORK_MS = 120_000;
const QUIET = ["--quiet", "--no-tags"];

const ok = (run) => run.status === 0 && !run.error;
const isShallow = (git) => git("rev-parse", "--is-shallow-repository").stdout.trim() === "true";
const said = (run) =>
  String(run.error?.message ?? run.stderr ?? "")
    .trim()
    .split("\n")[0] || "git gave no reason";
const cannot = (what, run) => ({
  problem: `a shallow checkout, and git could not fetch ${what} from ${REMOTE}: ${said(run)}`,
});

// The remote's main branch: main, else master. The branch the remote's HEAD points at is never
// taken: the HEAD of a working folder used as a remote is the branch being worked on, and this
// branch compared with itself adds nothing. A main branch of another name is named in the tool data.
function remoteMain(remote) {
  const run = remote("ls-remote", REMOTE, "refs/heads/main", "refs/heads/master");
  if (!ok(run)) return cannot("its branches", run);
  const name = ["main", "master"].find((branch) =>
    new RegExp(`\\trefs/heads/${branch}$`, "m").test(run.stdout),
  );
  return name
    ? { name }
    : { problem: `a shallow checkout, and ${REMOTE} has neither main nor master: ${NO_MAIN}` };
}

// Deepen this commit and the main branch until they meet, then fetch the whole history if they
// have not. This commit may not be on the remote; then only the main branch is deepened.
function deepenUntilMet(git, remote, { ref, spec, step, rounds }) {
  const head = git("rev-parse", "HEAD").stdout.trim();
  const met = () => git("merge-base", "HEAD", ref).stdout.trim() !== "";
  const deepen = (how) => {
    const both = remote("fetch", ...QUIET, how, REMOTE, head, spec);
    return ok(both) ? both : remote("fetch", ...QUIET, how, REMOTE, spec);
  };
  for (let round = 0; round < rounds && !met() && isShallow(git); round += 1) {
    const run = deepen(`--deepen=${step * 2 ** round}`);
    if (!ok(run)) return cannot("more history", run);
  }
  if (met() || !isShallow(git)) return null;
  const run = deepen("--unshallow");
  return ok(run) ? null : cannot("the whole history", run);
}

// Fetch the main branch from the remote into a shallow checkout, then the history back to where
// this branch left it. Returns the ref it fetched and what it did, or a problem with what git said.
function fetchMain(git, named, { step, rounds }) {
  if (!ok(git("remote", "get-url", REMOTE))) {
    return {
      problem: `a shallow checkout with no remote named ${REMOTE} to fetch the main branch from: ${NO_MAIN}`,
    };
  }
  // A call to the remote never waits on a stalled connection.
  const remote = (...args) => git.timed(NETWORK_MS, ...args);
  const branch =
    named === null ? remoteMain(remote) : { name: named.replace(/^(refs\/heads\/|origin\/)/, "") };
  if (branch.problem) return branch;
  const ref = `refs/remotes/${REMOTE}/${branch.name}`;
  const spec = `+refs/heads/${branch.name}:${ref}`;
  const first = remote("fetch", ...QUIET, `--depth=${step}`, REMOTE, spec);
  if (!ok(first)) return cannot(branch.name, first);
  const short = deepenUntilMet(git, remote, { ref, spec, step, rounds });
  if (short) return short;
  return {
    ref,
    fetched: `a shallow checkout: ${branch.name} and the history back to where this branch left it were fetched from ${REMOTE}`,
  };
}

// What the branch adds, once its base is known.
function compare({ root, git, base, main, keysTip, trusted, pages, stylesheet, ledger, atBase }) {
  const read = (file) =>
    existsSync(path.join(root, file)) ? readFileSync(path.join(root, file), "utf8") : null;

  const listed = git("ls-tree", "-r", "--name-only", "-z", base, "--", `${pages}/`);
  if (listed.status !== 0) return { problem: `git could not list ${pages} at ${base}` };
  const before = new Set(
    listed.stdout
      .split("\0")
      .filter((file) => file !== "" && path.posix.dirname(file) === pages)
      .map((file) => path.posix.basename(file))
      .filter(isPage),
  );
  const folder = path.join(root, pages);
  const now = existsSync(folder) ? readdirSync(folder).filter(isPage).sort() : [];
  // A page that left and a page that came with mostly the same text, the kind's name inside it
  // renamed with the file, is the same kind renamed, not a new one (a rename by hand, or by git).
  const gone = [...before].filter((name) => !now.includes(name));
  const came = now.filter((name) => !before.has(name));
  // Every pair of a page that left and one that came, best first; each page in one pair at most.
  const pairs = came
    .flatMap((name) => {
      const text = read(path.join(pages, name)) ?? "";
      return gone.map((old) => ({
        from: pageName(old),
        to: pageName(name),
        score: sameKind(
          atBase(path.posix.join(pages, old)) ?? "",
          text,
          pageName(old),
          pageName(name),
        ),
      }));
    })
    .filter((pair) => pair.score > SAME_PAGE)
    .sort((a, b) => b.score - a.score);
  const pagesRenamed = [];
  for (const pair of pairs) {
    if (pagesRenamed.some((taken) => taken.from === pair.from || taken.to === pair.to)) continue;
    pagesRenamed.push({ from: pair.from, to: pair.to });
  }
  const renamedTo = new Set(pagesRenamed.map((pair) => pair.to));
  const pagesAdded = came.map(pageName).filter((name) => !renamedTo.has(name));

  const shape = (row) => JSON.stringify([row.layer, row.kind, row.source, row.note ?? null]);
  const rowsAt = (text) => {
    try {
      return text === null ? [] : parseLedger(text);
    } catch {
      return [];
    }
  };
  const baseLedger = atBase(ledger);
  // No ledger at the base: this branch is where the repository meets the plugin, in the guide or
  // while adopting, with the person who answers. Nothing it writes is compared but the owner's words
  // and the questions to the owner (spec 0031): see firstSetup.
  if (baseLedger === null) return firstSetup({ root, git, base, main, keysTip, trusted, atBase });
  const was = new Map(rowsAt(baseLedger).map((row) => [String(row.id), row]));
  const judgments = rowsAt(read(ledger))
    .filter((row) => row.kind === "judgment")
    .filter((row) => !was.has(String(row.id)) || shape(was.get(String(row.id))) !== shape(row))
    .map((row) => String(row.id));

  // The rows of the repository's own rule this branch writes, each read again against the line it
  // names, now and on the main branch (item 26.8): a line the branch adds is its own taste.
  const conventions = {};
  for (const row of rowsAt(read(ledger))) {
    if (!judgments.includes(String(row.id)) || !isConvention(row)) continue;
    const where = CONVENTION.exec(String(row.note))[1];
    const file = path.posix.normalize(where.slice(0, where.lastIndexOf(":")));
    const inside = !file.startsWith("../") && !path.posix.isAbsolute(file);
    const why = conventionProblem(where, {
      now: inside ? read(file) : null,
      base: inside ? atBase(file) : null,
    });
    if (why) conventions[String(row.id)] = why;
  }

  // The files each logo row pins, at the base and now, by the row's id.
  const listedSources = git("ls-tree", "-r", "--name-only", "-z", base, "--", `${SOURCES_FOLDER}/`);
  if (listedSources.status !== 0)
    return { problem: `git could not list ${SOURCES_FOLDER} at ${base}` };
  const sourcesAtBase = listedSources.stdout
    .split("\0")
    .filter((file) => file.endsWith(".json") && path.posix.dirname(file) === SOURCES_FOLDER);
  const folderNow = path.join(root, SOURCES_FOLDER);
  const sourcesNow = existsSync(folderNow)
    ? readdirSync(folderNow)
        .filter((name) => name.endsWith(".json"))
        .map((name) => `${SOURCES_FOLDER}/${name}`)
    : [];

  const screens = screensTouched({ root, git, base });
  if (screens.problem) return { problem: screens.problem };
  const waitedBefore = waitingBefore({ root, git, base, atBase });
  const sourcesChanged = filesChanged(git, base);
  if (!Array.isArray(sourcesChanged)) return sourcesChanged;

  // The owner's words this branch adds or changes, each against the channel of answers (spec 0031,
  // mechanism 2), and the questions to the owner it writes outside the waiting list, on a branch
  // that builds a screen or runs the setup (mechanism 5).
  const answers = judgeAnswers({
    base: baseReader(git, base, atBase),
    now: diskReader(root),
    keys: fileAtBase(git, keysTip, OWNER_KEYS),
    trusted,
  });
  const questions = screenBranch({ root, screens, atBase, changed: sourcesChanged })
    ? branchQuestions({ root, git, base, atBase, changed: sourcesChanged })
    : null;

  return {
    base,
    main,
    // The owner's words against the channel: the problems, and the places whose words no answer
    // holds, which the wall, the record of escapes and the structure ledger do not read.
    answers,
    // The questions to the owner this branch writes outside the waiting list; null on a branch that
    // builds no screen and runs no setup.
    questions,
    // The screens whose row of the ledger of screens this branch adds or changes, and the lists of
    // what a builder chose alone that the base had already, by their ids.
    screens_touched: screens.ids,
    lists_before: screens.lists,
    // What the waiting list held before this branch, by id, in either shape, with what an earlier
    // plugin filed on this branch before it brought the tool that marks (item 26.8).
    waiting_before: waitedBefore,
    // The rows of the repository's own rule this branch writes that cannot be that rule, by id.
    conventions,
    sources_changed: sourcesChanged,
    pages_added: pagesAdded,
    pages_renamed: pagesRenamed,
    colour: { base: rootColour(atBase(stylesheet)), now: rootColour(read(stylesheet)) },
    judgments,
    marks: {
      base: markPins(sourcesAtBase.map((file) => [file, atBase(file)])),
      now: markPins(sourcesNow.map((file) => [file, read(file)])),
      // The candidate each logo row says its package holds, by the row's id.
      held: markCandidates(sourcesNow.map((file) => [file, read(file)])),
    },
    // Which set each icon set row names, at the base and now, by the row's id.
    icon_sets: {
      base: iconSetsNamed(sourcesAtBase.map((file) => [file, atBase(file)])),
      now: iconSetsNamed(sourcesNow.map((file) => [file, read(file)])),
    },
  };
}

// A reader of the main branch where this branch left it, as ownerWords reads one: a file's text, and
// the names of the files directly in a folder.
function baseReader(git, base, atBase) {
  return {
    read: atBase,
    names: (folder) => {
      const listed = git("ls-tree", "--name-only", "-z", base, "--", `${folder}/`);
      if (listed.status !== 0) throw new Error(`git could not list ${folder} at ${base}`);
      return listed.stdout
        .split("\0")
        .filter((file) => file !== "" && path.posix.dirname(file) === folder)
        .map((file) => path.posix.basename(file))
        .sort();
    },
  };
}

// A reader of the default branch as it is now, its tip `keysTip`, where the base branch, at `tip`, is
// another commit: what the base carries is judged against it (judgeAnswers); null where they are one.
function trustedReader(git, tip, keysTip) {
  if (!keysTip || keysTip === tip) return null;
  return baseReader(git, keysTip, (file) => fileAtBase(git, keysTip, file));
}

// The owner's words this branch carries, judged against the channel of answers as the gate judges
// them: { problems, unmatched }, or null where nothing can be compared (outside git, no commit yet,
// or git cannot say). decide reads it to ask again the words no answer holds (spec 0031).
export function branchAnswers(root, { main = null } = {}) {
  const found = branchBase(root, { main, fetch: false });
  if (found === null || found.unborn || found.problem) return null;
  const atBase = (file) => fileAtBase(found.git, found.base, file);
  try {
    return judgeAnswers({
      base: baseReader(found.git, found.base, atBase),
      now: diskReader(root),
      keys: fileAtBase(found.git, found.keysTip, OWNER_KEYS),
      trusted: trustedReader(found.git, found.tip, found.keysTip),
    });
  } catch {
    // A file git cannot read at the base: the gate names it; decide asks nothing again for it.
    return null;
  }
}

// The owner's keys (spec 0031, the signed layer): { main, base, disk }, each a text or null. `main`
// is design/owner-keys on the main branch as it is now, the keys every answer is signed and judged
// with, a branch cut before they came included (the review of PR 310); `base` is the file where
// this branch left the main branch, against which a branch that changes the keys is judged; `disk`
// is the file here. The main branch is the one branchBase chooses, as the gate does, and `main` is
// read at its keysTip, the default branch's tip whatever the pull request's base is. Where git
// cannot compare, the base branch chooseBase gives stands for it; outside git, before the first
// commit, or where git cannot tell the base branch, the disk does.
export function ownerKeysOnMain(root) {
  const full = path.join(root, OWNER_KEYS);
  const disk = existsSync(full) ? readFileSync(full, "utf8") : null;
  const found = branchBase(root, { fetch: false });
  if (found === null || found.unborn) return { main: disk, base: disk, disk };
  if (found.problem) {
    // The base branch is still the one ref chooseBase gives, where it gives one: what a branch
    // writes in design/theme.json never moves the keys.
    const git = quietGit(root, { fetch: false });
    const chosen = chooseBase(root, git, { fetch: false });
    if (!chosen.tip) return { main: disk, base: disk, disk };
    const left = git("merge-base", "HEAD", chosen.tip).stdout.trim();
    const main = textAt(git, chosen.keysTip, OWNER_KEYS);
    return { main, base: left === "" ? main : textAt(git, left, OWNER_KEYS), disk };
  }
  return {
    main: fileAtBase(found.git, found.keysTip, OWNER_KEYS),
    base: fileAtBase(found.git, found.base, OWNER_KEYS),
    disk,
  };
}

// The files this branch writes, committed or not, new ones included; or { problem }.
function filesChanged(git, base) {
  const diffed = git("diff", "--name-only", "-z", base);
  const untracked = git("ls-files", "--others", "--exclude-standard", "-z");
  if (diffed.status !== 0) return { problem: `git could not compare the files with ${base}` };
  return [
    ...new Set([...diffed.stdout.split("\0"), ...(untracked.stdout ?? "").split("\0")]),
  ].filter(Boolean);
}

// The branch where the repository meets the plugin, the main branch with no decision ledger: the
// guide or the adoption runs there with the person who answers, so nothing it writes is compared
// (unborn), but the owner's words that came through no answer and the questions to the owner written
// outside the waiting list are read as on any branch that runs the setup, the blueprint's words
// with them: in a setup the owner's word reaches the blueprint only through decide (spec 0030,
// mechanism 2), which writes its file of answers.
function firstSetup({ root, git, base, main, keysTip, trusted, atBase }) {
  const changed = filesChanged(git, base);
  if (!Array.isArray(changed)) return changed;
  return {
    ...unborn(base, main),
    answers: judgeAnswers({
      base: baseReader(git, base, atBase),
      now: diskReader(root),
      keys: fileAtBase(git, keysTip, OWNER_KEYS),
      trusted,
    }),
    questions: branchQuestions({ root, git, base, atBase, changed }),
  };
}

// Whether this branch builds a screen or runs the setup (the machine's choice M6): it adds or
// changes a row of the ledger of screens or of the structure ledger, a source file the ledger of
// screens names, or a file of the waiting list, or it writes the tool stamp for the first time. A
// branch that only brings a newer tool changes the stamp's version, and is none.
function screenBranch({ root, screens, atBase, changed }) {
  if ((screens.ids ?? []).length > 0) return true;
  const ledgerParts = [SCREEN_LEDGER, `${fragmentsFolder(SCREEN_LEDGER)}/`];
  const touches = (file) =>
    file === "design/structure.yaml" ||
    file.startsWith("design/structure/") ||
    file === WAITING_LIST ||
    file.startsWith(`${WAITING_FOLDER}/`) ||
    ledgerParts.some((part) => file === part || file.startsWith(part));
  if (changed.some(touches)) return true;
  if (atBase(TOOL_STAMP) === null && existsSync(path.join(root, TOOL_STAMP))) return true;
  const named = screenSourcesNamed(ledgerText(root));
  return changed.some((file) => named.has(file));
}

// The source files the ledger of screens names: every value of a row that is the path of a file of
// code.
function screenSourcesNamed(text) {
  const named = new Set();
  let rows;
  try {
    rows = text === null ? [] : (readScreenLedger(text).screens ?? []);
  } catch {
    rows = [];
  }
  const walk = (value) => {
    if (typeof value === "string" && /\.(?:[cm]?[jt]sx?|vue|svelte|astro)$/.test(value)) {
      named.add(value.replace(/^\.\//, ""));
    } else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") Object.values(value).forEach(walk);
  };
  walk(rows);
  return named;
}

// The questions to the owner this branch writes outside the waiting list: in the files it adds or
// changes, sentence by sentence against the same file on the main branch, and in its own commits.
function branchQuestions({ root, git, base, atBase, changed }) {
  const found = [];
  for (const file of changed) {
    if (placeOf(file) === null) continue;
    const full = path.join(root, file);
    if (!existsSync(full) || !statSync(full).isFile()) continue;
    found.push(...newQuestions(file, readFileSync(full, "utf8"), atBase(file)));
  }
  const logged = git("log", "--format=%H%x00%B%x01", `${base}..HEAD`);
  if (logged.status !== 0) throw new Error(`git could not read the commits since ${base}`);
  const commits = logged.stdout
    .split("\x01")
    .map((entry) => entry.replace(/^\n+/, ""))
    .filter((entry) => entry.includes("\0"))
    .map((entry) => {
      const [commit, message] = entry.split("\0");
      return { commit, message };
    });
  found.push(...commitQuestions(commits));
  return found;
}

// What the decision sheet's check says of the owner's words and of the questions outside the
// waiting list, on what this branch adds: one line each.
export const channelProblems = (branch) => [
  ...(branch?.answers?.problems ?? []),
  ...(branch?.questions ?? []).map(questionLine),
];

// Whether this branch writes the owner's words at a place and no answer of the channel holds them.
export const unmatched = (branch, where) => (branch?.answers?.unmatched ?? []).includes(where);

// The tool stamp, and the first version whose writers mark what they file to the waiting list.
const TOOL_STAMP = "design/tool-stamp.json";
export const MARKED_SINCE = "0.126.0";
const versionOf = (text) => {
  try {
    return JSON.parse(text)?.version ?? null;
  } catch {
    return null;
  }
};
const atLeast = (version, least) => {
  if (typeof version !== "string") return false;
  const [one, other] = [version, least].map((value) => value.split(".").map(Number));
  for (let at = 0; at < 3; at += 1) {
    if ((one[at] ?? 0) !== (other[at] ?? 0)) return (one[at] ?? 0) > (other[at] ?? 0);
  }
  return true;
};

// The ids of the waiting list at a commit: its files in the folder and the rows of the shared file.
function waitingIdsAt(git, commit) {
  const listed = git("ls-tree", "-r", "--name-only", "-z", commit, "--", `${WAITING_FOLDER}/`);
  if (listed.status !== 0) throw new Error(`git could not list ${WAITING_FOLDER} at ${commit}`);
  const ids = listed.stdout
    .split("\0")
    .filter((name) => name.startsWith(`${WAITING_FOLDER}/`) && name.endsWith(".json"))
    .map((name) => path.posix.basename(name, ".json"));
  const shared = git("show", `${commit}:./${WAITING_LIST}`);
  if (shared.status === 0) {
    try {
      for (const row of JSON.parse(shared.stdout)?.rows ?? []) {
        if (typeof row?.id === "string") ids.push(row.id);
      }
    } catch {
      // A shared file that is not JSON is another check's to say.
    }
  }
  return ids;
}

// What the waiting list held before this branch, by id: never judged again. Where the base's tool
// predates the mark and this branch brings the tool that knows it, what the list held when the
// tool came is not judged either: a plugin before 0.126.0 filed it, with no mark (item 26.8). The
// tool brought and not committed yet: what the last commit holds.
function waitingBefore({ root, git, base, atBase }) {
  const ids = new Set(waitingIdsAt(git, base));
  if (atLeast(versionOf(atBase(TOOL_STAMP)), MARKED_SINCE)) return [...ids];
  const stamped = git("log", "--reverse", "--format=%H", `${base}..HEAD`, "--", TOOL_STAMP);
  const upgrade = (stamped.status === 0 ? stamped.stdout.split("\n") : [])
    .filter(Boolean)
    .find((commit) => {
      const shown = git("show", `${commit}:./${TOOL_STAMP}`);
      return shown.status === 0 && atLeast(versionOf(shown.stdout), MARKED_SINCE);
    });
  const now = path.join(root, TOOL_STAMP);
  const at =
    upgrade ??
    (existsSync(now) && atLeast(versionOf(readFileSync(now, "utf8")), MARKED_SINCE)
      ? "HEAD"
      : null);
  if (at !== null) for (const id of waitingIdsAt(git, at)) ids.add(id);
  return [...ids];
}

// The rows of the ledger of screens this branch adds or changes, by the screens' ids, and the files
// of the waiting list the base had. A base with no ledger of screens is where the ledger starts, as
// adopting does: nothing is compared. A ledger that cannot be read is another check's to say.
function screensTouched({ root, git, base }) {
  const folder = `${fragmentsFolder(SCREEN_LEDGER)}/`;
  const waiting = `${WAITING_FOLDER}/`;
  const listed = git(
    "ls-tree",
    "-r",
    "--name-only",
    "-z",
    base,
    "--",
    SCREEN_LEDGER,
    folder,
    waiting,
  );
  if (listed.status !== 0) return { problem: `git could not list ${SCREEN_LEDGER} at ${base}` };
  const names = listed.stdout.split("\0").filter(Boolean);
  const lists = names
    .filter((name) => name.startsWith(waiting))
    .map((name) => path.posix.basename(name, ".json"));
  const files = {};
  for (const name of names.filter((file) => !file.startsWith(waiting))) {
    const shown = git("show", `${base}:./${name}`);
    if (shown.status !== 0) return { problem: `git could not read ${name} at ${base}` };
    files[name] = shown.stdout;
  }
  const rowsOf = (text) => {
    try {
      return text === null ? null : readScreenLedger(text).screens;
    } catch {
      return null;
    }
  };
  const before = rowsOf(ledgerOfFiles(files, SCREEN_LEDGER));
  const now = rowsOf(ledgerText(root));
  if (before === null || now === null) return { ids: [], lists };
  const was = new Map(before.map((row) => [String(row?.id), JSON.stringify(row)]));
  return {
    ids: now
      .filter((row) => was.get(String(row?.id)) !== JSON.stringify(row))
      .map((row) => String(row?.id)),
    lists,
  };
}

// Which set each icon set row names, by the row's id: the package its pin names, else the folder
// of the repository its files are kept in. What a branch changes when it takes another icon set:
// a version, a licence, sizes, or a file drawn into the folder, is the same set. A file that is
// not JSON, or not an icon set, is no row here.
function iconSetsNamed(files) {
  const named = {};
  for (const [file, text] of files) {
    let row;
    try {
      row = JSON.parse(text ?? "null");
    } catch {
      continue;
    }
    if (row?.kind !== ICON_SET_KIND) continue;
    const pack = row.pin?.package;
    named[path.posix.basename(file, ".json")] =
      typeof pack === "string" && pack.trim() !== ""
        ? `package ${pack}`
        : `folder ${typeof row.folder === "string" ? row.folder : ""}`;
  }
  return named;
}

// The files each logo row pins, as one line per file of its hash and path, by the row's id: what a
// branch changes when it changes the mark. A file that is not JSON, or not a logo, is no row here.
function markPins(files) {
  const pins = {};
  for (const [file, text] of files) {
    let row;
    try {
      row = JSON.parse(text ?? "null");
    } catch {
      continue;
    }
    if (row?.kind !== LOGO_KIND) continue;
    const entries = Array.isArray(row.pin?.files) ? row.pin.files : [];
    pins[path.posix.basename(file, ".json")] = entries
      .map((entry) => `${entry?.sha256 ?? ""} ${entry?.file ?? ""}`)
      .sort()
      .join("\n");
  }
  return pins;
}

// The candidate each logo row says its package holds (its made.candidate), or null where it names
// none, by the row's id.
function markCandidates(files) {
  const held = {};
  for (const [file, text] of files) {
    let row;
    try {
      row = JSON.parse(text ?? "null");
    } catch {
      continue;
    }
    if (row?.kind !== LOGO_KIND) continue;
    const candidate = row.made?.candidate;
    held[path.posix.basename(file, ".json")] =
      typeof candidate === "string" && candidate.trim() !== "" ? candidate : null;
  }
  return held;
}

// A branch that is where the repository meets the plugin, or a repository with no commit yet:
// nothing it adds is compared.
const unborn = (base, main) => ({
  base,
  main,
  born: true,
  pages_added: [],
  pages_renamed: [],
  colour: { base: null, now: null },
  judgments: [],
});

// Whether a person made a judgment row theirs, or a question asks it. Returns null when one did,
// else why not.
function unanswered(row, { waiting, blueprint }) {
  const id = String(row.id);
  const note = String(row.note ?? "");
  if (STAMP.test(note) || UNCONFIRMED.test(note)) return null;
  if ((waiting?.rows ?? []).some((item) => item.item === `decision:${id}`)) return null;
  // A rule every screen follows that the repository's own written rule settles (item 26.8): the
  // row names the file and line it is written at, and no person is asked what is written there.
  if (isConvention(row)) return null;
  // The setup chose it alone and declared it, in the list of the setup (spec 0028).
  if (isDeclared(row, waiting?.chosen ?? [])) return null;
  // The guide writes the row from the blueprint, where a person's answer is the layer's own, or a
  // choice the layer lists as confirmed.
  const key = id.replaceAll("-", "_");
  const layer = Object.values(blueprint?.layers ?? {}).find((entry) =>
    Object.hasOwn(entry?.choice ?? {}, key),
  );
  if (String(row.source ?? "").includes("blueprint") && layer?.status === "decided") {
    if (layer.source === "user" || (layer.confirmed ?? []).includes(key)) return null;
  }
  // A design principle the guide writes is the owner's when the blueprint lists it as theirs.
  const context = blueprint?.layers?.context;
  const principle = (Array.isArray(context?.principles) ? context.principles : []).find(
    (item) => `principle-${item?.id}` === id,
  );
  if (String(row.source ?? "").includes("blueprint") && context?.status === "decided") {
    if (principle?.source === "user") return null;
  }
  return `${id}: a judgment this branch writes, which no person answered and no question asks; say in its note that a person has not confirmed it, and the decision sheet asks the owner`;
}

// The sockets a builder meets (spec 0027), each with the moment it is met, whether every screen
// a branch builds meets it, and the plugs of this plugin there. A repository's gate reads the
// decision ledger with no plugin beside it, so they stand here, and a test of the plugin holds them
// equal to its capability table. Any other plug a row of the ledger names is one from outside.
export const BUILDER_SOCKETS = {
  "screen-build": {
    name: "screen build",
    when: "when you build or change a screen",
    each_screen: true,
    own: ["rules-page", "columns", "screen-fragments", "browser-test-by-role"],
  },
  content: {
    name: "content",
    when: "when you write or change the words a person reads",
    each_screen: true,
    own: [],
  },
  "design-review": {
    name: "design review",
    when: "when you review the design of a screen",
    each_screen: false,
    own: ["review", "gate"],
  },
  "accessibility-report": {
    name: "accessibility report",
    when: "when you report how accessible the product is",
    each_screen: false,
    own: [],
  },
};
// What a row names for a socket the owner left empty.
const NO_PLUG = "none";
const PLUG_SOURCE = /^plug:([a-z0-9][a-z0-9-]*)$/;

// The plugs from outside the owner chose at the sockets a builder meets, in the order of the
// sockets: each with its socket, the plug and the row of the decision ledger that records it.
export function outsidePlugs(rows) {
  const found = [];
  for (const [socket, about] of Object.entries(BUILDER_SOCKETS)) {
    const id = `plug-${socket}`;
    const row = (rows ?? []).find((item) => String(item?.id) === id);
    const plug = PLUG_SOURCE.exec(String(row?.source ?? ""))?.[1];
    if (!plug || plug === NO_PLUG || about.own.includes(plug)) continue;
    found.push({ socket, plug, id });
  }
  return found;
}

// The choice of a list that says the screen used a plug, or why not: one that rests on its row.
const restsOn = (list, id) =>
  (list.choices ?? []).some((choice) => String(choice?.basis ?? "").includes(`decision:${id}`));

// Each screen of this branch whose list does not say it used a plug from outside the owner chose
// at a socket every screen meets, or why not (spec 0027, criterion 3).
function unusedPlugs(rows, touched, lists) {
  const owed = outsidePlugs(rows).filter((plug) => BUILDER_SOCKETS[plug.socket].each_screen);
  const found = [];
  for (const id of touched) {
    for (const plug of owed) {
      if (lists(id).some((list) => restsOn(list, plug.id))) continue;
      found.push(
        `screen ${id}: the owner chose ${plug.plug} at the ${BUILDER_SOCKETS[plug.socket].name} socket (decision:${plug.id}), and no list of this branch for the screen says it was used, or why not; declare it with decide --chosen --screen ${id} --choice '{"kind":"rules","what":"…","where":"FILE:LINE","basis":"decision:${plug.id}"}'`,
      );
    }
  }
  return found;
}

const waitingProblem = (waiting) =>
  waiting?.problem ? `the waiting list cannot be read: ${waiting.problem}` : null;

// What this branch adds to the waiting list that no writer of the plugin filed (item 26.8): a
// question, a permission, a list of what a builder chose alone or a proposal written by hand, or
// changed by hand after it was filed; and a list that puts a question to the owner, which nobody
// answers. A question waits on the owner only through decide; one decide refuses as easy to undo is
// the builder's own choice, declared. What the list held before the branch is not judged again, nor
// what an earlier plugin filed on it before the tool that marks came; nothing is where the branch
// cannot be compared.
const ADDED_KIND = {
  permission: "a permission",
  chosen: "a list of what was chosen alone",
  proposal: "a proposal",
};
function unfiled(branch, waiting) {
  if (!branch || branch.problem || branch.born || !waiting || waiting.problem) return [];
  const before = new Set(branch.waiting_before ?? branch.lists_before ?? []);
  const fileOf = (row) =>
    waiting.shape === "file" ? WAITING_LIST : `${WAITING_FOLDER}/${row.id}.json`;
  const added = [
    ...(waiting.rows ?? []),
    ...(waiting.chosen ?? []),
    ...(waiting.proposals ?? []),
  ].filter((row) => !before.has(row.id));
  const problems = added
    .filter((row) => !isFiled(row))
    .map(
      (row) =>
        `${fileOf(row)}${waiting.shape === "file" ? ` (${row.id})` : ""}: ${ADDED_KIND[row.kind] ?? "a question"} this branch adds that decide did not file (it has no mark of decide, or its words changed after it was filed): ask the owner only with decide --ask, and a question decide refuses as easy to undo is your own choice, declared with decide --chosen --screen ID; never write a file of ${WAITING_FOLDER} by hand`,
    );
  for (const list of added.filter((row) => row.kind === "chosen")) {
    for (const [index, choice] of (Array.isArray(list.choices) ? list.choices : []).entries()) {
      const asking = asksOwner(choice);
      if (!asking) continue;
      problems.push(
        `${fileOf(list)}: choice ${index + 1} asks the owner («${asking}»), and a list of what was chosen alone stops nothing and nobody answers it: ask it with decide --ask … --hard-to-undo --item ITEM, or choose it yourself and declare what you chose, with no question in it`,
      );
    }
  }
  return problems;
}

// Why the total comparison fails, or null. `ledger` is the rows of the decision ledger, `branch`
// what this branch adds (null outside git), `waiting` the waiting list as { rows } or { problem },
// `blueprint` the blueprint as data, `sources` the repository's source by file, `tagged` its
// tests that name a decision.
// `library` is the parts of the repository that are a component library's, as libraryParts gives
// them; without it, the usual folders.
// `registry`, `behaviors` and `screens` are the texts of the component ledger, the behaviours page
// and the ledger of screens (null where there is none): the three machine counts (spec 0024, 6a).
// `writer` is how the repository writes its component ledger again, as its gate runs it.
export function sheetProblem({
  ledger,
  branch,
  waiting,
  blueprint,
  sources,
  tagged,
  library,
  registry = null,
  behaviors = null,
  screens = null,
  writer = "make design-components",
}) {
  const rows = ledger ?? [];
  const problems = [];
  const unread = waitingProblem(waiting);
  if (unread) problems.push(unread);
  if (branch?.problem)
    problems.push(`what this branch writes cannot be compared: ${branch.problem}`);
  // The owner's words that came through no answer, and the questions outside the waiting list.
  problems.push(...channelProblems(branch));
  problems.push(...unfiled(branch, waiting));
  for (const id of branch?.judgments ?? []) {
    const row = rows.find((item) => String(item.id) === id);
    const wrong = branch?.conventions?.[id];
    const why = !row
      ? null
      : wrong
        ? `${id}: a row of the repository's own rule this branch writes, at ${row.source}, and it cannot be that rule: ${wrong}. Record the rule from a line the main branch has with decide --convention ${id} --where FILE:LINE, or ask the owner once with decide --ask … --hard-to-undo --item decision:${id}`
        : unanswered(row, { waiting, blueprint });
    if (why) problems.push(why);
  }
  // A screen this branch adds or changes was built on choices its builder made alone: the branch
  // declares them, in a list of its own for that screen, empty where there were none (spec 0024).
  const listsBefore = new Set(branch?.lists_before ?? []);
  const listsOf = (id) =>
    (waiting?.chosen ?? []).filter(
      (row) => row.item === chosenItem(id) && !listsBefore.has(row.id),
    );
  for (const id of branch?.screens_touched ?? []) {
    if (listsOf(id).length > 0) continue;
    problems.push(
      `screen ${id}: this branch adds or changes its row of the ledger of screens, and declares no list of what its builder chose alone; declare it, empty where nothing was chosen alone, with decide --chosen --screen ${id}`,
    );
  }
  problems.push(...unusedPlugs(rows, branch?.screens_touched ?? [], listsOf));
  const decided = new Set(rows.map((row) => String(row.id)));
  // The usual folders always, and the parts the settings give where they are known.
  const isLibrary = (file) => vendor(file) || inLibrary(file, library ?? []);
  problems.push(
    ...countedProblems({
      branch,
      sources: sources ?? {},
      isLibrary,
      registry,
      behaviors,
      screens,
      writer,
    }),
  );
  for (const [id, around] of Object.entries(bypasses(sources, isLibrary))) {
    if (decided.has(id) && around.count > 0) {
      problems.push(
        `${id}: ${around.count} place(s) in source go around it: ${around.files.slice(0, 5).join(", ")}`,
      );
    }
  }
  const proven = new Map();
  for (const { id, check } of tagged ?? []) {
    if (!decided.has(id) && !proven.has(id)) proven.set(id, check);
  }
  for (const [id, check] of proven) {
    problems.push(
      `decision:${id}: ${check.replace(/^[a-z0-9]+:/, "")} proves it, and the ledger has no row for it`,
    );
  }
  if (problems.length === 0) return null;
  const more = problems.length > 4 ? `; and ${problems.length - 4} more` : "";
  return `${problems.slice(0, 4).join("; ")}${more}`;
}

// The three machine counts the gate holds (spec 0024, answer 6a), each red line `FILE:LINE: …`.
// Only what this branch writes is counted: the source files it changes and the screens whose row
// of the ledger of screens it adds or changes, so a repository's older screens do not turn red.
const STYLE_COLOUR =
  /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\((?!\s*var\()/g;
const EXPORTED_COMPONENT =
  /\bexport\s+(?:default\s+)?(?:function|const|class)\s+([A-Z][A-Za-z0-9]*)/g;
const JSX_TAG = /(?<![\w$.])<([A-Z][A-Za-z0-9]*)(?=[\s/>.]|$)/g;
// A state every screen has, which the behaviours page need not tell.
const ALWAYS_TOLD = new Set(["ready"]);
const SCREENS_FILE = "design/screens.yaml";
const BEHAVIOURS_FILE = "design/behaviors.md";

function countedProblems({ branch, sources, isLibrary, registry, behaviors, screens, writer }) {
  const changed = (branch?.sources_changed ?? []).filter(
    (file) => typeof sources[file] === "string" && !isLibrary(file),
  );
  return [
    ...changed.flatMap((file) => styleColours(file, sources[file])),
    ...unregistered(changed, sources, isLibrary, registry),
    ...writtenOutside(changed, sources, registry, isLibrary, writer),
    ...untoldStates(branch?.screens_touched ?? [], behaviors, screens),
  ];
}

function styleColours(file, text) {
  const found = [];
  text.split("\n").forEach((line, index) => {
    for (const style of line.matchAll(/style=\{\{(.*?)(?:\}\}|$)/g)) {
      for (const colour of style[1].matchAll(STYLE_COLOUR)) {
        found.push(`${file}:${index + 1}: a colour code inside style={{…}}: ${colour[0]}`);
      }
    }
  });
  return found;
}

// A library component is one a file of the component library exports; a tag of a package or of a
// part private to a screen is not one.
function unregistered(changed, sources, isLibrary, registry) {
  if (registry === null || changed.length === 0) return [];
  let known;
  try {
    known = new Set((JSON.parse(registry).components ?? []).map((item) => item?.name));
  } catch {
    return [];
  }
  const library = new Set(
    Object.entries(sources)
      .filter(([file, text]) => isLibrary(file) && typeof text === "string")
      .flatMap(([, text]) => [
        ...[...text.matchAll(EXPORTED_COMPONENT)].map((m) => m[1]),
        // `export { Button, Chip as Tag }`, a named export list at the end of the file.
        ...[...text.matchAll(/\bexport\s*\{([^}]*)\}/g)].flatMap((m) =>
          m[1].split(",").map((name) =>
            name
              .trim()
              .split(/\s+as\s+/)
              .pop(),
          ),
        ),
      ])
      .filter((name) => /^[A-Z]/.test(name ?? "")),
  );
  const found = [];
  for (const file of changed) {
    sources[file].split("\n").forEach((line, index) => {
      for (const tag of line.matchAll(JSX_TAG)) {
        if (library.has(tag[1]) && !known.has(tag[1]))
          found.push(
            `${file}:${index + 1}: ${tag[1]} is a component of the library the component ledger does not have`,
          );
      }
    });
  }
  return found;
}

// The files that draw a screen: the modules the code that lists the screens loads, and the pages
// of an app router.
const SCREEN_REGISTRIES = ["src/screens.ts", "src/screens.tsx"];
const ROUTER_PAGE = /(^|\/)page\.[jt]sx$/;
function screenFilesOf(sources) {
  const registry = SCREEN_REGISTRIES.map((file) => sources[file]).find(
    (text) => typeof text === "string",
  );
  let listed;
  try {
    listed = registry ? screenFiles(registry, sources).map((screen) => screen.file) : [];
  } catch {
    listed = [];
  }
  return [
    ...new Set([
      ...listed.filter(Boolean),
      ...Object.keys(sources).filter((file) => ROUTER_PAGE.test(file)),
    ]),
  ];
}

// The files that draw a screen, and every file of the repository's own they import, however deep,
// outside the component library: a sheet inside a table, a client view under an app router's page.
function drawingFilesOf(sources, isLibrary) {
  const seen = new Set();
  const todo = screenFilesOf(sources);
  while (todo.length > 0) {
    const file = todo.pop();
    if (seen.has(file) || typeof sources[file] !== "string") continue;
    seen.add(file);
    for (const name of importsOf(sources[file])) {
      const next = resolveImport(file, name, sources, { wide: true });
      if (next && !seen.has(next) && !isLibrary(next)) todo.push(next);
    }
  }
  return [...seen];
}

// The view a screen file renders as its root, in a file only that screen file imports: the screen
// itself, not a component of the library (decision 0169, a machine choice the owner can strike).
// Each is `FILE NAME`. What the view imports is still followed and held. An entry of the screen
// registry is already the screen's own module, so only an app router's page, a thin route that
// renders the screen's view, is read here.
function screenViewsOf(sources, isLibrary) {
  const importers = new Map();
  const resolved = new Map();
  for (const [file, text] of Object.entries(sources)) {
    if (typeof text !== "string") continue;
    const targets = importsOf(text)
      .map((name) => resolveImport(file, name, sources, { wide: true }))
      .filter((target) => target && !isLibrary(target));
    resolved.set(file, targets);
    for (const target of targets) {
      importers.set(target, new Set([...(importers.get(target) ?? []), file]));
    }
  }
  const views = new Set();
  for (const screen of Object.keys(sources).filter((file) => ROUTER_PAGE.test(file))) {
    if (typeof sources[screen] !== "string") continue;
    const own = (resolved.get(screen) ?? []).filter(
      (target) => importers.get(target)?.size === 1 && typeof sources[target] === "string",
    );
    const exports = (target) =>
      [...sources[target].matchAll(EXPORTED_COMPONENT)].map((match) => match[1]);
    const root = [...sources[screen].matchAll(JSX_TAG)]
      .map((tag) => tag[1])
      .find((name) => own.some((target) => exports(target).includes(name)));
    if (!root) continue;
    const home = own.find((target) => exports(target).includes(root));
    views.add(`${home} ${root}`);
  }
  return views;
}

// The last word of a component's name, which says the need it answers: Table in CustomerTable.
const needWord = (name) => /[A-Z][a-z0-9]*$/.exec(name)?.[0] ?? name;
const usesTag = (text, name) =>
  text.split("\n").some((line) => [...line.matchAll(JSX_TAG)].some((tag) => tag[1] === name));

// A component this branch writes in a file outside the library, that a screen uses and the
// component ledger does not have (spec 0027, answer 2a): every component a build writes goes into
// the library and the ledger, so the next screen with the same need takes it. A component the
// ledger has for the same need, by the last word of its name, is named.
function writtenOutside(changed, sources, registry, isLibrary, writer = "make design-components") {
  if (registry === null || changed.length === 0) return [];
  let known;
  try {
    known = (JSON.parse(registry).components ?? []).map((item) => item?.name).filter(Boolean);
  } catch {
    return [];
  }
  const screens = drawingFilesOf(sources, isLibrary);
  const views = screenViewsOf(sources, isLibrary);
  const found = [];
  for (const file of changed) {
    sources[file].split("\n").forEach((line, index) => {
      for (const exported of line.matchAll(EXPORTED_COMPONENT)) {
        const name = exported[1];
        if (known.includes(name) || views.has(`${file} ${name}`)) continue;
        const users = screens.filter(
          (screen) =>
            screen !== file &&
            typeof sources[screen] === "string" &&
            usesTag(sources[screen], name),
        );
        if (users.length === 0) continue;
        const near = known.filter((other) => needWord(other) === needWord(name));
        found.push(
          `${file}:${index + 1}: ${name} is a component this branch writes outside the library, used by ${users.join(", ")}, and the component ledger does not have it; move it into the library, record it in the intake ledger, and run ${writer}${near.length > 0 ? `, or use ${near.slice(0, 3).join(", ")}, which the ledger has for the same need` : ""}`,
        );
      }
    });
  }
  return found;
}

// «Told»: the state's English name stands anywhere in one list line of the behaviours page, with
// a hyphen or a space between its words, not only in brackets.
const toldIn = (behaviors, state) => {
  const words = state.split(/[-\s]+/).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const name = new RegExp(`(?<![\\w-])${words.join("[-\\s]")}(?![\\w-])`, "i");
  return behaviors.split("\n").some((line) => /^\s*-\s/.test(line) && name.test(line));
};

function untoldStates(touched, behaviors, screens) {
  if (behaviors === null || screens === null || touched.length === 0) return [];
  let rows;
  try {
    rows = readScreenLedger(screens).screens ?? [];
  } catch {
    return [];
  }
  const lines = screens.split("\n");
  const found = [];
  for (const id of touched) {
    const row = rows.find((item) => String(item?.id) === id);
    const start = lines.findIndex((line) => line.replace(/["'\s]/g, "").endsWith(`id:${id}`));
    for (const state of (row?.states ?? []).map(String)) {
      if (ALWAYS_TOLD.has(state) || toldIn(behaviors, state)) continue;
      const at = lines.findIndex((line, index) => index > start && line.includes(state));
      found.push(
        `${SCREENS_FILE}:${(at === -1 ? start : at) + 1}: state ${state} of screen ${id} is not told in ${BEHAVIOURS_FILE}`,
      );
    }
  }
  return found;
}

const WHAT = {
  pattern: (which) => `a new kind of screen (${which})`,
  logo: (which) => `a new mark, or a changed file of one (${SOURCES_FOLDER}/${which}.json),`,
  "icon-set": (which) => `a new icon set (${SOURCES_FOLDER}/${which}.json)`,
  "source-color": (which) =>
    which === "none" ? "taking the root colour line away" : `a new root colour (${which})`,
};

// The items this branch adds that are the owner's to decide.
export function ownersItems(branch) {
  if (!branch || branch.problem) return [];
  const items = (branch.pages_added ?? []).map((name) => `pattern:${name}`);
  const colour = branch.colour ?? {};
  if (colour.base !== colour.now && (colour.base !== null || colour.now !== null)) {
    items.push(colour.now === null ? "source-color:none" : colourItem(colour.now));
  }
  // A logo row this branch adds, or one whose files it changes: the owner chooses the mark.
  const marks = branch.marks ?? { base: {}, now: {} };
  for (const id of Object.keys(marks.now ?? {}).sort()) {
    if (marks.base?.[id] !== marks.now[id]) items.push(logoItem(id));
  }
  // An icon set row this branch adds, or one it makes name another set: the owner chooses which
  // icon set the product takes. A row the main branch already had, naming the same set, asks
  // nothing, whichever version of the plugin wrote it.
  const sets = branch.icon_sets ?? { base: {}, now: {} };
  for (const id of Object.keys(sets.now ?? {}).sort()) {
    if (sets.base?.[id] !== sets.now[id]) items.push(iconSetItem(id));
  }
  return items;
}

// The owner's words given at the scope gate of a delivery loop, as structure-record writes them
// into the structure ledger: «the words as said», then a real day not later than today. The words
// hold no « or ».
const DECIDED = /^«([^«»]*[^«»\s][^«»]*)», (\d{4}-\d{2}-\d{2})$/;
const decidedAtGateRow = (value) => {
  const found = String(value ?? "").match(DECIDED);
  return found !== null && pastDay(found[2]);
};

// The row of the structure ledger in which the owner decided the template `name` at the scope gate,
// or why none can be read: a row naming that template and keeping the owner's words and day. A
// ledger with a fault opens nothing, whatever its rows say.
export function decidedAtGate(structure, name, branch = null) {
  if (!structure) return { row: null };
  const faults = [...(structure.problem ? [structure.problem] : []), ...(structure.faults ?? [])];
  if (faults.length > 0) return { row: null, fault: faults.slice(0, 2).join("; ") };
  // Words this branch writes that came through no answer open nothing (spec 0031, mechanism 2).
  const row = (structure.rows ?? []).find(
    (item) =>
      String(item?.pattern ?? "") === name &&
      decidedAtGateRow(item?.decided) &&
      !unmatched(branch, `structure:${item?.entity}/${item?.task}`),
  );
  return { row: row ?? null };
}

// Why the wall is shut, or null. `branch` and `waiting` as for sheetProblem; `structure` the
// structure ledger as the tool reads it, where the owner's word on a new kind of screen given at the
// scope gate is kept.
export function wallProblem({ branch, waiting, structure = null }) {
  const problems = [];
  const unread = waitingProblem(waiting);
  if (unread) problems.push(unread);
  if (branch?.problem) {
    problems.push(
      `what this branch adds cannot be read, so a new kind of screen, a new brand colour, a new mark or a new icon set would pass unseen: ${branch.problem}`,
    );
  }
  for (const item of ownersItems(branch)) {
    const [kind, ...rest] = item.split(":");
    const what = WHAT[kind](rest.join(":"));
    // An answer this branch writes that came through no answer of the channel is no answer: the
    // question still waits (spec 0031, mechanism 2).
    const asked = (waiting?.rows ?? [])
      .filter((row) => row.item === item)
      .map((row) =>
        row.answer !== undefined && unmatched(branch, `waiting:${row.id}`)
          ? { ...row, answer: undefined, said: undefined, unmatched: true }
          : row,
      );
    // A mark asked with candidates: the answer that chooses one, and the row of that candidate.
    const choice = kind === "logo" ? asked.find((row) => chosenCandidate(row) !== null) : null;
    if (choice) {
      const why = markChoiceProblem(rest.join(":"), choice, branch);
      if (why) problems.push(`${item}: ${why}`);
      continue;
    }
    if (asked.some((row) => row.answer === "keep")) continue;
    const answered = asked.find((row) => row.answer);
    // A new kind of screen the owner decided at the scope gate is not asked again, unless the
    // waiting list holds the owner's other answer to it.
    const gate =
      kind === "pattern" ? decidedAtGate(structure, rest.join(":"), branch) : { row: null };
    if (gate.row && !answered) continue;
    const unread = gate.fault
      ? `; the structure ledger, where an answer at the scope gate is kept, cannot be read: ${gate.fault}`
      : "";
    if (answered) {
      const said = answered.said ? `: ${answered.said}` : "";
      const none = kind === "logo" && answered.answer === "value" ? noChoice(answered) : "";
      problems.push(
        `${item}: ${what} is the owner's call, and the owner ${answered.answer === "refuse" ? "refused" : "answered otherwise"} in ${answered.id}${said}${none}`,
      );
    } else if (asked.length > 0) {
      const written = asked.find((row) => row.unmatched);
      problems.push(
        written
          ? `${item}: ${what} is the owner's call; the answer this branch writes in ${written.id} came through no answer of design/answers/, so ${written.id} still waits on the owner's answer through decide`
          : `${item}: ${what} is the owner's call; ${asked[0].id} waits on the owner's answer`,
      );
    } else {
      problems.push(
        `${item}: ${what} is the owner's call, and the waiting list holds no answer for it: ask with decide --ask --item ${item}, and build on it once the owner keeps it${unread}`,
      );
    }
  }
  return problems.length === 0 ? null : problems.join("; ");
}

// Why a mark the owner chose among candidates is not the one the branch's row holds, or null. A row
// that names no candidate is the first one's, as before candidates were read: it cannot be told to
// be another's.
function markChoiceProblem(id, row, branch) {
  const chosen = chosenCandidate(row);
  const held = branch.marks?.held?.[id] ?? null;
  const file = `${SOURCES_FOLDER}/${id}.json`;
  const said = choiceSaid({ candidate: chosen, question: row.id, by: row.by, on: row.on });
  const step = `write the row from the package of ${chosen} with logo-source --package`;
  if (held === chosen) return null;
  if (held !== null) return `${said}, and ${file} holds the mark of ${held}: ${step}`;
  if (row.answer === "keep") return null;
  return `${said}, and ${file} names no candidate, so it cannot be told to be the mark of ${chosen}: ${step}`;
}

// Why the owner's own words about a mark choose no mark: the question offered no candidates, or
// the words name none of them.
const noChoice = (row) =>
  Array.isArray(row.candidates)
    ? `; that names none of its candidates (${row.candidates.map((item) => item?.name).join(", ")}), so no mark is chosen`
    : `; ${row.id} offered no candidates, so no mark is chosen from them`;

// What the wall says on a pass about a mark the owner chose among candidates: which, by whom, when.
export function choiceLines({ branch, waiting }) {
  if (!branch || branch.problem || waiting?.problem) return [];
  const items = ownersItems(branch).filter((item) => item.startsWith("logo:"));
  return markChoices(waiting?.rows ?? [])
    .filter((choice) => items.includes(choice.item))
    .filter((choice) => {
      const row = waiting.rows.find((item) => item.id === choice.question);
      return markChoiceProblem(choice.item.slice("logo:".length), row, branch) === null;
    })
    .map((choice) => `${choice.item}: ${choiceSaid(choice)}`);
}

// What the wall says on a pass about a new kind of screen the owner decided at the scope gate: the
// words, the day and the ledger they were read from.
export function gateLines({ branch, waiting, structure = null }) {
  if (!branch || branch.problem || waiting?.problem) return [];
  return ownersItems(branch)
    .filter((item) => item.startsWith("pattern:"))
    .filter((item) => !(waiting?.rows ?? []).some((row) => row.item === item && row.answer))
    .map((item) => [item, decidedAtGate(structure, item.slice("pattern:".length), branch).row])
    .filter(([, row]) => row)
    .map(
      ([item, row]) =>
        `${item}: the owner decided it at the scope gate, ${row.decided} (${structure.file})`,
    );
}

// What the checks say on a pass that did not compare. History fetched to compare is work done, not
// a debt: `branchDone` says it.
export function branchNotes(branch) {
  if (branch === null) {
    return ["not in a git repository: what a branch adds is not compared with the main branch"];
  }
  const born = !branch.born
    ? []
    : [
        branch.base === null
          ? "no commit yet: the repository starts here, so what it adds is not compared"
          : "the main branch has no decision ledger: this branch is where the repository meets the plugin, so what it adds is not compared, but for the owner's words and the questions to the owner",
      ];
  return born;
}

// What the checks did to compare: in a shallow checkout, the history they fetched.
export function branchDone(branch) {
  return branch?.fetched ? [branch.fetched] : [];
}
