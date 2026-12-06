// The way out of a setup (spec 0030, mechanism 8): `init --abandon` takes a setup back at any time.
// While the setup's journal is open (a run, a red --finish, a session that died half way), it puts
// back the very files --finish would commit: a file git keeps takes its content at HEAD again, a
// file that was there and git does not keep takes the copy the journal kept of it, and only a file
// that was not there at BASE is taken away. A file changed before the setup started stays as it is,
// and is named. Once the setup's commit is made, it reads where the setup started from the commit's
// `Design-Assembly-Start:` line: on a branch of its own, the repository goes back to the branch (or
// the commit) it started on, and the setup's branch is kept for the owner to delete; on the branch
// it started on, one commit undoes it, marked `Design-Assembly-Abandoned:`. No commit is rewritten
// and no branch that holds a commit is deleted: the setup's branch that --finish made for a commit a
// hook refused holds none, and HEAD goes back to where the setup started. A stale journal is only
// closed. It runs on the root the journal names, and refuses another folder. With --dry-run it
// says what it would do.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmdirSync, unlinkSync } from "node:fs";
import path from "node:path";
import { env } from "node:process";

import { Refusal } from "./command.mjs";
import { changedNow, gitDirOf, leaveSetupBranch } from "./setup-finish.mjs";
import { closeJournal, copiesOf, openSetup, otherRoot } from "./setup-journal.mjs";
import {
  ABANDONED,
  abandonedBy,
  branchOf,
  DETACHED,
  headHash,
  journalStale,
  SETUP_BRANCH,
  setupCommitOf,
} from "./setup-marks.mjs";

// Files at the root git may pass over that the setup merges into: a commit cannot hold them, so
// a commit that undoes the setup cannot take them back, and they are named for a person to see.
const MERGED_IGNORED = [".claude/settings.json", ".mcp.json"];

const git = (root, args, input) =>
  spawnSync("git", ["-C", root, ...args], { encoding: "utf8", env, input });
const said = (ran) => (ran.stderr || ran.stdout || ran.error?.message || "").trim();
const sorted = (files) => [...new Set(files)].sort();

// Whether git keeps a file at HEAD.
const atHead = (root, file) => git(root, ["cat-file", "-e", `HEAD:${file}`]).status === 0;
// Whether a file is in git's index.
const staged = (root, file) => git(root, ["ls-files", "--cached", "--", file]).stdout.trim() !== "";

// Takes away the folders a file's removal left empty, up to the root.
function pruneUp(root, file) {
  let dir = path.dirname(path.join(root, file));
  const top = path.resolve(root);
  while (dir.startsWith(top) && dir !== top) {
    try {
      if (readdirSync(dir).length > 0) return;
      rmdirSync(dir);
    } catch {
      return;
    }
    dir = path.dirname(dir);
  }
}

// What putting back an open setup does: each file the setup's commit would hold, and how it comes
// back; the files changed before the setup, left as they are.
function openPlan(root, known) {
  const before = new Set(known.changed_before ?? []);
  const byCheck = new Set(known.check?.wrote ?? []);
  const noted = known.before ?? {};
  const copies = copiesOf(root);
  const files = sorted([
    ...changedNow(root).filter((file) => !before.has(file) && !byCheck.has(file)),
    ...(known.files ?? []).filter((file) => !before.has(file)),
    ...Object.keys(noted).filter((file) => !before.has(file)),
  ]);
  const restored = [];
  const removed = [];
  const how = {};
  for (const file of files) {
    const copy = path.join(copies, file);
    if (noted[file] === "there" && existsSync(copy)) how[file] = { from: "copy", copy };
    else if (atHead(root, file)) how[file] = { from: "head" };
    else if (existsSync(path.join(root, file))) how[file] = { from: "none" };
    else continue;
    (how[file].from === "none" ? removed : restored).push(file);
  }
  const left = sorted([...before].filter((file) => existsSync(path.join(root, file))));
  return { files, how, restored, removed, left };
}

// Puts back the files of an open setup, then closes its journal. Where --finish made the setup's
// branch and no commit was made on it, HEAD goes back to where the setup started.
function putBack(root, planned, known) {
  const { how } = planned;
  const inIndex = planned.files.filter((file) => staged(root, file) || atHead(root, file));
  if (inIndex.length > 0 && headHash(root)) {
    const reset = git(root, ["reset", "-q", "--", ...inIndex]);
    if (reset.status !== 0)
      throw new Refusal(`git could not unstage the setup's files: ${said(reset)}`);
  }
  for (const [file, way] of Object.entries(how)) {
    const full = path.join(root, file);
    if (way.from === "copy") {
      mkdirSync(path.dirname(full), { recursive: true });
      copyFileSync(way.copy, full);
    } else if (way.from === "head") {
      const back = git(root, ["checkout", "HEAD", "--", file]);
      if (back.status !== 0) throw new Refusal(`git could not put back ${file}: ${said(back)}`);
    } else {
      unlinkSync(full);
      pruneUp(root, file);
    }
  }
  leaveSetupBranch(root, known);
  closeJournal(root);
}

// The files git passes over that the setup may have merged into, as they are now.
const ignoredMerged = (root) =>
  MERGED_IGNORED.filter(
    (file) =>
      existsSync(path.join(root, file)) &&
      git(root, ["check-ignore", "-q", "--", file]).status === 0,
  );

