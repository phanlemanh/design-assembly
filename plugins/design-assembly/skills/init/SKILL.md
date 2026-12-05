---
name: init
description: Start here, in one sitting — detect what a repository already has, what this session holds and what this machine has, and show one draft that says first where each of the seven parts of the design system stands today and where this route takes it, how many cards the owner will see on one sheet, and that the setup is one branch and one commit; then choose and declare what is easy to change again (what the repository declares for everyone who opens it, the plugs, the product type, the conformance level), run the route that lays the ledgers, lay the foundation when no one is there, and end with one commit of the setup. Use when the user asks how to start with this plugin, to set the plugin up in a repository, to "init" or "set up" the design system, or to declare the plugin and its tools for the team. Not for answering the cards (that is decide).
---

# Init: one command to start with

This command asks nothing itself and answers nothing for anyone. What is easy to change again it
chooses by the plugin's recommendation and declares, one line each on the setup's list
(`chosen:setup`), with what it rests on and the command that changes it. What is the owner's (the
principles, the direction, the icon set, the words of a mark) waits as cards on one sheet, which
the owner answers with `/design-assembly:decide`. It never installs anything, never signs in,
never approves a server, never writes a permission rule, a token or a secret, and never pushes.

Scripts are in `${CLAUDE_PLUGIN_ROOT}/scripts/` (if the variable is not expanded, use the `scripts/`
folder two levels above this file).

## 1. Detect and show the draft

`node ${CLAUDE_PLUGIN_ROOT}/scripts/init.mjs --target <repo> --session --dry-run`, with what this
session holds, as for the plugs step: `--skill <name>` for each skill or slash command the session
lists, `--server <name>` for each server it has, and `--needs-sign-in <name>` for each server that
is there and waits for a sign-in, each name a flag of its own, never several names in one value.

The draft makes the run on a copy of the repository in the temporary folder and says what it did
there, so what it promises is what the run does. Show the first lines to the user as they are, in
one message:

- `destination:` the seven parts, each with where it stands today and where this route takes it
  (`tới`, `lùi` or `chưa tới`).
- `cards:` how many cards the owner will see, on one sheet.
- `one branch, one commit:` where the setup's one commit will go.

The rest is compact: `route:` and why, `would write:` every file, `plugs:` where each plug from
outside stands (a next step is information, never a recommendation), `on this machine:` what each
read-only probe found, `declares:` what `.claude/settings.json` and `.mcp.json` declare, `chosen
and declared:` what the setup chose alone and how to change each, and `kept:` an entry a team
already keeps, which stays as the team wrote it. The codes of the plugin's limits are not printed;
`--limits` names them for whoever works on the plugin.

## 2. Write

Run it again without `--dry-run` (with `--starter` where no one is there). It writes the files it
listed, runs the route that lays the ledgers, the plugs step, and, with no one there, lays the
foundation from a design file the owner put in the repository, or the first recommended
direction, marked «máy chọn, chưa ai duyệt». A design file the owner gave from outside the
repository (a `.fig` in their downloads, say) is given with `--design-file <path>` beside
`--starter`: its values are recorded as read from the file (`read_from`, `read`), and its questions
are not asked. With a person there, the route goes on in the guide, and the file the owner picks is
recorded with `node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --read-from <path>`,
which writes the same keys and applies them. Never write the blueprint by hand for it, and never
record a value read from a file as the owner's answer: no `answered`, no `confirmed`, no
`source: "user"` for it. It ends with:

- `0`: nothing waits.
- `1`: cards wait on the owner, or a route waits on a person. Not an error.
- `2`: a wrong call, or a file it would merge into that cannot be read (a `.claude/settings.json`
  or `.mcp.json` that is not JSON, for one). The reason is on the error stream and nothing is
  written. Say the reason as it is; never mend the file yourself.

## 3. Hand over

Follow the `next:` lines in order: the one sheet (`/design-assembly:decide`), then the guide of the
route (`/design-assembly:new`, `/design-assembly:adopt`, `/design-assembly:upgrade`) from its own
first step; upgrade's own preview comes before anything changes. Never put a card to the owner
outside the sheet.

### Every owner question goes to the waiting queue

What you chose alone while setting up or upgrading, and could change again easily (a word added to
a list, an exception kept, a file kept as it was), is declared on the setup's list, one choice
each, with the command that changes it:
`node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --chosen --screen setup --choice '{"kind":"setup","what":"…","where":"FILE:LINE","basis":"…","change":"…"}'`.
It needs no ledger of screens. What only the owner can decide, by the closed list of what is hard
to undo, or where two decided sources say two things, is asked with
`node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --ask …` (see `/design-assembly:decide`).
An owner question or a choice made alone goes there, and never in a spec, a document, a wiki page
or a commit message: the owner reads one queue, `design/waiting/`.

## 4. One commit

When the route is done, `node ${CLAUDE_PLUGIN_ROOT}/scripts/init.mjs --target <repo> --finish`.
It makes one commit of every file changed since the setup started, with the first entry of
`design/release-notes.md`, on `design-assembly/setup` when the repository stands on its default
branch: what the plugin's commands wrote, and what was changed by hand during the setup (a mended
reference implementation, a line of the wiki), which it names under `also committed:`. Only a file already
changed before the setup started stays out, and is named: read the names out. So write everything
the setup needs (the wiki's line included) before `--finish`, and nothing after it. It never pushes.
Make no other commit during the setup. A file that looks like a secret (`.env.local`, a key) or a
tool's output (`playwright-report/`, `test-results/`, `.playwright-mcp/`) is never committed:
`--finish` names it and stops, committing nothing. Tell the person; add it to `.gitignore` or take
it away, then run `--finish` again. Never read a secret out.

`--finish` ends green or says what is red: the setup lays the plugin's lengths as tokens, a frame
with its intake row, a primary colour whose button still reads on hover, and the floor's reference
implementation as the plugin's browser checks hold it. Run the repository's own check after it; where
something is still red, say what, never leave it unsaid. Where a line says `stylesheet changed:`,
read it out: in a workspace that stylesheet can be the library's, shared by every application, and
every body row of the library's table on the screens that exist grows to the row height it names.

## With no one there

A tool that sets repositories up calls `init.mjs --target <repo> --starter --finish` right after it
laid the floor. Nothing is asked of anyone: the route runs, the foundation is laid, the cards wait
on the sheet for the owner's first look, and the setup is one commit.
