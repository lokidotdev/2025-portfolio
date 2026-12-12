/**
 * Theme switch reveal: the new theme spreads out from the toggle as an ordered
 * (Bayer 8x8) dither of crisp square pixels, over a snapshot of the old one.
 *
 * Uses the View Transitions API: the browser snapshots the page before and
 * after the switch, and each frame we set a clip path on the incoming snapshot
 * (`::view-transition-new(root)`) saying which pixels already show the new
 * theme. Because the whole page is one snapshot, every section changes in the
 * same frame. Ported from oxyn's `bayer-dither` effect.
 */

/** Size of one dither pixel and width of the dithered band, in CSS px. */
const PX = 8;
const BAND = 200;
const DURATION = 900;
/** Reduced motion gets a short plain fade instead of the dither. */
const FADE_DURATION = 200;

/** CSS cubic-bezier(x1, y1, x2, y2) as a function of progress. */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (t: number, a: number, b: number) =>
    3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t * t + t ** 3;
  return (x: number) => {
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 24; i++) {
      t = (lo + hi) / 2;
      if (at(t, x1, x2) < x) lo = t;
      else hi = t;
    }
    return at(t, y1, y2);
  };
}

/** Fast out of the button, long soft settle at the far corners. */
const REVEAL_EASE = cubicBezier(0.32, 0.72, 0, 1);

/** 8x8 ordered-dither thresholds in (0, 1). */
const BAYER = (() => {
  let m = [[0]];
  while (m.length < 8) {
    const s = m.length;
    m = Array.from({ length: 2 * s }, (_, y) =>
      Array.from(
        { length: 2 * s },
        (_, x) => m[y % s][x % s] * 4 + (y < s ? (x < s ? 0 : 2) : x < s ? 3 : 1)
      )
    );
  }
  return m.map((row) => row.map((v) => (v + 0.5) / 64));
})();

const n1 = (v: number) => Math.round(v * 10) / 10;
const rect = (x: number, y: number, w: number, h: number) =>
  w > 0 && h > 0 ? `M${n1(x)} ${n1(y)}v${n1(h)}h${n1(w)}v${n1(-h)}z` : "";

type Reveal = { w: number; h: number; x: number; y: number; reach: number };

/**
 * The revealed area at eased progress p, as a CSS `clip-path: path()` in
 * viewport px. Filled pixels in one column merge into a single rect so the
 * path stays small. A clip path applies in the same frame it's set, unlike an
 * image mask, which has to load and decode first (on phones that gap showed
 * the whole new theme for a frame, as a blink).
 */
function ditherClip(r: Reveal, p: number) {
  const front = p * (r.reach + BAND);
  let d = "";
  for (let ix = 0, cx = PX / 2; cx - PX / 2 < r.w; ix++, cx += PX) {
    let run = -1;
    let iy = 0;
    for (let cy = PX / 2; cy - PX / 2 < r.h; iy++, cy += PX) {
      const v = (front - Math.hypot(cx - r.x, cy - r.y)) / BAND;
      if (v >= 1 || v > BAYER[iy & 7][ix & 7]) {
        if (run < 0) run = cy - PX / 2;
        continue;
      }
      if (run >= 0) d += rect(cx - PX / 2, run, PX, cy - PX / 2 - run);
      run = -1;
    }
    if (run >= 0) d += rect(cx - PX / 2, run, PX, iy * PX - run);
  }
  return d ? `path('${d}')` : HIDDEN;
}

/** A clip that shows nothing. */
const HIDDEN = "polygon(0 0, 0 0, 0 0)";

/** A reversed reveal takes its share of the full duration, but never less than this fraction of it. */
const MIN_LEG = 0.35;

/**
 * The switch in flight. Only one runs at a time: toggling again mid-reveal
 * doesn't start a second transition (that would snap the half-revealed page to
 * the new theme and restart), it turns this one around instead.
 */
type Run = {
  transition: ViewTransition;
  /** Flips the theme; called once to switch, and again to undo a fully rewound switch. */
  toggle: () => void;
  /** Where the reveal is heading: 1 shows the new theme, 0 rewinds to the old one. */
  goal: 0 | 1;
  /** The reveal has reached its goal (the transition may still be closing). */
  ended: boolean;
};
let run: Run | undefined;

