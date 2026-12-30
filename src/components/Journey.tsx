"use client";

import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ARRIVE_AT, BOARD_AT, SKY_KEYS, ferryState, heroOnFerry, layerX, sky, skySegment, sun } from "@/lib/journey";
import { mixHex } from "@/components/world/art";
import Sky from "@/components/world/Sky";
import Sun from "@/components/world/Sun";
import Sea from "@/components/world/Sea";
import IslandFar from "@/components/world/IslandFar";
import IslandMid from "@/components/world/IslandMid";
import IslandPath, { ISLAND_QUAY_END } from "@/components/world/IslandPath";
import Ferry, { FERRY_DECK, FERRY_H } from "@/components/world/Ferry";
import PortFar from "@/components/world/PortFar";
import PortMid from "@/components/world/PortMid";
import PortPromenade from "@/components/world/PortPromenade";
import CityLights, { CITY_LIGHTS_REFLECT } from "@/components/world/CityLights";
import Gulls from "@/components/world/Gulls";
import Dolphins from "@/components/world/Dolphins";
import Hero, { HERO_W } from "./Hero";
import { HobbyProps, IslandStations, LaterStations } from "./Station";
import { FEET, HERO_X, type Layout } from "./stage";
import type { Project } from "@/site-content";
import "./journey.css";

/* ---------- stage geometry (shared by the ticker and the markup) ---------- */

/** Horizon as a fraction of the stage height, from the top. */
const HORIZON = 0.56;
const HB = `${Math.round((1 - HORIZON) * 100)}%`; // horizon, measured from the bottom
/** The camera stops here so the contact area stays in view; the hero walks the last stretch. */
const CAM_END = 0.95;
/** The ferry is drawn smaller than native size, scaled about its deck (which stays on the hero's
 *  feet line), so the waterline and wake clear the bottom edge of the screen. */
const FERRY_SCALE = 0.72;
/** Ferry svg x in the foreground world when docked at the island: stern (70 svg units behind
 *  the deck, scaled) against the quay end. */
const FERRY_X = ISLAND_QUAY_END - FERRY_DECK.x + 70 * FERRY_SCALE;
const DECK_WORLD_X = FERRY_X + FERRY_DECK.x;
const FERRY_BOTTOM = FEET - (FERRY_H - FERRY_DECK.y);
const FERRY_INNER = { transform: `scale(${FERRY_SCALE})`, transformOrigin: `${FERRY_DECK.x}px ${FERRY_DECK.y}px` } as const;
const SPEED = { far: 0.12, mid: 0.35, near: 1 } as const;

/** Foreground world width chosen so the hero reaches the ferry deck exactly at BOARD_AT. */
function makeLayout(W: number, H: number): Layout {
  return { W, H, world: (DECK_WORLD_X - HERO_X * W) / BOARD_AT };
}
const DEFAULT_LAYOUT = makeLayout(1280, 800);

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
const quantise = (v: number, step: number) => Math.round(v / step) * step;

type LayerKey =
  | "islandFar" | "islandMid" | "islandPath" | "portFar" | "cityLights" | "portMid" | "promenade"
  | "gullsIsland" | "gullsPort" | "dolphins" | "props" | "stations" | "stationsLater";

type LayerSpec = { speed: number; group?: "island" | "port" | "crossing"; x0: (l: Layout) => number };

/** Opacity of each layer group. Island fades out after boarding, port fades in before arrival,
 *  so mid-crossing is open sea; "crossing" (dolphins) only shows while sailing. */
const CROSS = ARRIVE_AT - BOARD_AT;
function groupOpacity(group: NonNullable<LayerSpec["group"]>, p: number): number {
  if (group === "island") return 1 - smooth((p - BOARD_AT) / (0.6 * CROSS));
  if (group === "port") return smooth((p - (BOARD_AT + 0.3 * CROSS)) / (0.7 * CROSS));
  return smooth((p - BOARD_AT) / (0.2 * CROSS)) * (1 - smooth((p - (ARRIVE_AT - 0.25 * CROSS)) / (0.2 * CROSS)));
}

/** One static gradient per sky keyframe; cross-fading neighbours with opacity reproduces sky(p) exactly. */
const SKY_GRADIENTS = SKY_KEYS.map(
  (k) => `linear-gradient(to bottom, ${k.top} 0%, ${mixHex(k.top, k.bottom, 0.55)} 55%, ${k.bottom} 100%)`,
);
const SKY_TRANSPARENT = { background: "transparent" } as const;

