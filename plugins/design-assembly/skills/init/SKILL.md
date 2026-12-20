---
name: init
description: Start here, in one sitting — detect what a repository already has, what this session holds and what this machine has, and show one draft that says first where each of the seven parts of the design system stands today and where this route takes it, how many cards the owner will see on one sheet, the inputs the setup uses and the repository's check; then choose and declare what is easy to change again, run the route (new, adopt or upgrade) that lays the ledgers and the foundation, whoever is there, and end with one commit of the setup made only on a green check, or take the setup back with --abandon. Use when the user asks how to start with this plugin, to set the plugin up in a repository, to "init" or "set up" the design system, to bring an older copy of the plugin's tool up, or to declare the plugin and its tools for the team. Not for answering the cards (that is decide).
---

# Init: one command to start with

The setup has a fixed result (spec 0030): the same inputs give the same commit. This command asks
nothing itself and answers nothing for anyone. What is easy to change again it chooses by the
plugin's recommendation and declares, one line each on the setup's list (`chosen:setup`), with
what it rests on and the command that changes it. What is the owner's (the principles, the
direction, the colour roles, the icon set, the words of a mark) waits as cards on one sheet, which
the owner answers with `/design-assembly:decide`. Every file of the setup is written by a command
of the plugin; the session runs the commands, reads their lines to the person, and writes no file
itself. It never installs anything, never signs in, never approves a server, never writes a
permission rule, a token or a secret, and never pushes. On the machine it runs the read-only probes
the plug files list and the repository's check, the command its draft prints under `check`, and
nothing else.

Scripts are in `${CLAUDE_PLUGIN_ROOT}/scripts/` (if the variable is not expanded, use the `scripts/`
folder two levels above this file).

## 1. Detect and show the draft

`node ${CLAUDE_PLUGIN_ROOT}/scripts/init.mjs --target <repo> --session --dry-run`, with what only
the session knows, each as a flag of its own, never several names in one value:

- `--skill <name>` for each skill or slash command the session lists, `--server <name>` for each
  server it has, `--needs-sign-in <name>` for each server that waits for a sign-in. A name no plug
  file declares is passed over and changes nothing.
- `--starter` where no one is there.
- `--design-file <path>` for a saved design file (`.fig`) the owner gave from outside the
  repository.
- `--registry <name>=<address>` for a registry the owner named, as
  `@reui=https://reui.io/r/{name}.json`, and `--registry-key <name>=<VARIABLE>` where it needs a
  key: the name of the variable of the environment that keeps the key, never the key. A value that
  looks like a key is refused, and never repeated.
- `--check "<command>"` where the repository declares no check (no `check` target in its Makefile,
  no `check` script): the setup ends only on a green check, so without one it stops at the draft.
- `--default-branch <name>` where the remote does not say which branch is the default: where the
  remote names none and git knows neither `main` nor `master`, the draft stops and asks for it.
  A default branch of another name, read or given, is written on the gate's checks that compare a
  branch with it. Where the remote names none and none is given but git knows `main` or `master`,
  the draft's `compares with:` line says which one the gate will take: if the default branch is
  another, run again with `--default-branch`.

The draft makes the run on a copy of the repository in the temporary folder and says what it did
there, so what it promises is what the run does. The copy never holds a file that looks like a
secret (`.env` and its kin, keys) nor one git ignores, except the installed packages and the files
the setup merges into, and it is removed when the draft ends. Show the first lines to the user as they are, in
one message:

- `destination:` the seven parts, each with where it stands today and where this route takes it
  (`tới`, `lùi` or `chưa tới`).
- `cards:` how many cards the owner will see, on one sheet.
- `one branch, one commit:` where the setup's one commit will go.
- `inputs:` the twelve inputs the result is a function of, one line each; nothing else changes a
  file.
- `check parts:` the parts of the repository's check, each run by name.

The rest is compact: `route:` and why, `would write:` every file (what `--finish` writes
included), `plugs:` where each plug from outside stands (a next step is information, never a
recommendation), `on this machine:` what each read-only probe found, `declares:` what
`.claude/settings.json` and `.mcp.json` declare, `chosen and declared:` what the setup chose alone
and how to change each, and `kept:` an entry a team already keeps, which stays as the team wrote it.
The codes of the plugin's limits are not printed; `--limits` names them for whoever works on the
plugin.

## 2. Run

Run it again without `--dry-run`, with the same flags. In a git repository it first runs the
repository's check at BASE, part by part, before it writes anything: a part that cannot run (a
package or a tool missing) stops it, nothing written, and says to install first; every part red
stops it too. A part red at BASE while others are green is named (`red at base:`) and does not stop
it. What the check wrote that git does not keep is named under `written by the check, left out:`.

Then it lays the setup, by route:

- **new**: the ledgers, the blueprint and the foundation, whoever is there, from a design file the
  owner put in the repository (or gave with `--design-file`), else the first recommended
  direction, marked «máy chọn, chưa ai duyệt». The floor's motion and both theme modes are
  declared, not asked. Where the screens already draw the library's table, its rows keep the height
  they have, and the line `stylesheet changed:` says no row that exists changes.
