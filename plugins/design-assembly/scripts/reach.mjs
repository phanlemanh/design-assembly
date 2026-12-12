// How a person reaches each state of a screen, as the repository says it in design/reach.json
// (specification 0037): where the application keeps no screen list the review reads, or its list
// does not say how a state is reached, and the session its own browser tests wrote for a screen
// behind a sign-in. The plugin never reads a password and never writes a session: it reads the
// file the repository's tests left, refuses one git keeps, and loads it into the browser, made to
// fit the name the stage goes by.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { URL } from "node:url";

export const REACH_FILE = "design/reach.json";

const text = (value) => typeof value === "string" && value.trim() !== "";
const STATE_KEYS = ["name", "path", "scenario", "steps", "shows"];

// What is wrong with one step, or null: a button pressed by its name, or a field filled by its
// label, the two a person does that the stage knows.
function stepProblem(step) {
  if (step && text(step.press) && Object.keys(step).length === 1) return null;
  if (step && text(step.fill) && typeof step.text === "string" && Object.keys(step).length === 2) {
    return null;
  }
  return `a step is {"press": "<button name>"} or {"fill": "<field label>", "text": "..."}`;
}

// What is wrong with one state, or null.
function stateProblem(state) {
  if (!state || typeof state !== "object" || !text(state.name)) {
    return "each state has a name: the name the screen ledger gives it";
  }
  const extra = Object.keys(state).filter((key) => !STATE_KEYS.includes(key));
  if (extra.length > 0) return `${state.name}: ${extra.join(", ")} is not a key of a state`;
  if (state.path !== undefined && !(text(state.path) && state.path.startsWith("/"))) {
    return `${state.name}: path is an address of the application, starting with /`;
  }
  for (const key of ["scenario", "shows"]) {
    if (state[key] !== undefined && !text(state[key])) return `${state.name}: ${key} is a text`;
  }
  if (state.steps !== undefined) {
    if (!Array.isArray(state.steps)) return `${state.name}: steps is a list`;
    const wrong = state.steps.map(stepProblem).find(Boolean);
    if (wrong) return `${state.name}: ${wrong}`;
  }
  return null;
}

// A session file is a path inside the repository, never above it or elsewhere on the machine.
const sessionProblem = (session) =>
  session === undefined ||
  (text(session) && !path.isAbsolute(session) && !session.split(/[\\/]/).includes(".."))
    ? null
    : "session is the path of a file inside the repository, written by its own browser tests";

function problemOf(reach) {
  if (!reach || typeof reach !== "object" || Array.isArray(reach)) return "it is not an object";
  if (reach.version !== 1) return "version is 1";
  const session = sessionProblem(reach.session);
  if (session) return session;
  const screens = reach.screens ?? {};
  if (typeof screens !== "object" || Array.isArray(screens)) {
    return "screens is an object: each screen of the ledger, by its id, with its states";
  }
  for (const [id, states] of Object.entries(screens)) {
    if (!Array.isArray(states)) return `${id}: a screen gives a list of states`;
    const wrong = states.map(stateProblem).find(Boolean);
    if (wrong) return `${id}: ${wrong}`;
  }
  return null;
}

// Reads design/reach.json. Gives the session declared, the states of a screen by its id, and the
// problem that stops the file being read; a repository without the file says nothing.
export function readReach(target) {
  const file = path.join(target, REACH_FILE);
  const none = { session: null, statesOf: () => [] };
  if (!existsSync(file)) return none;
  let reach;
  try {
    reach = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    return { ...none, problem: `${REACH_FILE} is not JSON: ${error.message.split("\n")[0]}` };
  }
  const problem = problemOf(reach);
  if (problem) return { ...none, problem: `${REACH_FILE}: ${problem}` };
  const screens = reach.screens ?? {};
  return {
    session: reach.session ?? null,
    statesOf: (id) => (Object.hasOwn(screens, id) ? screens[id] : []),
  };
}

// Whether git keeps the file: a session in the tree goes to everyone who clones it.
export const tracked = (target, file) =>
  spawnSync("git", ["ls-files", "--error-unmatch", file], { cwd: target, stdio: "ignore" })
    .status === 0;

// The names this machine goes by: a session written for one of them is for the stage too.
const HERE = ["localhost", "127.0.0.1", "[::1]", "::1"];

// The session, made to fit the stage: its cookies and stored values for this machine go to the
// name and port the stage was opened at. Only what the browser is handed changes; the file is as
// the repository's tests left it.
export function sessionFor(session, origin) {
  const stage = new URL(origin);
  const here = (host) => HERE.includes(host);
  return {
    cookies: (session.cookies ?? []).map((cookie) =>
      here(cookie.domain?.replace(/^\./, "")) ? { ...cookie, domain: stage.hostname } : cookie,
    ),
    origins: (session.origins ?? []).map((entry) => {
      try {
        return here(new URL(entry.origin).hostname) ? { ...entry, origin: stage.origin } : entry;
      } catch {
        return entry;
      }
    }),
  };
}

// The session declared, read for the browser, or why it is not there: a missing file is no
// refusal, since a screen that needs no sign-in draws without it.
export function readSession(target, file) {
  if (!file) return { session: null, why: `no session is declared in ${REACH_FILE}` };
  const full = path.join(target, file);
  if (!existsSync(full)) return { session: null, why: `the session ${file} is not there` };
  try {
    return {
      session: JSON.parse(readFileSync(full, "utf8")),
      why: `the session ${file} is out of date`,
    };
  } catch {
    return { session: null, why: `the session ${file} is not JSON` };
  }
}
