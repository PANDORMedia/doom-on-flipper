// net.js
// State channel between the DOOM playfield and the DMD / backglass.
// nginx proxies /state to the relay service.

const PATH = 'state';

export function publisher(minIntervalMs = 480) {
  let latest = null;
  let sending = false;
  let lastSent = 0;

  async function flush() {
    if (sending || latest === null) return;
    const now = performance.now();
    if (now - lastSent < minIntervalMs) return;
    lastSent = now;
    sending = true;
    const body = JSON.stringify(latest);
    latest = null;
    try {
      await fetch(PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });
    } catch (e) {
      /* relay not reachable: the game still runs standalone */
    }
    sending = false;
  }

  setInterval(flush, 120);
  return (state) => { latest = state; };
}

export function subscribe(cb, intervalMs = 500) {
  async function poll() {
    try {
      const res = await fetch(PATH, { cache: 'no-store' });
      if (res.ok) {
        const text = await res.text();
        if (text) cb(JSON.parse(text));
      }
    } catch (e) {
      /* relay not reachable yet */
    }
  }
  poll();
  return setInterval(poll, intervalMs);
}
