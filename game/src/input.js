// Keyboard + mouse input. Keys are tracked as a set; one-shot actions are
// delivered through the onAction callback so screens can react instantly.
export function createInput(canvas, onAction) {
  const keys = new Set();
  const mouse = { x: 640, y: 240, down: false, seen: false };
  const rect = () => canvas.getBoundingClientRect();
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!e.repeat) onAction(k);
    keys.add(k);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('mousemove', (e) => {
    const r = rect();
    mouse.x = ((e.clientX - r.left) / r.width) * 1280;
    mouse.y = ((e.clientY - r.top) / r.height) * 480;
    mouse.seen = true;
  });
  canvas.addEventListener('mousedown', () => { mouse.down = true; onAction('mousedown'); });
  window.addEventListener('mouseup', () => { mouse.down = false; });
  window.addEventListener('blur', () => { keys.clear(); mouse.down = false; });
  return {
    keys, mouse,
    down(...names) { return names.some((n) => keys.has(n)); },
  };
}
