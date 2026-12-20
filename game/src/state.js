// Game state: one object the renderer and HUD read, the loop mutates.
// Deterministic ring layouts come from a seeded generator per course.
import { COURSES } from './courses.js';

export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem('aurora-courier-progress');
    if (raw) return { unlocked: 1, best: {}, ...JSON.parse(raw) };
  } catch { /* private mode: play without saving */ }
  return { unlocked: 1, best: {} };
}
export function saveProgress(progress) {
  try { localStorage.setItem('aurora-courier-progress', JSON.stringify(progress)); } catch { /* ignore */ }
}

export function createState() {
  return {
    screen: 'title', courseIdx: 0, camera: 'chase', shot: null, frozen: false,
    time: 0, frame: 0, progress: loadProgress(),
    plane: { x: 0, y: 0.1, bank: 0, pitch: 0 },
    speed: 142, throttle: 0.62, alt: 2850, heading: 87,
    rings: [], ringIdx: 0, ringsHit: 0, dist: 60,
    score: 0, combo: 0, bestCombo: 0, fuel: 100, hull: 100, timer: 95,
    radio: '', radioT: 0, flash: '', flashT: 0, burst: 0, shake: 0,
    particles: [], grade: '', selectIdx: 0, muted: false,
  };
}

export function startCourse(state, idx) {
  const course = COURSES[idx];
  const rand = seeded(1234 + idx * 777);
  state.courseIdx = idx;
  state.rings = Array.from({ length: course.rings }, (_, i) => ({
    ox: Math.sin(i * 1.7 + idx) * 0.55 + (rand() - 0.5) * 0.35,
    oy: Math.cos(i * 1.3 + idx * 2) * 0.34 + (rand() - 0.5) * 0.22,
    bonus: i % 5 === 4,
  }));
  state.ringIdx = 0; state.ringsHit = 0; state.dist = 62;
  state.plane = { x: 0, y: 0.1, bank: 0, pitch: 0 };
  state.speed = 142; state.throttle = 0.62;
  state.alt = 2400 + idx * 160; state.heading = (40 + idx * 37) % 360;
  state.score = 0; state.combo = 0; state.bestCombo = 0;
  state.fuel = 100; state.hull = 100; state.timer = course.par;
  state.particles = []; state.burst = 0; state.shake = 0; state.flashT = 0;
  state.screen = 'play';
}
export const courseOf = (state) => COURSES[state.courseIdx];
export const ringsLeft = (state) => Math.max(0, state.rings.length - state.ringIdx);
