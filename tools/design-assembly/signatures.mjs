// The signed layer of the owner's answers (spec 0031, mechanisms 3 and 4), in a repository whose
// owner turned it on by writing the owner's keys:
//
//   design/owner-keys       the allowed_signers of OpenSSH: a first line "# design-assembly repo
//                           <code>", the code 32 hexadecimal digits drawn once, then one line per key,
//                           "<name>" <type> <key>, the name as a file of answers says who answered
//   design/owner-keys.sig   a signature of those bytes: the first time by a key of the file itself,
//                           after that by a key the file holds on the main branch
//   design/answers/<day>-<n>.json.sig
//                           a signature of the bytes of that file of answers, by a key of the person
//                           it names (`by`) in design/owner-keys on the main branch; the file names the
//                           code of the repository (`repo`)
//
// Signatures are SSH signatures (ssh-keygen -Y sign, namespaces design-assembly-owner-keys and
// design-assembly-answer), made and checked with ssh-keygen of OpenSSH 8.2 or later; where it is
// missing, what cannot be checked says so and is red. A security key (an sk- type) signs with a
// flag that says the owner touched it, which ssh-keygen does not check for these signatures: it is
// read here from the signature itself. What no layer holds: a key that asks for no touch signs for
// any process of the machine that holds it; a touch says nothing of whether the owner read what he
// touched for; the first key is whoever put it on the main branch first; and a branch that changes
// this copy of the tool may make the gate say anything.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { Buffer } from "node:buffer";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import { env, stderr } from "node:process";

export const OWNER_KEYS = "design/owner-keys";
export const OWNER_KEYS_SIG = "design/owner-keys.sig";
export const ANSWER_SPACE = "design-assembly-answer";
export const KEYS_SPACE = "design-assembly-owner-keys";
export const SIG = ".sig";
const HEADER = /^# design-assembly repo ([0-9a-f]{32})$/;
// The kinds of key OpenSSH signs with, as ssh-keygen names them.
const KINDS = {
  "ssh-ed25519": "ED25519",
  "sk-ssh-ed25519@openssh.com": "ED25519-SK",
  "ecdsa-sha2-nistp256": "ECDSA",
  "ecdsa-sha2-nistp384": "ECDSA",
  "ecdsa-sha2-nistp521": "ECDSA",
  "sk-ecdsa-sha2-nistp256@openssh.com": "ECDSA-SK",
  "ssh-rsa": "RSA",
};
export const KEY_TYPES = Object.keys(KINDS);
// Whether a key of this type asks for a touch: only a security key says so.
export const asksTouch = (type) => String(type).startsWith("sk-");
export const kindOf = (type) => KINDS[type] ?? String(type);
// A name of a person in the keys: words, never a pattern of allowed_signers (a comma, *, ?, !) nor
// a quote or a backslash.
export const NAME_PROBLEM = /["\\,*?!\n\r]/;
const KEY_LINE = /^"([^"\\]+)" (\S+) ([A-Za-z0-9+/]+={0,2})$/;
const BARE_LINE = /^([^\s"#][^\s"]*) (\S+) ([A-Za-z0-9+/]+={0,2})$/;

// A refusal of a command that cannot sign: nothing is written, and the call ends with 2.
export class SignRefusal extends Error {
  name = "SignRefusal";
}

// ---- the keys ------------------------------------------------------------------------------------

// The type a key's own bytes name, or null.
function blobType(key) {
  const bytes = Buffer.from(key, "base64");
  if (bytes.length < 4) return null;
  const length = bytes.readUInt32BE(0);
  return bytes.length < 4 + length ? null : bytes.subarray(4, 4 + length).toString();
}

