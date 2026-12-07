// decide --owner-key FILE --by NAME: the owner turns on the signed layer of a repository (spec 0031,
// mechanism 3), or changes its keys. It writes design/owner-keys, the allowed_signers of OpenSSH whose
// first line holds the code of the repository, drawn once, and design/owner-keys.sig, a signature of
// those bytes: the first time by the key it writes, after that by a key the file holds on the main
// branch. It writes on a branch that carries no answer, and nothing where it cannot sign. An agent
// never runs it: the keys are the owner's, and the branch that writes them is merged by the owner.
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { ANSWERS_FOLDER } from "../templates/tools/design-assembly/answers.mjs";
import { branchBase, ownerKeysOnMain } from "../templates/tools/design-assembly/owner-calls.mjs";
import {
  asksTouch,
  fingerprintOf,
  keyLine,
  KEYS_SPACE,
  kindOf,
  NAME_PROBLEM,
  OWNER_KEYS,
  OWNER_KEYS_SIG,
  readOwnerKeys,
  readPublicKey,
  signText,
} from "../templates/tools/design-assembly/signatures.mjs";
import { namedMain } from "./brief-branch.mjs";
import { Refusal } from "./command.mjs";

// The machine's advice, said each time a key is written (spec 0031, M3).
export const ADVICE =
  "advice: keep a key of its own for the answers, a security key that asks for a touch (ssh-keygen -t ed25519-sk), and never the key that pushes code: a key that asks for no touch signs for any process of this machine, an agent too; and read the answers decide prints before you touch the key";

// The files of answers this branch adds or changes against the main branch, committed or not; on a
// repository git cannot compare, every file of answers on disk.
function answersCarried(root) {
  const found = branchBase(root, { main: namedMain(root), fetch: false });
  if (found === null || found.unborn || found.problem) {
    const folder = path.join(root, ANSWERS_FOLDER);
    return existsSync(folder) && statSync(folder).isDirectory() ? [ANSWERS_FOLDER] : [];
  }
  const changed = found.git("diff", "--name-only", "-z", found.base, "--", `${ANSWERS_FOLDER}/`);
  const untracked = found.git(
    "ls-files",
    "--others",
    "--exclude-standard",
    "-z",
    "--",
    `${ANSWERS_FOLDER}/`,
  );
  return [
    ...new Set([...(changed.stdout ?? "").split("\0"), ...(untracked.stdout ?? "").split("\0")]),
  ].filter(Boolean);
}

// The keys this call writes, signed: { files, written, signer, first }. Throws a Refusal where
// they cannot be written.
export function ownerKeyCall(root, { file, by, dryRun }) {
  const named = path.resolve(file);
  if (!existsSync(named) || !statSync(named).isFile()) {
    throw new Refusal(`--owner-key ${file} is not a file. Nothing was written`);
  }
  const key = readPublicKey(readFileSync(named, "utf8"));
  if (!key) {
    throw new Refusal(
      `--owner-key ${file} is not the public key of an SSH key ("<type> <key>"): give the .pub file of the key. Nothing was written`,
    );
  }
  if (NAME_PROBLEM.test(by)) {
    throw new Refusal(
      `--by ${by}: a name in ${OWNER_KEYS} holds no quote, backslash, comma, *, ? or !. Nothing was written`,
    );
  }
  const carried = answersCarried(root);
  if (carried.length > 0) {
    throw new Refusal(
      `this branch carries answers (${carried.join(", ")}): the owner's keys are written on a branch that carries none, from the main branch, and merged before the next answer. Nothing was written`,
    );
  }
  const keys = ownerKeysOnMain(root);
  const person = { name: by, ...key };
  const current = keys.disk ?? keys.main;
  if (current === null) {
    // The first keys: a code of the repository drawn once, signed by the key they hold.
    const text = `# design-assembly repo ${randomBytes(16).toString("hex")}\n${keyLine(person)}\n`;
    return written(
      text,
      { people: [{ ...person, file: named }], keysText: text, first: true, person },
      dryRun,
    );
  }
  const read = readOwnerKeys(current);
  if (read.problems.length > 0) {
    throw new Refusal(
      `${OWNER_KEYS} cannot be read: ${read.problems.join("; ")}. Nothing was written`,
    );
  }
  // The person's key, in place of the one they had, or added last.
  const at = read.people.findIndex((one) => one.name === by);
  const people = read.people.filter((one, index) => one.name !== by || index === at);
  if (at === -1) people.push(person);
  else people[people.findIndex((one) => one.name === by)] = person;
  const text = `# design-assembly repo ${read.code}\n${people.map(keyLine).join("\n")}\n`;
  if (text === current) {
    return { files: {}, written: person, signer: null, first: false, unchanged: true };
  }
  // A change: signed by a key the main branch holds, the person named first; keys first written on
  // this very branch are signed by a key of their own, as the first keys are.
  const signers = readOwnerKeys(keys.main ?? text).people;
  const ordered = [
    ...signers.filter((one) => one.name === by),
    ...signers.filter((one) => one.name !== by),
  ];
  return written(
    text,
    {
      people: keys.main === null ? [{ ...person, file: named }, ...ordered] : ordered,
      keysText: keys.main ?? text,
      first: keys.main === null,
      person,
    },
    dryRun,
  );
}

function written(text, { people, keysText, first, person }, dryRun) {
  if (dryRun) {
    return {
      files: { [OWNER_KEYS]: text, [OWNER_KEYS_SIG]: "(signed when it is written)\n" },
      written: person,
      signer: null,
      first,
    };
  }
  const signed = signText({
    text,
    namespace: KEYS_SPACE,
    people,
    keysText,
    what: OWNER_KEYS,
  });
  return {
    files: { [OWNER_KEYS]: text, [OWNER_KEYS_SIG]: signed.signature },
    written: person,
    signer: signed.person.name,
    first,
  };
}

// What the call says to a person.
export function ownerKeyReport(made, lines, dryRun) {
  const { written: person } = made;
  const said = `${person.name}, ${kindOf(person.type)} ${fingerprintOf(person.key)}`;
  if (made.unchanged) {
    return `${OWNER_KEYS} already holds ${said}: nothing was written\n`;
  }
  const touch = asksTouch(person.type)
    ? "a security key, which asks for a touch"
    : "the plugin cannot tell whether this key asks for a touch: unless it is a security key, it asks for none";
  return [
    ...lines,
    `${dryRun ? "would write" : "wrote"} ${OWNER_KEYS}: ${said} (${touch})`,
    dryRun
      ? `${OWNER_KEYS_SIG} would be signed ${made.first ? "by the key it holds, the first keys" : "by a key the main branch holds"}`
      : `${OWNER_KEYS_SIG}: signed by ${made.signer}'s key${made.first ? ", the first keys, by the key they hold" : ", a key the main branch holds"}`,
    "next: commit these two files alone, on this branch, and merge it yourself; from then on every answer of this repository is signed, and the gate takes no answer without a signature of a key on the main branch",
    ADVICE,
    "",
  ].join("\n");
}
