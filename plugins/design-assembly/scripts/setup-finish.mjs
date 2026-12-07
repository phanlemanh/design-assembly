// The setup is one change (spec 0028, mechanism 6): the first run of init opens a journal in the
// repository's git folder with the files changed before it started, and every command of the plugin
// that writes while it is open adds what it wrote (setup-journal.mjs); `init --finish` then makes
// one commit of every file changed since it opened, on a branch of its own when the repository
// stands on its default branch. A file changed by hand during the setup is the setup's too: it goes
// in the commit and is named. Only a file already changed before the setup started stays out, and
// is named. A file that looks like a secret (.env and its kin, keys) or like a tool's output is
// never committed: the setup names it and stops.
// Since spec 0030 the setup has a fixed result. --finish writes what only it writes (the plugin's
// lengths where a step left them out, the first entry of the release notes, the line of the
// repository's log where it keeps one in the floor's shape), runs the repository's check, part by
// part, and commits only on green: a part green at BASE and red now, twice, stops the commit, names
// the part and leaves the journal open. What the check wrote that git does not keep is left out and
// named. The commit's message carries the inputs, their hash, where the setup started and the tree
// it made (setup-marks.mjs). Nothing is ever pushed, no hook is skipped, and nothing of git's
// settings is changed.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { env } from "node:process";

import {
  addEntry,
  labelsOf,
  RELEASE_NOTES,
} from "../templates/tools/design-assembly/release-notes.mjs";
import { readWaiting } from "../templates/tools/design-assembly/waiting.mjs";
import { adapterOf } from "../templates/tools/design-assembly/adapters/index.mjs";
import { writeFiles, writtenFiles } from "./apply.mjs";
import { Refusal } from "./command.mjs";
import { checkAtFinish, findCheck, partsLine } from "./setup-check.mjs";
import { answersInput, inputLines, inputsHash } from "./setup-inputs.mjs";
import { lengthsPlan, lengthsSet } from "./setup-lengths.mjs";
import {
  closeJournal,
  noteJournal,
  noteWritten,
  openJournal,
  openSetup,
  otherRoot,
} from "./setup-journal.mjs";
import {
  DETACHED,
  headHash,
  INPUTS,
  journalStale,
  SETUP_BRANCH,
  START,
  TREE,
} from "./setup-marks.mjs";
import { VERSION } from "./stamp.mjs";
import { workspaceDeclaration, workspaceOf } from "./workspace.mjs";

