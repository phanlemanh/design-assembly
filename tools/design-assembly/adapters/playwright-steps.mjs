// The steps that reach a state of a screen, taken the way a person takes them: press the button
// with that name, type into the field with that label, or open a cell of a data grid, found by its
// row and the header of its column, where a product offers some actions only inside the cell's
// editor. The browser test by role takes every step through here, so each kind is read one way;
// this file starts no browser.
//
// A step is one of:
//   { press: "<button name>" }
//   { fill: "<field label>", text: "<what to type>" }
//   { cell: { row: "<words of the row>", column: "<column header>", open?: "double-click" | "click" | "enter" } }
// A cell is opened with a double click unless the step says otherwise; `enter` clicks the cell and
// presses Enter.

// The attribute put, for the time of one step, on the cell a step opens.
export const CELL_MARK = "data-design-assembly-cell";
const OPENS = ["double-click", "click", "enter"];
const KINDS = "press, fill, cell";

const word = (value) => typeof value === "string" && value.trim() !== "";

// What kind a step is, and the words a problem names it by. A step of no kind the test knows, or
// one missing what it needs, has kind null and says so.
export function stepOf(step) {
  if (step && word(step.press))
    return { kind: "press", said: `the control to press, «${step.press}»` };
  if (step && word(step.fill) && typeof step.text === "string") {
    return { kind: "fill", said: `the field «${step.fill}»` };
  }
  const cell = step?.cell;
  if (cell && word(cell.row) && word(cell.column) && OPENS.includes(cell.open ?? OPENS[0])) {
    return { kind: "cell", said: `the cell «${cell.column}» of the row «${cell.row}»` };
  }
  return {
    kind: null,
    said: `the step ${JSON.stringify(step)} is a step of no kind the test knows (${KINDS}): a cell names its row and its column, and opens by ${OPENS.join(", ")}`,
  };
}

// Run in the page: put CELL_MARK on the one cell of the row holding `row` under the header
// `column`, and say true; false while there is none, or more than one row holds the words. The
// column is told by its column index where the grid gives one (a large grid draws a row in more
// than one container), else by its place among the cells of the header row.
export function markCell({ row, column, mark }) {
  const { document } = globalThis;
  for (const old of document.querySelectorAll(`[${mark}]`)) old.removeAttribute(mark);
  const words = (node) =>
    (node.getAttribute("aria-label") ?? node.textContent ?? "").replace(/\s+/g, " ").trim();
  const CELLS = "[role=columnheader], [role=gridcell], [role=rowheader], [role=cell], th, td";
  const cellsOf = (line) =>
    [...line.querySelectorAll(CELLS)].filter((node) => node.closest("[role=row], tr") === line);
  const header = [...document.querySelectorAll("[role=columnheader], th")].find(
    (node) =>
      words(node) === column && (node.getAttribute("role") ?? "columnheader") !== "rowheader",
  );
  if (!header) return false;
  const grid = header.closest("[role=grid], [role=treegrid], table");
  const headerRow = header.closest("[role=row], tr");
  if (!grid || !headerRow) return false;
  const rows = [...grid.querySelectorAll("[role=row], tr")].filter(
    (line) =>
      !line.closest("thead") &&
      !line.querySelector("[role=columnheader]") &&
      !cellsOf(line).every((node) => node.matches("th:not([scope=row])")),
  );
  const holding = rows.filter((line) => line.textContent?.includes(row));
  // One row a person sees, whether it is drawn in one container or in several.
  const key = (line) => line.getAttribute("aria-rowindex") ?? line;
  const keys = [...new Set(holding.map(key))];
  if (keys.length !== 1) return false;
  const parts = rows.filter((line) => key(line) === keys[0]);
  const index = header.getAttribute("aria-colindex");
  const place = cellsOf(headerRow).indexOf(header);
  const target =
    index !== null
      ? (parts.flatMap(cellsOf).find((node) => node.getAttribute("aria-colindex") === index) ??
        null)
      : parts.length === 1
        ? (cellsOf(parts[0])[place] ?? null)
        : null;
  if (!target) return false;
  target.setAttribute(mark, "");
  return true;
}

// The control a step acts on, once it is on the page, or null when it did not come in `timeout`.
export async function findStep(page, step, timeout) {
  const { kind } = stepOf(step);
  if (kind === null) return null;
  if (kind === "cell") {
    const found = await page
      .waitForFunction(markCell, { ...step.cell, mark: CELL_MARK }, { timeout })
      .then(
        () => true,
        () => false,
      );
    return found ? page.locator(`[${CELL_MARK}]`) : null;
  }
  const control =
    kind === "press"
      ? page.getByRole("button", { name: step.press, exact: true })
      : page.getByLabel(step.fill, { exact: true });
  try {
    await control.waitFor({ timeout });
    return control;
  } catch {
    return null;
  }
}

// Take a step on the control findStep gave. Throws when the control cannot be used.
export async function takeStep(page, step, control, timeout) {
  const { kind } = stepOf(step);
  if (kind === "press") return control.click({ timeout });
  if (kind === "fill") return control.fill(step.text, { timeout });
  if (kind !== "cell") throw new Error(stepOf(step).said);
  const open = step.cell.open ?? OPENS[0];
  if (open === "double-click") await control.dblclick({ timeout });
  else await control.click({ timeout });
  if (open === "enter") await control.press("Enter", { timeout });
  return undefined;
}
