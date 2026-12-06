// The marks the setup's commit carries (spec 0030, mechanisms 1, 4 and 8), and how they are read
// back: the tree the commit made, the inputs' hash, where the setup started, and the mark of the
// commit `init --abandon` makes to undo it. Light on purpose: the guard of the setup reads these on
// every call of a tool, so nothing here loads more than git and the file system.
import { spawnSync } from "node:child_process";
import { env } from "node:process";

export const TREE = "Design-Assembly-Tree";
export const INPUTS = "Design-Assembly-Inputs";
export const START = "Design-Assembly-Start";
export const ABANDONED = "Design-Assembly-Abandoned";
// What the start line says where the setup began on no branch.
export const DETACHED = "detached at ";
// The branch the setup is made on when the repository stands on its default branch.
export const SETUP_BRANCH = "design-assembly/setup";

const git = (root, args) => spawnSync("git", ["-C", root, ...args], { encoding: "utf8", env });

// The value of a mark in a commit message, or null.
export function markOf(message, mark) {
  const found = new RegExp(`^${mark}: (.+)$`, "m").exec(String(message ?? ""));
  return found ? found[1].trim() : null;
}

// The newest commit that HEAD reaches whose message carries the setup's tree: its hash, its
// message and the tree it says; null where there is none, or the folder is not in git.
export function setupCommitOf(root) {
  const ran = git(root, ["log", "HEAD", "-1", `--grep=^${TREE}: `, "--format=%H%x00%B"]);
  if (ran.status !== 0 || !ran.stdout.trim()) return null;
  const [hash, message] = ran.stdout.split("\0");
  return { hash: hash.trim(), message, tree: markOf(message, TREE), start: markOf(message, START) };
}

// The commit HEAD reaches that undoes a setup's commit, where one does: its hash, or null.
export function abandonedBy(root, setupHash) {
  const ran = git(root, [
    "log",
    `${setupHash}..HEAD`,
    "-1",
    `--grep=^${ABANDONED}: ${setupHash}`,
    "--format=%H",
  ]);
  return ran.status === 0 && ran.stdout.trim() ? ran.stdout.trim() : null;
}

// The commit HEAD is, or null.
export function headHash(root) {
  const ran = git(root, ["rev-parse", "--verify", "--quiet", "HEAD"]);
  return ran.status === 0 ? ran.stdout.trim() : null;
}

// The branch HEAD is on, or null where it is on none.
export function branchOf(root) {
  const ran = git(root, ["symbolic-ref", "--short", "-q", "HEAD"]);
  return ran.status === 0 ? ran.stdout.trim() : null;
}

// Whether a journal is stale: it was opened on a commit or a branch that HEAD no longer is (someone
// committed, switched, or an earlier session died and the repository went on). The setup's own
// branch on the commit the journal opened on is not a move: --finish makes it just before its
// commit, and a commit refused there, or a session that died in between, leaves the setup open.
export function journalStale(root, journal) {
  if (!journal || journal.head === undefined) return false;
  if (journal.head !== headHash(root)) return true;
  const branch = branchOf(root);
  return (journal.branch ?? null) !== branch && branch !== SETUP_BRANCH;
}

// Where the setup of a repository stands, as status says it (spec 0030, mechanism 4): its commit
// kept as it made it (the tree its message carries is the tree it has), changed after it (amended,
// with the files that differ where this copy has the tree it made), or undone by init --abandon.
// The journal of a setup still open is said too, and one HEAD left behind is stale. Null where the
// repository has no setup's commit and no journal.
export function setupState(root, journal = null) {
  const open = journal ? { journal: journalStale(root, journal) ? "stale" : "open" } : {};
  const setup = setupCommitOf(root);
  if (!setup?.tree) return journal ? { state: null, files: [], ...open } : null;
  const commit = setup.hash.slice(0, 12);
  if (abandonedBy(root, setup.hash)) return { state: "abandoned", commit, files: [], ...open };
  const tree = git(root, ["rev-parse", `${setup.hash}^{tree}`]).stdout.trim();
  if (tree === setup.tree) return { state: "kept", commit, files: [], ...open };
  const diff = git(root, ["diff", "--name-only", setup.tree, tree]);
  const files = diff.status === 0 ? diff.stdout.split("\n").filter(Boolean) : null;
  return { state: "changed", commit, files, ...open };
}

// That state as the lines of status.
export function setupStateLines(state) {
  if (!state) return [];
  const lines = [];
  if (state.state === "kept") {
    lines.push(`setup: kept, its commit ${state.commit} holds the tree it made`);
  }
  if (state.state === "abandoned") {
    lines.push(`setup: abandoned, its commit ${state.commit} is undone by init --abandon`);
  }
  if (state.state === "changed") {
    const files = state.files
      ? state.files.join(", ")
      : "the tree it made is not in this copy, so the files cannot be named";
    lines.push(
      `setup: changed after the setup: ${files} (its commit ${state.commit} no longer holds the tree its message says)`,
    );
  }
  if (state.journal === "stale") lines.push("setup journal is stale: init --abandon clears it");
  if (state.journal === "open") {
    lines.push("setup: open; init --finish makes its one commit, init --abandon takes it back");
  }
  return lines;
}
