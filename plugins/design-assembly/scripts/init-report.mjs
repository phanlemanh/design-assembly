// The draft of init as a person reads it (spec 0019, spec 0028): first the destination, where each
// of the seven parts stands today and where the route takes it; how many cards the owner will see
// on one sheet; that the setup is one branch and one commit. Then, compact: the route and why,
// every file it writes, each plug from outside with where it stands and its next step, what the
// machine said, what the repository declares, what the setup chose alone, what was kept as a team
// wrote it, what whoever opens the repository next does, and the commands to run next.
import { partsLine } from "./setup-check.mjs";
import { inputLines } from "./setup-inputs.mjs";
import { lengthsLine } from "./setup-lengths.mjs";

// The inputs of the setup, one line each (spec 0030, mechanism 1): what the result is a function of.
const inputsLines = (inputs) =>
  inputs ? ["inputs:", ...inputLines(inputs).map((line) => `  ${line}`)] : [];

// The repository's check: its parts, and what a run of it said that does not stop the setup.
function checkLines(check) {
  if (!check) return [];
  const lines = [`check parts: ${partsLine(check.parts)}`];
  if ((check.red_at_base ?? []).length > 0) {
    lines.push(
      `red at base: ${check.red_at_base.join(", ")}: red before the setup wrote anything, so not the setup's doing; it does not stop the commit`,
    );
  }
  if ((check.flaky ?? []).length > 0) {
    lines.push(`flaky: ${check.flaky.join(", ")}: red once, then green when run again`);
  }
  return lines;
}

// What the repository's check wrote that git does not keep: left out of the commit, and named.
const wroteLines = (files) =>
  (files ?? []).length > 0 ? [`written by the check, left out: ${files.join(", ")}`] : [];

const PAD = 22;

const plugLine = (plug) => {
  const measure =
    plug.measured.length > 0 ? `measured in ${plug.measured.join(", ")}` : "unmeasured";
  const machine = plug.on_machine === true ? ", installed on this machine" : "";
  const next = plug.next ? `; next: ${plug.next}` : "";
  return `  ${plug.id.padEnd(PAD)} ${plug.state}, ${measure}${machine}${next}`;
};

const probeLine = (probe) =>
  probe.found
    ? `  ${probe.probe}: found (${probe.said || "it said nothing"})`
    : `  ${probe.probe}: missing: ${probe.thing}; get it: ${probe.install}`;

// Where the choice of what the repository declares stands, in words.
function standing(declares) {
  if (declares.state === "declared") return ", chosen by the machine and declared (chosen:setup)";
  if (declares.state === "answered") return declares.note ? ` (${declares.note})` : "";
  return ", recommended; not written: the repository's tool cannot read the setup's list yet";
}

// The seven parts: where each stands today, and where this route takes it.
const destinationLines = (result) => [
  "destination:",
  ...result.destination.map(
    (part) => `  ${part.id} ${part.name}: ${part.state} → ${part.promised}`,
  ),
];

// How the setup ends: one branch, one commit, never pushed.
function commitLine(commit) {
  if (!commit.git) {
    return "one branch, one commit: not a git repository here, so nothing is committed";
  }
  if (!commit.open) {
    return "one branch, one commit: this run wrote nothing, so there is nothing to commit";
  }
  return `one branch, one commit: init --finish commits what the setup wrote on ${commit.branch}, and never pushes`;
}

const cardsLine = (cards) =>
  cards === null
    ? "cards: the sheet cannot be read yet; decide says why"
    : `cards: ${cards} for the owner, on one sheet (/design-assembly:decide)`;

function declaresLines(result) {
  const { declares } = result;
  const settings = declares.plugins.length > 0 ? declares.plugins.join(", ") : "nothing";
  const servers = declares.servers.length > 0 ? declares.servers.join(", ") : "nothing";
  const after = standing(declares);
  return [
    "declares:",
    `  .claude/settings.json: ${settings}${declares.plugins.length > 0 ? after : ""}`,
    `  .mcp.json: ${servers}${declares.servers.length > 0 ? after : ""}`,
  ];
}

