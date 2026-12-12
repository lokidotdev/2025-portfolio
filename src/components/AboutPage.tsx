"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { MotionConfig, m } from "motion/react";
import { ArrowRight, ArrowUpRight, Check, Copy, Github, Linkedin } from "lucide-react";
import toast from "react-hot-toast";
import { useGlobalContext } from "@/context/globalContext";
import SectionHeading from "./ui/SectionHeading";
import { focusRing } from "./projects/shared";
import { themeTokens } from "@/lib/theme";
import { siteConfig } from "@/lib/site";
import { socialLinks } from "@/constants/socialLinks";
import { useLiveProjects } from "@/hooks/useLiveProjects";
import { projectsList } from "@/constants/projectData";
import { buildingSince, experiences, formatDate } from "@/constants/experience";

const current = experiences.filter((e) => !e.end);
const dayJob = current.find((e) => e.company !== "Self-Employed") ?? current[0];
const freelancing = current.some((e) => e.company === "Self-Employed");

const recentBuildNames = ["DesignEng", "oxyn", "wobli"];
const selectedWork = recentBuildNames
  .map((name) => projectsList.find((p) => p.name === name))
  .filter((p): p is (typeof projectsList)[number] => !!p);

/** Grouped by what each tool is for, so a "do you know X?" scan lands in one row. */
const stack: { label: string; items: string[] }[] = [
  { label: "Languages", items: ["TypeScript", "JavaScript", "HTML", "CSS"] },
  { label: "Frontend", items: ["React", "Next.js", "TanStack Start"] },
  { label: "Styling", items: ["Tailwind CSS", "Bootstrap"] },
  { label: "State", items: ["Redux", "Zustand"] },
  { label: "Motion & 3D", items: ["GSAP", "Framer Motion", "Three.js"] },
  { label: "Backend", items: ["Node.js", "Bun", "Express.js", "REST APIs", "WebSockets"] },
  { label: "Databases", items: ["PostgreSQL", "MongoDB", "Redis", "Prisma"] },
  { label: "DevOps", items: ["Docker", "GitHub Actions", "Vercel", "Cloudflare"] },
  { label: "Tools", items: ["Git/GitHub", "Figma"] },
];

const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.45 },
} as const;

/** `[ LABEL → ]` — the site's link-button. Accent on the brackets, label in body colour for contrast. */
function BracketLink({
  href,
  label,
  accent,
  external = false,
  quiet = false,
}: {
  href: string;
  label: string;
  accent: string;
  external?: boolean;
  /** Secondary weight: dimmed until hover. */
  quiet?: boolean;
}) {
  const Arrow = external ? ArrowUpRight : ArrowRight;
  const className = `group inline-flex min-h-11 items-center gap-1 tracking-tight transition-opacity ${
    quiet ? "opacity-80 hover:opacity-100" : ""
  } ${focusRing}`;
  const content = (
    <>
      <span aria-hidden className={accent}>
        [
      </span>
      <span className="underline-offset-4 group-hover:underline">{label}</span>
      <Arrow
        aria-hidden
        size={18}
        strokeWidth={1.5}
        className={`${accent} transition-transform duration-300 ${
          external
            ? "group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            : "group-hover:translate-x-0.5"
        }`}
      />
      <span aria-hidden className={accent}>
        ]
      </span>
    </>
  );

  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}

/** Small inline link with a trailing arrow, for "more of this" exits under a section. */
function MoreLink({ href, children, external = false }: { href: string; children: ReactNode; external?: boolean }) {
  const Arrow = external ? ArrowUpRight : ArrowRight;
  const body = (
    <>
      <span className="underline-offset-4 group-hover:underline">{children}</span>
      <Arrow aria-hidden size={16} strokeWidth={1.75} className="text-(--color-brand) transition-transform duration-300 group-hover:translate-x-0.5" />
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </>
  );
  const className = `group inline-flex min-h-11 items-center gap-1.5 text-sm md:text-base ${focusRing}`;
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {body}
    </a>
  ) : (
    <Link href={href} className={className}>
      {body}
    </Link>
  );
}

// Brand marks for the profile links. Lucide's GitHub/LinkedIn glyphs match its
// stroke style; X has no Lucide icon, so it gets its own filled mark.
const XMark = ({ size = 16 }: { size?: number }) => (
  <svg aria-hidden viewBox="0 0 24 24" width={size - 2} height={size - 2} fill="currentColor">
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
  </svg>
);

const socialIcons: Record<string, ComponentType<{ size?: number }>> = {
  LinkedIn: ({ size }) => <Linkedin aria-hidden size={size} strokeWidth={1.75} />,
  GitHub: ({ size }) => <Github aria-hidden size={size} strokeWidth={1.75} />,
  X: XMark,
};

