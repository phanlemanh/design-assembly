---
name: audit
description: Audit a repository's design system without changing it — measure how many of the standard design decisions it answers, say which are held, claimed, recorded, not held, bypassed or have no row, which deliverable tier the repository has reached, what the next tier is missing, and which skill to run next; or, with --parts, how far it reaches each of the seven parts of the design system release. Works on any repository, whether it has no design system, a partial one or a complete one. Use when the user asks where their design system stands, how deterministic or complete it is, what to do next, or why a design check fails.
---

# Audit the design system of a repository

Read-only. It changes nothing in the repository, and it does not need the design floor. Run it
first on any repository, before the guide and before adopting. Only when asked for a document
does it write a file, and only into the folder named.

Scripts are in `${CLAUDE_PLUGIN_ROOT}/scripts/` (if the variable is not expanded, use the `scripts/`
folder two levels above this file).

## 1. Run it

`node ${CLAUDE_PLUGIN_ROOT}/scripts/audit.mjs --target <repo>`. Without `--target` it reads the
folder it is run from. Add `--all` to list every core decision, not only the open ones, and
`--json` for the data; another plugin calls it that way. Beside what the report prints, the data
has `tier` (the tier reached, its state, and the next one), `missing` (what the next tier lacks:
each open core decision and each artifact that is not there) and `blind` (every open row of
`references/limits.json`).

It ends with:

- `0`: done.
- `1`: done, and a decision is `not held`, `FAILING` or `BYPASSED`. Not an error: it is the
  repository's own work, listed first in the report.
- `2`: a wrong call, or a repository that cannot be read. The reason is on the error stream, and
  nothing is printed as an answer. Repeat the reason; do not guess a state.

It measures the repository against `references/standard-decisions.json`: the decisions a design
system has to answer. A decision seen in two or more sources is core; a tier needs its core
decisions.

## 2. Read the first lines

- `source files read`: the repository's own screens and components, searched for values written
  around a scale. Files of the component library are left out.
- `coverage`: "N of M core decisions answered", then how: held and re-run here, claimed and not
  re-run, recorded. Give the three numbers separately. Never add claimed to held.
- `beyond the core`: rows of the ledger for standard decisions only one source names. They are not
  in the coverage numbers.
- `ledger`: every row of `design/decisions.yaml`, core or not, and how many name a check that
  exists and is wired into the gate.

A decision is answered only when the ledger has a row for it. What the audit can see without a row
is printed under the decision as `seen:` and is not an answer.

## 3. Read the states

| State       | Meaning                                                                    | What closes it                                                                                        |
| ----------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `held`      | This plugin's tool ran the check now and saw it fail on a changed copy     | Nothing. `covers:` says how far the check reaches                                                     |
| `claimed`   | The ledger names a check that exists and is wired in; nothing here ran it  | Nothing, if the claim is true                                                                         |
| `recorded`  | The ledger has a row for a person's call. No check, by design              | Nothing. A `note:` under it says when the guide proposed it and nobody confirmed                      |
| `not held`  | The ledger has a row for it, and the row names no check                    | A check, and its pointer in the row. `seen:` names a proof the row does not point at, if one is there |
| `no row`    | The ledger has no row. `seen:` says what the repository shows, if anything | See below                                                                                             |
| `undecided` | The audit can see that nothing answers it                                  | A person decides                                                                                      |
| `BYPASSED`  | The repository's own source goes around it in the places listed            | Fix those places first: a check would fail today                                                      |
| `FAILING`   | Its check fails, or its pointer does not resolve                           | Read the reason printed under it                                                                      |

Under a `no row` decision, `seen:` is one of:

- "a proof the repository already runs": a lint rule or a tool. Adopting adds the row.
- "a proof the ledger cannot point at yet": usually a test that does not name its decision.
  Adopting reports it and adds nothing.
- a value that looks like the answer, ending in "a person confirms it". It is not the person's
  decision until they say so.
- nothing: never decided, or decided somewhere the audit cannot read.

## 4. Read the tiers

Lowest first: audit, foundations, core components, interaction patterns and content guidelines,
templates, governance (`references/tiers.json`). Each says:

- `reached`: every core decision is held or recorded, and the artifacts are in place.
- `claimed`: complete, but some decisions rest on checks the audit did not re-run. Say so.
- `not reached`, with the open decisions and the missing artifacts. A missing artifact is printed
  with the path the acceptance kit reads it from and, in brackets, what it is.
- `complete, but a lower tier is not`: its own decisions and artifacts are there. It does not count
  as reached while a tier below it is not.

## 5. Say what to do next

The last line, `next:`, names the skill to run. It is decided from the files, not from a reading of
the report: follow it, and repeat its reason to the person.

- `/design-assembly:new, ...`: the repository has no brand colour of its own. The guide chooses
  the values with the person, and ends by adopting what the repository already proves: there is
  no separate adopt step to run after it.