// The owner's keys as data: the code of the repository, each person's keys, and every way the text
// is not the file the plugin writes.
export function readOwnerKeys(text) {
  const problems = [];
  const lines = String(text ?? "").split("\n");
  const head = HEADER.exec(lines[0] ?? "");
  if (!head) {
    problems.push(
      'its first line is "# design-assembly repo <code>", the code 32 hexadecimal digits',
    );
  }
  const people = [];
  lines.slice(1).forEach((line, index) => {
    if (line.trim() === "" || line.startsWith("#")) return;
    const found = KEY_LINE.exec(line) ?? BARE_LINE.exec(line);
    if (!found || !KINDS[found[2]] || blobType(found[3]) !== found[2]) {
      problems.push(`line ${index + 2} is not a person's key, "<name>" <type> <key>`);
      return;
    }
    if (NAME_PROBLEM.test(found[1])) {
      problems.push(`line ${index + 2}: a name holds no quote, backslash, comma, *, ? or !`);
      return;
    }
    people.push({ name: found[1], type: found[2], key: found[3] });
  });
  if (people.length === 0) problems.push("it holds no key");
  return { code: head?.[1] ?? null, people, problems };
}

// One line of the keys for a person's key.
export const keyLine = ({ name, type, key }) => `"${name}" ${type} ${key}`;

// The fingerprint ssh-keygen -l gives a key.
export const fingerprintOf = (key) =>
  `SHA256:${createHash("sha256").update(Buffer.from(key, "base64")).digest("base64").replace(/=+$/, "")}`;

// A public key file's key, "<type> <key> [comment]", or null.
export function readPublicKey(text) {
  const found = /^(\S+) ([A-Za-z0-9+/]+={0,2})(?:\s.*)?$/.exec(String(text ?? "").trim());
  if (!found || !KINDS[found[1]] || blobType(found[2]) !== found[1]) return null;
  return { type: found[1], key: found[2] };
}

// ---- a signature, read -------------------------------------------------------------------------

// What an SSH signature says of itself: the key's type and bytes, its namespace, and for a security
// key whether the owner touched it (null for another key). Null where it is no SSH signature.
export function readSignature(text) {
  const armour = /-----BEGIN SSH SIGNATURE-----([\s\S]*?)-----END SSH SIGNATURE-----/.exec(
    String(text ?? ""),
  );
  if (!armour) return null;
  const reader = (bytes) => {
    let at = 0;
    const take = (count) => {
      if (at + count > bytes.length) throw new Error("short");
      const out = bytes.subarray(at, at + count);
      at += count;
      return out;
    };
    const u32 = () => take(4).readUInt32BE(0);
    return { take, u32, string: () => take(u32()), left: () => bytes.length - at };
  };
  try {
    const whole = reader(Buffer.from(armour[1].replace(/\s+/g, ""), "base64"));
    if (whole.take(6).toString() !== "SSHSIG") return null;
    whole.u32();
    const publicKey = whole.string();
    const namespace = whole.string().toString();
    whole.string();
    whole.string();
    const signature = reader(whole.string());
    const type = reader(publicKey).string().toString();
    const signedAs = signature.string().toString();
    signature.string();
    let touched = null;
    if (asksTouch(signedAs)) {
      const flags = signature.take(1)[0];
      signature.u32();
      touched = (flags & 0x01) === 0x01;
    }
    return { type, key: publicKey.toString("base64"), namespace, touched };
  } catch {
    return null;
  }
}

// ---- ssh-keygen ----------------------------------------------------------------------------------

// Whether ssh-keygen of OpenSSH 8.2 or later is on this machine: { ok, why }. Read once for each
// PATH.
const found = new Map();
export function sshKeygen() {
  const key = env.PATH ?? "";
  if (found.has(key)) return found.get(key);
  const probe = spawnSync("ssh-keygen", ["-?"], { encoding: "utf8" });
  let said;
  if (probe.error) {
    said = { ok: false, why: "ssh-keygen is not on this machine" };
  } else {
    const version = /OpenSSH_(\d+)\.(\d+)/.exec(
      spawnSync("ssh", ["-V"], { encoding: "utf8" }).stderr ?? "",
    );
    const usage = `${probe.stdout}${probe.stderr}`;
    if (version && Number(version[1]) * 100 + Number(version[2]) < 802) {
      said = {
        ok: false,
        why: `ssh-keygen here is of OpenSSH ${version[1]}.${version[2]}, older than OpenSSH 8.2`,
      };
    } else if (!/-Y verify/.test(usage)) {
      said = {
        ok: false,
        why: "ssh-keygen here is older than OpenSSH 8.2: it neither signs nor checks a signature",
      };
    } else {
      said = { ok: true, why: null };
    }
  }
  found.set(key, said);
  return said;
}
const NEEDS = "the signed layer needs ssh-keygen of OpenSSH 8.2 or later";

