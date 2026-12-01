// Where focus goes when a row leaves after an action, as design/behaviors.md orders it: the same
// place in the row that took its place, else the row before; with no row left, the button of what
// the screen shows instead of the table; with none, the screen's heading. The browser test of the
// pages keeps where the row stood before the person acted, then asks this once the page settled.
// Only a net fall in the rows drawn counts as a row that left.

// The marks that keep the table, and the place that holds it, from the press to the question.
const TABLE_MARK = "data-row-left-table";
const PLACE_MARK = "data-row-left-place";

// Where the row of a control stood: the number of its table among the page's tables, its place
// among the drawn rows and how many there were; null when the control is on no row. A control in
// the list a row's button opens stands on that button's row. The table and the element that holds
// it are marked, so the question finds them again even when another table came or went.
export function rowPlace(locator) {
  return locator.evaluate(
    (control, marks) => {
      const { document } = globalThis;
      const list = control.closest("[data-row-actions]");
      const opener = list
        ? ((list.id ? document.querySelector(`[aria-controls="${list.id}"]`) : null) ??
          document.querySelector('tbody tr [aria-expanded="true"]'))
        : null;
      const row = (opener ?? control).closest("tbody tr");
      const table = row?.closest("table");
      if (!row || !table) return null;
      for (const mark of Object.values(marks)) {
        for (const node of document.querySelectorAll(`[${mark}]`)) node.removeAttribute(mark);
      }
      table.setAttribute(marks.table, "");
      table.parentElement?.setAttribute(marks.place, "");
      const rows = [...table.querySelectorAll("tbody tr")].filter((item) => item.checkVisibility());
      return {
        table: [...document.querySelectorAll("table")].indexOf(table),
        row: rows.indexOf(row),
        rows: rows.length,
      };
    },
    { table: TABLE_MARK, place: PLACE_MARK },
  );
}

// Why focus is not where it goes once the row at `place` has left, or null: null too when the
// rows drawn did not fall, or when `place` is null.
export function focusAfterRowLeft(page, place) {
  if (!place) return Promise.resolve(null);
  return page.evaluate(
    ({ place, marks }) => {
      const { document } = globalThis;
      const tables = [...document.querySelectorAll("table")];
      // The marked table; else, where it was replaced, none; else the table at its number.
      const marked = document.querySelector(`[${marks.table}]`);
      const holder = document.querySelector(`[${marks.place}]`);
      const table = marked ?? (holder || tables.length === 0 ? null : tables[place.table]);
      const rows = table
        ? [...table.querySelectorAll("tbody tr")].filter((item) => item.checkVisibility())
        : [];
      if (rows.length >= place.rows) return null;
      const active = document.activeElement;
      const name = (
        active?.getAttribute("aria-label") ??
        active?.textContent ??
        active?.tagName ??
        "nothing"
      )
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 60);
      const pressable = "button, [role=button], a[href]";
      if (rows.length > 0) {
        const next = rows[Math.min(place.row, rows.length - 1)];
        if (active && next.contains(active) && active.matches(pressable)) return null;
        return `a row left and focus is on «${name}», not on a control of the row that took its place (or the row before, when it was the last)`;
      }
      // What shows instead of the table is in the place that held it; where that place is gone
      // too, anything of the main region outside a table.
      const main = document.querySelector("main") ?? document.body;
      const region = holder ?? main;
      const instead = [...region.querySelectorAll(pressable)].filter(
        (item) => item.checkVisibility() && !item.closest("table") && !item.matches(":disabled"),
      );
      if (instead.length > 0) {
        if (instead.includes(active)) return null;
        return `the last row left and focus is on «${name}», not on the button of what the screen shows instead of the table`;
      }
      if (active === main.querySelector("h1")) return null;
      return `the last row left, nothing with a button shows instead, and focus is on «${name}», not on the screen's heading`;
    },
    { place, marks: { table: TABLE_MARK, place: PLACE_MARK } },
  );
}
