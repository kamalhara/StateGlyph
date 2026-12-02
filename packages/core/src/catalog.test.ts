import { describe, expect, it } from "vitest";

import { stateIconCatalog } from "./catalog";
import { saveStateIcon, uploadStateIcon } from "./index";
import type { StateIconSource } from "./types";

describe("state icon catalog", () => {
  it("contains the expanded catalog", () => {
    expect(stateIconCatalog).toHaveLength(55);
  });

  it("uses unique IDs", () => {
    const ids = stateIconCatalog.map((icon) => icon.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("defines valid states and source metadata", () => {
    for (const icon of stateIconCatalog) {
      expect(Object.hasOwn(icon.states, icon.initialState)).toBe(true);
      expect(icon.source.library).toBe("lucide");
      expect(icon.source.license).toBe("ISC");

      for (const state of Object.values(icon.states)) {
        expect(state.label.length).toBeGreaterThan(0);
        expect(state.description.length).toBeGreaterThan(0);
        expect(icon.source.icons).toContain(state.icon);
      }
    }
  });

  it("accepts additional source libraries without widening the catalog", () => {
    const source: StateIconSource = {
      library: "heroicons",
      license: "MIT",
      url: "https://heroicons.com",
      icons: ["arrow-up-tray"],
    };

    expect(source.library).toBe("heroicons");
  });

  it("includes outcome-unknown and checking states on upload and save without removing existing states", () => {
    expect(Object.keys(uploadStateIcon.states)).toEqual([
      "idle",
      "loading",
      "checking",
      "outcome-unknown",
      "success",
      "error",
    ]);
    expect(uploadStateIcon.states.checking.continuous).toBe(true);
    expect("continuous" in uploadStateIcon.states["outcome-unknown"]).toBe(
      false,
    );

    expect(Object.keys(saveStateIcon.states)).toEqual([
      "idle",
      "saving",
      "checking",
      "outcome-unknown",
      "saved",
      "error",
    ]);
    expect(saveStateIcon.states.checking.continuous).toBe(true);
    expect("continuous" in saveStateIcon.states["outcome-unknown"]).toBe(false);
  });
});