const LAYERS: Record<LayerKey, LayerSpec> = {
  islandFar: { speed: SPEED.far, group: "island", x0: () => 0 },
  islandMid: { speed: SPEED.mid, group: "island", x0: () => -60 },
  // foreground ground stays opaque: it simply scrolls off / on screen
  islandPath: { speed: SPEED.near, x0: () => 0 },
  // port backdrop: arrives already showing the city and cranes
  portFar: { speed: SPEED.far, group: "port", x0: (l) => -2300 + ARRIVE_AT * SPEED.far * l.world },
  cityLights: { speed: SPEED.far, group: "port", x0: (l) => -2300 + ARRIVE_AT * SPEED.far * l.world },
  // lighthouse (x 4920 in PortMid) ends up at ~80% of the screen when the camera stops
  portMid: { speed: SPEED.mid, group: "port", x0: (l) => 0.8 * l.W + CAM_END * SPEED.mid * l.world - 4920 },
  // the promenade's quay edge reaches the hero exactly at ARRIVE_AT
  promenade: { speed: SPEED.near, x0: (l) => ARRIVE_AT * l.world + HERO_X * l.W - 24 },
  gullsIsland: { speed: 0.5, group: "island", x0: (l) => 0.45 * l.W + 0.1 * 0.5 * l.world },
  gullsPort: { speed: 0.5, group: "port", x0: (l) => 0.4 * l.W + 0.8 * 0.5 * l.world },
  // ahead of the ferry's bow mid-crossing
  dolphins: { speed: 0.6, group: "crossing", x0: (l) => 0.62 * l.W + 0.52 * 0.6 * l.world },
  props: { speed: SPEED.near, x0: () => 0 },
  stations: { speed: SPEED.near, x0: () => 0 },
  stationsLater: { speed: SPEED.near, x0: () => 0 },
};

/* ---------- memoised scenery: re-renders only when its (quantised) props change ---------- */

const MSky = memo(Sky);
const MSun = memo(Sun);
const MSea = memo(Sea);
const MIslandFar = memo(IslandFar);
const MIslandMid = memo(IslandMid);
const MIslandPath = memo(IslandPath);
const MFerry = memo(Ferry);
const MPortFar = memo(PortFar);
const MCityLights = memo(CityLights);
const MPortMid = memo(PortMid);
const MPromenade = memo(PortPromenade);
const MGulls = memo(Gulls);
const MDolphins = memo(Dolphins);

function readStartP(): number | null {
  const raw = new URLSearchParams(window.location.search).get("p");
  if (raw === null) return null;
  const p = Number.parseFloat(raw);
  return Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : null;
}

