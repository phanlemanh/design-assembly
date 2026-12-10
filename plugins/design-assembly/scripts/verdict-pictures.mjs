// The pictures a row from the owner's verdict carries (spec 0034, mechanisms 2 to 8 and 10). Each
// row from a verdict has two roles of pictures: to avoid, the pictures of the list whose verdict
// wrote it, for the choices the words changed; to follow, the pictures of the first list of the
// same screen the owner took after it, for what that list chose. A row of praise has its own
// list's pictures to follow, for the choices praised. The pictures a row uses live in the
// committed folder design/shots/<list id>/, copied there at the verdict from the folder git shares
// (kept-shots.mjs); only those, and only for a screen of the same kind as the screen judged.
import { copyFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";

import { readLedger } from "../templates/tools/design-assembly/ledger.mjs";
import { ledgerText } from "../templates/tools/design-assembly/screen-fragments.mjs";
import {
  readScreenLedger,
  readStructure,
} from "../templates/tools/design-assembly/screen-ledger.mjs";
import {
  chosenItem,
  questionFile,
  readWaiting,
} from "../templates/tools/design-assembly/waiting.mjs";
import { Refusal } from "./command.mjs";
import {
  keptForAnother,
  onlyEyes,
  picturesIn,
  readTaken,
  sharedShots,
  TAKEN,
} from "./kept-shots.mjs";
import { verdictRows } from "./verdict.mjs";

// The committed folder of the pictures rows use.
export const SHOTS = "design/shots";
const NAMED = /design\/shots\/[^\s,;:()«»"'`]+?\.png/g;

const screenOf = (list) => list.item.slice(chosenItem("").length);
const numberOf = (id) => Number(/-(\d+)$/.exec(id)?.[1] ?? 0);
const later = (one, other) =>
  one.on > other.on || (one.on === other.on && numberOf(one.id) > numberOf(other.id));

// The first list of the same screen the owner took after a list's verdict, or null: by the day of
// the verdict, and on one day by the list's number. A list that only declares the eyes is none.
function takenAfter(list, lists) {
  const next = lists.filter(
    (other) =>
      other.item === list.item &&
      other.verdict === "taken" &&
      !onlyEyes(other) &&
      later(other, list),
  );
  return next.reduce(
    (first, other) => (first === null || later(first, other) ? other : first),
    null,
  );
}

// What a picture shows of the choices of its list: the `what` of each choice with that mark.
function partOf(list, mark, none) {
  const said = (list.choices ?? [])
    .filter((entry) => entry.verdict === mark)
    .map((entry) => entry.what);
  return said.length > 0 ? said.join("; ") : none;
}

// The lists whose pictures a row uses, each with its role and its part.
export function rolesOf(row, lists) {
  const own = lists.find((list) => list.id === row.list);
  if (!own) return [];
  if (row.kept !== undefined) return [{ role: "follow", list: own.id, part: row.kept }];
  const next = takenAfter(own, lists);
  return [
    {
      role: "avoid",
      list: own.id,
      part: partOf(own, "changed", "the screen as a whole: the reading names no choice it changes"),
    },
    ...(next
      ? [{ role: "follow", list: next.id, part: partOf(next, "agreed", "the screen as taken") }]
      : []),
  ];
}

// Every list whose pictures a row of the repository uses.
export const usedLists = (rows, lists) =>
  new Set(rows.flatMap((row) => rolesOf(row, lists).map((one) => one.list)));

// The rows from verdicts of the repository as it stands, with the lists they come from.
export function standing(root) {
  const lists = readWaiting(root)?.chosen ?? [];
  const rows = verdictRows(root, {
    ledgerRows: readLedger(root) ?? [],
    structureRows: readStructure(root)?.rows ?? [],
    lists,
  });
  return { rows, lists };
}

// The screens of the ledger of screens, by id; none where there is no ledger.
function screensOf(root) {
  const text = ledgerText(root);
  if (text === null) return {};
  return Object.fromEntries(
    readScreenLedger(text).screens.map((screen) => [String(screen.id), screen]),
  );
}
// The kind of each screen of the ledger of screens, by id.
const kindsOf = (screens) =>
  Object.fromEntries(Object.entries(screens).map(([id, screen]) => [id, screen.family ?? null]));

// The picture of a list's screen as it opens: its first state, as the review draws it first
// (review-shots.mjs, statesOf); where the folder has none of it, its first picture.
function openingOf(root, list, screens) {
  const names = picturesIn(path.join(root, SHOTS, list.id));
  const [opens = "ready"] = screens[screenOf(list)]?.states ?? [];
  const name = names.find((one) => one === `${opens}.png`) ?? names[0];
  return name ? `${SHOTS}/${list.id}/${name}` : null;
}

// The pictures of one row, as a brief and a review pack give them: to avoid and to follow, each a
// file of design/shots/ with its part, and `open`, the picture of each list's screen as it opens,
// to avoid and to follow alike, the ones a builder opens before building; or words saying there
// are none. The picture trial of item 29.4 found a builder handed every state of each list opened
// the picture to follow and none to avoid.
function picturesOfRow(root, row, lists, screens) {
  const roles = rolesOf(row, lists);
  const shots = { avoid: [], follow: [], open: [] };
  for (const { role, list, part } of roles) {
    for (const name of picturesIn(path.join(root, SHOTS, list))) {
      shots[role].push({ file: `${SHOTS}/${list}/${name}`, part });
    }
    const opening = openingOf(
      root,
      lists.find((one) => one.id === list),
      screens,
    );
    if (opening && !shots.open.includes(opening)) shots.open.push(opening);
  }
  if (shots.avoid.length + shots.follow.length > 0) return shots;
  const named = roles.map((one) => one.list).join(" and ") || row.list;
  return `no pictures: ${SHOTS}/ holds none of ${named}, so the row goes in words`;
}

// The rows from verdicts a screen meets, each with its pictures: only where the screen is of the
// same kind as the screen judged, by the `family` of the ledger of screens. `rows` are the rows
// as the brief reads them (fromVerdicts). None where the screen's kind is empty.
export function rowPictures(root, rows, screen) {
  let lists;
  try {
    lists = readWaiting(root)?.chosen ?? [];
  } catch {
    return [];
  }
  const screens = screensOf(root);
  const kinds = kindsOf(screens);
  const kind = kinds[screen] ?? null;
  if (kind === null) return [];
  return rows.flatMap((row) => {
    const list = lists.find((one) => one.id === row.list);
    if (!list || kinds[screenOf(list)] !== kind) return [];
    return [{ row, pictures: picturesOfRow(root, row, lists, screens) }];
  });
}

// The files of the pictures of a row, of both roles; none where it has none.
export const filesOf = (pictures) =>
  typeof pictures === "string"
    ? []
    : [...pictures.avoid, ...pictures.follow].map((one) => one.file);

// The lines that print a row's pictures under it.
export function pictureLines(pictures, indent) {
  if (pictures === undefined) return [];
  if (typeof pictures === "string") return [`${indent}${pictures}`];
  return [
    ...(pictures.open?.length > 0
      ? [`${indent}open before you build: ${pictures.open.join(", ")}`]
      : []),
    ...["follow", "avoid"].flatMap((role) =>
      pictures[role].map((shot) => `${indent}${role}: ${shot.file}, for ${shot.part}`),
    ),
  ];
}

// Why a list declared refuses a reading of a row with pictures that names none of them, or names
// a picture that is not the row's (spec 0034, mechanism 6); null where every reading holds.
export function readingPicturesProblem(root, list, rows) {
  const screen = screenOf(list);
  const pictured = rowPictures(root, rows, screen);
  for (const [index, entry] of (list.choices ?? []).entries()) {
    if (entry.kind !== "reading") continue;
    const found = pictured.find((one) => one.row.where === entry.where);
    const files = found ? filesOf(found.pictures) : [];
    if (files.length === 0) continue;
    const named = [...String(entry.what).matchAll(NAMED)].map((match) => match[0]);
    const stranger = named.find((file) => !files.includes(file));
    if (named.length === 0 || stranger) {
      return `--choice ${index + 1}: ${entry.where} carries pictures, and a reading names in what the picture it followed: ${stranger ? `${stranger} is not one of them; ` : ""}name one of ${files.join(", ")}`;
    }
  }
  return null;
}

// Refuses, before anything is written, a list whose reading of a row with pictures names none.
export function holdReadings(root, list, rows) {
  const problem = readingPicturesProblem(root, list, rows);
  if (problem) throw new Refusal(`${problem}. Nothing was written`);
}

// What the verdicts of a call, once written, do with the pictures: the pictures of each list
// judged that a row now uses are copied from the shared folder into design/shots/<list id>/, with
// taken.json, in place of what that folder held; the shared folder of every list judged is
// emptied; and the pictures of design/shots/ that a row used before the call and none uses now are
// taken out of the tree. A shared folder whose taken.json bears the mark of another list with the
// same id (kept-shots.mjs) is that list's: it is neither copied nor emptied. `shotsBefore` is the
// set of lists rows used before the call. Gives the lines of the files, as writeFiles says them,
// and what changed in each. Nothing is done on a dry run.
export function picturesAtVerdict(root, { verdicts = [], shotsBefore = [] }, dryRun) {
  const done = { lines: [], changes: {} };
  if (dryRun || verdicts.length === 0) return done;
  const { rows, lists } = standing(root);
  const used = usedLists(rows, lists);
  const shared = sharedShots(root);
  const say = (change, file, what) => {
    done.lines.push(`${change.padEnd(9)} ${file}`);
    done.changes[file] = [what];
  };
  for (const { id } of verdicts) {
    const list = lists.find((one) => one.id === id);
    const from = shared === null ? null : path.join(shared, id);
    if (list && keptForAnother(readTaken(from), list)) continue;
    if (list && used.has(id) && !onlyEyes(list) && picturesIn(from).length > 0) {
      const into = path.join(root, SHOTS, id);
      mkdirSync(into, { recursive: true });
      const coming = new Set(picturesIn(from));
      for (const name of picturesIn(into).filter((one) => !coming.has(one))) {
        rmSync(path.join(into, name));
        say("deleted", `${SHOTS}/${id}/${name}`, `the pictures kept for ${id} hold no ${name}`);
      }
      for (const name of [...picturesIn(from), TAKEN]) {
        if (!existsSync(path.join(from, name))) continue;
        const file = `${SHOTS}/${id}/${name}`;
        const was = existsSync(path.join(root, file));
        copyFileSync(path.join(from, name), path.join(root, file));
        say(was ? "update" : "create", file, `kept at the build for ${id}, which a row uses`);
      }
    }
    if (from !== null) rmSync(from, { recursive: true, force: true });
  }
  for (const id of shotsBefore.filter((one) => !used.has(one))) {
    const folder = path.join(root, SHOTS, id);
    for (const name of [...picturesIn(folder), TAKEN]) {
      if (!existsSync(path.join(folder, name))) continue;
      rmSync(path.join(folder, name));
      say(
        "deleted",
        `${SHOTS}/${id}/${name}`,
        `no row uses the pictures of ${id} any more; git's history keeps them`,
      );
    }
    rmSync(folder, { recursive: true, force: true });
  }
  return done;
}

// The note decide gives a list judged with a row whose pictures are not in the shared folder: the
// row goes in words (another machine, another copy, or a folder emptied).
// `list` may be the short form of a list a call moved (its id and verdict): the list as declared
// is read from the waiting list, for its mark.
export function noPicturesNote(root, list) {
  const shared = sharedShots(root);
  const folder = shared === null ? null : path.join(shared, list.id);
  const declared = (readWaiting(root)?.chosen ?? []).find((one) => one.id === list.id);
  if (declared && keptForAnother(readTaken(folder), declared)) {
    return {
      file: questionFile(list.id),
      said: `${list.id}: the pictures in the shared folder were kept for another list with the same id, in another worktree of the copy, so its row goes in words alone and they are left there`,
    };
  }
  if (picturesIn(folder).length > 0) return null;
  return {
    file: questionFile(list.id),
    said: `${list.id}: no pictures in the shared folder${shared === null ? " (the repository is not in git)" : ""}, so its row goes in words alone`,
  };
}

// The lists rows use as the repository stands before a call, where their pictures are in
// design/shots/: the ones a replaced row may leave unused.
export function shotsBeforeOf(root) {
  try {
    const { rows, lists } = standing(root);
    return [...usedLists(rows, lists)].filter(
      (id) => picturesIn(path.join(root, SHOTS, id)).length > 0,
    );
  } catch {
    return [];
  }
}
