---
name: references
description: Gather references for one kind of screen from several kinds of source — real products of the same domain, published usability research and design-system guidance, the component kit's own examples, screen libraries as a supplement, and what the owner observed of the product's own users — record where each came from, count a point as a shared pattern only when two independent sources show it, set each shared pattern beside the repository's page of that kind, and put where the page says otherwise or nothing on the owner's decision sheet as questions, never as answers. Use when the user asks for references, inspiration or "how do others do this screen", before a new kind of screen is built or its page is written, or when one source (one screen library, one kit's demos) gave too little. Not for choosing a plug (that is plugs), and not for building the screen.
---

# References from many sources

The plugin's plug at the reference socket (spec 0035). **You gather; the script keeps the record and
checks it.** The script calls no model, fetches nothing, and never writes the page of the kind or
the sources ledger. Nothing you find is applied before the owner answers.

Scripts are in `${CLAUDE_PLUGIN_ROOT}/scripts/` (if the variable is not expanded, use the `scripts/`
folder two levels above this file).

## 1. The question

Name the kind of screen as its page is named: `design/patterns/<kind>.md` (for instance `ho-so-can`
or `list`). Read that page first. Write the reference question of the kind: what the user must get
done there, in the product's own words. For a panel of one record: what the user must see on
opening one record, and how they edit it.

Then write, for each kind of source you will use, the question it answers (`asked` in the record):
the same question asked of what that source can tell.

## 2. Gather from several kinds of source

Use at least three of `product`, `research`, `kit` and `users`. A `library` adds to them and never
counts toward the three.

- **`product`**: real products of the same domain and the same users (for a real-estate brokerage
  tool in Vietnam, the products Vietnamese brokers use). Look with the browser. A public page is
  `access: public`. A part behind a sign-in is looked at only through the person's own account,
  and only after the person signed in themselves in the browser; never type a password, and never
  make an account. Such an item is `access: own-account`, and it is described in words: no picture
  of it is kept, since what is behind a sign-in is someone's data.
- **`research`**: published usability research and design-system guidance (web search). Name the
  page and what it found, not your summary of a field.
- **`kit`**: the component kit's own examples, through the shadcn tools of the session over the
  registries in `components.json` (blocks such as `@reui/solution-inventory-8`). A vendor's demo
  shows what the kit can build, not how this product's users work: say what it shows, and give
  every block of one registry the same `origin`.
- **`library`**: a screen library the session holds (`/design-assembly:plugs` names the plugs of
  the reference socket from outside). The `origin` is the product the screen comes from, not
  the library. Keep only screens of the kind asked; say so when the library has none.
- **`users`**: what the owner observed of the product's own users. Only the owner gives it: ask
  for it once in plain words, and go on without it if none is given.

What leaves the machine is the words you search for and the addresses you open. Never paste the
repository's code, data or screens into a search or a form.

## 3. The record

Write `design/references/<kind>.json`:

```json
{
  "kind": "ho-so-can",
  "question": "What must the broker see on opening one listing, and how do they edit it?",
  "language": "en",
  "name": "Unit record",
  "asked": { "product": "…", "research": "…", "kit": "…" },
  "items": [
    {
      "id": "p1",
      "source": "product",
      "origin": "the product or publisher that made it",
      "where": "the address, or the registry item",
      "on": "YYYY-MM-DD",
      "access": "public",
      "shows": "what it shows, in one or two sentences",
      "picture": "design/references/ho-so-can/p1.png"
    }
  ],
  "points": [
    {
      "id": "status-beside-name",
      "says": "what the items show, as one point",
      "items": ["p1", "r1"],
      "page": "matches | contradicts | missing",
      "line": 9,
      "quote": "the words of that line of the page",
      "recommend": "what you recommend the owner do",
      "because": "what that rests on",
      "about": "look | behaviour",
      "recommends": "keep | change",
      "shots": {
        "keep": ["keep-360.png", "keep-1440.png"],
        "change": ["change-360.png", "change-1440.png"]
      },
      "trial": {
        "path": "/proto/ho-so-can?thu=edit-in-place",
        "file": "src/app/proto/ho-so-can/page.tsx"
      }
    }
  ]
}
```

- `language` is the language the questions and the sheet are written in: `en` (the default) or
  `vi`. Write it as the repository writes its documents, and write `question`, `asked`, `says`,
  `recommend` and `because` in that language, so the owner never reads half of a question in one
  language and half in another.
- `name` is the kind as the owner calls it, in the record's language («Hồ sơ căn», not
  `ho-so-can`): the questions and the sheet name the kind by it. Without it they use the first
  `# ` heading of the page of the kind, and without one the kind's code.
