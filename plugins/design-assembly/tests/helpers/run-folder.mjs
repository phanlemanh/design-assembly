// A folder of this run of the tests, under coverage/ of the reference repository: two runs in one
// working copy at the same time each write and clear their own, never the other's.
import { rmSync } from "node:fs";
import path from "node:path";
import { pid } from "node:process";
import { after } from "node:test";

// The folder named `name` for this run, relative to `root`, taken away when the run ends.
export function runFolder(root, name) {
  const folder = `coverage/${name}-${pid}`;
  after(() => rmSync(path.join(root, folder), { recursive: true, force: true }));
  return folder;
}