- **adopt** (the root of a workspace included): the ledgers from the repository's own values.
- **upgrade**: the upgrade's preview first; where it would leave the gate red or lose entries of a
  ledger, nothing is written, nothing committed, and it ends with `2` naming what would be red;
  else it brings the tool up and goes on as every route.

On every route it writes a registry given with `--registry` into the library's settings
(`components.json`), adds the plugin's tool folder to the linters' and the formatter's ignores the
repository keeps, and declares each. A value read from a design file is recorded as read
(`read_from`, `read`), never as the owner's answer. A design file the owner picks once the setup
is laid is recorded with `node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --read-from <path>`,
which writes the same keys and applies them. It ends with:

- `0`: nothing waits.
- `1`: cards wait on the owner. Not an error.
- `2`: a wrong call, a file it would merge into that cannot be read, a check that cannot run or is
  red, or an upgrade whose preview is red. The reason is on the error stream and nothing is
  written. Say the reason as it is; never mend a file yourself.

While the setup is open, the plugin's guard stops an edit of a file of the repository, a commit, a
reset, a rebase and a branch made outside the plugin's commands, and a write into `design/` by a
redirection: each refusal names the command that does the thing, and the way out.

## 3. The owner's cards

Follow the `next:` lines in order: the one sheet (`/design-assembly:decide`), where the owner's
answers are recorded with `decide.mjs --answers`, and, with a person there on a new repository, the
guide `/design-assembly:new`, which shows the sheets the cards are about. Never put a card to the
owner outside the sheet.

### Every owner question goes to the waiting queue

What the setup chose alone is on its list already, each line with the command that changes it.
Anything else you choose alone and could change again easily is declared on the same list, one
choice each, with the command that changes it:
`node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --chosen --screen setup --choice '{"kind":"setup","what":"…","where":"FILE:LINE","basis":"…","change":"…"}'`.
A question only the owner can decide, by the closed list of what is hard to undo, or where two
decided sources say two things, is asked with
`node ${CLAUDE_PLUGIN_ROOT}/scripts/decide.mjs --target <repo> --ask …` (see `/design-assembly:decide`).
An owner question or a choice made alone goes there, and never in a spec, a document, a wiki page
or a commit message, nor in the last answer: the owner reads one queue, `design/waiting/`. Where the repository's copy of the tool cannot read
that queue yet, `decide` says to upgrade first and writes nothing: run `init` again, which brings
the tool up.

## 4. One commit

`node ${CLAUDE_PLUGIN_ROOT}/scripts/init.mjs --target <repo> --finish`. It writes what only it
writes (the first entry of `design/release-notes.md`, a line of the repository's log where it keeps
one in the floor's shape), runs the repository's check again, part by part, with the gate the setup
laid, and commits only on green:

- A part green at BASE and red now is run once more. Red again: nothing is committed, it ends with
  `2` naming the part (`red: <part>`), says it is a fault of the plugin, and leaves the files for a
  person to see and the setup open. Never mend it yourself: say what is red.
- Green the second time: it is named `flaky:` and the commit goes on.
- Green: one commit of every file changed since the setup started, on `design-assembly/setup` when
  the repository stands on its default branch. Its message carries the inputs, their hash, where
  the setup started and the tree it made; `status` reads that tree later, and says `setup: kept`
  or what changed after it.

A file changed by hand during the setup goes in and is named under `also committed:`; a file
already changed before the setup started stays out and is named. What the check wrote is left out
and named. A file that looks like a secret (`.env.local`, a key) or a tool's output changed during
the setup is never committed: `--finish` names it and stops. Tell the person; never read a secret
out. It never pushes, and no other commit is made during the setup.

Where a line says `stylesheet changed:`, read it out: in a workspace that stylesheet can be the
library's, shared by every application.

## The way out

`node ${CLAUDE_PLUGIN_ROOT}/scripts/init.mjs --target <repo> --abandon`, at any time; with
`--dry-run` it says first what it would do. `<repo>` is the root the setup runs on, the one the
guard's refusal names: from a folder inside it, `--abandon` and `--finish` refuse and change
nothing. While the setup is open (a red `--finish`, a session
that stopped half way), it puts back every file the setup's commit would hold, as it was at BASE: a
file git keeps from HEAD, a file git passes over from the copy the setup kept of it, and only a file
that was not there is taken away. It names each, leaves a file changed before the setup as it is,
and closes the setup. Once the setup's commit is made, it goes back to the branch the setup started
on (the setup's branch is kept for the owner), or, where the commit is on that branch, makes one
commit that undoes it; no commit is rewritten.

## With no one there

A tool that sets repositories up calls `init.mjs --target <repo> --starter --finish` right after it
laid the floor, with `--check` where the repository declares none. Nothing is asked of anyone: the
route runs, the foundation is laid, the cards wait on the sheet for the owner's first look, and the
setup is one commit, made on a green check.
