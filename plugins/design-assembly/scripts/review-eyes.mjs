// The eyes of a review (spec 0032, principle P3): every plug from outside the owner chose at a
// socket a builder meets whose file names it an eye there, handed the pictures of a built screen;
// each says whether it looked, and when it did not, why, with a fixed code and a sentence. The
// review then gives, for each eye chosen, the one call of the decision sheet that declares it on
// the screen's list, looked or not, resting on the row of the plug; and names the commit it looked
// at, and whether the tree held changes not committed. Nothing here writes.
import { spawnSync } from "node:child_process";

import { BUILDER_SOCKETS } from "../templates/tools/design-assembly/owner-calls.mjs";
import { fallbackOf, NO_SESSION, PRESENT, readCapabilities, socketsOf } from "./capabilities.mjs";
import { callOf, rolesOf } from "./plug-file.mjs";

// The design review socket, whose eyes were the only ones before plugs said their roles: when the
// owner chose nothing there, every eye the board names for it is handed the pictures, as before.
export const REVIEW_SOCKET = "design-review";
// Why an eye chosen did not look, as a machine reads it.
export const LACKS_SKILL = "session-lacks-skill";
export const NO_FINDINGS = "no-findings";

const list = (value) => (Array.isArray(value) ? value : []);
const isEye = (plug, socket) => plug?.kind === "skill" && rolesOf(plug, socket).includes("eye");

// The eyes the board names for the design review socket: each skill whose file makes it an eye
// there, with the names a session lists it under.
export function eyesOf({ plugs } = readCapabilities()) {
  return plugs
    .filter((plug) => list(plug.sockets).includes(REVIEW_SOCKET) && isEye(plug, REVIEW_SOCKET))
    .map((plug) => ({ id: plug.id, names: [...list(plug.names)] }));
}

// One eye the owner chose at a socket, with what the review and the loop call it by; one the
// session listed does not hold carries its reason and its sentence.
function chosenEye(file, socket, lacking) {
  const call = callOf(file);
  return {
    id: file.id,
    names: [...list(file.names)],
    socket: socket.id,
    row: `decision:plug-${socket.id}`,
    call,
    ...(lacking
      ? {
          looked: false,
          reason: LACKS_SKILL,
          says: `${file.id} did not look: the session has not the skill ${call}, so at the ${socket.name} socket the review's own measures stand alone`,
        }
      : {}),
  };
}

// The eyes this review hands the pictures to, once the owner's choices are read: each eye chosen
// at a socket a builder meets, in the order of the sockets; at the design review socket, where the
// owner chose nothing, every eye the board names for it, and where the owner chose the plugin's
// own plug, none from outside. `skills` are the names of the session's skills, or null when the
// call did not list them; an eye chosen that a listed session lacks is listed with its reason, and
// at the design review socket the line that says the review's run works alone.
export function eyeChoice(root, skills = null, caps = readCapabilities()) {
  const session = skills === null ? NO_SESSION : { ...NO_SESSION, skills };
  const sockets = socketsOf(root, caps, undefined, session);
  const review = sockets.find((socket) => socket.id === REVIEW_SOCKET) ?? null;
  const eyes = sockets.flatMap((socket) => {
    if (!Object.hasOwn(BUILDER_SOCKETS, socket.id)) return [];
    if (socket.id === REVIEW_SOCKET && socket.chosen === null) return eyesOf(caps);
    const file = caps.plugs.find((plug) => plug.id === socket.chosen?.plug);
    if (!isEye(file, socket.id)) return [];
    const lacking = skills !== null && !PRESENT.includes(socket.chosen.state);
    return [chosenEye(file, socket, lacking)];
  });
  const lacking = skills !== null && review?.chosen && !PRESENT.includes(review.chosen.state);
  return {
    eyes,
    chosen: review?.chosen ?? null,
    falling_back: lacking ? fallbackOf(review) : null,
  };
}

// Whether a findings file names this eye: by one of its names, or by the name a session calls it.
export const namesEye = (eye, named) => [...list(eye.names), eye.call].includes(named);

// The eyes as the answer says them once the findings are read: an eye the owner chose that gave
// findings looked, with how many and how many went to the waiting list; one handed the pictures
// that gave none did not look, and says so; an eye of the board nobody chose is as before.
export function eyesAfter(eyes, reads, findings, harvest) {
  return eyes.map((eye) => {
    if (eye.socket === undefined || eye.reason === LACKS_SKILL) return eye;
    const read = reads.find((each) => namesEye(eye, each.eye));
    if (!read) {
      return {
        ...eye,
        looked: false,
        reason: NO_FINDINGS,
        says: `${eye.id} did not look: it was handed the pictures and the pack and gave no findings back; run the review again with --findings FILE for it`,
      };
    }
    const own = new Set(
      findings.filter((finding) => finding.by === read.eye).map((finding) => finding.number),
    );
    const queued = harvest.filter(
      (entry) => own.has(entry.finding) && entry.group === "question" && entry.queued?.file,
    ).length;
    return { ...eye, looked: true, findings: read.findings.length, queued };
  });
}

// The commit the pictures were drawn from, and whether the tree held changes not committed then;
// a folder git does not keep has neither.
export function lookedAt(root) {
  const git = (...args) => spawnSync("git", ["-C", root, ...args], { encoding: "utf8" });
  const head = git("rev-parse", "--verify", "--quiet", "HEAD");
  if (head.status !== 0) return { commit: null, clean: null };
  const status = git("status", "--porcelain", "--untracked-files=all");
  return { commit: head.stdout.trim(), clean: status.status === 0 && status.stdout.trim() === "" };
}

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

// What the pictures were, for the list: the screen at its commit, and whether the tree was clean.
function whereOf(screen, at) {
  if (!at?.commit) return `the pictures of the screen ${screen}, drawn where git keeps no commit`;
  const dirty = at.clean === false ? ", with changes not committed" : "";
  return `the pictures of the screen ${screen} at ${at.commit.slice(0, 12)}${dirty}`;
}

// For each eye the owner chose, the call of the decision sheet that declares it on the screen's
// list, as arguments: looked, with what it found and where its questions went, or why not. Each
// rests on the row of the plug, as the gate asks; the same call run twice writes one list.
export function eyeDeclarations({ screen, eyes, looked_at: at }) {
  return eyes
    .filter((eye) => eye.socket !== undefined)
    .map((eye) => {
      const what = eye.looked
        ? `${eye.id} looked at the pictures and the pack: ${plural(eye.findings, "finding", "findings")}, ${eye.queued ?? 0} of them put on the waiting list`
        : eye.says;
      const choice = { kind: "other", what, where: whereOf(screen, at), basis: eye.row };
      return {
        eye: eye.id,
        socket: eye.socket,
        args: ["--chosen", "--screen", screen, "--choice", JSON.stringify(choice)],
      };
    });
}
