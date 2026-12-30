"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const getSnapshot = () => window.matchMedia(QUERY).matches;
/** The server cannot know the visitor's preference: it renders the journey. */
const getServerSnapshot = () => false;

/**
 * Renders `reduced` instead of `children` for visitors who prefer reduced motion,
 * and follows the setting live if it changes.
 */
export default function MotionSwitch({ reduced, children }: { reduced: ReactNode; children: ReactNode }) {
  const prefersReduced = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return <>{prefersReduced ? reduced : children}</>;
}
