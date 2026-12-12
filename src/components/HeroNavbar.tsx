"use client";

import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { useGlobalContext } from "@/context/globalContext";
import { themeTokens } from "@/lib/theme";

const navLinks = [
  { label: "About Me", href: "/about" },
  { label: "Works", href: "/projects" },
  { label: "Services", href: "/services" },
  { label: "Connect", href: "/connect" },
];

const HeroNavbar = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { darkTheme, darkTarget, toggleTheme } = useGlobalContext();
  const { text, bg, border } = themeTokens(darkTheme);

  // close the mobile menu whenever we land on a new route
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // show the bottom border only once the page has been scrolled
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // When the toggle was last pressed. Fast repeat presses count as double and
  // triple clicks, which the browser turns into a text selection wherever they
  // land, so selection stays blocked for a moment after each press.
  const lastPress = useRef(0);

  const toggleFrom = (el: Element) => {
    lastPress.current = performance.now();
    const r = el.getBoundingClientRect();
    toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  useEffect(() => {
    const root = document.documentElement;
    const switching = () =>
      root.classList.contains("theme-switching") || performance.now() - lastPress.current < 700;

    // While the theme switch animates, Chrome sends every click to <html>
    // instead of the element under the pointer, so the toggle never hears a
    // second press. Hand any that land on a visible toggle to it, so pressing
    // again mid-switch reverses the reveal.
    const onClick = (e: MouseEvent) => {
      if (e.target !== root || !root.classList.contains("theme-switching")) return;
      for (const el of document.querySelectorAll("[data-theme-toggle]")) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
          toggleFrom(el);
          return;
        }
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      const onToggle = e.target instanceof Element && e.target.closest("[data-theme-toggle]");
      if (e.detail > 1 && (onToggle || switching())) e.preventDefault();
    };
    const onSelectStart = (e: Event) => {
      if (switching()) e.preventDefault();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("mousedown", onMouseDown, true);
    document.addEventListener("selectstart", onSelectStart, true);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("mousedown", onMouseDown, true);
      document.removeEventListener("selectstart", onSelectStart, true);
    };
  });

  const themeToggle = (
    <button
      type="button"
      data-theme-toggle
      onClick={(e) => toggleFrom(e.currentTarget)}
      aria-label={darkTarget ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={darkTarget}
      title={darkTarget ? "Light mode" : "Dark mode"}
      className="relative h-5 w-5 cursor-pointer touch-manipulation select-none hover:text-brand"
    >
      <AnimatePresence initial={false} mode="wait">
        <m.span
          key={darkTarget ? "sun" : "moon"}
          initial={{ opacity: 0, rotate: -90 }}
          animate={{ opacity: 1, rotate: 0 }}
          exit={{ opacity: 0, rotate: 90 }}
          transition={{ duration: 0.15 }}
          className="absolute inset-0"
        >
          {darkTarget ? (
            <Sun size={20} strokeWidth={1.75} />
          ) : (
            <Moon size={20} strokeWidth={1.75} />
          )}
        </m.span>
      </AnimatePresence>
    </button>
  );

  return (
    <header
      className={`w-full h-fit z-100 fixed top-0 left-0 border-b ${bg} ${text} ${
        isScrolled ? border : "border-transparent"
      }`}
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 items-center p-4 md:grid-cols-3 md:px-16">
        <div className="flex items-center gap-4 justify-self-start md:hidden">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            className="relative h-5 w-5"
          >
            <AnimatePresence initial={false} mode="wait">
              <m.span
                key={isOpen ? "close" : "open"}
                initial={{ opacity: 0, rotate: -90 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 90 }}
                transition={{ duration: 0.15 }}
                className="absolute inset-0"
              >
                {isOpen ? (
                  <X size={20} strokeWidth={1.75} />
                ) : (
                  <Menu size={20} strokeWidth={1.75} />
                )}
              </m.span>
            </AnimatePresence>
          </button>
          {themeToggle}
        </div>

        <div className="hidden gap-4 md:flex items-center">
          {themeToggle}
          <Link href="/" className="text-[15px]">
            Lokesh
          </Link>
        </div>

        <nav className="col-start-2 hidden items-center justify-self-center gap-9 text-[15px] md:flex">
          {navLinks.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`group whitespace-nowrap ${
                  darkTheme ? "" : "mix-blend-darken"
                }`}
              >
                <span className="transition-colors group-hover:font-black group-hover:text-brand">
                  {"{"}
                </span>
                <span className={isActive ? "text-brand" : ""}>
                  {` ${item.label} `}
                </span>
                <span className="transition-colors group-hover:font-black group-hover:text-brand ">
                  {"}"}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4 justify-self-end">
          <a
            href="https://cal.com/zero1studio"
            target="_blank"
            className="glow-reveal-btn text-[15px]"
          >
            <ArrowUpRight
              className="reveal-arrow text-brand"
              size={16}
              strokeWidth={1.75}
            />
            <span className="text-mask">
              <span className="actual-text">Book a Call</span>
              <span aria-hidden="true" className="hover-layer">
                Book a Call
              </span>
            </span>
          </a>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <m.nav
            key="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className={`overflow-hidden border-t ${border} text-[15px] md:hidden`}
          >
            <div className="flex flex-col gap-4 px-4 pb-6 pt-4">
              <m.a
                href={"/"}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className={pathname === "/" ? "text-brand" : ""}
              >
                {`{ Home }`}
              </m.a>
              {navLinks.map((item, index) => {
                const isActive = pathname === item.href;
                return (
                  <m.a
                    key={item.label}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, delay: 0.08 + index * 0.05 }}
                    className={isActive ? "text-brand" : ""}
                  >
                    {`{ ${item.label} }`}
                  </m.a>
                );
              })}
            </div>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default HeroNavbar;