// What waits on a person, one line each: the cards are counted above, on one sheet.
function personLines(result) {
  const lines = [];
  if (result.declares.predates) lines.push(`  ${result.declares.predates}`);
  if (result.missing) lines.push(`  ${result.missing}`);
  if (result.handed_off.route === null && result.route.name !== "nothing") {
    lines.push(`  run the route ${result.route.name}: its own preview comes first`);
  }
  return lines.length > 0 ? ["needs a person:", ...lines] : [];
}

// What the setup chose alone, one line each, with how to change it.
const declaredLines = (declared) =>
  declared.length > 0
    ? [
        `chosen and declared (${declared.length}, chosen:setup):`,
        ...declared.map((line) => `  ${line.what}; to change: ${line.change}`),
      ]
    : [];

// The foundation laid with no one there, and what it rests on.
function foundationLines(foundation) {
  if (!foundation) return [];
  const from =
    foundation.from.kind === "design-file"
      ? `the values of ${foundation.from.file}, the design file the owner put in the repository`
      : `the first recommended direction, ${foundation.from.name}`;
  return [
    `foundation: ${from}; máy chọn, chưa ai duyệt`,
    ...foundation.passed.map((line) => `  passed over: ${line}`),
    ...(foundation.refused ? [`  not applied yet: ${foundation.refused}`] : []),
  ];
}

export function report(result) {
  const verb = result.dry_run ? "would write" : "writes";
  const lines = [
    ...destinationLines(result),
    cardsLine(result.cards),
    commitLine(result.commit),
    ...inputsLines(result.inputs),
    ...(result.compares_with
      ? [`compares with: ${result.compares_with.branches.join(", ")}: ${result.compares_with.why}`]
      : []),
    ...checkLines(result.check),
    ...wroteLines(result.check?.wrote),
    `route: ${result.route.name}, ${result.route.why}`,
    ...foundationLines(result.foundation),
    ...(result.files.length > 0
      ? [`${verb}:`, ...result.files.map((file) => `  ${file.change} ${file.path}`)]
      : [`${verb}: nothing`]),
    ...(result.lengths
      ? [lengthsLine(result.lengths, result.dry_run ? "would change" : "changed")]
      : []),
    "plugs:",
    ...result.plugs.map(plugLine),
    "on this machine:",
    ...result.machine.probes.map(probeLine),
    `  claude plugin list --json: ${result.machine.plugins.said}`,
    ...declaresLines(result),
    ...declaredLines(result.declared ?? []),
    ...result.kept.map((line) => `kept: ${line}`),
    ...personLines(result),
    ...(result.for_next_person.length > 0
      ? [
          "for whoever opens this repository next:",
          ...result.for_next_person.map((line) => `  ${line}`),
        ]
      : []),
  ];
  if (result.next.length === 0) lines.push("next: nothing to run now");
  result.next.forEach((step, index) => {
    lines.push(`${index === 0 ? "next:" : "then:"} ${step.command}, ${step.why}`);
  });
  return `${lines.join("\n")}\n`;
}

// The one commit of the setup, as a person reads it.
export function finishReport(committed) {
  if (committed.closed) {
    return "nothing the setup wrote is left to commit: it was committed already, or taken away; the record of the setup is closed, and nothing was committed\n";
  }
  const lines = [
    `committed: ${committed.commit} on ${committed.branch}, ${committed.files.length} file(s) the setup wrote${committed.release_notes ? `, with the first entry of ${committed.release_notes}` : ""}; not pushed`,
  ];
  if (committed.lengths) lines.push(lengthsLine(committed.lengths, "changed"));
  if (committed.check) {
    lines.push(
      `checked: ${committed.check.command}, in its parts ${partsLine(committed.check.parts)}`,
    );
    lines.push(...checkLines(committed.check).slice(1));
  }
  lines.push(...wroteLines(committed.written_by_check));
  if ((committed.by_hand ?? []).length > 0) {
    lines.push(
      `also committed: ${committed.by_hand.join(", ")}: changed during the setup by no command of the plugin, so the setup's own`,
    );
  }
  if (committed.left_out.length > 0) {
    lines.push(
      `left out: ${committed.left_out.join(", ")}: changed before the setup started, so not in its commit`,
    );
  }
  return `${lines.join("\n")}\n`;
}
