import type { LiveViewsSource } from "@/types/project";

// Monthly page views for each project, read from that project's own backend (each counts
// the last 30 days from Umami). Proxied here because oxyn's API only allows CORS from oxyn.space.
// Cached for an hour so visitors never wait on three upstream APIs.
export const revalidate = 3600;

const FETCH_TIMEOUT_MS = 6000;

const SOURCES: Record<LiveViewsSource, { url: string; read: (body: unknown) => unknown }> = {
  designeng: {
    url: "https://api.designeng.tools/api/v1/sponsors/pricing",
    read: (b) => (b as { data?: { siteVisits?: unknown } })?.data?.siteVisits,
  },
  oxyn: {
    url: "https://api.oxyn.space/api/v1/sponsors/stats",
    read: (b) => (b as { pageviewsMonth?: unknown })?.pageviewsMonth,
  },
  wobli: {
    url: "https://api.wobli.space/v1/sponsors/stats",
    read: (b) => (b as { pageviewsMonth?: unknown })?.pageviewsMonth,
  },
};

async function monthlyViews(source: LiveViewsSource): Promise<number | null> {
  const { url, read } = SOURCES[source];
  try {
    const res = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const views = read(await res.json());
    return typeof views === "number" && views > 0 ? views : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const names = Object.keys(SOURCES) as LiveViewsSource[];
  const counts = await Promise.all(names.map(monthlyViews));
  return Response.json(Object.fromEntries(names.map((name, i) => [name, counts[i]])));
}