- `/design-assembly:adopt`: there is something to take in. When it adds "Not the guide", the
  stylesheet has a primary color role of its own, which the guide would replace.
- "nothing more to generate or adopt now": the scripts have nothing left to do. The line names
  what the repository can still close by itself, such as a test that needs a `decision:<id>` tag;
  the rest belongs to layers this version does not build. Do not invent a way to close those.

Before that line:

- Anything `BYPASSED` or `FAILING`: list it first. That work is the repository's own.
- The lowest tier that is not reached: name its open decisions and missing artifacts. Do not list
  higher tiers in detail unless asked.
- If the ledger uses older layer names, say that they are read as they are and can be renamed
  whenever convenient.
- Say what the audit does not measure: whether the screens look good or serve their users.

## 6. The design audit report, a document to hand over

`node ${CLAUDE_PLUGIN_ROOT}/scripts/audit.mjs --target <repo> --out <folder>` writes
`design-audit-report.html` into that folder: the same audit on the frame every document of this
plugin shares. Without `--out` no file is written. A relative folder is read from where the
command is run, never against the repository. With `--json`, `files` lists what was written.

- The six parts, always in this order: the cover (the document's name, the repository, the date,
  the plugin's version, the scope examined), one page for the person who decides (the conclusion,
  the three things most worth attention, what they must decide), the findings by severity with
  their evidence, the recommendations with what each rests on and what to do, the next steps with
  the command to run, and what the document does not see. A part with nothing to show says so in
  one line.
- Severity: `high` is a decision that is `FAILING` or `BYPASSED`; `medium` is a row with no check,
  a proposal nobody confirmed, a ledger off the contract's shape, or a lint exception with no
  reason; `low` is a tier resting on a claim, and what the next tier lacks; `note` is for the
  record.
- Under the findings, a table of every tier with the core decisions still open in it; with
  `--all`, every core decision.
- The date on the cover is the day of the repository's last commit, never today's: the same
  repository gives the same page, byte for byte.
- `--format pdf` also prints `design-audit-report.pdf` from the page, with the browser in the
  repository's own packages. Where there is none, the page is still written, the call ends with
  `1`, and the screen says why.
- The report has no chapter on accessibility yet, and no picture beside a finding: its last part
  says so. Do not present it as a conformance report.
- Give the person the path the screen prints after `document:`. Do not rewrite the document's
  findings in your own words, and do not add a recommendation it does not make.

## 7. The seven parts of the design system release

`node ${CLAUDE_PLUGIN_ROOT}/scripts/audit.mjs --target <repo> --parts` prints seven lines, one for
each part of the release: P1 decisions and principles,
P2 foundations, P3 frame, P4 components, P5 contract with the builder, P6 gate, P7 version. Each
line is `P<n> <state> — <reason>`, the state one of:

- `tới`: its files are there, their checks pass, and what it decides reaches the builder: the rules
  page names it, or sends the builder to the screen brief that reads it.
- `lùi`: it runs on the plugin's fallback (the standard decisions, the floor's tokens, the owned
  frame, the starter kit). Not a fault. The reason says whether the fallback is declared: the
  frame is, once the foundation laid its page with the plugin as its source (spec 0026).
- `chưa tới`: a file is missing, a check fails, or what is decided does not reach the builder. The
  reason names the first thing found. Among them: no principle written at all (P1); a typeface or
  icon set in use with no pin in `design/sources/` (P2); a registry the library's settings name,
  or a frame of the repository's own, that no page under `design/patterns` names as its source, or
  a page with no source once the foundation is laid (P3); a rules page whose front matter does not
  read (P5); a stamp that git shows
  was upgraded, since an upgrade leaves no release note yet (P7, gap S4). In a shallow or partial
  clone a check that reads what the branch adds lacks the history it needs: P6 does not count it
  as failing, says whether the gate passes cannot be told, and does not claim the part reached, as
  P7 does for a stamp the clone does not hold.

It is asked alone: `--all`, `--out` and `--format` are refused beside it. `--json` gives the same
seven parts as data. It ends with `0` for any folder it can read, whatever the parts say, and with
`2` when the target is not a folder. It writes nothing and runs no `make` and no build. The gate's
checks are this plugin's, run in memory as the rest of the audit runs them, and P6 says so with the
plugin's version when the stamp names another. Two things run outside the process. Git is read
with several commands (`rev-parse`, `merge-base`, `ls-tree`, `show`, `diff`, `ls-files`,
`check-ignore`, `log`): no lock is taken, the index is read through a copy so a refresh never
reaches it, and nothing is fetched, not in a shallow clone nor for an object a partial clone left
out. The checks of a lint decision run the repository's own `eslint.config.*` in a child process:
that file is the repository's code, so what it does when loaded is the repository's, and the
command cannot promise it only reads. A file the repository keeps out of git that is not written
yet is named, not counted as a failure.

Give the seven lines as printed. Do not turn a `lùi` into a fault, and do not call a part `tới`
that the command did not.

Use the terms in `references/vocabulary.json`.
