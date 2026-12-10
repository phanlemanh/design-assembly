// The pictures a builder keeps of a built screen (spec 0034, mechanism 1). The review's flag
// --keep-shots draws the screen at the widest width the repository declares, light, in every state
// the application's screen list reaches, for the newest list of the screen that waits for the
// owner's verdict and does not only declare the eyes; and keeps the pictures in the folder git
// shares between every worktree of the copy, `<git-common-dir>/design-assembly/shots/<list id>/`,
// one `<state>.png` each, beside `taken.json`: the commit they were drawn at, whether the tree held
// changes not committed, the screen's file, and the hash of the bytes of that file and of each file
// a choice names in `where`. Git never tracks that folder, so nothing of it reaches the repository.
// The decision sheet reads it back for each list that waits (spec 0034, mechanism 9).
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { pid } from "node:process";

import { chosenItem, readWaiting } from "../templates/tools/design-assembly/waiting.mjs";
import { nameIn, Refusal } from "./command.mjs";
import { lookedAt } from "./review-eyes.mjs";
import { screenOf } from "./review-pack.mjs";

// Where the pictures are kept, under the folder git shares, and the file that says when.
export const KEPT_FOLDER = "design-assembly/shots";
export const TAKEN = "taken.json";
const PICTURE = /\.png$/;

// The folder of kept pictures of the copy the repository is in, or null where git keeps none.
export function sharedShots(root) {
  const ran = spawnSync("git", ["-C", root, "rev-parse", "--git-common-dir"], {
    encoding: "utf8",
  });
  const common = ran.status === 0 ? ran.stdout.trim() : "";
  return common === "" ? null : path.join(path.resolve(root, common), KEPT_FOLDER);
}

// The pictures kept in a folder, by name, sorted; none where there is no such folder.
export function picturesIn(folder) {
  if (folder === null || !existsSync(folder) || !statSync(folder).isDirectory()) return [];
  return readdirSync(folder)
    .filter((name) => PICTURE.test(name))
    .sort();
}

// Whether a list only declares the eyes a review handed the pictures to (spec 0032): every choice
// of it of the kind other, resting on the row of a plug at a socket, as eyeDeclarations writes it.
export const onlyEyes = (list) =>
  (list.choices ?? []).length > 0 &&
  list.choices.every(
    (entry) => entry.kind === "other" && /^decision:plug-[a-z0-9-]+$/.test(String(entry.basis)),
  );

const numberOf = (id) => Number(/-(\d+)$/.exec(id)?.[1] ?? 0);

// The list the pictures of a screen are kept for: the newest of the screen with no verdict that
// does not only declare the eyes. Refused where there is none: the list is declared first.
export function keptListOf(target, screen) {
  screenOf(target, screen);
  const lists = (readWaiting(target)?.chosen ?? []).filter(
    (list) => list.item === chosenItem(screen) && !list.verdict,
  );
  const own = lists.filter((list) => !onlyEyes(list));
  if (own.length === 0) {
    throw new Refusal(
      `${screen} has no list of what its builder chose alone that waits for the owner's verdict${lists.length > 0 ? ", only a list that declares the eyes" : ""}: declare the list first, with decide --chosen --screen ${screen} --choice JSON (a list with no choice is allowed), then keep the pictures. Nothing was drawn`,
      "no-list",
    );
  }
  return own.reduce((newest, list) => (numberOf(list.id) > numberOf(newest.id) ? list : newest));
}

// The file a `where` names, without its line: FILE:LINE, FILE:LINE-LINE or FILE.
const fileOfWhere = (where) => String(where).replace(/:\d+(?:[-:]\d+)*$/, "");
// The hash of the bytes of a file of the repository; none for a file outside it or not there.
const hashOf = (root, file) => {
  const inside = path.resolve(root);
  const full = path.resolve(inside, file);
  if (!full.startsWith(`${inside}${path.sep}`)) return null;
  return existsSync(full) && statSync(full).isFile()
    ? createHash("sha256").update(readFileSync(full)).digest("hex")
    : null;
};

