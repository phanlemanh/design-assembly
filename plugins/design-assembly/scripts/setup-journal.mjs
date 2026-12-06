// The record of a setup in progress (spec 0028, mechanism 6): which files were changed before it
// started, and every file a command of the plugin wrote while it is open, so that `init --finish`
// commits those and nothing else. It lives in the repository's git folder, never in its tree. While
// no setup is open nothing is recorded, and nothing here runs a program: the git folder is found by
// reading the folders upward.
// Since spec 0030 (mechanism 8) it also keeps, for every file a command writes the first time,
// whether the file was there before; of one that was, a copy, in a folder beside the journal, so
// that `init --abandon` puts every file back as it was at BASE, a file git ignores included. And it
// keeps what the setup started from: the commit and the branch it opened on, the inputs and what
// the repository's check said at BASE.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

const JOURNAL = "design-assembly-setup.json";
// The folder beside the journal that keeps a copy of each file the setup wrote over.
const COPIES = "design-assembly-setup-copies";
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

// The folder of copies of the setup open for a folder, or null.
export function copiesOf(root) {
  const dir = gitFolderOf(root);
  return dir ? path.join(dir, COPIES) : null;
}

// Opens the journal of a setup, where none is open: the root it runs on, the files changed before
// it and what `more` says of where it started. Nothing where the folder is not in git. Says whether
// it opened one.
export function openJournal(root, changedBefore, more = {}) {
  const file = journalOf(root);
  if (!file || existsSync(file)) return false;
  rmSync(copiesOf(root), { recursive: true, force: true });
  writeJournal(file, {
    root: realFolder(root),
    ...more,
    changed_before: changedBefore,
    files: [],
    before: {},
  });
  return true;
}

// The files by their path from the root of the setup open at `target`, the journal read; null
// where none is open.
function fromRootOf(target, files) {
  const file = journalOf(target);
  if (!file || !existsSync(file)) return null;
  const known = readJournal(file);
  const root = realFolder(known.root);
  const from = realFolder(target);
  const named = files
    .map((each) => path.relative(root, path.join(from, each)))
    .filter((each) => !each.startsWith(".."))
    .map((each) => each.split(path.sep).join("/"));
  return { file, known, root, named };
}

// Notes, before a command writes or takes away files at `target`, whether each was there, the first
// time the setup touches it; of one that was there, a copy is kept. Nothing where no setup is open.
export function noteBefore(target, files) {
  if (files.length === 0) return;
  const open = fromRootOf(target, files);
  if (!open) return;
  const { file, known, root, named } = open;
  const before = { ...(known.before ?? {}) };
  let changed = false;
  for (const each of named) {
    if (Object.hasOwn(before, each)) continue;
    const full = path.join(root, each);
    const there = existsSync(full) && statSync(full).isFile();
    before[each] = there ? "there" : "absent";
    if (there) {
      const copy = path.join(copiesOf(root), each);
      mkdirSync(path.dirname(copy), { recursive: true });
      copyFileSync(full, copy);
    }
    changed = true;
  }
  if (changed) writeJournal(file, { ...known, before });
}

// Adds files a command wrote, by their path from `target`, to the setup open there, if one is.
export function noteWritten(target, files) {
  if (files.length === 0) return;
  const open = fromRootOf(target, files);
  if (!open) return;
  const { file, known, named } = open;
  writeJournal(file, { ...known, files: [...new Set([...known.files, ...named])].sort() });
}

// Adds what the journal keeps of the setup open for a folder: `more` joins what is there.
export function noteJournal(root, more) {
  const file = journalOf(root);
  if (!file || !existsSync(file)) return;
  writeJournal(file, { ...readJournal(file), ...more });
}

// Closes the journal open for a folder, if one is, and takes its copies away.
export function closeJournal(root) {
  const file = journalOf(root);
  if (file && existsSync(file)) unlinkSync(file);
  const copies = copiesOf(root);
  if (copies) rmSync(copies, { recursive: true, force: true });
}

// A folder spelled the way `target` spells its own path: the journal keeps the root as the file
// system names it (/private/var), and a person reads it back the way they gave it (/var).
export const spelledFrom = (target, folder) =>
  path.resolve(target, path.relative(realFolder(target), realFolder(folder)));

// The root of the setup open for a folder when it is another folder than `target` (a folder
// inside the repository): the journal names its files from its root, so a command of the setup
// run on another folder would read them wrong. Null where it is the same folder, or none is open.
export function otherRoot(target, known) {
  if (!known?.root || realFolder(known.root) === realFolder(target)) return null;
  return spelledFrom(target, known.root);
}

// The journal open for a folder, read, or null.
export function openSetup(root) {
  const file = journalOf(root);
  return file && existsSync(file) ? { file, ...readJournal(file) } : null;
}