function CopyEmail({ muted, pillBorder }: { muted: string; pillBorder: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      toast.success("Email copied");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Select the address to copy it instead.");
    }
  };

  const Icon = copied ? Check : Copy;
  return (
    <div className={`flex min-h-11 min-w-0 items-center border ${pillBorder} pl-4 pr-1 sm:flex-1 md:flex-none`}>
      <a
        href={`mailto:${siteConfig.email}`}
        className={`min-w-0 flex-1 truncate text-sm underline-offset-4 hover:underline ${muted} ${focusRing}`}
      >
        {siteConfig.email}
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Email address copied" : "Copy email address"}
        title={copied ? "Copied" : "Copy email address"}
        className={`grid size-9 shrink-0 place-items-center transition-[opacity,scale] duration-100 ease-out hover:opacity-100 active:scale-90 ${
          copied ? "opacity-100" : "opacity-70"
        } ${focusRing}`}
      >
        <Icon aria-hidden size={16} strokeWidth={1.75} className={copied ? "text-(--color-brand)" : ""} />
      </button>
    </div>
  );
}

function Section({
  id,
  label,
  children,
  footer,
}: {
  id: string;
  label: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <m.section {...reveal} aria-labelledby={id} className="flex flex-col">
      <h2 id={id} className="mb-6 text-sm md:mb-8 md:text-lg">
        {`// ${label}`}
      </h2>
      {children}
      {footer && <div className="mt-4 flex justify-end md:mt-6">{footer}</div>}
    </m.section>
  );
}

