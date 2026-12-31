// What a page of a kind of screen says of its template's props (spec 0038), under `khuon.props`:
// `content`, the names each screen fills and may pass as it needs; `same`, the ones every place
// passes alike, or none does, each a name, or { name, value, except: [{ file, why }] }: `value: own`
// where every place passes it with a value of its own, and `except` with the places let off it.
//
// The keys, the one shape the contract reads a page with, the reading, and the item a question names
// an exception of a page by. This file imports nothing: the contract and the reader of pages, which
// import each other, both take the shape from here.
export const PROPS_KEY = {
  content: "content",
  same: "same",
  name: "name",
  value: "value",
  except: "except",
  file: "file",
  why: "why",
};
export const OWN_VALUE = "own";

const words = { type: "string" };
export const PROPS_SHAPE = {
  type: "object",
  fields: {
    [PROPS_KEY.content]: { type: "array", items: words },
    [PROPS_KEY.same]: {
      type: "array",
      items: {
        type: "string|object",
        fields: {
          [PROPS_KEY.name]: { ...words, required: true },
          [PROPS_KEY.value]: { ...words, values: [OWN_VALUE] },
          [PROPS_KEY.except]: {
            type: "array",
            items: {
              type: "object",
              fields: {
                [PROPS_KEY.file]: { ...words, required: true },
                [PROPS_KEY.why]: { ...words, required: true },
              },
            },
          },
        },
      },
    },
  },
};

const list = (value) => (Array.isArray(value) ? value : []);
const map = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : {});
const text = (value) => (typeof value === "string" ? value.trim() : "");

// The two groups as the page writes them. A value of another shape gives no name, and the contract's
// check of the page says what it should be.
export function readProps(value) {
  const said = map(value);
  return {
    content: list(said[PROPS_KEY.content]).map(text),
    same: list(said[PROPS_KEY.same]).map((item) => ({
      name: text(typeof item === "string" ? item : map(item)[PROPS_KEY.name]),
      value: PROPS_KEY.value in map(item) ? text(map(item)[PROPS_KEY.value]) : null,
      except: list(map(item)[PROPS_KEY.except]).map((one) => ({
        file: text(map(one)[PROPS_KEY.file]),
        why: text(map(one)[PROPS_KEY.why]),
      })),
    })),
  };
}

// The item of the waiting list for what a page of a kind lets go, which only the owner gives: the
// page's name, then the file that leaves the kind, or that departs on one part or one prop; or the
// prop the page held as the same and lets go; or the page alone, whose words of its template go.
//   kind:PAGE/FILE   kind:PAGE/FILE#PART   kind:PAGE#PROP   kind:PAGE
export const KIND_ITEM = /^[^\s:,/\\#]+(?:\/[^\s/#](?:[^#]*[^\s#])?)?(?:#\S(?:.*\S)?)?$/;
export const kindItem = (page, file = null, part = null) =>
  `kind:${page}${file === null ? "" : `/${file}`}${part === null ? "" : `#${part}`}`;