// How the setup's commit is taken back: back to where it started, or one commit that undoes it.
function commitPlanOf(root, setup) {
  const branch = branchOf(root);
  const start = setup.start ?? null;
  if (branch === SETUP_BRANCH && start && start !== SETUP_BRANCH) {
    const detached = start.startsWith(DETACHED);
    return {
      state: "back",
      to: detached ? `${DETACHED}${start.slice(DETACHED.length)}` : start,
      args: detached
        ? ["checkout", "--quiet", "--detach", `${setup.hash}^`]
        : ["checkout", "--quiet", start],
    };
  }
  return { state: "reverted", to: branch ?? `${DETACHED}${headHash(root).slice(0, 12)}` };
}

// The message of the commit that undoes the setup.
const revertMessage = (hash) =>
  [
    "revert: take back the setup of the design system (init --abandon)",
    "",
    `The setup's commit ${hash.slice(0, 12)} is undone by this one commit; no commit is rewritten.`,
    "",
    `${ABANDONED}: ${hash}`,
    "",
  ].join("\n");

// Takes the setup's commit back, as its plan says.
function undoCommit(root, setup, planned) {
  if (planned.state === "back") {
    const moved = git(root, planned.args);
    if (moved.status !== 0) {
      throw new Refusal(
        `git could not go back to ${planned.to}: ${said(moved)}. Nothing was changed`,
      );
    }
    return null;
  }
  const reverted = git(root, ["revert", "--no-commit", setup.hash]);
  if (reverted.status !== 0) {
    git(root, ["revert", "--abort"]);
    throw new Refusal(
      `git could not undo the setup's commit: ${said(reverted)}. Nothing was changed`,
    );
  }
  const made = git(root, ["commit", "-F", "-"], revertMessage(setup.hash));
  if (made.status !== 0) {
    throw new Refusal(
      `the commit that undoes the setup was refused: ${said(made)}. The undoing stays staged; mend what the hook says and commit it`,
    );
  }
  return git(root, ["rev-parse", "--short", "HEAD"]).stdout.trim();
}

// Abandons the setup of the repository at `root`. Gives what was done, or would be with dryRun.
export function abandonSetup(root, { dryRun = false } = {}) {
  if (!gitDirOf(root)) {
    throw new Refusal(`${root} is not in a git repository: there is no setup to take back`);
  }
  const known = openSetup(root);
  if (known && journalStale(root, known)) {
    if (!dryRun) closeJournal(root);
    return { dry_run: dryRun, state: "stale", restored: [], removed: [], left: [] };
  }
  const other = otherRoot(root, known);
  if (other) {
    throw new Refusal(
      `the setup open in this repository runs on ${other}, and its journal names every file from there, not from ${root}: run node init.mjs --abandon --target ${other}. Nothing was changed`,
    );
  }
  if (known) {
    const planned = openPlan(root, known);
    if (!dryRun) putBack(root, planned, known);
    return {
      dry_run: dryRun,
      state: "open",
      restored: planned.restored,
      removed: planned.removed,
      left: planned.left,
    };
  }
  const setup = setupCommitOf(root);
  if (!setup || setup.hash !== headHash(root)) {
    throw new Refusal(
      "no setup is open here, and HEAD is not the setup's commit: there is nothing init --abandon takes back. A setup a later commit stands on is taken back by a person, with git revert",
    );
  }
  if (abandonedBy(root, setup.hash)) {
    throw new Refusal(`the setup's commit ${setup.hash.slice(0, 12)} is undone already`);
  }
  const planned = commitPlanOf(root, setup);
  const commit = dryRun ? null : undoCommit(root, setup, planned);
  return {
    dry_run: dryRun,
    state: planned.state,
    setup: setup.hash,
    to: planned.to,
    commit,
    kept_branch: planned.state === "back" ? SETUP_BRANCH : null,
    ignored: ignoredMerged(root),
  };
}

// What init --abandon did, or would do, as a person reads it.
export function abandonReport(out) {
  const would = out.dry_run ? "would " : "";
  if (out.state === "stale") {
    return `the setup's journal is stale (it was opened on a commit HEAD no longer is): ${out.dry_run ? "it would be closed" : "it is closed"}, and no file is put back\n`;
  }
  if (out.state === "open") {
    const lines = [
      `abandon: the setup still open ${out.dry_run ? "would be" : "is"} taken back, and its journal closed`,
      `${would}put back as at BASE: ${out.restored.length > 0 ? out.restored.join(", ") : "nothing"}`,
      `${would}take away, not there at BASE: ${out.removed.length > 0 ? out.removed.join(", ") : "nothing"}`,
    ];
    if (out.left.length > 0) {
      lines.push(`left as they are, changed before the setup started: ${out.left.join(", ")}`);
    }
    return `${lines.join("\n")}\n`;
  }
  const lines =
    out.state === "back"
      ? [
          `abandon: ${out.dry_run ? "would go" : "went"} back to ${out.to}, where the setup started; the branch ${out.kept_branch} keeps the setup's commit ${out.setup.slice(0, 12)} for the owner to delete or keep`,
        ]
      : [
          `abandon: ${out.dry_run ? "would make" : "made"} one commit${out.commit ? ` (${out.commit})` : ""} on ${out.to} that undoes the setup's commit ${out.setup.slice(0, 12)}, marked ${ABANDONED}; no commit is rewritten`,
        ];
  if (out.ignored.length > 0) {
    lines.push(
      `git passes over ${out.ignored.join(", ")}: no commit holds what the setup merged there, so look at ${out.ignored.length === 1 ? "it" : "them"} yourself`,
    );
  }
  return `${lines.join("\n")}\n`;
}
