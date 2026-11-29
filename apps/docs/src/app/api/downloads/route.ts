import { fetchCombinedLifetimeDownloads } from "@/lib/npm-downloads";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const summary = await fetchCombinedLifetimeDownloads();
    return Response.json(summary, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch {
    return Response.json(
      { error: "Unable to fetch live npm download counts." },
      {
        status: 502,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );
  }
}
