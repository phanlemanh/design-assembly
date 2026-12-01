// decision:theme-modes
// The theme's two modes are chosen by the device (decision sheet of stage 17, answers 7a and 8a,
// «Theo khuyến nghị», 2026-12-01): the frame sets the dark class from prefers-color-scheme, and
// follows the device when its setting changes.
import { afterEach, describe, expect, it, vi } from "vitest";

import { followDeviceMode } from "../src/lib/theme-mode.ts";

type Listener = (event: { matches: boolean }) => void;

function device(dark: boolean) {
  const listeners: Listener[] = [];
  const query = {
    matches: dark,
    addEventListener: (_: string, listener: Listener) => listeners.push(listener),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => query),
  );
  const change = (next: boolean) => {
    query.matches = next;
    listeners.forEach((listener) => listener({ matches: next }));
  };
  return Object.assign(change, { query });
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.classList.remove("dark");
});

describe("the theme mode follows the device", () => {
  it("sets the dark class where the device asks for dark", () => {
    device(true);
    followDeviceMode(document.documentElement);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("leaves it off where the device asks for light, and follows a change", () => {
    const change = device(false);
    followDeviceMode(document.documentElement);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    change(true);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    change(false);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("stops following when asked", () => {
    const change = device(false);
    const stop = followDeviceMode(document.documentElement);
    stop();
    expect(change.query.removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });
});