export default function AboutPage() {
  const liveSelectedWork = useLiveProjects(selectedWork);
  const { darkTheme } = useGlobalContext();
  const { text, border, inputBorder: pillBorder } = themeTokens(darkTheme);
  // The shared subtle/faint tokens are tuned for large type; body-size text on
  // this page uses a slightly stronger step so it clears 4.5:1 on both themes.
  const muted = darkTheme ? "text-on-dark/65" : "text-ink/75";
  const accent = darkTheme ? "text-(--color-design)" : "text-brand-deep";

  const glance: { value: string; label: string }[] = [
    { value: `${buildingSince}`, label: "Building for the web since" },
    { value: dayJob.company, label: "Currently at" },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className={`${darkTheme ? "dark-theme-bg" : "light-theme-bg"} ${text} min-h-screen w-full`}>
        <div className="mx-auto w-full max-w-7xl px-5 py-24 sm:px-6 md:px-16 md:py-32">
          <SectionHeading
            title="ABOUT ME"
            tagline="Who you'd be working with"
            subtle={muted}
            variant="page"
            className="mb-12 md:mb-20"
          />

          <div
            className={`grid grid-cols-1 gap-14 border-t ${border} pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-16 md:pt-12`}
          >
            {/* Profile — who, can I hire them, how do I reach them. Sticky so the
                next step stays in reach while the story scrolls. */}
            <m.aside
              aria-label="Profile"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex flex-col gap-6 md:sticky md:top-28 md:self-start"
            >
              <Image
                src="/images/portfolio-sq.webp"
                alt="Portrait of Lokesh Yadav"
                width={716}
                height={716}
                sizes="(min-width: 768px) 320px, 160px"
                loading="eager"
                fetchPriority="high"
                className="aspect-square w-32 object-cover sm:w-40 md:w-full md:max-w-xs"
              />

              <div className="flex flex-col gap-1">
                <p className="text-2xl font-medium leading-[115%] tracking-[-0.02em] md:text-3xl">
                  {siteConfig.name}
                </p>
                <p className={`text-base ${muted}`}>Design engineer</p>
              </div>

              {/* One strong action, then quieter ways to reach me. Stacked on
                  phones, side by side on tablets, stacked again in the sidebar. */}
              <div className="flex flex-col gap-2.5 sm:flex-row md:max-w-xs md:flex-col">
                <Link
                  href="/connect"
                  className={`group flex min-h-12 items-center justify-between px-5 text-base transition-[scale,background-color] duration-100 ease-out active:scale-[0.98] sm:flex-1 md:flex-none ${
                    darkTheme ? "bg-on-dark text-ink hover:bg-on-dark/90" : "bg-ink text-on-dark hover:bg-ink-light"
                  } ${focusRing}`}
                >
                  Get in touch
                  <ArrowRight
                    aria-hidden
                    size={18}
                    strokeWidth={1.75}
                    className="text-(--color-brand) transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
                <CopyEmail muted={muted} pillBorder={pillBorder} />
              </div>

              <ul className="flex gap-2" aria-label="Profiles">
                {socialLinks.map((s) => {
                  const Icon = socialIcons[s.platform];
                  return (
                    <li key={s.platform}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={s.platform}
                        className={`grid size-11 place-items-center border ${pillBorder} transition-[scale,border-color] duration-100 ease-out hover:border-(--color-brand) active:scale-95 ${focusRing}`}
                      >
                        {Icon ? <Icon size={18} /> : <ArrowUpRight aria-hidden size={18} strokeWidth={1.75} />}
                        <span className="sr-only">
                          {s.platform} (opens in a new tab)
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </m.aside>

            <div className="flex min-w-0 flex-col gap-16 md:gap-24">
              {/* Intro — the short version, then the facts a skimmer is looking for */}
              <m.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex flex-col gap-10"
              >
                <div className="flex max-w-2xl flex-col gap-5">
                  <p className="text-2xl font-light leading-[125%] tracking-[-0.02em] md:text-4xl">
                    I&apos;m Lokesh, a design engineer who lives at the seam between design and engineering.
                  </p>
                  <p className={`text-base leading-[155%] md:text-lg ${muted}`}>
                    I build fast, interactive web products and sweat the details most people scroll right past.
                    Day to day I&apos;m a {dayJob.role} at {dayJob.company}
                    {freelancing ? ", and I still take on freelance builds on the side." : "."}
                  </p>
                </div>

                <dl className={`grid grid-cols-1 border-t ${border} sm:grid-cols-2`}>
                  {glance.map((g) => (
                    <div key={g.label} className={`flex flex-col-reverse gap-1 border-b ${border} py-5 sm:pr-6`}>
                      <dt className={`text-sm ${muted}`}>{g.label}</dt>
                      <dd className="text-2xl font-light tabular-nums tracking-[-0.02em] md:text-3xl">{g.value}</dd>
                    </div>
                  ))}
                </dl>
              </m.div>

              <Section id="about-path" label="Path so far">
                <ol className={`border-t ${border}`}>
                  {experiences.map((e) => (
                    <li
                      key={e.id}
                      className={`grid grid-cols-1 gap-1 border-b ${border} py-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6`}
                    >
                      <p className={`text-sm tabular-nums ${muted} sm:pt-1`}>
                        {formatDate(e.start)} – {e.end ? formatDate(e.end) : "Present"}
                      </p>
                      <div className="flex flex-col gap-1">
                        <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-medium leading-[125%] md:text-xl">
                          {e.company}
                        </h3>
                        <p className={`text-sm md:text-base ${muted}`}>{e.role}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Section>

              <Section
                id="about-work"
                label="Recent builds"
                footer={<MoreLink href="/projects">All {projectsList.length} projects</MoreLink>}
              >
                <ul className={`border-t ${border}`}>
                  {liveSelectedWork.map((p) => (
                    <li key={p.name} className={`border-b ${border}`}>
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group flex items-center justify-between gap-6 py-5 ${focusRing}`}
                      >
                        <span className="flex min-w-0 flex-col gap-1">
                          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-medium leading-[125%] md:text-xl">
                            <span className="underline-offset-4 group-hover:underline">{p.name}</span>
                            {p.badge && (
                              <span className={`border ${border} px-2 py-0.5 text-xs font-normal`}>{p.badge}</span>
                            )}
                          </span>
                        </span>
                        <ArrowUpRight
                          aria-hidden
                          size={20}
                          strokeWidth={1.5}
                          className={`shrink-0 ${accent} transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5`}
                        />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Section>

              <Section id="about-toolbox" label="Toolbox">
                <div className={`border-t ${border}`}>
                  {stack.map((group) => (
                    <div
                      key={group.label}
                      className={`grid grid-cols-1 gap-3 border-b ${border} py-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6`}
                    >
                      {/* Same height as a chip, so the label centres on the first chip row */}
                      <h3 className="flex items-center gap-2 whitespace-nowrap text-sm uppercase tracking-wide sm:h-8">
                        {group.label}
                        <span className={`text-xs tabular-nums ${muted}`}>({group.items.length})</span>
                      </h3>
                      <ul className="flex flex-wrap gap-2">
                        {group.items.map((item) => (
                          <li key={item} className={`inline-flex h-8 items-center border ${border} px-3 text-sm font-light leading-none`}>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </Section>

              {/* On desktop the sticky profile already holds the next step; on
                  mobile it has scrolled away, so end the page with it. */}
              <m.section {...reveal} aria-labelledby="about-next" className="flex flex-col gap-5 md:hidden">
                <h2 id="about-next" className="text-3xl font-thin italic leading-[105%] tracking-[-0.03em]">
                  Got something worth building?
                </h2>
                <p className={`text-base ${muted}`}>Tell me about it, or grab a slot on my calendar.</p>
                <div className="flex flex-wrap items-center gap-x-8 gap-y-1 text-lg">
                  <BracketLink href="/connect" label="GET IN TOUCH" accent={accent} />
                  <BracketLink href={siteConfig.booking} label="BOOK A CALL" accent={accent} external quiet />
                </div>
              </m.section>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
