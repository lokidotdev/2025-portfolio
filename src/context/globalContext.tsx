"use client";

import { flushSync } from "react-dom";
import { revealTheme } from "@/lib/themeTransition";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

export interface GlobalContextValue {
  darkTheme: boolean;
  setDarkTheme: Dispatch<SetStateAction<boolean>>;
  /** Flip the theme, dithering the new one in from `origin` (viewport px). */
  toggleTheme: (origin: { x: number; y: number }) => void;
  /**
   * The theme the toggle is heading to: flips on every click, even while a
   * reveal is reversing. For the toggle's icon and label, not for colors.
   */
  darkTarget: boolean;
}

export const GlobalContext = createContext<GlobalContextValue | null>(null);

export function useGlobalContext(): GlobalContextValue {
  const ctx = useContext(GlobalContext);
  if (!ctx) {
    throw new Error("useGlobalContext must be used within GlobalContextProvider");
  }
  return ctx;
}

const THEME_KEY = "darkTheme";

export function GlobalContextProvider({ children }: { children: ReactNode }) {
  // Start light so server and first client render agree; the stored preference
  // (or the OS setting) is applied in the effect below, after hydration.
  const [darkTheme, setDarkTheme] = useState(false);

  useEffect(() => {
    const cached = localStorage.getItem(THEME_KEY);
    if (cached !== null) {
      setDarkTheme(cached === "true");
      return;
    }
    setDarkTheme(window.matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, String(darkTheme));
    document.documentElement.classList.toggle("dark", darkTheme);
  }, [darkTheme]);

  // The whole page is snapshotted and the new theme dithers in from the
  // toggle (lib/themeTransition), so every section changes in the same frame.
  // flushSync commits the render and its effects (incl. the `.dark` class)
  // before the browser captures the new snapshot. Clicking again mid-reveal
  // runs it backwards; `switchTarget` follows each click meanwhile.
  const [switchTarget, setSwitchTarget] = useState<boolean | undefined>();
  const darkRef = useRef(darkTheme);
  useEffect(() => {
    darkRef.current = darkTheme;
  }, [darkTheme]);

  const toggleTheme = useCallback((origin: { x: number; y: number }) => {
    setSwitchTarget((prev) => !(prev ?? darkRef.current));
    revealTheme(
      () => flushSync(() => setDarkTheme((prev) => !prev)),
      origin,
      () => setSwitchTarget(undefined)
    );
  }, []);

  const value = useMemo(
    () => ({ darkTheme, setDarkTheme, toggleTheme, darkTarget: switchTarget ?? darkTheme }),
    [darkTheme, toggleTheme, switchTarget]
  );

  return (
    <GlobalContext.Provider value={value}>{children}</GlobalContext.Provider>
  );
}
