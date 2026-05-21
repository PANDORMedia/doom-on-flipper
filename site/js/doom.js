// doom.js
// Playfield: runs real DOOM via js-dos, with a hellfire backdrop, and
// broadcasts a live signal (running state + a best-effort screen grab) to
// the DMD and backglass.

import { createFire } from './fire.js';
import { publisher } from './net.js';

export function start() {
  // --- hellfire backdrop ---------------------------------------------------
  const fireCanvas = document.getElementById('pf-fire');
  function sizeFire() {
    fireCanvas.width = Math.floor(window.innerWidth / 2);
    fireCanvas.height = Math.floor(window.innerHeight / 2);
  }
  sizeFire();
  window.addEventListener('resize', sizeFire);
  const fire = createFire(fireCanvas, 200, 110);
  // throttled so DOOM (WASM) keeps the CPU it needs
  setInterval(() => fire.step(), 66);

  // --- run DOOM ------------------------------------------------------------
  const host = document.getElementById('dos');
  if (typeof window.Dos === 'function') {
    try {
      window.Dos(host, {
        url: 'doom.jsdos',
        kiosk: true,
        autoStart: true,
        noCloud: true,
        mouseCapture: false,     // no "click to capture mouse" overlay
        renderBackend: 'canvas', // 2d canvas — readable by toDataURL for the live feed
        renderAspect: '4/3',     // fill the 4:3 #dos box, no inner letterbox
        backend: 'dosbox',
      });
    } catch (e) {
      console.error('js-dos init failed', e);
    }
  } else {
    host.textContent = 'js-dos failed to load';
  }

  // --- broadcast a live signal to the other screens -----------------------
  const push = publisher(160);   // ~5fps so the DMD feed stays fluid
  const startedAt = Date.now();
  const grab = document.createElement('canvas');
  grab.width = 256;
  grab.height = 160;
  const gctx = grab.getContext('2d');
  let everRan = false;

  function broadcast() {
    const cv = host.querySelector('canvas');
    const running = !!(cv && cv.width > 4 && cv.height > 4);
    if (running) everRan = true;
    let shot = null;
    if (running) {
      try {
        gctx.drawImage(cv, 0, 0, grab.width, grab.height);
        shot = grab.toDataURL('image/jpeg', 0.5);
      } catch (e) {
        shot = null; // tainted / non-readable canvas: degrade gracefully
      }
    }
    push({
      running,
      booted: everRan,
      seconds: Math.floor((Date.now() - startedAt) / 1000),
      shot,
      ts: Date.now(),
    });
  }
  setInterval(broadcast, 200);
}
