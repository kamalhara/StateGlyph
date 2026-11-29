import { describe, expect, it, vi } from "vitest";

import {
  buildNpmDateRanges,
  fetchCombinedLifetimeDownloads,
  PACKAGE_RELEASE_DATE,
  STATEGLYPH_PACKAGES,
} from "../apps/docs/src/lib/npm-downloads";

describe("npm lifetime downloads", () => {
  it("splits multi-year spans into contiguous non-overlapping 365-day chunks", () => {
    const ranges = buildNpmDateRanges("2026-09-24", "2028-11-29");

    expect(ranges).toEqual([
      { start: "2026-09-24", end: "2027-09-23" },
      { start: "2027-09-24", end: "2028-09-22" },
      { start: "2028-09-23", end: "2028-11-29" },
    ]);
  });

  it("sums downloads across all 4 packages and all chunks", async () => {
    const countsByPackage = new Map<string, number>([
      ["@stateglyph/react", 407],
      ["@stateglyph/core", 475],
      ["@stateglyph/cli", 396],
      ["@stateglyph/transitions", 423],
    ]);

    const mockFetch = vi.fn<typeof fetch>(async (input) => {
      const url = String(input);
      const pkg = STATEGLYPH_PACKAGES.find((name) => url.endsWith(`/${name}`));
      if (!pkg) {
        return new Response("Not Found", { status: 404 });
      }
      const downloads = url.includes("2026-09-24:2027-09-23")
        ? (countsByPackage.get(pkg) ?? 0)
        : 100;
      return Response.json({ downloads, package: pkg });
    });

    const summary = await fetchCombinedLifetimeDownloads(
      new Date("2027-10-01T12:00:00.000Z"),
      mockFetch,
    );

    expect(summary.startDate).toBe(PACKAGE_RELEASE_DATE);
    expect(summary.endDate).toBe("2027-10-01");
    expect(summary.packages).toEqual({
      "@stateglyph/react": 507,
      "@stateglyph/core": 575,
      "@stateglyph/cli": 496,
      "@stateglyph/transitions": 523,
    });
    expect(summary.total).toBe(2101);
    expect(mockFetch).toHaveBeenCalledTimes(8);
  });

  it("throws when npm returns a non-OK response", async () => {
    const mockFetch = vi.fn<typeof fetch>(
      async () => new Response("Upstream error", { status: 503 }),
    );

    await expect(
      fetchCombinedLifetimeDownloads(
        new Date("2026-11-29T12:00:00.000Z"),
        mockFetch,
      ),
    ).rejects.toThrow(/503/);
  });
});
