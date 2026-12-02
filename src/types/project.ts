export type ProjectCategory = "fullstack" | "frontend" | "aiSlop";

export type ProjectPage = "home" | "projects";

/** Project backends that report their last-30-day page views (see /api/project-views). */
export type LiveViewsSource = "designeng" | "oxyn" | "wobli";

export interface Project {
  name: string;
  link: string;
  desktopImage: string;
  points: string[];
  categories: ProjectCategory[];
  /** Pages this project should appear on. Defaults to all pages ("home" and "projects") when omitted. */
  pages?: ProjectPage[];
  /** Short highlight shown as a banner over the card image, e.g. "20K+ visits". */
  badge?: string;
  /** Live monthly page views that override `badge` once fetched (badge stays as the fallback). */
  liveBadge?: LiveViewsSource;
  /** Hide the badge in the landing-page project list */
  hideBadgeOnHome?: boolean;
}