function reveal(root: HTMLElement, cur: Run, x: number, y: number, reduce: boolean) {
  // The snapshot can be taller than the visible viewport on phones (it
  // covers the area under the browser toolbars), so clip over that too.
  const w = document.documentElement.clientWidth;
  const h = Math.max(innerHeight, document.documentElement.clientHeight, visualViewport?.height ?? 0) + 120;
  const r: Reveal = { w, h, x, y, reach: Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) };
  const ease = reduce ? (u: number) => u : REVEAL_EASE;
  const duration = reduce ? FADE_DURATION : DURATION;

  // An endless animation on the pseudo-element holds the transition open and
  // carries the per-frame clip (or, for reduced motion, opacity), without
  // restyling the page each frame.
  type Frame = { clipPath: string; opacity: number };
  let shown: Frame = reduce ? { clipPath: "none", opacity: 0 } : { clipPath: HIDDEN, opacity: 1 };
  const hold = root.animate([shown, shown], {
    duration: 1000,
    iterations: Infinity,
    pseudoElement: "::view-transition-new(root)",
  });
  cur.transition.finished.finally(() => hold.cancel());
  const show = (next: Frame) => {
    if (next.clipPath === shown.clipPath && next.opacity === shown.opacity) return;
    shown = next;
    (hold.effect as KeyframeEffect).setKeyframes([next, next]);
  };
  const at = (p: number): Frame =>
    reduce ? { clipPath: "none", opacity: p } : { clipPath: ditherClip(r, p), opacity: 1 };

  const settle = (goal: 0 | 1) => {
    cur.ended = true;
    if (goal === 1) show({ clipPath: "none", opacity: 1 });
    else {
      // Rewound all the way: the new snapshot is fully hidden, so the page can
      // go back to the old theme unseen.
      show(at(0));
      cur.toggle();
    }
    cur.transition.skipTransition();
  };

  // Eased progress: 0 is all old theme, 1 all new. Each leg runs from wherever
  // the reveal is toward the current goal, so a turnaround never jumps.
  let p = 0;
  let leg = { from: 0, goal: cur.goal, start: performance.now(), length: duration };

  const frame = (now: number) => {
    if (cur.ended || run !== cur) return;
    if (cur.goal !== leg.goal) {
      leg = {
        from: p,
        goal: cur.goal,
        start: now,
        length: duration * Math.max(MIN_LEG, Math.abs(cur.goal - p)),
      };
    }
    // A frame's timestamp can be a hair before the leg's start, so clamp both ends.
    const u = Math.min(1, Math.max(0, (now - leg.start) / leg.length));
    p = leg.from + (leg.goal - leg.from) * ease(u);
    if (u >= 1 || (leg.goal === 0 && p <= 0)) return settle(leg.goal);
    show(at(p));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/**
 * Flips the theme behind a dither reveal spreading from `origin` (viewport
 * px). `toggle` must flip the theme in the DOM synchronously. Called again
 * while a reveal is running, it reverses that reveal instead of starting a new
 * one. `onSettled` runs once the page shows a theme with no switch in flight.
 * Falls back to an instant switch where View Transitions aren't supported.
 */
export function revealTheme(
  toggle: () => void,
  origin: { x: number; y: number },
  onSettled?: () => void
) {
  if (run && !run.ended) {
    run.goal = run.goal === 1 ? 0 : 1;
    return;
  }
  if (typeof document.startViewTransition !== "function") {
    toggle();
    onSettled?.();
    return;
  }
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Pauses per-element color transitions so the revealed area is already in
  // its final colors (globals.css).
  root.classList.add("theme-switching");
  const transition = document.startViewTransition(toggle);
  const cur: Run = { transition, toggle, goal: 1, ended: false };
  run = cur;
  transition.ready.then(() => reveal(root, cur, origin.x, origin.y, reduce)).catch(() => {});
  transition.finished.finally(() => {
    cur.ended = true;
    if (run !== cur) return;
    run = undefined;
    root.classList.remove("theme-switching");
    onSettled?.();
  });
}
