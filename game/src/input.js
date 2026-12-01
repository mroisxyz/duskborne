// Repeated keydowns are ignored so each press is one deliberate action.
// Translates keys and clicks into a small queue of game actions.
// Keyboard and mouse capture for the playable route.
export function createInput(canvas) {
  const down = new Set();
  const actions = [];
  const clicks = [];
  const handled = new Set([
    'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyC', 'KeyQ', 'KeyF', 'KeyP', 'KeyR',
    'Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'Digit1', 'Digit2', 'Digit3', 'Digit4',
  ]);

  window.addEventListener('keydown', (event) => {
    if (handled.has(event.code)) event.preventDefault();
    if (!event.repeat) actions.push(event.code);
    down.add(event.code);
  });
  window.addEventListener('keyup', (event) => down.delete(event.code));
  window.addEventListener('blur', () => down.clear());
  canvas.addEventListener('mousedown', (event) => {
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    clicks.push({
      x: (event.clientX - rect.left) * canvas.width / rect.width,
      y: (event.clientY - rect.top) * canvas.height / rect.height,
    });
    actions.push('Mouse' + event.button);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    down,
    takeActions: () => actions.splice(0, actions.length),
    takeClicks: () => clicks.splice(0, clicks.length),
  };
}
