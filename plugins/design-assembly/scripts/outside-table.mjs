// The installed table of the plugs from outside at a builder's sockets (spec 0032, M5), made from
// the plug files. With --write it writes the table (then `make format` lays it out); without, it
// says whether the table holds what the plug files say, and ends with 1 when it does not.
// Usage: node outside-table.mjs [--write]
import { writeFileSync } from "node:fs";
import path from "node:path";
import { argv, exit, stdout } from "node:process";
import { fileURLToPath } from "node:url";

import { BUILDER_SOCKETS } from "../templates/tools/design-assembly/owner-calls.mjs";
import { readCapabilities } from "./capabilities.mjs";
import { OUTSIDE_TABLE, outsideTable, outsideTableText } from "./plug-file.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// What the installed table should hold now.
export const outsideTableNow = (caps = readCapabilities()) =>
  outsideTable(caps.plugs, Object.keys(BUILDER_SOCKETS));

if (argv[1] && path.resolve(argv[1]) === fileURLToPath(import.meta.url)) {
  const file = path.join(PLUGIN, OUTSIDE_TABLE);
  const now = outsideTableNow();
  const { OUTSIDE_PLUGS } = await import(file);
  if (argv.includes("--write")) {
    writeFileSync(file, outsideTableText(now));
    stdout.write(`written: ${OUTSIDE_TABLE}\n`);
  } else if (JSON.stringify(OUTSIDE_PLUGS) !== JSON.stringify(now)) {
    stdout.write(
      `${OUTSIDE_TABLE} is not the plug files': run node scripts/outside-table.mjs --write\n`,
    );
    exit(1);
  }
}
