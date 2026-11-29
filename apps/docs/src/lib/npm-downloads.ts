export const STATEGLYPH_PACKAGES = [
  "@stateglyph/react",
  "@stateglyph/core",
  "@stateglyph/cli",
  "@stateglyph/transitions",
] as const;

export type StateGlyphPackage = (typeof STATEGLYPH_PACKAGES)[number];

export type DownloadsSummary = {
  total: number;
  packages: Record<StateGlyphPackage, number>;
  startDate: string;
  endDate: string;
  updatedAt: string;
};

// Earliest publish date across the four @stateglyph/* packages on npm.
export const PACKAGE_RELEASE_DATE = "2026-09-24";

const MS_PER_DAY = 86_400_000;
// npm's /downloads/point endpoint caps single requests at ~18 months.
const MAX_CHUNK_DAYS = 365;
const REQUEST_TIMEOUT_MS = 8_000;

function parseUtcDate(isoDate: string): number {
  return Date.parse(`${isoDate}T00:00:00.000Z`);
}

function formatUtcDate(timestampMs: number): string {
  return new Date(timestampMs).toISOString().slice(0, 10);
}

/**
 * Splits an inclusive [startDate, endDate] range into contiguous <= 365-day
 * chunks so npm lifetime queries never hit the 18-month API window cap.
 */
export function buildNpmDateRanges(
  startDate: string,
  endDate: string,
): Array<{ start: string; end: string }> {
  const startMs = parseUtcDate(startDate);
  const endMs = parseUtcDate(endDate);

  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs > endMs) {
    return [];
  }

  const ranges: Array<{ start: string; end: string }> = [];
  let cursorMs = startMs;

  while (cursorMs <= endMs) {
    const chunkEndMs = Math.min(
      cursorMs + (MAX_CHUNK_DAYS - 1) * MS_PER_DAY,
      endMs,
    );
    ranges.push({
      start: formatUtcDate(cursorMs),
      end: formatUtcDate(chunkEndMs),
    });
    cursorMs = chunkEndMs + MS_PER_DAY;
  }

  return ranges;
}

async function fetchPackageChunkDownloads(
  pkg: StateGlyphPackage,
  start: string,
  end: string,
  fetchFn: typeof fetch,
): Promise<number> {
  const url = `https://api.npmjs.org/downloads/point/${start}:${end}/${pkg}`;
  const response = await fetchFn(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(
      `npm downloads request failed (${response.status}) for ${pkg}`,
    );
  }

  const data = (await response.json()) as { downloads?: unknown };
  if (typeof data.downloads !== "number" || !Number.isFinite(data.downloads)) {
    throw new Error(`Invalid npm downloads payload for ${pkg}`);
  }

  return data.downloads;
}

/**
 * Fetches live lifetime npm download counts for all four StateGlyph packages
 * and returns their per-package breakdown plus combined total.
 */
export async function fetchCombinedLifetimeDownloads(
  now: Date = new Date(),
  fetchFn: typeof fetch = fetch,
): Promise<DownloadsSummary> {
  const endDate = now.toISOString().slice(0, 10);
  const effectiveStart =
    endDate < PACKAGE_RELEASE_DATE ? endDate : PACKAGE_RELEASE_DATE;
  const ranges = buildNpmDateRanges(effectiveStart, endDate);

  const packageTotals = await Promise.all(
    STATEGLYPH_PACKAGES.map(async (pkg) => {
      const chunkCounts = await Promise.all(
        ranges.map((range) =>
          fetchPackageChunkDownloads(pkg, range.start, range.end, fetchFn),
        ),
      );
      const count = chunkCounts.reduce((sum, value) => sum + value, 0);
      return [pkg, count] as const;
    }),
  );

  const packages = Object.fromEntries(packageTotals) as Record<
    StateGlyphPackage,
    number
  >;
  const total = packageTotals.reduce((sum, [, count]) => sum + count, 0);

  return {
    total,
    packages,
    startDate: effectiveStart,
    endDate,
    updatedAt: now.toISOString(),
  };
}
