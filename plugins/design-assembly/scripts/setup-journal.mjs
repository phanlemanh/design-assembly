// The record of a setup in progress (spec 0028, mechanism 6): which files were changed before it
// started, and every file a command of the plugin wrote while it is open, so that `init --finish`
// commits those and nothing else. It lives in the repository's git folder, never in its tree. While
// no setup is open nothing is recorded, and nothing here runs a program: the git folder is found by
// reading the folders upward.
import {
  existsSync,
  readFileSync,
  realpathSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

const JOURNAL = "design-assembly-setup.json";
const GITDIR = /^gitdir:\s*(.+)$/m;

// The git folder of the repository a folder is in, or null: a `.git` folder, or a `.git` file that
// names one (a worktree).
export function gitFolderOf(root) {
  let dir = path.resolve(root);
  for (;;) {
    const dot = path.join(dir, ".git");
    let stat;
    try {
      stat = statSync(dot);
    } catch {
      stat = null;
    }
    if (stat?.isDirectory()) return dot;
    if (stat?.isFile()) {
      const named = GITDIR.exec(readFileSync(dot, "utf8"))?.[1]?.trim();
      return named ? path.resolve(dir, named) : null;
    }
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

// The journal of the setup open for a folder, or null where none is.
export function journalOf(root) {
  const dir = gitFolderOf(root);
  return dir ? path.join(dir, JOURNAL) : null;
}

// A folder as the file system names it, every link followed (/tmp and /private/tmp are one folder):
// the same folder spelled two ways is compared as one. A folder that is not there is kept as given.
function realFolder(dir) {
  try {
    return realpathSync(dir);
  } catch {
    return path.resolve(dir);
  }
}

const readJournal = (file) => JSON.parse(readFileSync(file, "utf8"));
const writeJournal = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);

// Opens the journal of a setup, where none is open: the root it runs on and the files changed
// before it. Nothing where the folder is not in git. Says whether it opened one.
export function openJournal(root, changedBefore) {
  const file = journalOf(root);
  if (!file || existsSync(file)) return false;
  writeJournal(file, { root: realFolder(root), changed_before: changedBefore, files: [] });
  return true;
}

// Adds files a command wrote, by their path from `target`, to the setup open there, if one is.
export function noteWritten(target, files) {
  if (files.length === 0) return;
  const file = journalOf(target);
  if (!file || !existsSync(file)) return;
  const known = readJournal(file);
  const root = realFolder(known.root);
  const from = realFolder(target);
  const fromRoot = files
    .map((each) => path.relative(root, path.join(from, each)))
    .filter((each) => !each.startsWith(".."))
    .map((each) => each.split(path.sep).join("/"));
  writeJournal(file, { ...known, files: [...new Set([...known.files, ...fromRoot])].sort() });
}

// Closes the journal open for a folder, if one is.
export function closeJournal(root) {
  const file = journalOf(root);
  if (file && existsSync(file)) unlinkSync(file);
}

// The journal open for a folder, read, or null.
export function openSetup(root) {
  const file = journalOf(root);
  return file && existsSync(file) ? { file, ...readJournal(file) } : null;
}
