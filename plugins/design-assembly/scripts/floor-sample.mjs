// The floor's reference implementation, laid again where the floor laid it and nobody changed it (decision
// 0176). repo-setup lays /example as a reference screen; the browser checks the setup lays then
// hold it as any screen, and three of them failed on it after setup (the 26.7 re-run, case e): the
// delete dialog did not close at once, the delete column fell outside at 320px, and the row's button
// said nothing while it waited. The plugin keeps the sample as its own template would draw it: the
// row's actions in the column that stays in view, the label that keeps its width, the dialog that
// closes on the answer and a failure said above the list. A sample a person changed is theirs and
// stays; so does a floor whose sample is not one this plugin knows.
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const FLOOR_SAMPLE = "src/example/ReferenceScreen.tsx";
const TEMPLATE = path.join(PLUGIN, "templates/floor/reference-screen.tsx.template");
// The git blobs of the sample as each floor laid it: repo-setup 0.10.4.
const AS_LAID = new Set(["37683fac073da083bf7477d1c0d4519744e07a56"]);
// The plugin's parts the sample draws on: laid by the setup before it.
const PARTS = ["table-actions.tsx.template", "held-label.tsx.template"];

// The git blob of a text: the same name git gives it.
export const blobOf = (content) =>
  createHash("sha1")
    .update(`blob ${Buffer.byteLength(content)}\0`)
    .update(content)
    .digest("hex");

// The sample to write, as a file and its text, where the floor laid it as it is and the parts it
// draws on are there, or about to be: `partsAt(template)` says where the repository keeps a part,
// and `planned` holds the files the same run is writing. None elsewhere. The setup and the guide
// both call it, so the sample is laid again whoever is there.
export function floorSamplePlan(target, { partsAt, planned = {} }) {
  const full = path.join(target, FLOOR_SAMPLE);
  if (!existsSync(full)) return {};
  if (!AS_LAID.has(blobOf(readFileSync(full)))) return {};
  const parts = PARTS.map((template) => partsAt(template));
  const there = (file) => file in planned || existsSync(path.join(target, file));
  if (parts.some((file) => !file || !there(file))) return {};
  return { [FLOOR_SAMPLE]: readFileSync(TEMPLATE, "utf8") };
}