// The mark of a list as it was declared: its id, its screen, its day and what each choice says.
// Two worktrees of one copy number their lists apart, so two lists may share an id and the shared
// folder; the mark tells whose pictures the folder holds. The verdict's marks are not in it.
export function listMark(list) {
  const declared = {
    id: list.id,
    item: list.item,
    chosen_on: list.chosen_on ?? null,
    choices: (list.choices ?? []).map(({ kind, what, where, basis }) => ({
      kind,
      what,
      where,
      basis,
    })),
  };
  return createHash("sha256").update(JSON.stringify(declared)).digest("hex");
}

// Whether the pictures of a folder were kept for another list with the same id: taken.json bears
// a mark that is not the list's. A taken.json with no mark is taken as the list's.
export const keptForAnother = (taken, list) =>
  typeof taken?.list_mark === "string" && taken.list_mark !== listMark(list);

// The taken.json of a folder, or null where it is missing or cannot be read.
export function readTaken(folder) {
  if (folder === null) return null;
  try {
    return JSON.parse(readFileSync(path.join(folder, TAKEN), "utf8"));
  } catch {
    return null;
  }
}

// What taken.json says of the moment: the commit, whether the tree was clean, the screen's file
// (null where the screen list names none) and the hash of each file there is, by its path.
function takenOf(target, { list, screen, width }) {
  const files = [
    ...(screen.file ? [screen.file] : []),
    ...(list.choices ?? []).map((entry) => fileOfWhere(entry.where)),
  ];
  const hashes = {};
  for (const file of new Set(files)) {
    const hash = hashOf(target, file);
    if (hash !== null) hashes[file] = hash;
  }
  return {
    list: list.id,
    list_mark: listMark(list),
    screen: screen.id,
    width,
    ...lookedAt(target),
    screen_file: screen.file ?? null,
    hashes,
  };
}

// Keeps the pictures of a review for the list: the light ones at the widest width, one a state,
// in place of what the folder held. They are written beside it first; the folder kept before is
// moved aside, the new one put in its place, and the old one removed only then, so a write or a
// move that fails leaves the pictures kept before. A folder holding the pictures of another list
// with the same id (another worktree of the copy numbered its own list the same) is not written
// over, nor is a folder when the review drew no picture at all. Gives what was kept and the states
// the review drew no picture of, or why nothing was kept; then nothing more is written there.
export function keepShots(target, { list, screen, widths, shots, pictures }) {
  const width = Math.max(...widths);
  const shared = sharedShots(target);
  const folder = shared === null ? null : path.join(shared, list.id);
  const kept = shots.filter((shot) => shot.width === width && shot.theme === "light");
  const said = { list: list.id, folder: folder === null ? null : nameIn(target, folder) };
  if (folder === null) {
    return {
      ...said,
      problem: `the repository is not in git, so there is no shared folder (${KEPT_FOLDER}) to keep the pictures in; the verdict on ${list.id} goes in words`,
    };
  }
  if (keptForAnother(readTaken(folder), list)) {
    return {
      ...said,
      problem: `the shared folder ${said.folder} holds the pictures of another list with the id ${list.id}, kept in another worktree of the copy; they are not written over, and the verdict on ${list.id} goes in words`,
    };
  }
  const missing = kept
    .filter((shot) => !pictures.find((picture) => picture.file === shot.file)?.bytes)
    .map((shot) => shot.state);
  if (missing.length === kept.length) {
    return {
      ...said,
      problem: `the review drew no picture of ${list.id}'s screen at ${width}px in the light theme, so nothing was kept${picturesIn(folder).length > 0 ? " and the pictures kept before stay" : ""}; the verdict on ${list.id} goes in words`,
    };
  }
  const taken = takenOf(target, { list, screen, width });
  const writing = `${folder}.writing-${pid}`;
  const aside = `${folder}.before-${pid}`;
  let moved = false;
  try {
    rmSync(writing, { recursive: true, force: true });
    mkdirSync(writing, { recursive: true });
    for (const shot of kept) {
      const bytes = pictures.find((picture) => picture.file === shot.file)?.bytes;
      if (bytes) writeFileSync(path.join(writing, `${shot.state}.png`), bytes);
    }
    writeFileSync(path.join(writing, TAKEN), `${JSON.stringify(taken, null, 2)}\n`);
    rmSync(aside, { recursive: true, force: true });
    if (existsSync(folder)) {
      renameSync(folder, aside);
      moved = true;
    }
    renameSync(writing, folder);
    moved = false;
  } catch (error) {
    try {
      if (moved && !existsSync(folder)) renameSync(aside, folder);
      rmSync(writing, { recursive: true, force: true });
    } catch {
      // Nothing was written beside the folder where the path to it is blocked.
    }
    return {
      ...said,
      problem: `the shared folder of the pictures, ${said.folder}, cannot be written (${error.code ?? error.message}); the verdict on ${list.id} goes in words`,
    };
  }
  // The pictures are in place: the folder moved aside goes, and if it cannot, it only lingers.
  rmSync(aside, { recursive: true, force: true, maxRetries: 2 });
  return {
    ...said,
    files: picturesIn(folder).map((name) => `${list.id}/${name}`),
    missing,
    taken,
  };
}

