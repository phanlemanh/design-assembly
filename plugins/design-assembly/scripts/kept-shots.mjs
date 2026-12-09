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
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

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
const hashOf = (root, file) => {
  const full = path.join(root, file);
  return existsSync(full) && statSync(full).isFile()
    ? createHash("sha256").update(readFileSync(full)).digest("hex")
    : null;
};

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
    screen: screen.id,
    width,
    ...lookedAt(target),
    screen_file: screen.file ?? null,
    hashes,
  };
}

// Keeps the pictures of a review for the list: the light ones at the widest width, one a state,
// written over what the folder held. Gives what was kept, or why the shared folder could not be
// written; then nothing more is written there.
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
  const taken = takenOf(target, { list, screen, width });
  try {
    mkdirSync(folder, { recursive: true });
    for (const name of [...picturesIn(folder), TAKEN])
      rmSync(path.join(folder, name), { force: true });
    for (const shot of kept) {
      const bytes = pictures.find((picture) => picture.file === shot.file)?.bytes;
      if (bytes) writeFileSync(path.join(folder, `${shot.state}.png`), bytes);
    }
    writeFileSync(path.join(folder, TAKEN), `${JSON.stringify(taken, null, 2)}\n`);
  } catch (error) {
    return {
      ...said,
      problem: `the shared folder of the pictures, ${said.folder}, cannot be written (${error.code ?? error.message}); the verdict on ${list.id} goes in words`,
    };
  }
  return { ...said, files: picturesIn(folder).map((name) => `${list.id}/${name}`), taken };
}

// The lines the review says of the pictures it kept, or of why it could not.
export const keptLines = (kept) =>
  kept.problem
    ? [`pictures not kept: ${kept.problem}`]
    : [
        `pictures kept for the list ${kept.list}, for the owner's verdict: ${kept.files.length} in ${kept.folder} (${kept.files.map((file) => path.basename(file)).join(", ")})`,
      ];

// The files of taken.json whose bytes are not those of today, or null where it holds no hash of
// the screen's file: then nobody can tell whether the pictures are still the screen.
function changedSince(root, taken) {
  const hashes = taken?.hashes ?? {};
  if (!taken?.screen_file || !Object.hasOwn(hashes, taken.screen_file)) return null;
  return Object.keys(hashes).filter((file) => hashOf(root, file) !== hashes[file]);
}

// The taken.json of a folder, or null where it is missing or cannot be read.
function readTaken(folder) {
  try {
    return JSON.parse(readFileSync(path.join(folder, TAKEN), "utf8"));
  } catch {
    return null;
  }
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
