"use client";

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { Users, FolderGit2 } from "lucide-react";

type Platform = "github" | "twitter";

type GithubData = {
  live: true;
  platform: "github";
  avatar: string;
  name: string;
  bio: string | null;
  followers: number;
  publicRepos: number;
  link: string;
  activity: { date: string; count: number }[];
};

type PreviewData = {
  live: true;
  platform: "twitter";
  title: string;
  description: string | null;
  image: string | null;
  followers: number | null;
  link: string;
};

type Unavailable = { live: false; platform: Platform };

type SocialData = GithubData | PreviewData | Unavailable;

const PLATFORMS: Platform[] = ["github", "twitter"];

// Shared across every card on the page. Failed lookups are dropped so the next
// hover retries.
const requests = new Map<Platform, Promise<SocialData>>();

function loadSocial(platform: Platform): Promise<SocialData> {
  const pending = requests.get(platform);
  if (pending) return pending;

  const request = fetch(`/api/social?platform=${platform}`)
    .then(async (res) => {
      if (!res.ok) throw new Error(`social lookup failed: ${res.status}`);
      return (await res.json()) as SocialData;
    })
    .catch((): SocialData => ({ live: false, platform }))
    .then((data) => {
      if (!data.live) requests.delete(platform);
      return data;
    });
  requests.set(platform, request);
  return request;
}

const VIEWPORT_MARGIN = 12;

// Tooltip-sized motion: ease-out to enter and leave (leaving slightly faster),
// one shared ease-in-out for everything that moves while the card is open.
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const enterTransition = { duration: 0.2, ease: EASE_OUT };
const exitTransition = { duration: 0.15, ease: EASE_OUT };
const MORPH_TIMING = "200ms cubic-bezier(0.77, 0, 0.175, 1)";

const cardVariants = {
  hidden: { opacity: 0, y: 6, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: enterTransition },
  exit: { opacity: 0, y: 6, scale: 0.96, transition: exitTransition },
};

const reducedCardVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: enterTransition },
  exit: { opacity: 0, transition: exitTransition },
};

const Skeleton = ({ darkTheme }: { darkTheme: boolean }) => (
  <div className="flex flex-col gap-2 animate-pulse">
    <div className="flex items-center gap-3">
      <div className={`h-10 w-10 rounded-full ${darkTheme ? "bg-on-dark/10" : "bg-ink/10"}`} />
      <div className="flex flex-col gap-1.5 flex-1">
        <div className={`h-3 w-24 rounded ${darkTheme ? "bg-on-dark/10" : "bg-ink/10"}`} />
        <div className={`h-2.5 w-16 rounded ${darkTheme ? "bg-on-dark/10" : "bg-ink/10"}`} />
      </div>
    </div>
    <div className={`h-2.5 w-full rounded ${darkTheme ? "bg-on-dark/10" : "bg-ink/10"}`} />
    <div className={`h-2.5 w-2/3 rounded ${darkTheme ? "bg-on-dark/10" : "bg-ink/10"}`} />
  </div>
);

const GithubCard = ({ data, darkTheme }: { data: GithubData; darkTheme: boolean }) => (
  <div className="flex flex-col gap-3">
    <div className="flex items-center gap-3">
      <img
        src={data.avatar}
        alt={data.name}
        className="h-10 w-10 rounded-full object-cover"
      />
      <div className="flex flex-col min-w-0">
        <span className="font-semibold text-sm truncate">{data.name}</span>
        <span className={`text-xs truncate ${darkTheme ? "text-on-dark/45" : "text-ink/45"}`}>
          @lokidotdev
        </span>
      </div>
    </div>
    {data.bio && (
      <p className={`text-xs leading-snug line-clamp-2 ${darkTheme ? "text-on-dark/60" : "text-ink/60"}`}>
        {data.bio}
      </p>
    )}
    <div className={`flex items-center gap-4 text-xs ${darkTheme ? "text-on-dark/60" : "text-ink/60"}`}>
      <span className="flex items-center gap-1 whitespace-nowrap">
        <Users size={13} /> {data.followers} followers
      </span>
      <span className="flex items-center gap-1 whitespace-nowrap">
        <FolderGit2 size={13} /> {data.publicRepos} repos
      </span>
    </div>
    {/* <ActivityGraph activity={data.activity} darkTheme={darkTheme} /> */}
  </div>
);

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

type ActivityDay = GithubData["activity"][number];

function buildCalendar(activity: ActivityDay[]) {
  const cells: (ActivityDay | null)[] = [];
  const firstDate = new Date(`${activity[0].date}T00:00:00Z`);
  const leading = firstDate.getUTCDay();
  for (let i = 0; i < leading; i++) cells.push(null);
  cells.push(...activity);
  while (cells.length % 7 !== 0) cells.push(null);

  const columns: (ActivityDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    columns.push(cells.slice(i, i + 7));
  }

  let lastMonth = -1;
  const labels = columns.map((column) => {
    const firstCell = column.find((cell) => cell !== null);
    if (!firstCell) return "";
    const month = new Date(`${firstCell.date}T00:00:00Z`).getUTCMonth();
    if (month === lastMonth) return "";
    lastMonth = month;
    return MONTH_NAMES[month];
  });

  return { columns, labels };
}

