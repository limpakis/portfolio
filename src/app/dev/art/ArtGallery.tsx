"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { sky, sun } from "@/lib/journey";
import Sky from "@/components/world/Sky";
import Sun from "@/components/world/Sun";
import Sea from "@/components/world/Sea";
import IslandFar from "@/components/world/IslandFar";
import IslandMid from "@/components/world/IslandMid";
import IslandPath from "@/components/world/IslandPath";
import Ferry from "@/components/world/Ferry";
import PortFar from "@/components/world/PortFar";
import PortMid from "@/components/world/PortMid";
import PortPromenade from "@/components/world/PortPromenade";
import CityLights, { CITY_LIGHTS_REFLECT } from "@/components/world/CityLights";
import PadelCourt from "@/components/world/PadelCourt";
import SkydivePlane from "@/components/world/SkydivePlane";
import Gulls from "@/components/world/Gulls";
import Dolphins from "@/components/world/Dolphins";

const FRAME_W = 1280;
const FRAME_H = 720;
const HORIZON = 400; // from top
const HB = FRAME_H - HORIZON; // horizon, from bottom

function Frame({ shot, title, children }: { shot: string; title: string; children: ReactNode }) {
  return (
    <figure style={{ margin: "0 0 40px" }}>
      <figcaption style={{ font: "600 13px/1.4 ui-sans-serif, system-ui", letterSpacing: ".08em", textTransform: "uppercase", opacity: 0.7, marginBottom: 8 }}>
        {title}
      </figcaption>
      <section data-shot={shot} style={{ position: "relative", width: FRAME_W, height: FRAME_H, overflow: "hidden", borderRadius: 6 }}>
        {children}
      </section>
    </figure>
  );
}

const at = (style: CSSProperties, children: ReactNode) => <div style={{ position: "absolute", pointerEvents: "none", ...style }}>{children}</div>;

function Backdrop({ p, night = 0 }: { p: number; night?: number }) {
  const s = sky(p);
  const su = sun(p);
  return (
    <>
      <Sky top={s.top} bottom={s.bottom} night={night || s.night} />
      <Sun xVw={su.xVw} yVh={su.yVh} visible={su.visible} night={night || s.night} />
      {at({ left: 0, right: 0, top: HORIZON, bottom: 0 }, <Sea sunXVw={su.visible ? su.xVw : undefined} horizon={s.bottom} night={night || s.night} />)}
    </>
  );
}

function Tile({ label, h = 200, bg = "#7fb3d5", children }: { label: string; h?: number; bg?: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ font: "500 12px ui-sans-serif, system-ui", opacity: 0.6, margin: "0 0 4px" }}>{label}</div>
      <div style={{ position: "relative", height: h, background: bg, overflow: "hidden", borderRadius: 4 }}>{children}</div>
    </div>
  );
}

/** Wide layer scaled to the tile width. */
function Wide({ children, w, h }: { children: ReactNode; w: number; h: number }) {
  const scale = FRAME_W / w;
  return (
    <div style={{ position: "absolute", left: 0, bottom: 0, width: w, height: h, transform: `scale(${scale})`, transformOrigin: "0 100%" }}>{children}</div>
  );
}