- `access` is for a `product` only. A `picture` lives under `design/references/<kind>/`; crop it to
  the part that shows the point. An item that shows a screen anyone can open (a `product` with
  public access, a `library` screen, a `kit` block) keeps its picture when a point that becomes a
  question rests on it; elsewhere a picture is optional. What is behind the person's own sign-in
  is described in words, never kept as a picture.
- A point is a **shared pattern** when its items come from two origins or more; from one origin it
  is an **idea**, kept apart and never asked. Two blocks of one kit, or two screens of one product,
  are one origin.
- Sort every shared pattern against the page: `matches` (the page says so), `contradicts` (it says
  otherwise) or `missing` (it says nothing). `matches` and `contradicts` give the line and its
  words; `missing` gives none. `contradicts` and `missing` give `recommend` and `because`: you lead
  as an adviser, and the owner chooses. Recommend keeping the page where the references do not
  show something better for this product's users.
- Without a page of the kind, leave `page` out or say `missing`: nothing is asked point by point.

### What a question shows the owner (spec 0036)

The owner chooses by sight: every point that becomes a question (`contradicts` or `missing`) shows
pictures of the repository's own screen, not only words.

- `about`: `look` when order, place or density is the point (pictures are enough), `behaviour` when
  editing, a flow or a state that changes on a click is (the owner also gets a page to click).
- `recommends`: which group of pictures your recommendation is, `keep` (the screen as it stands)
  or `change`.
- `shots.keep`: draw the screen of this kind as it stands, as review draws it
  (`review.mjs <screen id> --out DIR`), at the narrowest and the widest width the page declares,
  in light. `shots.change`: build the change on the same screen with the repository's own
  components and tokens, draw it the same way, then put the change back. Never redraw a screen in
  separate HTML or an artifact: the owner approves what will be built.
- Where review cannot reach the screen by its route alone (the kind opens as a panel on another
  screen, as a record opened by `?record=` on a list does, or the screen needs a sign-in), say how
  a person reaches it in the repository's `design/reach.json`, with the session its own browser
  tests write (review skill, spec 0037), and draw it with `review.mjs <screen id> --states --out DIR`.
  Where that cannot be done yet (the repository's tests write no session), draw it with the
  repository's own browser tests instead, at the same widths and in light, and say in `because`
  how the pictures were drawn. Never draw the sign-in page under the kind's name.
- Put both groups in the folder git shares between worktrees, never in the tree:
  `$(git rev-parse --git-common-dir)/design-assembly/shots/reference-<kind>-<point id>/`, and name
  the files in `shots`. The command checks each one is there.
- Where the change cannot be built yet (data the repository does not keep, a component it does
  not have), leave `shots.change` out and say why in `no_trial`. One of the two, always.
- A `behaviour` point also gets a page to click: build it under the repository's own `proto`
  route, or the route its prototypes use, with the repository's components, and name its route
  and file in `trial`. Where there is no change to build, `no_trial` covers it. Build the behaviour
  on the kit's own component for it (a collapsible part on the kit's Collapsible, a menu on its
  menu), never by hand on a plain button: a kit's button may paint itself when it carries an
  attribute such as `aria-expanded`, and the trial then shows a look the change would not have.
  Leave the screen itself as it is: the trial page shows the change beside it.

## 4. Run it

`node ${CLAUDE_PLUGIN_ROOT}/scripts/references.mjs --kind <kind> --target <repo>`

It reads the record and says how many items of each kind of source it has, whether the gathering is
wide, each shared pattern and where it stands against the page, and each idea. Add `--json` for the
data. It ends with:

- `0`: the gathering is wide and no question is left to ask or waits.
- `1`: work is left: the gathering is narrow (gather from the kinds it names), a question is not
  asked yet or waits on the owner, or there is no page of the kind.
- `2`: a wrong call or a record that does not hold; the reason is on the error stream and nothing
  is written. A quote no longer at its line means the page changed: sort that point again.

Then `--write` (with `--dry-run` first to see the files) writes the reference sheet,
`design/references/<kind>.md`, and puts each `contradicts` and `missing` shared pattern on the
waiting list as a question, with its pictures and its trial page. Asking again writes nothing new.
A repository whose copy of the tool predates the pictures of a question is refused: upgrade it
first. Tell the owner the questions wait on
the decision sheet (`/design-assembly:decide`), and that the sheet of references shows every
source and picture.

Without a page of the kind, the shared patterns are material for a new page, and a new page is the
owner's call: ask it with `decide --ask --item pattern:<kind>` and do not write the page.

## 5. After the owner answers

The answer takes its pictures into `design/shots/<question id>/`, and the trial page goes where
the answer kept the screen as it stands. Run it again: an answered question is named with its
answer. Carry each answer to the page of the
kind yourself, in its own words, then sort that point again (it now matches). A refused point stays
on the sheet as refused, and is not asked again.
