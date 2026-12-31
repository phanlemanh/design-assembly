// No empty state dresses a link as a button, however the link is written and however it reaches the
// block (spec 0038, slice 3; the parked row of 2026-12-20). Two real screens stood behind a green
// gate: a button that draws a link, and a link handed to the block through a prop.
import "./helpers/own-cores.mjs";
import assert from "node:assert/strict";
import { test } from "node:test";

import { emptyStateProblem } from "../templates/tools/design-assembly/empty-state.mjs";

const SKIP = ["src/components/ui/"];
const ALIASES = [["@/", "src/"]];
const said = (files) => emptyStateProblem(files, SKIP, ALIASES) ?? "";
const inside = (drawn) => ({
  "src/a.tsx": `export const A = () => <Empty><EmptyContent>${drawn}</EmptyContent></Empty>;\n`,
});

test("every way to write a link that looks like a button is found in an empty state", () => {
  for (const drawn of [
    '<a href="/x" className={buttonVariants({ variant: "outline" })}>{w}</a>',
    '<Link href="/x" className={cn(buttonVariants(), "w-full")}>{w}</Link>',
    '<NavLink to="/x" className={buttonVariants()}>{w}</NavLink>',
    '<Button nativeButton={false} render={<Link href="/x" />}>{w}</Button>',
    '<Button variant="outline" render={<a href={address} />}>{w}</Button>',
    '<Button asChild><Link href="/x">{w}</Link></Button>',
    '<Button href="/x">{w}</Button>',
  ])
    assert.match(
      said(inside(drawn)),
      /src\/a\.tsx: an empty state dresses a link as a button/,
      drawn,
    );
});

test("a button that acts, a plain link and a link that looks like one are not", () => {
  for (const drawn of [
    "<Button onClick={add}>{w}</Button>",
    "<Button render={<span />}>{w}</Button>",
    '<p>{w} <a href="/help">{w}</a></p>',
    '<p>{w} <Link href="/x" className="underline">{w}</Link></p>',
    '<Button variant="link" render={<Link href="/x" />}>{w}</Button>',
    '<Link href="/x" className={buttonVariants({ variant: "link", size: "sm" })}>{w}</Link>',
    // It stays on this screen, so the person fills the list here.
    '<Button render={<Link href="?draft=new" />}>{w}</Button>',
  ])
    assert.equal(said(inside(drawn)), "", drawn);
  // Outside an empty state a link may look like a button.
  assert.equal(
    said({
      "src/d.tsx": 'export const D = () => <Button render={<Link href="/x" />}>{w}</Button>;\n',
    }),
    "",
  );
});

test("the state of a whole page, which holds the page's own heading, is no empty list", () => {
  const page = (heading) => ({
    "src/not-found.tsx": `export const NotFound = () => <Empty><${heading}>{t}</${heading}><Link href="/" className={buttonVariants()}>{w}</Link></Empty>;\n`,
  });
  assert.equal(said(page("h1")), "");
  assert.match(said(page("h2")), /src\/not-found\.tsx/);
});

const PANE = `import { Empty, EmptyContent } from "@/components/ui/empty";

export function PaneState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <Empty>
      <h3>{title}</h3>
      {children ? <p>{children}</p> : null}
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
}
`;
const user = (action, more = "") => `import { PaneState } from "@/components/pane-state";

export function Inbox() {
  return (
    <PaneState
      title={t}
      action={${action}}
    >${more}</PaneState>
  );
}
`;

test("a link handed to the block through a prop is found where it is handed over", () => {
  const files = (action, more) => ({
    "src/components/pane-state.tsx": PANE,
    "src/inbox.tsx": user(action, more),
  });
  const link =
    '<Touch><Link href={next} className={buttonVariants({ size: "sm" })}>{w}</Link></Touch>';
  const found = said(files(link));
  assert.match(found, /src\/inbox\.tsx: .*PaneState.*through action/);
  assert.doesNotMatch(found, /pane-state\.tsx/);
  assert.match(
    said(files("null", `<Button render={${"<Link href='/x' />"}}>{w}</Button>`)),
    /through children/,
  );
  assert.equal(said(files("<Button onClick={retry}>{w}</Button>")), "");
  assert.equal(said(files('<Link href="/x">{w}</Link>')), "");
});

test("the prop is followed through every block that hands it on, and through a file that exports it again", () => {
  const files = (emptyAction) => ({
    "src/components/region-state.tsx": `function StateBlock({ kind, children }) {
  return <Empty data-kind={kind}>{children ? <EmptyContent>{children}</EmptyContent> : null}</Empty>;
}

export function RegionEmpty({ why = words.why, action }) {
  return (
    <StateBlock kind="empty" description={why}>
      {action}
    </StateBlock>
  );
}
`,
    "src/components/region.tsx": `import { RegionEmpty } from "./region-state";

export function Region({ rows, emptyAction: whenEmpty, toolbar }) {
  return rows.length === 0 ? <RegionEmpty action={whenEmpty} /> : <Table toolbar={toolbar} />;
}
`,
    "src/components/index.ts": 'export { Region as DataRegion } from "./region";\n',
    "src/sent.tsx": `import { DataRegion } from "@/components";

export const Sent = () => (
  <DataRegion
    toolbar={<Button render={<Link href="/new" />}>{w}</Button>}
    emptyAction={${emptyAction}}
  />
);
`,
  });
  assert.match(
    said(files("allowed ? (<Button render={<Link href={address} />}>{w}</Button>) : undefined")),
    /src\/sent\.tsx: .*through emptyAction/,
  );
  // The toolbar is drawn outside the empty state: a link there may look like a button.
  assert.equal(said(files("undefined")), "");
});

test("a prop read whole, and one with a name of its own in the block, are followed too", () => {
  const files = {
    "src/blank.tsx": "export const Blank = (props) => <Empty>{props.action}</Empty>;\n",
    "src/use.tsx":
      'import { Blank } from "./blank";\nexport const Use = () => <Blank action={<Button href="/x">{w}</Button>} />;\n',
  };
  assert.match(said(files), /src\/use\.tsx: .*through action/);
});

test("a skipped file is not named, and what it declares is still read", () => {
  const files = {
    "src/components/ui/blank.tsx": `export function Blank({ action }) {\n  return <Empty>{action}<Button href="/x">{w}</Button></Empty>;\n}\n`,
    "src/use.tsx":
      'import { Blank } from "@/components/ui/blank";\nexport const Use = () => <Blank action={<Button href="/x">{w}</Button>} />;\n',
  };
  const found = said(files);
  assert.match(found, /src\/use\.tsx/);
  assert.doesNotMatch(found, /ui\/blank\.tsx/);
});