export default function ArtGallery() {
  const [hits, setHits] = useState(0);
  const [dropped, setDropped] = useState(false);
  const hit = () => setHits((h) => h + 1);
  const jump = () => setDropped(true);

  return (
    <main style={{ background: "#171a21", color: "#e8ecf2", padding: 32, minWidth: FRAME_W + 64 }}>
      <h1 style={{ font: "700 22px ui-sans-serif, system-ui", margin: "0 0 24px" }}>World art (dev gallery)</h1>

      <Frame shot="island" title="Island, morning (p = 0.05)">
        <Backdrop p={0.05} />
        {at({ left: 0, bottom: HB }, <IslandFar />)}
        {at({ left: -60, bottom: HB - 70 }, <IslandMid />)}
        {at({ left: 420, top: 40 }, <SkydivePlane onClick={jump} dropped={dropped} />)}
        {at({ left: 40, top: 150 }, <Gulls />)}
        {at({ left: 700, bottom: 96, transform: "scale(.55)", transformOrigin: "0 100%" }, <PadelCourt onHit={hit} hits={hits} />)}
        {at({ left: -380, bottom: 0 }, <IslandPath />)}
      </Frame>

      <Frame shot="island-2" title="Island path, further along (p = 0.3)">
        <Backdrop p={0.3} />
        {at({ left: -900, bottom: HB }, <IslandFar />)}
        {at({ left: -1500, bottom: HB - 70 }, <IslandMid />)}
        {at({ left: -1500, bottom: 0 }, <IslandPath />)}
      </Frame>

      <Frame shot="crossing" title="Crossing the Aegean, afternoon (p = 0.52)">
        <Backdrop p={0.52} />
        {at({ left: -2000, bottom: HB }, <IslandFar />)}
        {at({ left: -3000, bottom: HB - 60 }, <IslandMid />)}
        {at({ left: 700, top: 120 }, <Gulls />)}
        {at({ left: 40, bottom: 150 }, <Dolphins />)}
        {at({ left: 0, bottom: 40 }, <Ferry moving />)}
      </Frame>

      <Frame shot="port" title="City port, sunset (p = 0.75)">
        <Backdrop p={0.75} />
        {at({ left: -3200, bottom: HB }, <PortFar />)}
        {at({ left: -3200, bottom: HB - 60 }, <PortMid />)}
        {at({ left: 300, top: 160 }, <Gulls />)}
        {at({ left: -1200, bottom: 0 }, <PortPromenade />)}
      </Frame>

      <Frame shot="port-night" title="City port, night (p = 1, night = 1)">
        <Backdrop p={1} night={1} />
        {at({ left: -1800, bottom: HB }, <PortFar night={1} />)}
        {at({ left: -1800, bottom: HB - CITY_LIGHTS_REFLECT }, <CityLights night={1} />)}
        {at({ left: -600, bottom: HB - 60 }, <PortMid night={1} />)}
        {at({ left: -5600, bottom: 0 }, <PortPromenade night={1} />)}
      </Frame>

      <Frame shot="island-night" title="Island at night (night = 1, for reference)">
        <Backdrop p={1} night={1} />
        {at({ left: 0, bottom: HB }, <IslandFar night={1} />)}
        {at({ left: -60, bottom: HB - 70 }, <IslandMid night={1} />)}
        {at({ left: 700, bottom: 96, transform: "scale(.55)", transformOrigin: "0 100%" }, <PadelCourt onHit={hit} hits={hits} night={1} />)}
        {at({ left: -380, bottom: 0 }, <IslandPath night={1} />)}
      </Frame>

      <section data-shot="components" style={{ width: FRAME_W }}>
        <h2 style={{ font: "700 18px ui-sans-serif, system-ui", margin: "16px 0" }}>Components at night = 0 and night = 1</h2>
        {[0, 1].map((n) => (
          <div key={n} style={{ marginBottom: 24 }}>
            <h3 style={{ font: "600 14px ui-sans-serif, system-ui", margin: "8px 0" }}>night = {n}</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Tile label="Sky + Sun" h={220}>
                <Sky night={n} />
                <Sun night={n} xVw={30} yVh={10} />
              </Tile>
              <Tile label="Sea" h={220}>
                <Sea night={n} sunXVw={40} />
              </Tile>
            </div>
            <Tile label="IslandFar (6000 wide, scaled)" h={46} bg="#cfe3f1">
              <Wide w={6000} h={180}><IslandFar night={n} /></Wide>
            </Tile>
            <Tile label="IslandMid (4800 wide, scaled)" h={112} bg="#cfe3f1">
              <Wide w={4800} h={420}><IslandMid night={n} /></Wide>
            </Tile>
            <Tile label="IslandPath (3600 wide, scaled)" h={93} bg="#5d9cc8">
              <Wide w={3600} h={260}><IslandPath night={n} /></Wide>
            </Tile>
            <Tile label="PortFar (6000 wide, scaled)" h={64} bg="#f0c7a8">
              <Wide w={6000} h={300}><PortFar night={n} /></Wide>
            </Tile>
            <Tile label="CityLights (6000 wide, scaled)" h={84} bg="#141d38">
              <Wide w={6000} h={390}><CityLights night={n} /></Wide>
            </Tile>
            <Tile label="PortMid (5200 wide, scaled)" h={84} bg="#5d9cc8">
              <Wide w={5200} h={340}><PortMid night={n} /></Wide>
            </Tile>
            <Tile label="PortPromenade (7000 wide, scaled)" h={62} bg="#5d9cc8">
              <Wide w={7000} h={340}><PortPromenade night={n} /></Wide>
            </Tile>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Tile label={`Ferry (moving = ${n === 0})`} h={300}>
                {at({ left: -60, bottom: 0, transform: "scale(.6)", transformOrigin: "0 100%" }, <Ferry moving={n === 0} night={n} />)}
              </Tile>
              <Tile label="PadelCourt (click the ball)" h={300} bg="#cfe3f1">
                {at({ left: -60, bottom: 0, transform: "scale(.82)", transformOrigin: "0 100%" }, <PadelCourt onHit={hit} hits={hits} night={n} />)}
              </Tile>
              <Tile label="SkydivePlane (click the plane)" h={300} bg="#9ccbec">
                {at({ left: -60, top: 0, transform: "scale(.7)", transformOrigin: "0 0" }, <SkydivePlane onClick={jump} dropped={dropped} night={n} />)}
              </Tile>
              <Tile label="Gulls + Dolphins" h={300} bg="#5d9cc8">
                {at({ left: 0, top: 10 }, <Gulls night={n} />)}
                {at({ left: 0, bottom: 0 }, <Dolphins night={n} />)}
              </Tile>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
