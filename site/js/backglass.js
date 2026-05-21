// backglass.js
// DOOM-themed backglass: a wall of hellfire behind the DOOM logo. That's it —
// no live feed, no stats, just the logo.

import { createFire } from './fire.js';

export function start() {
  const root = document.getElementById('backglass-screen');
  root.innerHTML = `
    <canvas class="fire-bg" id="bg-fire"></canvas>
    <div class="bg-wrap">
      <img class="bg-logo" src="doom-logo.png" alt="DOOM">
    </div>`;

  const fc = document.getElementById('bg-fire');
  function sizeFire() {
    fc.width = Math.floor(window.innerWidth / 2);
    fc.height = Math.floor(window.innerHeight / 2);
  }
  sizeFire();
  window.addEventListener('resize', sizeFire);
  const fire = createFire(fc, 260, 130);

  function loop() {
    fire.step();
    requestAnimationFrame(loop);
  }
  loop();
}
