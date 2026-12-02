"use client";

import { useEffect, useMemo, useState } from "react";
import type { LiveViewsSource, Project } from "@/types/project";

type ViewCounts = Partial<Record<LiveViewsSource, number | null>>;

/** Same rounding as designeng.tools/sponsor: 55,400 → "55K+". */
function formatViews(views: number) {
  if (views >= 1_000_000) return `${Math.floor(views / 1_000_000)}M+`;
  if (views >= 1_000) return `${Math.floor(views / 1_000)}K+`;
  return views.toLocaleString();
}

// One request per page load, shared by every component that lists projects.
let viewsPromise: Promise<ViewCounts | null> | null = null;
function fetchViews() {
  viewsPromise ??= fetch("/api/project-views")
    .then((r) => (r.ok ? (r.json() as Promise<ViewCounts>) : null))
    .catch(() => null);
  return viewsPromise;
}

/** Replaces static badges with live monthly page views where a project has a `liveBadge` source. Falls back to `badge`. */
export function useLiveProjects<T extends Project>(projects: T[]): T[] {
  const [views, setViews] = useState<ViewCounts | null>(null);
  const needsViews = projects.some((p) => p.liveBadge);

  useEffect(() => {
    if (!needsViews) return;
    let alive = true;
    fetchViews().then((v) => alive && setViews(v));
    return () => {
      alive = false;
    };
  }, [needsViews]);

  return useMemo(() => {
    if (!views) return projects;
    return projects.map((p) => {
      const count = p.liveBadge ? views[p.liveBadge] : null;
      return typeof count === "number" ? { ...p, badge: `${formatViews(count)} views/m` } : p;
    });
  }, [projects, views]);
}
