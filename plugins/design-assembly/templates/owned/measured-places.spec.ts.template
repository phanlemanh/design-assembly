// What stands at one place measures the same on every screen: every button, field and heading of
// every state in routes.ts, and of every address of the ledger of screens that list leaves out, at
// every width of design/screen-sizes.json. What differs is printed with the screens and the two
// sizes, and does not fail this test: make it alike, or write in design/rule-places.json, under
// `measured`, why it is meant (`except`) or what pays it (`debt`). It fails where a screen departs
// from a size a row of design/decisions.yaml states under `measures`. A row that names this file as
// its check is named here, as decision:<its id>. Written by design-assembly.
//
// A repository that opens its screens its own way gives `open` in place of `steps`, such as
// { title: "/orders empty", url: "/orders", open: (page) => openEmpty(page) }.
import { measurePlaces, test } from "../../tools/design-assembly/adapters/playwright-places.mjs";
import { ROUTES } from "./routes.ts";

test("what stands at one place measures the same on every screen", ({ page }) =>
  measurePlaces(page, ROUTES));
