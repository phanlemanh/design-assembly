// The one way to record a design file's values with a person there (decision 0176, its review): the
// owner picks a source a tool from outside made (a saved .fig, an export of variables, a token
// file), brought in and drawn beside the directions; its values are READ, not chosen. They go into
// the blueprint's foundations as the setup with no one there writes them: `source: repo`,
// `read_from` (the file's name only, never a path of the machine) and `read` (the keys the file
// gave). Never `answered`, `confirmed` or `source: user`: only a person's own word is an answer.
// The guide's rows then say the values were read from that file, and the decision sheet does not
// ask them again. Then the guide applies the blueprint, as for the owner's words on colour roles.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { env, execPath } from "node:process";
import { fileURLToPath } from "node:url";

import { lineWidth, renderJson } from "../templates/tools/design-assembly/json.mjs";
import { BLUEPRINT, writeFiles, writtenFiles } from "./apply.mjs";
import { candidateFrom } from "./bring-in.mjs";
import { Refusal } from "./command.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));

// The foundations with the file's values in them, as read from it; the rest of the layer is kept.
export function readFoundations(foundations = {}, { name, values, on }) {
  const read = Object.keys(values);
  const next = {
    ...foundations,
    status: "decided",
    source: "repo",
    choice: { ...(foundations.choice ?? {}), ...values },
    why: `The values of ${name}, the design file the owner picked; read from it on ${on}, nobody chose them here.`,
    read_from: name,
    read,
  };
  // Not drawn from a direction any more, and no value read from the file stands as confirmed.
  delete next.direction;
  delete next.answered;
  if (Array.isArray(next.confirmed)) {
    next.confirmed = next.confirmed.filter((key) => !read.includes(key));
    if (next.confirmed.length === 0) delete next.confirmed;
  }
  if (next.choice.type_scale !== "modular") delete next.choice.type_ratio;
  return next;
}

// The guide applied on the repository: what it said, and its exit. 0 and 1 are both applied.
function applyGuide(root) {
  const ran = spawnSync(execPath, [path.join(HERE, "apply.mjs"), "--target", root], {
    encoding: "utf8",
    env,
  });
  return { status: ran.status, said: (ran.stderr || ran.error?.message || "").trim() };
}

// Records the file's values in the blueprint, then applies the guide unless it is a preview.
export function recordReadFrom(root, file, { on, dryRun = false }) {
  const full = path.join(root, BLUEPRINT);
  if (!existsSync(full)) {
    throw new Refusal(
      `${BLUEPRINT} is not there yet: the guide writes it first (/design-assembly:new), then the design file's values are recorded in it. Nothing was written`,
    );
  }
  const candidate = candidateFrom(path.resolve(file));
  const name = path.basename(file);
  const blueprint = JSON.parse(readFileSync(full, "utf8"));
  const foundations = readFoundations(blueprint.layers?.foundations, {
    name,
    values: candidate.values,
    on,
  });
  const next = { ...blueprint, layers: { ...blueprint.layers, foundations } };
  const files = writtenFiles(
    writeFiles(root, { [BLUEPRINT]: renderJson(next, lineWidth(root)) }, dryRun),
  );
  const applied = dryRun ? null : applyGuide(root);
  return {
    read_from: name,
    read: foundations.read,
    values: candidate.values,
    files,
    applied: applied === null ? null : [0, 1].includes(applied.status),
    ...(applied && ![0, 1].includes(applied.status) ? { not_applied: applied.said } : {}),
    dry_run: dryRun,
  };
}

// What it did, as a person reads it.
export function readFromReport(result) {
  const values = Object.entries(result.values).map(([key, value]) => `${key} ${value}`);
  const lines = [
    `read from ${result.read_from}: ${values.join(", ")}`,
    `${result.dry_run ? "would record" : "recorded"} in ${BLUEPRINT} as read from the file (read_from, read), not as anyone's answer; the decision sheet does not ask them again`,
  ];
  if (result.applied === true) lines.push("applied: the guide wrote the foundations from the file");
  if (result.applied === false) {
    lines.push(
      `not applied: the guide could not apply them (${result.not_applied.replace(/^design-assembly: /, "")}); run /design-assembly:new to apply them`,
    );
  }
  return `${lines.join("\n")}\n`;
}