/** `projects`: the featured visible projects, passed in by the server page so hidden ones never reach the client. */
export default function Journey({ projects }: { projects: Project[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const layout = useRef<Layout>(DEFAULT_LAYOUT);
  const layerEls = useRef<Partial<Record<LayerKey, HTMLDivElement | null>>>({});
  const skyEls = useRef<(HTMLDivElement | null)[]>([]);
  const sunEl = useRef<HTMLDivElement>(null);
  const ferryEl = useRef<HTMLDivElement>(null);
  const heroEl = useRef<HTMLDivElement>(null);
  const barEl = useRef<HTMLDivElement>(null);
  const hintEl = useRef<HTMLDivElement>(null);
  const facing = useRef(1);
  const last = useRef({ p: -1, world: -1, facing: 0 });

  const [lay, setLay] = useState<Layout>(DEFAULT_LAYOUT);
  const [qp, setQp] = useState(0); // progress quantised for prop-driven art (colours, night)
  const [walking, setWalking] = useState(false);
  const [onFerry, setOnFerry] = useState(false);
  const [sailing, setSailing] = useState(false);

  // one stable callback ref for every parallax layer, keyed by data-layer
  const registerLayer = useCallback((el: HTMLDivElement | null) => {
    if (el) layerEls.current[el.dataset.layer as LayerKey] = el;
  }, []);

  /** Writes every transform/opacity for the current progress. Called by the gsap ticker. */
  const apply = useCallback((force = false) => {
    const p = progress.current;
    const l = layout.current;
    const L = last.current;
    if (!force && p === L.p && l.world === L.world && facing.current === L.facing) return;
    L.p = p;
    L.world = l.world;
    L.facing = facing.current;

    const pc = Math.min(p, CAM_END);
    for (const k of Object.keys(LAYERS) as LayerKey[]) {
      const el = layerEls.current[k];
      if (!el) continue;
      const spec = LAYERS[k];
      const x = spec.x0(l) + layerX(pc, spec.speed, l.world);
      el.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      if (spec.group) {
        const o = groupOpacity(spec.group, p);
        el.style.opacity = o.toFixed(3);
        el.style.visibility = o < 0.002 ? "hidden" : "visible";
      }
    }

    // ferry: docked at the island quay, carries the hero across, then stays moored at the port
    const cam = -layerX(pc, 1, l.world);
    const camB = BOARD_AT * l.world;
    const camA = ARRIVE_AT * l.world;
    const ferryWorld = FERRY_X + Math.min(Math.max(cam, camB), camA) - camB;
    if (ferryEl.current) ferryEl.current.style.transform = `translate3d(${(ferryWorld - cam).toFixed(1)}px,0,0)`;

    // hero: fixed at HERO_X; walks forward on screen once the camera has stopped
    const heroX = Math.min(HERO_X * l.W + Math.max(0, p - CAM_END) * l.world, 0.55 * l.W);
    if (heroEl.current) {
      heroEl.current.style.transform = `translate3d(${(heroX - HERO_W / 2).toFixed(1)}px,0,0) scaleX(${facing.current})`;
    }

    // sky: cross-fade the two keyframe gradients around p (opacity only)
    const { i: seg, t } = skySegment(p);
    skyEls.current.forEach((el, k) => {
      if (!el) return;
      const o = k === seg ? 1 : k === seg + 1 ? t : 0;
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o < 0.002 ? "hidden" : "visible";
    });
    // sun position: imperative, every frame
    if (sunEl.current) {
      const su = sun(p);
      const yq = quantise(sun(quantise(p, 0.02)).yVh, 1);
      sunEl.current.style.transform = `translate3d(${su.xVw.toFixed(2)}vw,${(su.yVh - yq).toFixed(2)}vh,0)`;
      sunEl.current.style.opacity = (1 - smooth((p - 0.8) / 0.05)).toFixed(3);
    }

    if (barEl.current) barEl.current.style.transform = `scaleX(${p.toFixed(4)})`;
    if (hintEl.current) hintEl.current.style.opacity = (1 - smooth(p / 0.03)).toFixed(3);

    // discrete state (rare React renders)
    const q = quantise(p, 0.02);
    setQp((prev) => (prev === q ? prev : q));
    const f = heroOnFerry(p);
    setOnFerry((prev) => (prev === f ? prev : f));
    const sail = ferryState(p) === "sailing";
    setSailing((prev) => (prev === sail ? prev : sail));
  }, []);

  // after any React render, re-apply so imperative styles win over freshly rendered props
  useLayoutEffect(() => {
    apply(true);
  });

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const track = trackRef.current;
    if (!track) return;

    const measure = () => {
      layout.current = makeLayout(window.innerWidth, window.innerHeight);
      setLay((prev) => (prev.W === layout.current.W && prev.H === layout.current.H ? prev : layout.current));
    };
    measure();

    let idle: ReturnType<typeof setTimeout> | undefined;
    let quietUntil = 0;
    const st = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        progress.current = self.progress;
        if (performance.now() < quietUntil) return;
        if (Math.abs(self.getVelocity()) > 0) {
          facing.current = self.direction < 0 ? -1 : 1;
          setWalking(true);
          clearTimeout(idle);
          idle = setTimeout(() => setWalking(false), 150);
        }
      },
      onRefresh: (self) => {
        progress.current = self.progress;
      },
    });

    const startP = readStartP();
    if (startP !== null) {
      quietUntil = performance.now() + 400;
      const max = track.offsetHeight - window.innerHeight;
      window.scrollTo({ top: Math.round(startP * max), behavior: "instant" });
      progress.current = startP;
      st.update();
    } else {
      progress.current = st.progress;
    }

    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    // keyboard users: focusing a link inside a station scrolls the journey to that station.
    // Focus that follows a pointer press (clicking the padel ball, a card link) is left alone.
    let pointerAt = -Infinity;
    const onPointerDown = () => {
      pointerAt = performance.now();
    };
    const onFocusIn = (e: FocusEvent) => {
      if (performance.now() - pointerAt < 500) return;
      const station = (e.target as Element | null)?.closest?.("[data-station]");
      if (!station) return;
      const f = Number((station as HTMLElement).dataset.station);
      if (!Number.isFinite(f)) return;
      const max = track.offsetHeight - window.innerHeight;
      const top = Math.round(f * max);
      if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior: "instant" });
    };
    track.addEventListener("pointerdown", onPointerDown, true);
    track.addEventListener("focusin", onFocusIn);
    const tick = () => apply();
    gsap.ticker.add(tick);
    apply(true);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", onResize);
      track.removeEventListener("pointerdown", onPointerDown, true);
      track.removeEventListener("focusin", onFocusIn);
      clearTimeout(idle);
      st.kill();
    };
  }, [apply]);

  const s = sky(qp);
  const night = quantise(s.night, 0.1);
  const su = sun(qp);
  const sunY = quantise(su.yVh, 1);
  const sunX = su.visible ? quantise(su.xVw, 2) : undefined;

  const layer = (k: LayerKey, bottom: string | number, children: ReactNode, initialOpacity?: number) => (
    <div
      ref={registerLayer}
      data-layer={k}
      className="journey-layer"
      style={{ bottom, opacity: initialOpacity, visibility: initialOpacity === 0 ? "hidden" : undefined }}
    >
      {children}
    </div>
  );

  return (
    <div id="track" ref={trackRef} data-w={lay.W} className="relative w-full" style={{ height: "700vh" }}>
      {/* overflow: clip (not hidden) so focusing an off-screen link can never scroll the stage sideways */}
      <div id="stage" className="sticky top-0 w-full overflow-clip" style={{ height: "100vh" }}>
        {SKY_GRADIENTS.map((bg, k) => (
          <div
            key={k}
            ref={(el) => {
              skyEls.current[k] = el;
            }}
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: bg, opacity: k === 0 ? 1 : 0, willChange: "opacity" }}
          />
        ))}
        <MSky night={night} style={SKY_TRANSPARENT} />
        <div ref={sunEl} className="journey-layer" style={{ top: 0 }}>
          <MSun night={night} xVw={0} yVh={sunY} />
        </div>
        <div className="absolute inset-x-0 bottom-0" style={{ top: `${HORIZON * 100}%` }}>
          <MSea night={night} sunXVw={sunX} horizon={s.bottom} />
        </div>

        {/* backdrops */}
        {layer("islandFar", HB, <MIslandFar night={night} />)}
        {layer("portFar", HB, <MPortFar night={night} />, 0)}
        {layer("cityLights", `calc(${HB} - ${CITY_LIGHTS_REFLECT}px)`, <MCityLights night={night} />, 0)}
        {layer("islandMid", `calc(${HB} - 70px)`, <MIslandMid night={night} />)}
        {layer("portMid", `calc(${HB} - 60px)`, <MPortMid night={night} />, 0)}
        {layer("gullsIsland", `calc(${HB} + 120px)`, <MGulls night={night} />)}
        {layer("gullsPort", `calc(${HB} + 140px)`, <MGulls night={night} />, 0)}
        {layer(
          "dolphins",
          `calc(${HB} - 138px)`,
          <div style={{ transform: "scale(0.55)", transformOrigin: "0 100%" }}>
            <MDolphins night={night} />
          </div>,
          0,
        )}

        {/* foreground: path, ferry, promenade, hero */}
        {layer("islandPath", 0, <MIslandPath night={night} />)}
        <div ref={ferryEl} className="journey-layer" style={{ bottom: FERRY_BOTTOM }}>
          <div style={FERRY_INNER}>
            <MFerry moving={sailing} night={night} />
          </div>
        </div>
        {layer("promenade", 0, <MPromenade night={night} />)}
        <div
          ref={heroEl}
          className="journey-layer"
          style={{ bottom: FEET, transformOrigin: `${HERO_W / 2}px 100%`, zIndex: 2 }}
        >
          <Hero walking={walking} onFerry={onFerry} />
        </div>

        {/* Stations (content cards) paint above the hero (z 3); the hobby props paint below it (z 1)
            so he walks in front of the padel court. DOM order sets the Tab order:
            island cards, then the padel ball and plane, then ferry and port cards, then contact. */}
        <div ref={registerLayer} data-layer="stations" className="journey-layer inset-y-0" style={{ zIndex: 3 }}>
          <IslandStations lay={lay} />
        </div>
        <div ref={registerLayer} data-layer="props" className="journey-layer inset-y-0" style={{ zIndex: 1 }}>
          <HobbyProps lay={lay} night={night} />
        </div>
        <div ref={registerLayer} data-layer="stationsLater" className="journey-layer inset-y-0" style={{ zIndex: 3 }}>
          <LaterStations lay={lay} projects={projects} />
        </div>

        <div
          ref={hintEl}
          className="pointer-events-none absolute bottom-6 left-1/2 z-[4] -translate-x-1/2 rounded-full bg-black/35 px-4 py-1.5 text-sm font-medium text-white sm:backdrop-blur"
        >
          Scroll to walk →
        </div>
        <div className="absolute inset-x-0 bottom-0 z-[4] h-1 bg-black/15">
          <div ref={barEl} className="h-full w-full origin-left bg-white/80" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>
    </div>
  );
}
