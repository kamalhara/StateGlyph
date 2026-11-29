"use client";

import { DownloadStateIcon } from "@stateglyph/react";
import { useEffect, useState } from "react";

import type { DownloadsSummary } from "@/lib/npm-downloads";

type BadgeState =
  | { status: "loading" }
  | { status: "loaded"; summary: DownloadsSummary }
  | { status: "error" };

function formatBreakdownTitle(summary: DownloadsSummary): string {
  const details = Object.entries(summary.packages)
    .map(([pkg, count]) => `${pkg}: ${count.toLocaleString("en-US")}`)
    .join(" · ");

  return `Lifetime npm downloads (${details})`;
}

export function LifetimeDownloadsBadge() {
  const [state, setState] = useState<BadgeState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/downloads", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return (await response.json()) as DownloadsSummary;
      })
      .then((summary) => {
        setState({ status: "loaded", summary });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setState({ status: "error" });
      });

    return () => controller.abort();
  }, []);

  const isLoading = state.status === "loading";
  const formattedTotal =
    state.status === "loaded"
      ? state.summary.total.toLocaleString("en-US")
      : null;

  const title =
    state.status === "loaded"
      ? formatBreakdownTitle(state.summary)
      : "Combined lifetime npm downloads across all 4 packages";

  const ariaLabel =
    formattedTotal !== null
      ? `Lifetime downloads across all 4 StateGlyph packages: ${formattedTotal} downloads`
      : "Lifetime npm downloads across all 4 StateGlyph packages";

  return (
    <div
      title={title}
      aria-label={ariaLabel}
      className="inline-flex items-center overflow-hidden rounded border border-[#343735] bg-[#1b1d1c] font-mono text-[10px]"
    >
      <span className="inline-flex items-center self-stretch bg-[#171918] px-2 text-[#929792]">
        <DownloadStateIcon
          state={isLoading ? "loading" : "idle"}
          size={11}
          strokeWidth={1.85}
          decorative
        />
      </span>
      <span className="px-2 py-1 tabular-nums text-[#d9dbd7]">
        {isLoading ? (
          <span className="text-[#929792]">Loading…</span>
        ) : formattedTotal !== null ? (
          `${formattedTotal} downloads`
        ) : (
          <span className="text-[#929792]">— downloads</span>
        )}
      </span>
    </div>
  );
}
