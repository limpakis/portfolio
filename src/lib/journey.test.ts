import { describe, it, expect } from 'vitest';
import { SCENES, sceneAt, layerX, sky, sun, ferryState, heroOnFerry, skySegment } from './journey';

describe('journey', () => {
  it('SCENES contiguous', () => {
    expect(SCENES[0].start).toBe(0);
    expect(SCENES[SCENES.length - 1].end).toBe(1);
    for (let i = 0; i < SCENES.length - 1; i++) expect(SCENES[i].end).toBe(SCENES[i + 1].start);
  });
  it('sceneAt', () => {
    expect(sceneAt(0)).toBe('island-hello');
    expect(sceneAt(1)).toBe('port-contact');
    expect(sceneAt(0.5)).toBe('ferry');
    expect(sceneAt(0.12)).toBe('island-hobbies');
    expect(sceneAt(0.42)).toBe('ferry');
    expect(sceneAt(0.62)).toBe('port-hackathons');
    expect(sceneAt(0.72)).toBe('port-projects');
    expect(sceneAt(0.9)).toBe('port-contact');
  });
  it('sceneAt clamps', () => {
    expect(sceneAt(-1)).toBe('island-hello');
    expect(sceneAt(2)).toBe('port-contact');
  });
  it('ferryState', () => {
    expect(ferryState(0.3)).toBe('docked-island');
    expect(ferryState(0.42)).toBe('sailing');
    expect(ferryState(0.5)).toBe('sailing');
    expect(ferryState(0.62)).toBe('docked-port');
    expect(ferryState(0.9)).toBe('docked-port');
  });
  it('heroOnFerry', () => {
    expect(heroOnFerry(0.41)).toBe(false);
    expect(heroOnFerry(0.42)).toBe(true);
    expect(heroOnFerry(0.61)).toBe(true);
    expect(heroOnFerry(0.62)).toBe(false);
  });
  it('layerX', () => {
    expect(layerX(0.5, 0.5, 1000)).toBe(-250);
    expect(layerX(2, 1, 100)).toBe(-100);
  });
  it('sky', () => {
    expect(sky(0).top).toBe('#78beeb');
    expect(sky(0.75).bottom).toBe('#ffd7a5');
    expect(sky(1).night).toBe(1);
    expect(sky(0.5).night).toBe(0);
    expect(sky(0.9).night).toBeCloseTo(0.5);
    expect(sky(0.6).top).toMatch(/^#[0-9a-f]{6}$/);
  });
  it('sun', () => {
    expect(sun(0.9).visible).toBe(false);
    expect(sun(0.85).visible).toBe(false);
    expect(sun(0.5).visible).toBe(true);
    expect(sun(0).yVh).toBeLessThan(sun(0.8).yVh);
  });

  it('sky dusk key at .88 avoids muddy brown between sunset and night', () => {
    expect(sky(0.88)).toMatchObject({ top: '#2e2f5e', bottom: '#d07a6e' });
    const rgb = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
    // brown = blue channel below green; dusk must stay violet/blue in the upper sky
    for (let p = 0.82; p <= 1.0001; p += 0.01) {
      const [, g, b] = rgb(sky(p).top);
      expect(b, `top at p=${p.toFixed(2)}`).toBeGreaterThanOrEqual(g);
    }
    for (let p = 0.88; p <= 1.0001; p += 0.01) {
      const [, g, b] = rgb(sky(p).bottom);
      expect(b, `bottom at p=${p.toFixed(2)}`).toBeGreaterThanOrEqual(g - 20);
    }
  });

  it('skySegment locates the keyframe pair', () => {
    expect(skySegment(0)).toEqual({ i: 0, t: 0 });
    expect(skySegment(0.8).i).toBe(2);
    expect(skySegment(1)).toEqual({ i: 3, t: 1 });
  });
});