// The branch the setup is made on when the repository stands on its default branch.
export { SETUP_BRANCH };
// Where the release notes start (their shape is spec 0029's): the setup writes the first entry.
export { RELEASE_NOTES };
// Branch names taken as the default where the remote does not say.
const DEFAULTS = ["main", "master"];
// The repository's log, where it keeps one in the floor's shape (the machine's choice M5).
export const LOG = "wiki/log.md";
const LOG_SHAPE = /`YYYY-MM-DD — [^`]+ — [^`]+`/;
const LOG_LINE = /^- \d{4}-\d{2}-\d{2} — /m;
// How many characters of a commit's hash the start line keeps.
const SHA = 12;
// The longest line of the commit's message: what common commit linters take in a body (commitlint's
// conventional rules, body-max-line-length). A longer line goes on in lines indented under it.
const MESSAGE_WIDTH = 100;
const GOES_ON = "    ";

const git = (root, args, more = {}) =>
  spawnSync("git", ["-C", root, ...args], { encoding: "utf8", env: { ...env, ...more } });
const said = (ran) => (ran.stderr || ran.stdout || ran.error?.message || "").trim();

// The git folder of the repository, or null where it is not in one.
export function gitDirOf(root) {
  const ran = git(root, ["rev-parse", "--absolute-git-dir"]);
  return ran.status === 0 ? ran.stdout.trim() : null;
}

// The files changed now, by their path from the root the setup ran on.
export function changedNow(root) {
  const prefix = git(root, ["rev-parse", "--show-prefix"]).stdout.trim();
  const ran = git(root, ["status", "--porcelain", "-z", "--untracked-files=all", "--", "."]);
  if (ran.status !== 0) throw new Refusal(`git status failed: ${said(ran)}`);
  const parts = ran.stdout.split("\0");
  const files = [];
  for (let index = 0; index < parts.length; index += 1) {
    const entry = parts[index];
    if (!entry) continue;
    const code = entry.slice(0, 2);
    const file = entry.slice(3);
    // A rename names its old path next; that path is not a file of the tree now.
    if (code[0] === "R" || code[0] === "C") index += 1;
    files.push(file.startsWith(prefix) ? file.slice(prefix.length) : file);
  }
  return files;
}

export function currentBranch(root) {
  const ran = git(root, ["symbolic-ref", "--short", "-q", "HEAD"]);
  return ran.status === 0 ? ran.stdout.trim() : null;
}

// Whether a branch is the repository's default: the one the session named, else the one the
// remote's HEAD names, else main or master, or the default git starts new repositories on.
function isDefault(root, branch, given = null) {
  if (given) return given === branch;
  const remote = git(root, ["symbolic-ref", "-q", "refs/remotes/origin/HEAD"]);
  if (remote.status === 0) {
    return [`refs/remotes/origin/${branch}`, `refs/heads/${branch}`].includes(remote.stdout.trim());
  }
  const set = git(root, ["config", "init.defaultBranch"]).stdout.trim();
  return [...DEFAULTS, set].filter(Boolean).includes(branch);
}
const givenDefault = (inputs) =>
  inputs?.["default-branch"] && inputs["default-branch"] !== "none"
    ? inputs["default-branch"]
    : null;

// Where the setup starts, as its commit says it: the branch, or the commit HEAD stands on alone.
function startOf(root) {
  const branch = currentBranch(root);
  if (branch) return branch;
  const head = git(root, ["rev-parse", "--verify", "--quiet", "HEAD"]).stdout.trim();
  return `${DETACHED}${head.slice(0, SHA)}`;
}

// Where --finish made the setup's branch on the commit the setup opened on, and no commit was made
// on it (a hook refused it, or the session died in between): HEAD goes back to the branch, or the
// commit, the setup started on, and the setup's branch, which holds nothing of its own, is taken
// away. The files stay as they are: HEAD's commit does not change. Says whether it went back.
export function leaveSetupBranch(root, known) {
  const head = headHash(root);
  if (currentBranch(root) !== SETUP_BRANCH || (known?.branch ?? null) === SETUP_BRANCH)
    return false;
  if (!head || head !== known?.head) return false;
  const back = known.branch
    ? git(root, ["symbolic-ref", "HEAD", `refs/heads/${known.branch}`])
    : git(root, ["update-ref", "--no-deref", "HEAD", head]);
  if (back.status !== 0) return false;
  git(root, ["branch", "--quiet", "-D", SETUP_BRANCH]);
  return true;
}

// Opens the setup's journal before a run writes anything, where the repository is in git and none
// is open: the files changed before it (`changedBefore`, read before the check ran at BASE), the
// commit and branch it opens on, where it starts, and what `more` adds (the inputs, the check at
// BASE). Says whether it opened one.
export function setupStart(root, { changedBefore, ...more } = {}) {
  if (!gitDirOf(root) || openSetup(root)) return false;
  const head = git(root, ["rev-parse", "--verify", "--quiet", "HEAD"]).stdout.trim() || null;
  return openJournal(root, changedBefore ?? changedNow(root), {
    head,
    branch: currentBranch(root),
    start: startOf(root),
    ...more,
  });
}
export const recordSetup = (root, files) => noteWritten(root, files);
// A journal this run opened and wrote nothing into is closed again: nothing waits on --finish.
export const setupEmpty = (root) => closeJournal(root);
export { noteJournal };

// What a person reads of where the setup's commit will go, before the run. `given` is the default
// branch the session named.
export function commitPlan(root, given = null) {
  const dir = gitDirOf(root);
  if (!dir) return { git: false, branch: null };
  const current = currentBranch(root);
  const known = openSetup(root);
  return {
    git: true,
    branch:
      current === null || isDefault(root, current, given ?? givenDefault(known?.inputs))
        ? SETUP_BRANCH
        : current,
    // Whether a run of the setup is recorded and not committed yet.
    open: known !== null,
  };
}

// The first entry of the release notes, where the repository has none: marked `setup`, with the
// version the stamp starts from, so the version part reads every upgrade after it.
function firstNotes(root, on) {
  return addEntry(
    null,
    {
      on,
      title: "the design system set up",
      what: "the ledgers, the gate, the foundation and the rules page for whoever builds screens, in one sitting",
      why: "the repository takes up design-assembly",
      screens: [],
      lines: [
        "what the machine chose alone is declared in `design/waiting/chosen-setup-*.json` (`chosen:setup`), each line with what it rests on and how to change it; the owner's cards wait on `/design-assembly:decide`",
      ],
      plugin: VERSION,
      marker: { kind: "setup", to: VERSION },
    },
    labelsOf(root),
  );
}

// Whether git keeps a file of the repository.
export function tracked(root, file) {
  return git(root, ["ls-files", "--error-unmatch", "--", file]).status === 0;
}

// The repository's log with the setup's line, in fixed words (the machine's choice M5): only where
// the log is in the floor's shape and git keeps it; null where nothing is written.
export function logWith(text, on) {
  if (typeof text !== "string" || !LOG_SHAPE.test(text)) return null;
  const line = `- ${on} — The design system set up with design-assembly ${VERSION}, in the one commit of the setup — ${RELEASE_NOTES}`;
  if (text.includes(line)) return null;
  const at = text.search(LOG_LINE);
  if (at !== -1) return `${text.slice(0, at)}${line}\n${text.slice(at)}`;
  return `${text.trimEnd()}\n\n${line}\n`;
}

// What only --finish writes, as files: the plugin's lengths where a step left them out, the first
// entry of the release notes where there is none, and the line of the repository's log. `logKept`
// says git keeps the log (read on the repository, since the draft's copy has no git folder).
export function finishFiles(root, { on, logKept }) {
  const read = (file) =>
    existsSync(path.join(root, file)) ? readFileSync(path.join(root, file), "utf8") : null;
  const files = { ...lengthsPlan(root) };
  if (read(RELEASE_NOTES) === null) files[RELEASE_NOTES] = firstNotes(root, on);
  const log = logKept ? logWith(read(LOG), on) : null;
  if (log !== null) files[LOG] = log;
  return files;
}

// A file no setup commits: a secret, or what a tool writes as it runs. Examples kept beside a
// secret (.env.example) are the repository's own and go in.
const SECRET_NAMES = [
  /^\.env(\..+)?$/,
  /\.(pem|key|p12|pfx|jks|keystore)$/i,
  /^id_(rsa|dsa|ecdsa|ed25519)(\.pub)?$/,
  /^\.?(credentials|secrets?)(\.[^/]+)?$/i,
  /^\.npmrc$/,
];
const KEPT_EXAMPLES = /^\.env\.(example|sample|template)$/;
const TOOL_OUTPUT = [
  "playwright-report/",
  "test-results/",
  ".playwright-mcp/",
  "blob-report/",
  "coverage/",
  "node_modules/",
];
export function notToCommit(file) {
  const name = path.posix.basename(file);
  if (!KEPT_EXAMPLES.test(name) && SECRET_NAMES.some((pattern) => pattern.test(name))) return true;
  return TOOL_OUTPUT.some((folder) => file.startsWith(folder) || file.includes(`/${folder}`));
}

// The library's settings, at the root and in each package a workspace declares: a change to them
// made during the setup is the setup's own (the 26.6 re-run, case b).
function librarySettings(root) {
  const file = adapterOf("components")?.settingsFile;
  if (!file) return [];
  const space = workspaceOf(root);
  const declared = space ? workspaceDeclaration(space) : null;
  const folders = [".", ...(declared ? [declared.library, ...declared.apps] : [])];
  return folders.map((folder) => path.posix.join(folder, file));
}

// The tree a commit of `taken` on HEAD makes, worked out in an index of its own before the commit.
function treeOf(root, dir, taken) {
  const index = path.join(dir, "design-assembly-setup-index");
  const own = { GIT_INDEX_FILE: index };
  try {
    const head = git(root, ["rev-parse", "--verify", "--quiet", "HEAD"]).status === 0;
    const read = git(root, ["read-tree", ...(head ? ["HEAD"] : ["--empty"])], own);
    if (read.status !== 0) throw new Refusal(`git read-tree failed: ${said(read)}`);
    const added = git(root, ["add", "-A", "--", ...taken], own);
    if (added.status !== 0) throw new Refusal(`git add failed: ${said(added)}`);
    const tree = git(root, ["write-tree"], own);
    if (tree.status !== 0) throw new Refusal(`git write-tree failed: ${said(tree)}`);
    return tree.stdout.trim();
  } finally {
    rmSync(index, { force: true });
  }
}

// A line of the message as lines of MESSAGE_WIDTH at most, broken between words; a word longer
// than that (an address) stands on a line of its own.
export function fitted(line) {
  if (line.length <= MESSAGE_WIDTH) return [line];
  const lines = [];
  let now = "";
  for (const word of line.split(" ")) {
    const next = now === "" ? word : `${now} ${word}`;
    if (next.length <= MESSAGE_WIDTH || now.trim() === "") now = next;
    else {
      lines.push(now);
      now = `${GOES_ON}${word}`;
    }
  }
  return [...lines, now];
}

// The message of the setup's commit: its first line, the inputs one line each, the check it ran,
// then the marks. A line too long for a commit linter goes on, indented, in the lines under it;
// the hash of the inputs is of their lines as the draft prints them.
function messageOf({ inputs, checked, tree, start }) {
  return [
    `chore: set up the design system with design-assembly ${VERSION}`,
    "",
    "inputs:",
    ...[...inputLines(inputs), ...(checked ? [`checked: ${checked}`] : [])].flatMap(fitted),
    "",
    `${INPUTS}: ${inputsHash(inputs)}`,
    `${START}: ${start}`,
    `${TREE}: ${tree}`,
    "",
  ].join("\n");
}

// The owner's answers the setup carries, read on the sheet: the answered cards whose file changed.
function answersOf(root, inputs, changed) {
  if (inputs?.person !== "yes") return "none";
  try {
    const read = readWaiting(root);
    const files = read?.files ?? {};
    const rows = [...(read?.rows ?? []), ...(read?.chosen ?? [])].map((row) => ({
      ...row,
      file: files[row?.id] ?? null,
    }));
    return answersInput(rows, changed);
  } catch {
    return "none";
  }
}

// The run of the repository's check in --finish: none where the setup recorded no check. What the
// run wrote joins what the check wrote in the journal before anything else, so that a later
// --finish (after a red run, or a commit a hook refused) leaves it out as well.
function finishCheck(root, known) {
  if (!known.check?.command) return null;
  const check = findCheck(root, known.check.from === "given" ? known.check.command : null);
  if (!check) {
    throw new Refusal(
      `the repository's check (${known.check.command}) cannot be found any more: the setup's files stay for a person to see, and the setup stays open; init --abandon puts every file back`,
    );
  }
  const ran = checkAtFinish(root, check, known.check);
  const wrote = [...new Set([...(known.check.wrote ?? []), ...ran.wrote])].sort();
  noteJournal(root, { check: { ...known.check, wrote } });
  if (ran.red.length > 0) {
    throw new Refusal(
      `red: ${ran.red.join(", ")}. The repository's check (${check.command}) was green at BASE in ${ran.red.length === 1 ? "this part" : "these parts"} and is red after the setup, run twice: a fault of the plugin, not the repository's. Nothing was committed; the setup's files stay for a person to see, and the setup stays open (init --abandon puts every file back).\n${ran.said.join("\n\n")}`,
    );
  }
  return ran;
}

// The setup's commit holds the tree its message says, or is taken back: a hook of the repository
// that changed a file of the setup as the commit was made (a formatter run before each commit) left
// a commit whose tree is not its mark. Then the commit is undone, its files stay staged as the
// hook left them, HEAD goes back to where it was, and the setup stays open: run again, a hook that
// settles a file lets the commit through (spec 0030, criterion 5: no setup's commit carries a tree
// it does not have). Only the commit this run made is taken back: HEAD must be it, and its parent
// the commit HEAD was just before (none, where the branch had no commit), else nothing moves.
function heldOrTakenBack(root, known, tree, parent) {
  const made = git(root, ["rev-parse", "HEAD^{tree}"]).stdout.trim();
  if (made === tree) return;
  const files = git(root, ["diff", "--name-only", tree, made]).stdout.split("\n").filter(Boolean);
  const ours = git(root, ["rev-list", "--parents", "-n", "1", "HEAD"]).stdout.trim().split(" ");
  const isOurs = ours.length === (parent ? 2 : 1) && (ours[1] ?? null) === parent;
  const undone = !isOurs
    ? { status: 1, stderr: "HEAD is not the commit this run made" }
    : parent
      ? git(root, ["reset", "--soft", "--quiet", "HEAD^"])
      : git(root, ["update-ref", "-d", "HEAD", ours[0]]);
  const back =
    undone.status === 0 && leaveSetupBranch(root, known)
      ? `, and HEAD is back on ${known.start}`
      : "";
  const how =
    undone.status === 0
      ? `it is taken back${back}`
      : `git could not take it back (${said(undone)}), so status says it changed after the setup`;
  throw new Refusal(
    `a hook of the repository changed ${files.length > 0 ? files.join(", ") : "the setup's files"} as the commit was made, so the commit would not hold the tree its message says: ${how}. The files stay staged as the hook left them, and the setup stays open: run --finish again (a hook that settles a file, as a formatter, lets the commit through), make the hook leave these files alone, or take the setup back with init --abandon`,
  );
}

// The one commit of the setup: the files it wrote and what only --finish writes, on its own branch
// where the repository stands on its default branch, once the repository's check is green. Never
// pushed.
export function finishSetup(root, { on }) {
  const dir = gitDirOf(root);
  if (!dir) {
    throw new Refusal(
      `${root} is not in a git repository, so there is no commit to make. Nothing was written`,
    );
  }
  const known = openSetup(root);
  if (!known) {
    throw new Refusal(
      "no run of the setup is recorded here: run init.mjs first (with --starter where no one is there), then --finish. Nothing was written",
    );
  }
  const other = otherRoot(root, known);
  if (other) {
    throw new Refusal(
      `the setup open in this repository runs on ${other}, and its journal names every file from there, not from ${root}: run node init.mjs --finish --target ${other}. Nothing was written`,
    );
  }
  const before = new Set(known.changed_before);
  const current = currentBranch(root);
  // Nothing the setup wrote is changed now: it was committed already, or taken away. The record
  // is closed, so that no later write of the plugin joins a setup that is over.
  const written = new Set(known.files);
  if (!changedNow(root).some((file) => written.has(file) && !before.has(file))) {
    closeJournal(root);
    return {
      branch: current,
      commit: null,
      files: [],
      by_hand: [],
      left_out: [],
      release_notes: null,
      pushed: false,
      closed: true,
    };
  }
  // A journal opened on a commit or branch HEAD no longer is: someone committed or switched
  // since, so the setup's BASE is not HEAD and its commit would stand on work it never saw.
  if (journalStale(root, known)) {
    throw new Refusal(
      `the setup's journal is stale: it was opened on ${known.start ?? "another commit"} at ${String(known.head).slice(0, SHA)}, and HEAD has moved since. Nothing was committed; init --abandon clears the journal (no file is put back), then run init again`,
    );
  }
  // What only --finish writes, written as the setup's own.
  const notes = !existsSync(path.join(root, RELEASE_NOTES));
  const finished = writtenFiles(
    writeFiles(root, finishFiles(root, { on, logKept: tracked(root, LOG) }), false),
  ).map((file) => file.path);
  // The files the check wrote at BASE are not the setup's: left out, as the check's run now.
  const checkWroteAtBase = new Set(known.check?.wrote ?? []);
  const unexpected = changedNow(root).filter(
    (file) => !before.has(file) && !checkWroteAtBase.has(file) && notToCommit(file),
  );
  if (unexpected.length > 0) {
    throw new Refusal(
      `these files changed during the setup and look like a secret or a tool's output, so the setup does not commit them: ${unexpected.join(", ")}. Add them to .gitignore or take them away, then run this again (or init --abandon). Nothing was committed`,
    );
  }
  const checked = finishCheck(root, known);
  const leftByCheck = new Set([...checkWroteAtBase, ...(checked?.wrote ?? [])]);
  // What a command of the plugin wrote; every other file changed since the setup opened was
  // changed by hand during it, and is named.
  const ours = new Set([...known.files, ...librarySettings(root), ...finished]);
  const changed = changedNow(root);
  const taken = changed.filter((file) => !before.has(file) && !leftByCheck.has(file));
  const left = changed.filter((file) => before.has(file));
  const byHand = taken.filter((file) => !ours.has(file));
  const inputs = { ...known.inputs, answers: answersOf(root, known.inputs, taken) };
  let branch = current;
  if (current === null || isDefault(root, current, givenDefault(known.inputs))) {
    if (
      git(root, ["rev-parse", "--verify", "--quiet", `refs/heads/${SETUP_BRANCH}`]).status === 0
    ) {
      throw new Refusal(
        `the repository stands on its default branch and the branch ${SETUP_BRANCH} is there already: switch to it, or take it away, then run this again. Nothing was committed`,
      );
    }
    const made = git(root, ["checkout", "-b", SETUP_BRANCH]);
    if (made.status !== 0) throw new Refusal(`git could not make ${SETUP_BRANCH}: ${said(made)}`);
    branch = SETUP_BRANCH;
  }
  const tree = treeOf(root, dir, taken);
  const parent = headHash(root);
  const added = git(root, ["add", "-A", "--", ...taken]);
  if (added.status !== 0) throw new Refusal(`git add failed: ${said(added)}`);
  const message = messageOf({
    inputs,
    checked: checked ? partsLine(checked.parts) : null,
    tree,
    start: known.start ?? startOf(root),
  });
  // The message on standard input: git reads it whole, the marks as the last paragraph.
  const commitRun = spawnSync("git", ["-C", root, "commit", "-F", "-", "--", ...taken], {
    encoding: "utf8",
    env,
    input: message,
  });
  if (commitRun.status !== 0) {
    const back = leaveSetupBranch(root, known) ? `, and HEAD is back on ${known.start}` : "";
    throw new Refusal(
      `the commit was refused on ${branch}: ${said(commitRun)}. Nothing was committed${back}; the setup's files stay staged and the setup stays open: mend what the hook says, then run this again (or init --abandon)`,
    );
  }
  heldOrTakenBack(root, known, tree, parent);
  closeJournal(root);
  return {
    branch,
    commit: git(root, ["rev-parse", "--short", "HEAD"]).stdout.trim(),
    files: taken,
    by_hand: byHand,
    left_out: left,
    written_by_check: [...leftByCheck].filter((file) => changed.includes(file)).sort(),
    lengths: lengthsSet(root, taken),
    release_notes: notes ? RELEASE_NOTES : null,
    check: checked
      ? {
          command: checked.command,
          parts: checked.parts,
          red_at_base: checked.red_at_base,
          flaky: checked.flaky,
        }
      : null,
    inputs_hash: inputsHash(inputs),
    pushed: false,
  };
}
