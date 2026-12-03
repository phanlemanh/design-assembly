// The template of each kind, for D2 of the consistency measures (definition 4, item 26.4): the page
// of a kind (design/patterns/<kind>.md) read as the acceptance kit reads it (delivery-loop,
// acceptance-gate/scripts/ban-do-khuon.cjs: docBanDo): the frame and its presentation layers, what may
// not be used outside the frame (cam_ngoai_khuon) and its families (cam_ho), what stands for a
// forbidden component (thay_cho), and the exceptions (ngoai_le) (decision 0165).
import {
  frontMatter,
  KEY,
  readKinds,
  readPages,
} from "../plugins/design-assembly/templates/tools/design-assembly/screens.mjs";
import { importedFile, readAt, sourceOf } from "./scoreboard_imports.mjs";
import { jsxForest } from "./scoreboard_jsx.mjs";

// A value as a list, as the kit's mang reads it: an empty item or null is dropped.
const asList = (value) =>
  (Array.isArray(value) ? value : value == null ? [] : [value]).filter(
    (item) => item !== null && item !== undefined && item !== "",
  );

// ---- the template of each kind ----

// The key under which a page names a registry of its screens instead of file patterns
// (nhan_dien.dang_ky); the plugin's reader does not read it, and neither does the kit nor this counter.
export const REGISTRY_KEY = "dang_ky";
// The kit's keys the plugin's table does not hold: the frame's presentation layers (in the frame's
// map or at the top level), the forbidden families, and what stands for a forbidden component.
const PRESENTATION_KEY = "lop_trinh_bay";
const FAMILIES_KEY = "cam_ho";
const REPLACEMENT_KEY = "thay_cho";

// The frame's file the page names (khuon.nhap), through a file that only passes it on.
const frameFileOf = (repo, page, spec, name) => {
  if (!spec) return null;
  const hit = sourceOf(repo, page, spec);
  if (!hit || !name) return hit;
  const text = readAt(repo, hit);
  return jsxForest(text).length === 0 ? (importedFile(repo, hit, text, name) ?? hit) : hit;
};

// The exceptions of a page as the kit reads them (docBanDo): an item with no `khoi` key takes the
// file out of the kind; an item with one lets the file use each component it names, with a reason.
const exceptionsOf = (data) =>
  asList(data[KEY.exceptions]).flatMap((item) => {
    if (!item || typeof item !== "object") return [{ file: "", part: String(item), why: "" }];
    const parts = !Object.hasOwn(item, KEY.part)
      ? [null]
      : Array.isArray(item[KEY.part]) && item[KEY.part].length > 0
        ? item[KEY.part].map((part) => String(part ?? ""))
        : [Array.isArray(item[KEY.part]) || item[KEY.part] == null ? "" : String(item[KEY.part])];
    return parts.map((part) => ({
      file: String(item[KEY.file] || ""),
      part,
      why: String(item[KEY.why] || "").trim(),
    }));
  });

// The frame files of the other kinds, for each kind: the walk to a screen's frame does not go
// through another kind's frame (a grid's frame that draws a record panel is not a record panel).
const withOtherFrames = (entries) =>
  new Map(
    entries.map(([name, template]) => [
      name,
      {
        ...template,
        otherFrames: [
          ...new Set(
            entries
              .map(([, other]) => other.frameFile)
              .filter((file) => file && file !== template.frameFile),
          ),
        ],
      },
    ]),
  );

export const templatesOf = (repo) => {
  const pages = readPages(repo);
  return withOtherFrames(
    readKinds(pages).map((kind) => {
      const data = frontMatter(pages[kind.file]) ?? {};
      const frame = data[KEY.frame] && typeof data[KEY.frame] === "object" ? data[KEY.frame] : {};
      const name = frame[KEY.frameName] != null ? String(frame[KEY.frameName]) : "";
      // The presentation layers: the frame's map, then the top level, each once, not the frame.
      const layers = [
        ...new Set(
          [...asList(frame[PRESENTATION_KEY]), ...asList(data[PRESENTATION_KEY])].filter(
            (layer) => typeof layer === "string" && layer !== name,
          ),
        ),
      ];
      const nhap = frame[KEY.frameImport] != null ? String(frame[KEY.frameImport]) : "";
      const exceptions = exceptionsOf(data);
      const replacements =
        data[REPLACEMENT_KEY] && typeof data[REPLACEMENT_KEY] === "object"
          ? Object.fromEntries(
              Object.entries(data[REPLACEMENT_KEY]).map(([key, value]) => [key, String(value)]),
            )
          : {};
      const named = data[KEY.files];
      return [
        kind.name,
        {
          page: kind.file,
          frame: name || null,
          frames: name ? [name, ...layers] : [],
          frameImport: nhap,
          frameFile: frameFileOf(repo, kind.file, nhap, name),
          forbidden: asList(data[KEY.forbidden]).map(String),
          families: asList(data[FAMILIES_KEY]).map(String),
          replacements,
          excused: (file, part) =>
            exceptions.some((item) => item.file === file && item.part === part && item.why),
          left: exceptions
            .filter((item) => item.part === null && item.why)
            .map((item) => item.file),
          reference: kind.reference || null,
          globs: kind.globs,
          registry:
            named && typeof named === "object" && typeof named[REGISTRY_KEY] === "string"
              ? named[REGISTRY_KEY]
              : null,
        },
      ];
    }),
  );
};
