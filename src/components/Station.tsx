"use client";

import { memo, useCallback, useState, type CSSProperties, type ReactNode } from "react";
import { hackathons, hobbies, profile, type Project } from "@/site-content";
import ProjectCard from "@/components/ProjectCard";
import PadelCourt, { PADEL_H, PADEL_W } from "@/components/world/PadelCourt";
import SkydivePlane, { SKYDIVE_W } from "@/components/world/SkydivePlane";
import { FEET, NARROW, SHORT, SHORT_TOP, cardBox, type Layout } from "./stage";

/* ---------- where each station sits (fraction of the journey) ---------- */

export const STATION_AT = {
  hello: 0.03,
  hobbies: 0.2,
  travel: 0.5,
  hackathons: 0.66,
  projectsFrom: 0.74,
  projectsTo: 0.86,
  contact: 0.95,
} as const;

/** One fraction per visible project, evenly spread over the projects stretch. */
export function projectStops(n: number): number[] {
  const { projectsFrom: a, projectsTo: b } = STATION_AT;
  if (n <= 1) return [a];
  return Array.from({ length: n }, (_, i) => Math.round((a + ((b - a) * i) / (n - 1)) * 1000) / 1000);
}

/* ---------- shared bits ---------- */

/* No backdrop blur: behind 95% white it does not show, and redrawing it under the moving scene
   every frame was one of the costliest parts of a scroll frame. */
const card = "w-full rounded-2xl bg-white/95 p-4 text-slate-900 shadow-xl sm:p-5";
const h2Cls = "font-serif text-2xl font-semibold";
const pill =
  "rounded-full bg-[#1d6fa5] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#14527c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const smallPill =
  "rounded-full bg-[#1d6fa5] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#14527c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d6fa5]";

/**
 * A station: an absolutely placed block in a stations layer. `data-station` lets Journey
 * scroll to it when a keyboard user focuses something inside. Only the station itself
 * takes pointer events; the layer around it does not.
 */
export function Station({
  at,
  lay,
  maxW,
  top,
  label,
  children,
}: {
  at: number;
  lay: Layout;
  maxW: number;
  top: string;
  label?: string;
  children: ReactNode;
}) {
  const { left, width } = cardBox(at, lay, maxW);
  // short viewports (landscape phones): every card starts under the top bar and is capped at
  // the bottom edge; anything that still does not fit scrolls inside the card
  const short = lay.H < SHORT;
  const style: CSSProperties = short
    ? { left, width, top: SHORT_TOP, maxHeight: `calc(100svh - ${SHORT_TOP + 8}px)`, overflowY: "auto", overscrollBehavior: "auto" }
    : { left, width, top };
  return (
    <div
      data-station={at}
      data-short={short ? "" : undefined}
      role={label ? "group" : undefined}
      aria-label={label}
      className="pointer-events-auto absolute"
      style={style}
    >
      {children}
    </div>
  );
}

/* ---------- island ---------- */

