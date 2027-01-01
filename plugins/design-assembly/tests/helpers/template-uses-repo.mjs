// A small repository with one template drawn at three places, for the template uses command
// (spec 0038): a list page names `Table` as its frame; three lists draw it, one through a file
// that hands it on and under another name; a file of tests draws it too and is no place.
const page = (name, template, module, globs) =>
  [
    "---",
    `nhom: ${name}`,
    "khuon:",
    `  ten: ${template}`,
    ...(module ? [`  nhap: "${module}"`] : []),
    "nhan_dien:",
    ...globs.map((glob) => `  - "${glob}"`),
    "---",
    "",
    `# ${name}`,
    "",
  ].join("\n");

const screen = (id) =>
  [
    `  - id: ${id}`,
    `    route: /${id}`,
    "    title: null",
    "    family: list",
    "    status: built",
  ].join("\n");

export const LIST_PAGE = "design/patterns/list.md";
export const TEMPLATE = "src/components/table.tsx";
export const ORDERS = "src/lists/Orders.tsx";

// The place that passes `resizable`, and the same file before the branch added it.
export const ORDERS_NOW = [
  'import { Table } from "@/components/table";',
  "",
  "export function Orders({ rows, t }) {",
  '  return <Table title={t("orders")} rows={rows} resizable density="compact" />;',
  "}",
  "",
].join("\n");
export const ORDERS_BEFORE = ORDERS_NOW.replace(" resizable", "");

export const FILES = {
  // Only two of the three lists are named: a use is a use whether or not the page lists the file.
  [LIST_PAGE]: page("list", "Table", "@/components/table", [
    "src/lists/Orders.tsx",
    "src/lists/Customers.tsx",
  ]),
  "design/screens.yaml": `version: 1\nscreens:\n${["orders", "customers", "returns"].map(screen).join("\n")}\n`,
  "src/screens.ts": [
    "export const SCREENS = [",
    '  { path: "/orders", load: () => import("@/pages/OrdersPage") },',
    '  { path: "/customers", load: () => import("@/pages/CustomersPage") },',
    '  { path: "/returns", load: () => import("@/pages/ReturnsPage") },',
    "];",
    "",
  ].join("\n"),
  "src/pages/OrdersPage.tsx":
    'import { Orders } from "@/lists/Orders";\nexport const OrdersPage = () => <Orders rows={[]} t={String} />;\n',
  "src/pages/CustomersPage.tsx":
    'import { Customers } from "@/lists/Customers";\nexport const CustomersPage = () => <Customers rows={[]} t={String} />;\n',
  "src/pages/ReturnsPage.tsx":
    'import { Returns } from "@/lists/Returns";\nexport const ReturnsPage = () => <Returns rows={[]} t={String} />;\n',
  [TEMPLATE]: [
    'import { Toolbar } from "./table-toolbar";',
    "",
    'type Props = { title: string; rows: unknown[]; resizable?: boolean; density?: "compact" | "roomy" };',
    "",
    "export function Table({ title, rows, resizable, density }: Props) {",
    "  return (",
    "    <section data-resizable={resizable} data-density={density}>",
    "      <Toolbar title={title} />",
    "      {rows.length}",
    "    </section>",
    "  );",
    "}",
    "",
  ].join("\n"),
  "src/components/table-toolbar.tsx":
    "export function Toolbar({ title }: { title: string }) {\n  return <h2>{title}</h2>;\n}\n",
  "src/components/index.ts":
    'import { Table as Grid } from "./table";\nexport { Grid as Table };\n',
  [ORDERS]: ORDERS_NOW,
  "src/lists/Customers.tsx": [
    'import { Table } from "@/components/table";',
    "",
    "export function Customers({ rows, t }) {",
    '  return <Table title={t("customers")} rows={rows} density="compact" />;',
    "}",
    "",
  ].join("\n"),
  // Through the file that hands the template on, under another name, with type arguments, a value
  // in braces and an object spread whole, before the one value that is written out.
  "src/lists/Returns.tsx": [
    'import { Table as Grid } from "@/components";',
    "",
    "export function Returns({ rows, t, ...rest }) {",
    '  return <Grid<unknown> title={t("returns")} rows={rows} {...rest} density={"roomy"} />;',
    "}",
    "",
  ].join("\n"),
  "src/lists/Orders.test.tsx":
    'import { Table } from "@/components/table";\nexport const tried = <Table title="t" rows={[]} resizable />;\n',
  "src/lib/money.ts": "export const money = (n: number) => String(n);\n",
};

// The page of the kind with what its template decides (spec 0038, slice 2): the lines given go
// under `khuon`, after the import.
export const listPage = (block) =>
  FILES[LIST_PAGE].replace(/^( {2}nhap: .*\n)/m, (line) => `${line}${block}`);

// A list that draws the template once, passing `attributes` besides its title and its rows.
export const place = (name, attributes = "") =>
  [
    'import { Table } from "@/components/table";',
    "",
    `export function ${name}({ rows, t, ...rest }) {`,
    `  return <Table title={t("${name}")} rows={rows}${attributes ? ` ${attributes}` : ""} />;`,
    "}",
    "",
  ].join("\n");

// The repository with what the page declares and what each of the three lists passes.
export const drawn = ({ block, orders = "", customers = "", returns = "", ...files }) => ({
  ...FILES,
  [LIST_PAGE]: listPage(block),
  [ORDERS]: place("Orders", orders),
  "src/lists/Customers.tsx": place("Customers", customers),
  "src/lists/Returns.tsx": place("Returns", returns),
  ...files,
});