// The lines the review says of the pictures it kept, or of why it could not.
export const keptLines = (kept) =>
  kept.problem
    ? [`pictures not kept: ${kept.problem}`]
    : [
        `pictures kept for the list ${kept.list}, for the owner's verdict: ${kept.files.length} in ${kept.folder} (${kept.files.map((file) => path.basename(file)).join(", ")})`,
        ...((kept.missing ?? []).length > 0
          ? [`no picture kept of ${kept.missing.join(", ")}: the review drew none of it`]
          : []),
      ];

// The files of taken.json whose bytes are not those of today, or null where it holds no hash of
// the screen's file: then nobody can tell whether the pictures are still the screen.
function changedSince(root, taken) {
  const hashes = taken?.hashes ?? {};
  if (!taken?.screen_file || !Object.hasOwn(hashes, taken.screen_file)) return null;
  return Object.keys(hashes).filter((file) => hashOf(root, file) !== hashes[file]);
}

// The pictures of one list that waits, as the decision sheet says them: its folder, the commit,
// and the files changed since; or why there are none.
function waitingPictures(root, shared, list) {
  if (onlyEyes(list)) {
    return { folder: null, why: "it only declares the eyes, and carries no pictures" };
  }
  if (shared === null) {
    return { folder: null, why: "the repository is not in git, so no folder keeps pictures" };
  }
  const folder = path.join(shared, list.id);
  const files = picturesIn(folder);
  if (files.length === 0) {
    return {
      folder: null,
      why: `review ${list.item.slice(chosenItem("").length)} --keep-shots kept none for it in this copy`,
    };
  }
  const taken = readTaken(folder);
  if (keptForAnother(taken, list)) {
    return {
      folder: null,
      why: `the pictures in ${nameIn(root, folder)} were kept for another list with the id ${list.id}, in another worktree of the copy`,
    };
  }
  return {
    folder: nameIn(root, folder),
    files,
    commit: taken?.commit ?? null,
    clean: taken?.clean ?? null,
    changed: changedSince(root, taken),
  };
}

// The pictures of each list of what was chosen alone that waits for the owner's verdict, by id.
export function waitingShots(root, lists) {
  const open = lists.filter((list) => !list.verdict);
  if (open.length === 0) return {};
  const shared = sharedShots(root);
  return Object.fromEntries(open.map((list) => [list.id, waitingPictures(root, shared, list)]));
}

// The line of the decision sheet for the pictures of a list that waits.
export function waitingLine(kept) {
  if (kept.folder === null) {
    return `      no pictures: ${kept.why}; a row from your words would go in words alone`;
  }
  const at = kept.commit
    ? `drawn at ${kept.commit.slice(0, 12)}${kept.clean === false ? " with changes not committed" : ""}`
    : "drawn where git kept no commit";
  const stale =
    kept.changed === null
      ? "cannot tell whether they still show the screen: they hold no hash of the screen's file"
      : kept.changed.length > 0
        ? `changed since: ${kept.changed.join(", ")}`
        : "the screen's file and the files the choices name are as they were";
  return `      pictures: ${kept.folder} (${kept.files.join(", ")}), ${at}; ${stale}; they go with your words where a row is written`;
}
