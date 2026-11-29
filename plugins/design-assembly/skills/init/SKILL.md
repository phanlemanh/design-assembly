---
name: init
description: Start here, in one sitting — detect what a repository already has, what this session holds and what this machine has, show one whole draft (the route to take and why, every file that will be written, where each outside plug stands and its next step, what needs a person, and what the repository will declare for everyone who opens it), put the choice of what it declares to the owner on the waiting list, and once they answered merge that set into `.claude/settings.json` and `.mcp.json` without writing over what a team keeps; then hand over to the route that already exists (new, adopt or upgrade) and the plugs step. Use when the user asks how to start with this plugin, to set the plugin up in a repository, to "init" or "set up" the design system, or to declare the plugin and its tools for the team. Not for answering the questions (that is decide).
---

# Init: one command to start with

This command asks nothing itself and answers nothing for anyone. It detects, shows one draft, and
puts the one choice that is the owner's (what the repository declares) on the waiting list, where
the owner answers it on the decision sheet like every other question. It never installs anything,
never signs in, never approves a server, never writes a permission rule, a token or a secret.

Scripts are in `${CLAUDE_PLUGIN_ROOT}/scripts/` (if the variable is not expanded, use the `scripts/`
folder two levels above this file).

## 1. Detect and show the draft

`node ${CLAUDE_PLUGIN_ROOT}/scripts/init.mjs --target <repo> --session --dry-run`, with what this
session holds, as for the plugs step: `--skill <name>` for each skill or slash command the session
lists, `--server <name>` for each server it has, and `--needs-sign-in <name>` for each server that
is there and waits for a sign-in, each name a flag of its own, never several names in one value.

On the machine it runs only the read-only probes the plug files list, and Claude Code's own list of
installed plugins when that program is there; it prints what each said. Show the draft to the user
as it is, in one message:

- `route:` the route this repository takes and why: `new` (nothing of a design system yet, on a
  floor), `adopt` (values of its own and no ledger), `upgrade` (its copy of the tool is not the
  installed plugin's), or `nothing` (set up; or no design floor, which it says).
- `would write:` every file the real run writes, and nothing else is written.
- `plugs:` each plug from outside, where it stands, whether it was measured, and its `next:` step.
  A next step is information, never a recommendation.
- `on this machine:` what each probe found, and how to get what is missing.
- `declares:` what `.claude/settings.json` and `.mcp.json` would declare. Until the owner answers,
  that is the recommendation: this plugin alone, unless a plug from outside beat the plugin's plug
  in its measure or the owner named it. An unmeasured plug is never marked or recommended.
- `kept:` an entry a team already keeps that says something else: it stays as the team wrote it.
- `needs a person:` and `next:` what waits, and the commands to run next.

## 2. Write

Run it again without `--dry-run`. It writes the files it listed and then runs the plugs step. It ends
with:

- `0`: nothing waits.
- `1`: something waits on a person: the question `repo-declares`, a question of the plugs, or the
  route to run. Not an error.
- `2`: a wrong call, or a file it would merge into that cannot be read (a `.claude/settings.json`
  or `.mcp.json` that is not JSON, for one). The reason is on the error stream and nothing is
  written. Say the reason as it is; never mend the file yourself.

## 3. The owner strikes once

Tell the user the question `repo-declares` waits on the decision sheet (`/design-assembly:decide`).
Keeping the recommendation declares it; refusing declares nothing; answering with names (a comma
between each) declares exactly those, from the names its basis lists. After they answer, run this
command again: it writes the answer as a row `repo-declares` of the decision ledger, merges the set
into the two files, and prints, for whoever opens the repository next, one install line and the
sign-in step of each server. The same answer again asks nothing and changes no byte.

## 4. Hand over

Follow the `next:` lines in order. When the route is `new`, `adopt` or `upgrade`, go on with that
skill (`/design-assembly:new`, `/design-assembly:adopt`, `/design-assembly:upgrade`) from its own
first step: init does not do its work, and upgrade's own preview comes before anything changes.

## With no one there

A tool that sets repositories up calls `init.mjs --target <repo> --starter` right after it laid the
floor. Then the route that lays the ledgers from birth runs too (`adopt.mjs --starter`), nothing is
asked of anyone, and every choice, this command's own included, is a question on the waiting list
that `status` prints.
