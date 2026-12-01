// The theme's mode is the device's: the dark class is set where the device asks for dark, and
// follows the device when its setting changes (decision theme-modes; stage 17's decision sheet,
// answers 7a and 8a). Returns a function that stops following.
const DARK = "(prefers-color-scheme: dark)";

export function followDeviceMode(root: HTMLElement): () => void {
  const query = window.matchMedia(DARK);
  const apply = (dark: boolean) => root.classList.toggle("dark", dark);
  apply(query.matches);
  const listener = (event: { matches: boolean }) => apply(event.matches);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}