// Runs `work` with a folder of its own, removed after.
function inFolder(work) {
  const dir = mkdtempSync(path.join(tmpdir(), "design-assembly-sign-"));
  try {
    return work(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Why `signature` is not one of `principal` over `text` by the keys of `keysText`, or null.
function verifyProblem({ text, signature, keysText, principal, namespace }) {
  const tool = sshKeygen();
  if (!tool.ok) return `${tool.why}, so the signature cannot be checked: ${NEEDS}`;
  return inFolder((dir) => {
    writeFileSync(path.join(dir, "keys"), keysText);
    writeFileSync(path.join(dir, "signature"), signature);
    const ran = spawnSync(
      "ssh-keygen",
      [
        "-Y",
        "verify",
        "-f",
        path.join(dir, "keys"),
        "-I",
        principal,
        "-n",
        namespace,
        "-s",
        path.join(dir, "signature"),
      ],
      { input: text, encoding: "utf8" },
    );
    if (ran.status === 0) return null;
    const said = `${ran.stderr ?? ""}`.trim().split("\n")[0];
    return `its signature does not check over its bytes${said ? ` (${said})` : ""}`;
  });
}

// Whether `signature` is a signature of `text` by one of `people`, of `keysText`: { why } where it
// is not (read, its namespace, whose key, checked by ssh-keygen), else { why: null, signer,
// touched }, touched as readSignature says it. `names` says whose key it must be.
function signatureCheck({ text, signature, keysText, namespace, people, names }) {
  const read = readSignature(signature);
  if (!read) return { why: "its signature cannot be read as an SSH signature" };
  if (read.namespace !== namespace) {
    return { why: `its signature is for ${read.namespace}, not ${namespace}` };
  }
  const signer = people.find((person) => person.type === read.type && person.key === read.key);
  if (!signer) return { why: `not signed by ${names}` };
  const why = verifyProblem({ text, signature, keysText, principal: signer.name, namespace });
  return why ? { why } : { why: null, signer, touched: read.touched };
}

// Why `signature` is no signature of `text` by one of `people`, or null: checked, and for a
// security key, touched.
function signedProblem(args) {
  const checked = signatureCheck(args);
  if (checked.why) return checked.why;
  if (asksTouch(checked.signer.type) && checked.touched !== true) {
    return `signed by ${checked.signer.name}'s security key without a touch: a key that asks for a touch signs an answer only once the owner touches it`;
  }
  return null;
}

// ---- the gate ------------------------------------------------------------------------------------

// What a branch does to the owner's keys, judged against the main branch: `base` and `now` read a
// file's text or null, `addsAnswers` says whether the branch adds a file of answers. Gives the
// problems, one line each.
export function judgeKeys({ base, now, addsAnswers }) {
  const was = base.read(OWNER_KEYS);
  const is = now.read(OWNER_KEYS);
  const wasSigned = base.read(OWNER_KEYS_SIG);
  const isSigned = now.read(OWNER_KEYS_SIG);
  if (was === is && wasSigned === isSigned) return [];
  if (was === null && is === null) return [];
  const problems = [];
  const at = `${OWNER_KEYS}:`;
  const how =
    "the owner's keys change only through decide --owner-key, on a branch of their own, signed by a key the main branch holds";
  if (addsAnswers) {
    problems.push(
      `${at} this branch writes the owner's keys and a file of answers too: the keys are written on a branch that carries no answer (decide --owner-key), and the answers come once the keys are on the main branch`,
    );
  }
  if (was !== null && is === null) {
    problems.push(
      `${at} this branch takes away design/owner-keys, which the main branch holds: this repository's answers are signed, and the keys are never taken away; ${how}`,
    );
    return problems;
  }
  const keys = readOwnerKeys(is);
  problems.push(...keys.problems.map((problem) => `${at} ${problem}; ${how}`));
  if (isSigned === null) {
    problems.push(
      was !== null
        ? `${OWNER_KEYS_SIG}: this branch takes away the signature of design/owner-keys, which the main branch holds; ${how}`
        : `${OWNER_KEYS_SIG}: this branch writes design/owner-keys with no signature of its own key; ${how}`,
    );
    return problems;
  }
  if (keys.problems.length > 0) return problems;
  if (was !== null) {
    const old = readOwnerKeys(was);
    if (keys.code !== old.code) {
      problems.push(
        `${at} this branch changes the code of the repository, ${old.code} on the main branch, to ${keys.code}: the code is drawn once and never changes; ${how}`,
      );
    }
    const why = signedProblem({
      text: is,
      signature: isSigned,
      keysText: was,
      namespace: KEYS_SPACE,
      people: old.people,
      names: "a key design/owner-keys holds on the main branch",
    });
    if (why) problems.push(`${at} ${why}; ${how}`);
    return problems;
  }
  const why = signedProblem({
    text: is,
    signature: isSigned,
    keysText: is,
    namespace: KEYS_SPACE,
    people: keys.people,
    names: "a key the file holds (the first keys are signed by their own key)",
  });
  if (why) problems.push(`${at} ${why}; ${how}`);
  return problems;
}

// Why a file of answers a branch adds is not signed as a repository with keys on its main branch
// takes it, or null. `keysText` is design/owner-keys on the main branch.
export function answerSignatureProblem({ file, text, data, signature, keysText }) {
  const how =
    "the owner's answers come in only through decide --answers or structure-record --said, which sign them with the key of the person who answered";
  const checked = answerSignature({ file, text, data, signature, keysText });
  if (checked.why) return `${file}: ${checked.why}${checked.how === false ? " " : "; "}${how}`;
  const { signer, touched } = checked;
  if (asksTouch(signer.type) && touched !== true) {
    return `${file}: signed by ${signer.name}'s security key without a touch: a key that asks for a touch signs an answer only once the owner touches it; ${how}`;
  }
  return null;
}

// Whether a file of answers carries a signature the gate checks over its bytes, the touch aside:
// { why } where it does not, else { why: null, signer, touched }. status counts with it.
export function answerSignature({ file, text, data, signature, keysText }) {
  const keys = readOwnerKeys(keysText);
  if (signature === null) {
    return {
      why: `this repository's answers are signed (design/owner-keys on the main branch), and this file has no signature, ${path.posix.basename(file)}${SIG}:`,
      how: false,
    };
  }
  if (data?.repo !== keys.code) {
    return {
      why: `its repo is ${data?.repo ?? "not named"}, and the code of the repository in design/owner-keys on the main branch is ${keys.code}: an answer of another repository, or of none`,
    };
  }
  const mine = keys.people.filter((person) => person.name === data.by);
  if (mine.length === 0) {
    return { why: `${data.by} has no key in design/owner-keys on the main branch:`, how: false };
  }
  return signatureCheck({
    text,
    signature,
    keysText,
    namespace: ANSWER_SPACE,
    people: mine,
    names: `${data.by}'s key on the main branch`,
  });
}

// ---- signing -------------------------------------------------------------------------------------

// What a command says before it asks for a key: on the error stream, so a caller reading --json is
// not disturbed, and the owner sees what the key is asked to sign.
export const sayOnStderr = (line) => stderr.write(`design-assembly: ${line}\n`);

// A file of a public key this machine signs with for `person`: one of ~/.ssh/*.pub with the same
// key, whose private half ssh-keygen finds beside it or in ssh-agent; or, where only ssh-agent
// holds the key, the key written to a file of `dir`. Null where the machine has no such key.
function keyFileFor(person, dir) {
  if (person.file) return person.file;
  const home = path.join(homedir(), ".ssh");
  if (existsSync(home)) {
    for (const name of readdirSync(home)
      .filter((one) => one.endsWith(".pub"))
      .sort()) {
      let held;
      try {
        held = readPublicKey(readFileSync(path.join(home, name), "utf8"));
      } catch {
        held = null;
      }
      if (held?.type === person.type && held.key === person.key) return path.join(home, name);
    }
  }
  if (!env.SSH_AUTH_SOCK) return null;
  const listed = spawnSync("ssh-add", ["-L"], { encoding: "utf8" });
  const line = `${person.type} ${person.key}`;
  if (listed.status !== 0 || !listed.stdout.split("\n").some((one) => one.startsWith(line))) {
    return null;
  }
  const file = path.join(dir, "agent.pub");
  writeFileSync(file, `${line}\n`);
  return file;
}

// A signature of `text` by the first of `people` whose key this machine holds and that checks
// against `keysText` (with the touch, for a security key): { signature, person }. Throws a
// SignRefusal that says why, where none signs.
export function signText({ text, namespace, people, keysText, what }) {
  const tool = sshKeygen();
  if (!tool.ok) {
    throw new SignRefusal(`${tool.why}: ${what} cannot be signed, and ${NEEDS}`);
  }
  const tried = [];
  for (const person of people) {
    const done = inFolder((dir) => {
      const file = keyFileFor(person, dir);
      if (!file) {
        return {
          why: `${person.name}'s key ${fingerprintOf(person.key)} is not on this machine (~/.ssh or ssh-agent)`,
        };
      }
      const ran = spawnSync("ssh-keygen", ["-Y", "sign", "-f", file, "-n", namespace], {
        input: text,
        encoding: "utf8",
      });
      if (ran.status !== 0) {
        const said = `${ran.stderr ?? ""}`
          .split("\n")
          .filter((line) => line.trim() && !/^Signing data on standard input/.test(line))
          .at(-1);
        return {
          why: `${person.name}'s key ${fingerprintOf(person.key)} did not sign${said ? ` (${said.trim()})` : ""}`,
        };
      }
      const why = signedProblem({
        text,
        signature: ran.stdout,
        keysText,
        namespace,
        people: [person],
        names: `${person.name}'s key`,
      });
      return why
        ? { why: `${person.name}'s key ${fingerprintOf(person.key)} signed, and ${why}` }
        : { signature: ran.stdout };
    });
    if (done.signature) return { signature: done.signature, person };
    tried.push(done.why);
  }
  throw new SignRefusal(`${what} could not be signed: ${tried.join("; ")}`);
}

// The signature of a file of answers, by a key of the person it names in `keysText` (the keys on
// the main branch), said first. Throws a SignRefusal where it cannot be made.
export function signAnswers({ file, text, data, keysText, say = sayOnStderr }) {
  const keys = readOwnerKeys(keysText);
  const mine = keys.people.filter((person) => person.name === data.by);
  if (mine.length === 0) {
    throw new SignRefusal(
      `${data.by} has no key in design/owner-keys on the main branch, so ${file} cannot be signed: the person who answered is one of ${keys.people.map((person) => person.name).join(", ") || "nobody"}`,
    );
  }
  say(
    `signing ${file} as ${data.by}, with ${mine.map((person) => `${kindOf(person.type)} ${fingerprintOf(person.key)}`).join(" or ")}; the key may ask for a touch now. It holds:`,
  );
  for (const entry of data.entries) {
    say(`  ${entry.where} ${entry.answer}${entry.said ? ` «${entry.said}»` : ""}`);
  }
  return signText({
    text,
    namespace: ANSWER_SPACE,
    people: mine,
    keysText,
    what: file,
  }).signature;
}