/** "I'm Sotirios. I build…" → "I build…": the heading already says who he is. */
const helloRest = profile.hello.replace(/^I'm Sotirios\.\s*/, "");

function HelloCard() {
  return (
    <article className={card}>
      <h2 className="font-serif text-2xl font-semibold sm:text-3xl">
        Hi, I&apos;m Sotirios
      </h2>
      <p className="mt-1 text-sm font-medium text-[#1d6fa5]">{profile.role}</p>
      <p className="text-sm text-slate-600">{profile.school}</p>
      <p className="mt-3 text-sm leading-relaxed text-slate-700">{helloRest}</p>
    </article>
  );
}

function HobbiesCard() {
  return (
    <article className={card}>
      <h2 className={h2Cls}>Off the clock</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">
        {hobbies.padel} <span className="text-slate-500">Tap the ball to keep a rally going.</span>
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">
        {hobbies.skydive}. <span className="text-slate-500">Tap the plane.</span>
      </p>
    </article>
  );
}

/* ---------- ferry ---------- */

function TravelCard() {
  return (
    <article className={card}>
      <h2 className={h2Cls}>Travel</h2>
      {/* TODO(content): replace with the real list of places once Sotirios provides it. */}
      <p className="mt-2 text-sm leading-relaxed text-slate-700">
        {hobbies.travel} New places, new people, and always planning the next trip.
      </p>
    </article>
  );
}

/* ---------- port ---------- */

/** Short viewports: three columns side by side, tighter type, so the card fits under the top bar. */
function HackathonsCard({ short }: { short: boolean }) {
  if (short) {
    return (
      <article className="w-full rounded-2xl bg-white/95 p-3 text-slate-900 shadow-xl">
        <h2 className="font-serif text-lg font-semibold leading-tight">Hackathons</h2>
        <ul className="mt-1.5 grid grid-cols-3 gap-3">
          {hackathons.map((h) => (
            <li key={h.title} className="flex flex-col">
              <h3 className="font-serif text-[13px] font-semibold leading-tight">{h.title}</h3>
              <p className="mt-1 text-[11px] leading-snug text-slate-700">{h.blurb}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {h.links.map((l) => (
                  <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={smallPill}>
                    {l.label}
                  </a>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </article>
    );
  }
  return (
    <article className={card}>
      <h2 className={h2Cls}>Hackathons</h2>
      <ul className="mt-2 divide-y divide-slate-200 sm:mt-3">
        {hackathons.map((h) => (
          <li key={h.title} className="py-2.5 first:pt-0 last:pb-0 sm:py-3">
            <h3 className="font-serif text-[15px] font-semibold leading-snug sm:text-base">{h.title}</h3>
            <p className="mt-1 text-xs leading-snug text-slate-700 sm:text-sm sm:leading-relaxed">{h.blurb}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5 sm:mt-2">
              {h.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={smallPill}>
                  {l.label}
                </a>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}

function ContactCard() {
  return (
    <article className={card}>
      <h2 className={h2Cls}>Let&apos;s build something</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">Open to software/AI roles · websites for businesses</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={`mailto:${profile.email}`} className={pill}>Email</a>
        <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className={pill}>LinkedIn</a>
        <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className={pill}>GitHub</a>
        <a href={profile.links.cv} target="_blank" rel="noopener noreferrer" className={pill}>CV</a>
      </div>
    </article>
  );
}

/* ---------- layers' contents ---------- */

/** The island cards: hello, then off the clock. DOM order follows the journey (it is the Tab order). */
export const IslandStations = memo(function IslandStations({ lay }: { lay: Layout }) {
  const narrow = lay.W < NARROW;
  return (
    <>
      {/* narrow: the hello card is fully on screen at p = 0, not half off the right edge */}
      <Station at={narrow ? 0 : STATION_AT.hello} lay={lay} maxW={380} top="18vh" label="Hello">
        <HelloCard />
      </Station>
      {/* narrow: the card sits lower so the plane can fly overhead and the jumper lands clear of it */}
      <Station at={STATION_AT.hobbies} lay={lay} maxW={320} top={narrow ? "36vh" : "16vh"} label="Off the clock">
        <HobbiesCard />
      </Station>
    </>
  );
});

/** Ferry and port cards: travel, hackathons, one card per visible project in two staggered rows, contact. */
export const LaterStations = memo(function LaterStations({ lay, projects }: { lay: Layout; projects: Project[] }) {
  const stops = projectStops(projects.length);
  const narrow = lay.W < NARROW;
  const short = lay.H < SHORT;
  return (
    <>
      <Station at={STATION_AT.travel} lay={lay} maxW={320} top="16vh" label="Travel">
        <TravelCard />
      </Station>
      <Station at={STATION_AT.hackathons} lay={lay} maxW={short ? 640 : 560} top="13vh" label="Hackathons">
        <HackathonsCard short={short} />
      </Station>
      {projects.map((p, i) => (
        <Station
          key={p.id}
          at={stops[i]}
          lay={lay}
          maxW={300}
          top={i % 2 === 0 || short ? "13vh" : narrow ? "40vh" : "47vh"}
          label={i === 0 ? "Projects" : undefined}
        >
          {i === 0 && (
            <h2 className="mb-2 inline-block rounded-full bg-black/35 px-3 py-1 text-sm font-semibold tracking-wide text-white sm:backdrop-blur">
              Projects
            </h2>
          )}
          <ProjectCard project={p} variant={short ? "compact" : "station"} headingLevel={3} />
        </Station>
      ))}
      <Station at={STATION_AT.contact} lay={lay} maxW={360} top="18vh" label="Contact">
        <ContactCard />
      </Station>
    </>
  );
});

/* ---------- hobby props: padel court on the path, plane overhead ---------- */

const PADEL_SCALE = { wide: 0.5, narrow: 0.4 };
const PLANE_SCALE = { wide: 0.55, narrow: 0.42 };
/** Court svg: the court's ground line sits 28 units above the svg's bottom edge. */
const PADEL_GROUND = 28;

/**
 * The padel court and the skydiving plane for the hobbies station. They live in their own
 * layer, painted behind the hero, so he walks in front of the court. Click state is local:
 * a hit or a jump re-renders this component only.
 */
export const HobbyProps = memo(function HobbyProps({ lay, night }: { lay: Layout; night: number }) {
  const [hits, setHits] = useState(0);
  const [dropped, setDropped] = useState(false);
  const hit = useCallback(() => setHits((h) => h + 1), []);
  const jump = useCallback(() => setDropped(true), []);

  const at = STATION_AT.hobbies;
  const narrow = lay.W < NARROW;
  const ps = narrow ? PADEL_SCALE.narrow : PADEL_SCALE.wide;
  const pl = narrow ? PLANE_SCALE.narrow : PLANE_SCALE.wide;
  const { left } = cardBox(at, lay, 320);
  // court ground a few px behind the hero's feet
  const courtStyle: CSSProperties = {
    position: "absolute",
    left: narrow ? left + 40 : left + 20,
    bottom: FEET + 8 - PADEL_GROUND * ps,
    width: PADEL_W * ps,
    height: PADEL_H * ps,
  };
  const planeStyle: CSSProperties = {
    position: "absolute",
    // narrow: overhead, in the sky above the (lowered) hobbies card
    left: narrow ? left - 30 : left + 360,
    top: narrow ? "8vh" : "12vh",
    width: SKYDIVE_W * pl,
  };
  return (
    <div data-station={at} role="group" aria-label="Padel and skydiving">
      <div data-amb="" style={courtStyle}>
        <PadelCourt onHit={hit} hits={hits} night={night} style={{ transform: `scale(${ps})`, transformOrigin: "0 0" }} />
      </div>
      <div data-amb="" style={planeStyle}>
        <SkydivePlane onClick={jump} dropped={dropped} night={night} style={{ transform: `scale(${pl})`, transformOrigin: "0 0" }} />
      </div>
    </div>
  );
});
