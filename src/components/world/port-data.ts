import { gauss, rng, r1 } from "./art";

/** Shared geometry for PortFar and CityLights so the lights line up with the buildings. */
export const PORT_FAR_W = 6000;
export const PORT_FAR_H = 300;
const W = PORT_FAR_W;
const H = PORT_FAR_H;

export const farRange = (x: number) =>
  H - (120 + 70 * gauss(x, 900, 700) + 95 * gauss(x, 2600, 900) + 60 * gauss(x, 4300, 600) + 80 * gauss(x, 5600, 700) +
    10 * Math.sin(x / 140) + 6 * Math.sin(x / 47));
export const nearRange = (x: number) =>
  H - (52 + 60 * gauss(x, 1500, 420) + 40 * gauss(x, 3300, 520) + 70 * gauss(x, 5000, 500) + 8 * Math.sin(x / 90) + 4 * Math.sin(x / 31));

export type Building = { row: number; x: number; y: number; w: number; h: number; tone: number; roof: number; win: { x: number; y: number; lit: boolean }[] };

function makeBuildings(): Building[] {
  const rand = rng(606);
  const out: Building[] = [];
  const rows = [
    { base: (x: number) => Math.min(H - 34, nearRange(x) + 24), hMin: 10, hMax: 26, gap: 2, scale: 0.6, density: 0.75 },
    { base: () => H - 16, hMin: 14, hMax: 40, gap: 1, scale: 0.8, density: 0.95 },
    { base: () => H, hMin: 18, hMax: 54, gap: 0, scale: 1, density: 1 },
  ];
  for (const [ri, row] of rows.entries()) {
    let x = -10;
    while (x < W) {
      const w = (18 + rand() * 34) * row.scale + 6;
      const inPort = x > 3700 && x < 5300;
      if (rand() < row.density && !(inPort && row.base(x) >= H - 16)) {
        const tall = rand() > 0.94 ? 1.9 : 1;
        const h = (row.hMin + rand() * (row.hMax - row.hMin)) * tall;
        const y = row.base(x);
        const win: Building["win"] = [];
        for (let wy = y - h + 4; wy < y - 4; wy += 6 * row.scale + 2) {
          for (let wx = x + 3; wx < x + w - 3; wx += 5 * row.scale + 2) {
            if (rand() > 0.45) win.push({ x: r1(wx), y: r1(wy), lit: rand() > 0.35 });
          }
        }
        out.push({ row: ri, x: r1(x), y: r1(y), w: r1(w), h: r1(h), tone: rand(), roof: rand(), win });
      }
      x += w + row.gap + rand() * 4;
    }
  }
  return out;
}

export const BUILDINGS = makeBuildings();

export const CRANES = [3820, 4060, 4300, 4620, 4900, 5140].map((x, i) => ({ x, h: 150 + (i % 3) * 14, boomLeft: i % 2 === 0 }));

/** Scattered suburb lights up the slopes of the near range. */
export const HILL_LIGHTS = (() => {
  const rand = rng(707);
  return Array.from({ length: 420 }, () => {
    const x = rand() * W;
    const top = nearRange(x);
    const y = top + 10 + Math.pow(rand(), 0.7) * (H - 30 - top);
    return { x: r1(x), y: r1(y), r: r1(0.8 + rand() * 1.2), warm: rand() > 0.3 };
  }).filter((l) => l.y < H - 20);
})();
