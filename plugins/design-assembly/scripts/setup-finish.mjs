// The setup is one change (spec 0028, mechanism 6): the first run of init opens a journal in the
// repository's git folder with the files changed before it started, and every command of the plugin
// that writes while it is open adds what it wrote (setup-journal.mjs); `init --finish` then makes
// one commit of every file changed since it opened and the first entry of the release notes, on a
// branch of its own when the repository stands on its default branch. A file changed by hand
// during the setup (the session mending the floor's sample, a line of the wiki) is the setup's too:
// it goes in the commit and is named, so nothing the setup did is left out (the 26.7 re-run,
// decision 0176). Only a file already changed before the setup started stays out, and is named.
// The plugin's lengths are laid first where a step left them out (the adopt route with a person
// there). A file that looks like a secret (.env and its kin, keys) or like a tool's output (the
// browser's reports) is never committed: the setup names it and stops, and commits nothing, so
// that the person ignores it or takes it away (the review of 26.8).
// Nothing is ever pushed, no hook is skipped, and nothing of git's settings is changed.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { env } from "node:process";

import {
  addEntry,
  labelsOf,
  RELEASE_NOTES,
} from "../templates/tools/design-assembly/release-notes.mjs";
import { adapterOf } from "../templates/tools/design-assembly/adapters/index.mjs";
import { writeFiles, writtenFiles } from "./apply.mjs";
import { Refusal } from "./command.mjs";
import { lengthsPlan, lengthsSet } from "./setup-lengths.mjs";
import { closeJournal, noteWritten, openJournal, openSetup } from "./setup-journal.mjs";
import { VERSION } from "./stamp.mjs";
import { workspaceDeclaration, workspaceOf } from "./workspace.mjs";

// The branch the setup is made on when the repository stands on its default branch.
export const SETUP_BRANCH = "design-assembly/setup";
// Where the release notes start (their shape is spec 0029's): the setup writes the first entry.
export { RELEASE_NOTES };
// Branch names taken as the default where the remote does not say.
const DEFAULTS = ["main", "master"];

const git = (root, args) => spawnSync("git", ["-C", root, ...args], { encoding: "utf8", env });
const said = (ran) => (ran.stderr || ran.stdout || ran.error?.message || "").trim();

// The git folder of the repository, or null where it is not in one.
function gitDirOf(root) {
  const ran = git(root, ["rev-parse", "--absolute-git-dir"]);
  return ran.status === 0 ? ran.stdout.trim() : null;
}

// The files changed now, by their path from the root the setup ran on.
function changedNow(root) {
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

// Opens the setup's journal before a run writes anything, where the repository is in git and none
// is open; then the files the run wrote are added to it. Says whether it opened one.
export function setupStart(root) {
  if (!gitDirOf(root) || openSetup(root)) return false;
  return openJournal(root, changedNow(root));
}
export const recordSetup = (root, files) => noteWritten(root, files);
// A journal this run opened and wrote nothing into is closed again: nothing waits on --finish.
export const setupEmpty = (root) => closeJournal(root);

// What a person reads of where the setup's commit will go, before the run.
export function commitPlan(root) {
  const dir = gitDirOf(root);
  if (!dir) return { git: false, branch: null };
  const current = currentBranch(root);
  return {
    git: true,
    branch: current === null || isDefault(root, current) ? SETUP_BRANCH : current,
    // Whether a run of the setup is recorded and not committed yet.
    open: openSetup(root) !== null,
  };
}

function currentBranch(root) {
  const ran = git(root, ["symbolic-ref", "--short", "-q", "HEAD"]);
  return ran.status === 0 ? ran.stdout.trim() : null;
}

// Whether a branch is the repository's default: the one the remote's HEAD names, else main or
// master, or the default git starts new repositories on.
function isDefault(root, branch) {
  const remote = git(root, ["symbolic-ref", "--short", "-q", "refs/remotes/origin/HEAD"]);
  if (remote.status === 0) return remote.stdout.trim().replace(/^origin\//, "") === branch;
  const set = git(root, ["config", "init.defaultBranch"]).stdout.trim();
  return [...DEFAULTS, set].filter(Boolean).includes(branch);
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

// The library's settings, at the root and in each package a workspace declares: the setup changes
// them by hand where it declares a registry of blocks, so a change to them made during the setup
// is the setup's own (the 26.6 re-run, case b).
function librarySettings(root) {
  const file = adapterOf("components")?.settingsFile;
  if (!file) return [];
  const space = workspaceOf(root);
  const declared = space ? workspaceDeclaration(space) : null;
  const folders = [".", ...(declared ? [declared.library, ...declared.apps] : [])];
  return folders.map((folder) => path.posix.join(folder, file));
}

// The one commit of the setup: the files it wrote and the first entry of the release notes, on its
// own branch where the repository stands on its default branch. Never pushed.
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
  const journal = known.file;
  const before = new Set(known.changed_before);
  const current = currentBranch(root);
  // Nothing the setup wrote is changed now: it was committed already, or taken away. The record
  // is closed, so that no later write of the plugin joins a setup that is over.
  const written = new Set(known.files);
  if (!changedNow(root).some((file) => written.has(file) && !before.has(file))) {
    unlinkSync(journal);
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
  // A secret or a tool's output among the files changed since the setup opened: named, and nothing
  // is written or committed.
  const unexpected = changedNow(root).filter((file) => !before.has(file) && notToCommit(file));
  if (unexpected.length > 0) {
    throw new Refusal(
      `these files changed during the setup and look like a secret or a tool's output, so the setup does not commit them: ${unexpected.join(", ")}. Add them to .gitignore or take them away, then run this again. Nothing was committed`,
    );
  }
  // The plugin's lengths, where a step of the setup left them out: written now, as the setup's own.
  const lengths = writtenFiles(writeFiles(root, lengthsPlan(root), false)).map((file) => file.path);
  const notes = path.join(root, RELEASE_NOTES);
  const wroteNotes = !existsSync(notes);
  if (wroteNotes) {
    mkdirSync(path.dirname(notes), { recursive: true });
    writeFileSync(notes, firstNotes(root, on));
  }
  // What a command of the plugin wrote; every other file changed since the setup opened was
  // changed by hand during it, and is named.
  const ours = new Set([
    ...known.files,
    ...librarySettings(root),
    ...lengths,
    ...(wroteNotes ? [RELEASE_NOTES] : []),
  ]);
  const changed = changedNow(root);
  const taken = changed.filter((file) => !before.has(file));
  const left = changed.filter((file) => before.has(file));
  const byHand = taken.filter((file) => !ours.has(file));
  let branch = current;
  if (current === null || isDefault(root, current)) {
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
  const added = git(root, ["add", "-A", "--", ...taken]);
  if (added.status !== 0) throw new Refusal(`git add failed: ${said(added)}`);
  const message = `chore: set up the design system with design-assembly ${VERSION}`;
  const committed = git(root, ["commit", "-m", message, "--", ...taken]);
  if (committed.status !== 0) {
    throw new Refusal(
      `the commit was refused on ${branch}: ${said(committed)}. The setup's files stay staged; mend what the hook says, then run this again`,
    );
  }
  unlinkSync(journal);
  return {
    branch,
    commit: git(root, ["rev-parse", "--short", "HEAD"]).stdout.trim(),
    files: taken,
    by_hand: byHand,
    left_out: left,
    lengths: lengthsSet(root, taken),
    release_notes: wroteNotes ? RELEASE_NOTES : null,
    pushed: false,
  };
}
