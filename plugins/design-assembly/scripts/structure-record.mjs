// The plugin's door to the structure ledger (decision 0176): the same call as the repository's
// tools/design-assembly/structure-record.mjs, which writes the owner's words in the ledger, and
// then, where the words change how a record opens and the repository has a blueprint, the guide
// applies at once: the rules page, the decision ledger and the record sheet's page follow the
// words without a second command (the 26.7 re-run: the repository's tool left that to the caller).
// Usage: node structure-record.mjs [the flags of the repository's structure-record] [--target DIR]
// Exit: 0 written, and applied where the words call for it (what still waits on a person is the
// sheet's to say); 1 written, and the guide could not apply it; 2 a refusal or a wrong call, and
// then nothing is written.
import { spawnSync } from "node:child_process";
import { existsSync, realpathSync } from "node:fs";
import path from "node:path";
import process, { argv, env, execPath, stderr, stdout } from "node:process";
import { fileURLToPath } from "node:url";

import {
  readRecordCall,
  recordAnswer,
  recordWaiting,
} from "../templates/tools/design-assembly/structure-record.mjs";
import { Refusal } from "../templates/tools/design-assembly/structure-facts.mjs";
import { noteWritten } from "./setup-journal.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BLUEPRINT = "design/blueprint.json";

// The guide applied on the repository: what it said, and its exit. 0 and 1 are both applied.
function applyGuide(root) {
  const ran = spawnSync(execPath, [path.join(HERE, "apply.mjs"), "--target", root], {
    encoding: "utf8",
    env,
  });
  return { status: ran.status, said: (ran.stderr || ran.error?.message || "").trim() };
}

export function recordAndApply(call) {
  if (call.waiting !== undefined)
    return { result: recordWaiting(call.target, call), applied: null };
  const result = recordAnswer(call.target, call);
  // The file of the owner's answers the call wrote is the setup's too, where one is open.
  noteWritten(call.target, [
    result.file,
    ...(result.follows ?? []),
    ...(result.answers ? [result.answers] : []),
  ]);
  if (!result.follows || !existsSync(path.join(call.target, BLUEPRINT))) {
    return { result, applied: null };
  }
  return { result, applied: applyGuide(call.target) };
}

function said({ result, applied }, waiting) {
  if (waiting !== undefined) {
    return `structure: wrote ${result.rows.map((row) => `* × ${row.task} (${row.surface}, ${row.mode})`).join(", ")} in ${result.file}, waiting on ${waiting}\n`;
  }
  const lines = [
    `structure: ${result.replaced > 0 ? "replaced" : "wrote"} ${result.row.entity} × ${result.row.task} (${result.row.surface}, ${result.row.mode}) in ${result.file}`,
  ];
  if (result.follows)
    lines.push(`how a record opens follows the owner's words: wrote ${result.follows.join(", ")}`);
  if (applied && [0, 1].includes(applied.status)) {
    lines.push(
      "applied: the guide wrote the rules page, the decision ledger and the record sheet's page from the words",
    );
  } else if (applied) {
    lines.push(
      `not applied: the guide could not apply the words (${applied.said.replace(/^design-assembly: /, "")}); run /design-assembly:new to apply them`,
    );
  }
  return `${lines.join("\n")}\n`;
}

function main(args) {
  const call = readRecordCall(args);
  if (call.problem) {
    stderr.write(`design-assembly: ${call.problem}\n`);
    return 2;
  }
  if (call.help) {
    stdout.write(
      "usage: node structure-record.mjs [the flags of tools/design-assembly/structure-record.mjs] [--target DIR]\n",
    );
    return 0;
  }
  const done = recordAndApply(call);
  const applied = done.applied === null ? null : [0, 1].includes(done.applied.status);
  stdout.write(
    call.json
      ? `${JSON.stringify({ ...done.result, applied }, null, 2)}\n`
      : said(done, call.waiting),
  );
  return applied === false ? 1 : 0;
}

if (argv[1] && realpathSync(argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    process.exitCode = main(argv.slice(2));
  } catch (error) {
    stderr.write(
      `design-assembly: ${error instanceof Refusal || error?.name === "SignRefusal" ? error.message : `this repository cannot be read: ${String(error.message).split("\n")[0]}`}\n`,
    );
    process.exitCode = 2;
  }
}
