// The file each built screen starts from: the one the code that lists the screens loads or, where the
// folders are the screens, the files the routes adapter reads. It only reads what it is given.
import { adapterOf } from "./adapters/index.mjs";
import { screenFiles } from "./screens.mjs";

// A function from the route of a screen to its files: none where none can be told.
export function pagesOf(root, { registryText, sources, ledgerText }) {
  const listed = new Map(
    screenFiles(registryText, sources, ledgerText).map((screen) => [screen.path, screen.file]),
  );
  const routes = adapterOf("routes");
  const byFolders = routes.detect(root);
  return (route) => [
    ...(listed.get(route) ? [listed.get(route)] : []),
    ...(byFolders ? routes.pageFiles(route, sources) : []),
  ];
}
