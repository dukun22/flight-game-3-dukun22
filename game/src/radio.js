// Tower radio: short lines that keep the night mail run feeling crewed.
export const RADIO = {
  start: [
    'Tower: Aurora Courier, cleared for the night mail run. Rings are lit.',
    'Tower: Mail sack sealed, wind calm. The sky is yours, Courier.',
    'Tower: Villages are waiting on those letters. Fly the glowing gates.',
  ],
  ring: [
    'Tower: Clean through the gate. The village lights just blinked thanks.',
    'Tower: Delivery ring confirmed. Lovely line, Courier.',
    'Tower: That is another sack on its way. Keep the streak alive.',
  ],
  centre: [
    'Tower: Dead centre! The postmaster owes you a coffee.',
    'Tower: Bullseye. Even the lighthouse keeper applauded.',
  ],
  miss: [
    'Tower: That gate slipped by. Circle back in spirit, next one is lit.',
    'Tower: Missed ring, no harm done. Eyes on the next glow.',
  ],
  lowFuel: ['Tower: Fuel is getting thin, Courier. Ease off the boost.'],
  lowHull: ['Tower: Hull is complaining. Gentle hands from here.'],
  finish: ['Tower: Route complete. Every letter home before dawn. Well flown.'],
  fail: ['Tower: Courier down but safe. We will re-light the rings for you.'],
};
// Deterministic pick so screenshot scenes always show the same tower line.
export function radioLine(kind, seed) {
  const lines = RADIO[kind] || RADIO.ring;
  return lines[Math.abs(seed | 0) % lines.length];
}
