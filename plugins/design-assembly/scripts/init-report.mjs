// The draft of init as a person reads it (spec 0019): the route and why, every file it writes, each
// plug from outside with where it stands and its next step, what the machine said, what the
// repository declares and where that choice stands, what was kept as a team wrote it, what waits on
// a person, what whoever opens the repository next does, and the commands to run next.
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
  if (declares.state === "answered") return declares.note ? ` (${declares.note})` : "";
  if (declares.state === "not-asked")
    return ", recommended; not asked: the repository's tool cannot read the question yet";
  return ", recommended, waiting on the owner (repo-declares)";
}

function declaredLines(result) {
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

// What waits on a person, one line each.
function personLines(result) {
  const lines = [];
  if (result.declares.state === "waiting") {
    lines.push(
      "  answer repo-declares on the decision sheet: which plugins and servers this repository declares",
    );
  }
  if (result.declares.predates) lines.push(`  ${result.declares.predates}`);
  for (const id of result.questions.filter((each) => each !== "repo-declares")) {
    lines.push(`  answer ${id} on the decision sheet`);
  }
  if (result.missing) lines.push(`  ${result.missing}`);
  if (result.handed_off.route === null && result.route.name !== "nothing") {
    lines.push(`  run the route ${result.route.name}: its own preview comes first`);
  }
  return lines.length > 0 ? ["needs a person:", ...lines] : [];
}

export function report(result) {
  const verb = result.dry_run ? "would write" : "writes";
  const lines = [
    `route: ${result.route.name}, ${result.route.why}`,
    ...(result.files.length > 0
      ? [`${verb}:`, ...result.files.map((file) => `  ${file.change} ${file.path}`)]
      : [`${verb}: nothing`]),
    "plugs:",
    ...result.plugs.map(plugLine),
    "on this machine:",
    ...result.machine.probes.map(probeLine),
    `  claude plugin list --json: ${result.machine.plugins.said}`,
    ...declaredLines(result),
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