const ActivityGraph = ({
  activity,
  darkTheme,
}: {
  activity: GithubData["activity"];
  darkTheme: boolean;
}) => {
  const max = Math.max(1, ...activity.map((day) => day.count));
  const total = activity.reduce((sum, day) => sum + day.count, 0);
  const { columns, labels } = buildCalendar(activity);

  const emptyColor = darkTheme
    ? "color-mix(in srgb, var(--color-on-dark) 8%, transparent)"
    : "color-mix(in srgb, var(--color-ink) 8%, transparent)";

  return (
    <div>
      <div className="flex flex-col gap-1 w-fit">
        <div className="flex gap-0.75">
          {labels.map((label, i) => (
            <span
              key={i}
              className={`w-3.25 text-[9px] leading-none ${darkTheme ? "text-on-dark/45" : "text-ink/45"}`}
            >
              {label}
            </span>
          ))}
        </div>
        <div className="flex gap-0.75">
          {columns.map((column, ci) => (
            <div key={ci} className="flex flex-col gap-0.75">
              {column.map((cell, ri) => (
                <div
                  key={ri}
                  title={
                    cell
                      ? `${cell.count} contribution${cell.count === 1 ? "" : "s"} on ${cell.date}`
                      : undefined
                  }
                  className="h-3.25 w-3.25 rounded-[3px]"
                  style={{
                    backgroundColor: !cell
                      ? "transparent"
                      : cell.count === 0
                        ? emptyColor
                        : "var(--color-design)",
                    opacity: cell && cell.count > 0 ? 0.35 + (cell.count / max) * 0.65 : 1,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className={`mt-2 text-[11px] ${darkTheme ? "text-on-dark/45" : "text-ink/45"}`}>
        {total} contributions in the last 30 days
      </p>
    </div>
  );
};

const URL_PATTERN = /(https?:\/\/[^\s]*[^\s.,!?)])/;

/** Renders the URLs inside a bio as links, without their protocol. */
const LinkedText = ({ text }: { text: string }) =>
  // Splitting on a capture group puts every match at an odd index.
  text.split(URL_PATTERN).map((part, i) =>
    i % 2 === 1 ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-current/30 underline-offset-2 transition-colors duration-150 ease-[ease] hover:text-(--color-design) hover:decoration-current"
      >
        {part.replace(/^https?:\/\//, "").replace(/\/$/, "")}
      </a>
    ) : (
      part
    )
  );

const PreviewCard = ({ data, darkTheme }: { data: PreviewData; darkTheme: boolean }) => (
  <div className="flex flex-col gap-3">
    <div className="flex items-center gap-3">
      {data.image && (
        <img
          src={data.image}
          alt={data.title}
          className="h-10 w-10 rounded-full object-cover"
        />
      )}
      <div className="flex flex-col min-w-0">
        <span className="font-semibold text-sm truncate">{data.title}</span>
        <span className={`text-xs truncate ${darkTheme ? "text-on-dark/45" : "text-ink/45"}`}>
          @lokidotdev
        </span>
      </div>
    </div>
    {data.description && (
      <p className={`text-xs leading-snug whitespace-pre-line line-clamp-4 ${darkTheme ? "text-on-dark/60" : "text-ink/60"}`}>
        <LinkedText text={data.description} />
      </p>
    )}
    {data.followers !== null && (
      <span className={`flex items-center gap-1 text-xs whitespace-nowrap ${darkTheme ? "text-on-dark/60" : "text-ink/60"}`}>
        <Users size={13} /> {data.followers} followers
      </span>
    )}
  </div>
);

/** Shown when the profile lookup fails, so the card never silently goes missing. */
const FallbackCard = ({ platform, darkTheme }: { platform: Platform; darkTheme: boolean }) => (
  <div className="flex flex-col">
    <span className="font-semibold text-sm">@lokidotdev</span>
    <span className={`text-xs ${darkTheme ? "text-on-dark/45" : "text-ink/45"}`}>
      {platform === "github" ? "github.com" : "x.com"}
    </span>
  </div>
);

const HoverCardContext = createContext<{
  show: (platform: Platform) => void;
  scheduleClose: () => void;
} | null>(null);

type Profiles = Partial<Record<Platform, SocialData>>;

interface HoverCardProps {
  platform: Platform;
  profiles: Profiles;
  darkTheme: boolean;
  groupRef: React.RefObject<HTMLDivElement | null>;
  onMouseEnter: () => void;
}

/**
 * The floating card. Every profile stays mounted as a layer and only the active
 * one is visible, so the active layer can always be measured. Position and
 * height are plain state with CSS transitions, so a fast switch retargets them
 * and they always settle on the layer being shown.
 */
const HoverCard = ({ platform, profiles, darkTheme, groupRef, onMouseEnter }: HoverCardProps) => {
  const reducedMotion = useReducedMotion();
  const layers = useRef<Partial<Record<Platform, HTMLDivElement | null>>>({});
  // `morph` stays false for the first placement, which must not animate.
  const [box, setBox] = useState<{ x: number; height: number; morph: boolean } | null>(null);

  useLayoutEffect(() => {
    const layer = layers.current[platform];
    const group = groupRef.current;
    const trigger = group?.querySelector<HTMLElement>(`[data-social-trigger="${platform}"]`);
    if (!layer || !group || !trigger) return;

    const measure = () => {
      const width = layer.offsetWidth;
      const height = layer.offsetHeight;
      // Centre on the trigger, but keep the card inside the viewport.
      const groupLeft = group.getBoundingClientRect().left;
      const min = VIEWPORT_MARGIN - groupLeft;
      const max =
        document.documentElement.clientWidth - VIEWPORT_MARGIN - groupLeft - width;
      const x = Math.max(
        min,
        Math.min(max, trigger.offsetLeft + (trigger.offsetWidth - width) / 2)
      );
      setBox((prev) =>
        prev && prev.x === x && prev.height === height
          ? prev
          : { x, height, morph: prev !== null }
      );
    };

    measure();
    // Catches the active layer changing size, e.g. skeleton to loaded profile.
    const observer = new ResizeObserver(measure);
    observer.observe(layer);
    return () => observer.disconnect();
  }, [platform, groupRef]);

  return (
    <m.div
      variants={reducedMotion ? reducedCardVariants : cardVariants}
      initial="hidden"
      animate="show"
      exit="exit"
      style={{
        translate: `${box?.x ?? 0}px`,
        height: box?.height ?? 0,
        transition:
          box?.morph && !reducedMotion
            ? `translate ${MORPH_TIMING}, height ${MORPH_TIMING}`
            : "none",
      }}
      onMouseEnter={onMouseEnter}
      // The ::after strip bridges the gap to the icons, so the card stays
      // open while the pointer travels up to its links.
      className={`absolute bottom-full left-0 mb-4 box-content w-64 rounded-2xl after:absolute after:inset-x-0 after:top-full after:h-4 z-50 origin-bottom backdrop-blur-xl border ${
        darkTheme
          ? "bg-surface-inverse/90 border-on-dark/10 text-on-dark"
          : "bg-surface-raised/90 border-ink/5 text-ink"
      } shadow-[0_10px_40px_-10px_color-mix(in_srgb,var(--color-ink)_35%,transparent)]`}
    >
      <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
        {PLATFORMS.map((item) => {
          const active = item === platform;
          const data = profiles[item];
          return (
            <div
              key={item}
              ref={(node) => {
                layers.current[item] = node;
              }}
              inert={!active}
              className="absolute inset-x-0 top-0 p-4"
              style={{
                opacity: active ? 1 : 0,
                filter: active || reducedMotion ? "blur(0px)" : "blur(2px)",
                transition: `opacity ${MORPH_TIMING}, filter ${MORPH_TIMING}`,
              }}
            >
              {!data ? (
                <Skeleton darkTheme={darkTheme} />
              ) : !data.live ? (
                <FallbackCard platform={item} darkTheme={darkTheme} />
              ) : data.platform === "github" ? (
                <GithubCard data={data} darkTheme={darkTheme} />
              ) : (
                <PreviewCard data={data} darkTheme={darkTheme} />
              )}
            </div>
          );
        })}
      </div>
    </m.div>
  );
};

interface SocialHoverGroupProps {
  darkTheme: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Owns the single card shared by every trigger inside it. Moving between
 * triggers slides that card and adjusts its height instead of closing and reopening one.
 */
export const SocialHoverGroup = ({ darkTheme, className = "", children }: SocialHoverGroupProps) => {
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<Platform>("github");
  const [profiles, setProfiles] = useState<Profiles>({});

  const groupRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  const show = (next: Platform) => {
    cancelClose();
    setPlatform(next);
    setOpen(true);
    // Load every profile up front so the neighbouring card is ready to morph to.
    for (const item of PLATFORMS) {
      if (profiles[item]?.live) continue;
      void loadSocial(item).then((data) =>
        setProfiles((current) => ({ ...current, [item]: data }))
      );
    }
  };

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    []
  );

  return (
    <HoverCardContext.Provider value={{ show, scheduleClose }}>
      <div
        ref={groupRef}
        className={`relative ${className}`}
        onMouseEnter={cancelClose}
        onMouseLeave={scheduleClose}
      >
        {children}
        <AnimatePresence>
          {open && (
            <HoverCard
              key="card"
              platform={platform}
              profiles={profiles}
              darkTheme={darkTheme}
              groupRef={groupRef}
              onMouseEnter={cancelClose}
            />
          )}
        </AnimatePresence>
      </div>
    </HoverCardContext.Provider>
  );
};

interface SocialHoverTriggerProps {
  /** Omit for links without a card: hovering them closes the open one. */
  platform?: Platform;
  children: React.ReactNode;
}

export const SocialHoverTrigger = ({ platform, children }: SocialHoverTriggerProps) => {
  const card = useContext(HoverCardContext);

  return (
    <div
      data-social-trigger={platform}
      className="flex items-center"
      onMouseEnter={() => (platform ? card?.show(platform) : card?.scheduleClose())}
    >
      {children}
    </div>
  );
};
