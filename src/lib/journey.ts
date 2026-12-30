export type SceneId =
  | 'island-hello'
  | 'island-hobbies'
  | 'ferry'
  | 'port-hackathons'
  | 'port-projects'
  | 'port-contact';

export const BOARD_AT = 0.42;
export const ARRIVE_AT = 0.62;

export const SCENES: { id: SceneId; start: number; end: number }[] = [
  { id: 'island-hello', start: 0, end: 0.12 },
  { id: 'island-hobbies', start: 0.12, end: BOARD_AT },
  { id: 'ferry', start: BOARD_AT, end: ARRIVE_AT },
  { id: 'port-hackathons', start: ARRIVE_AT, end: 0.72 },
  { id: 'port-projects', start: 0.72, end: 0.9 },
  { id: 'port-contact', start: 0.9, end: 1 },
];

const clamp = (p: number) => (Number.isNaN(p) ? 0 : Math.min(1, Math.max(0, p)));

export function sceneAt(p: number): SceneId {
  const c = clamp(p);
  for (const s of SCENES) if (c >= s.start && c < s.end) return s.id;
  return SCENES[SCENES.length - 1].id;
}

export function layerX(p: number, speed: number, worldWidth: number): number {
  return -clamp(p) * worldWidth * speed;
}

/** Sky keyframes. The dusk key keeps sunset → night in violets/roses instead of muddy brown. */
export const SKY_KEYS: readonly { p: number; top: string; bottom: string }[] = [
  { p: 0, top: '#78beeb', bottom: '#e6f3fc' },
  { p: 0.5, top: '#8cc8f0', bottom: '#fff1d6' },
  { p: 0.75, top: '#fa966a', bottom: '#ffd7a5' },
  { p: 0.88, top: '#2e2f5e', bottom: '#d07a6e' },
  { p: 1, top: '#0e1a33', bottom: '#2b3a66' },
];
const KEYS = SKY_KEYS;

/** Index of the keyframe segment containing p, and the position t inside it. */
export function skySegment(p: number): { i: number; t: number } {
  const c = clamp(p);
  let i = 0;
  while (i < KEYS.length - 2 && c > KEYS[i + 1].p) i++;
  return { i, t: (c - KEYS[i].p) / (KEYS[i + 1].p - KEYS[i].p) };
}

function mix(a: string, b: string, t: number): string {
  let out = '#';
  for (let i = 1; i < 7; i += 2) {
    const x = parseInt(a.slice(i, i + 2), 16);
    const y = parseInt(b.slice(i, i + 2), 16);
    out += Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
  }
  return out;
}

export function sky(p: number): { top: string; bottom: string; night: number } {
  const c = clamp(p);
  const { i, t } = skySegment(c);
  const a = KEYS[i];
  const b = KEYS[i + 1];
  return {
    top: mix(a.top, b.top, t),
    bottom: mix(a.bottom, b.bottom, t),
    night: c < 0.8 ? 0 : c >= 1 ? 1 : (c - 0.8) / 0.2,
  };
}

/** Sun arcs from high right (morning) down toward the horizon by sunset. */
export function sun(p: number): { xVw: number; yVh: number; visible: boolean } {
  const c = clamp(p);
  const t = Math.min(c / 0.85, 1);
  return { xVw: 80 - 30 * t, yVh: 12 + 58 * t * t, visible: c < 0.85 };
}

export function ferryState(p: number): 'docked-island' | 'sailing' | 'docked-port' {
  const c = clamp(p);
  if (c < BOARD_AT) return 'docked-island';
  if (c < ARRIVE_AT) return 'sailing';
  return 'docked-port';
}

export function heroOnFerry(p: number): boolean {
  const c = clamp(p);
  return c >= BOARD_AT && c < ARRIVE_AT;
}
