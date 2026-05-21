// backglass.js
// DOOM-themed backglass: a full wall of hellfire, the DOOM wordmark, a live
// playfield feed, and the session clock pulled from the relay.

import { subscribe } from './net.js';
import { createFire } from './fire.js';

const fmt = (s) => {
  const m = Math.floor((s || 0) / 60);
  const ss = (s || 0) % 60;
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};

export function start() {
  const root = document.getElementById('backglass-screen');
  root.innerHTML = `
    <canvas class="fire-bg" id="bg-fire"></canvas>
    <div class="bg-wrap">
      <img class="bg-logo" src="doom-logo.png" alt="DOOM">
      <div class="bg-sub">KNEE-DEEP IN THE DEAD</div>
      <div class="feed-frame feed-frame-xl">
        <img id="bg-feed" alt="">
        <div id="bg-nosig" class="nosig">NO SIGNAL</div>
        <div class="feed-tag">LIVE PLAYFIELD FEED</div>
      </div>
      <div class="bg-stats">
        <div class="bg-stat"><label>STATUS</label><span id="bg-status">BOOTING</span></div>
        <div class="bg-stat"><label>SESSION</label><span id="bg-time">00:00</span></div>
      </div>
    </div>`;

  const fc = document.getElementById('bg-fire');
  function sizeFire() {
    fc.width = Math.floor(window.innerWidth / 2);
    fc.height = Math.floor(window.innerHeight / 2);
  }
  sizeFire();
  window.addEventListener('resize', sizeFire);
  const fire = createFire(fc, 260, 130);

  const feed = document.getElementById('bg-feed');
  const nosig = document.getElementById('bg-nosig');
  const statusEl = document.getElementById('bg-status');
  const timeEl = document.getElementById('bg-time');

  let snap = { running: false, booted: false, seconds: 0, shot: null };
  let lastShot = '';
  subscribe((s) => { snap = s; });

  function loop() {
    fire.step();

    if (snap.shot) {
      if (snap.shot !== lastShot) {
        feed.src = snap.shot;
        lastShot = snap.shot;
      }
      feed.style.display = 'block';
      nosig.style.display = 'none';
    } else {
      feed.style.display = 'none';
      nosig.style.display = 'flex';
    }

    if (snap.running) {
      statusEl.textContent = 'RIP AND TEAR';
      statusEl.className = 'live';
    } else if (snap.booted) {
      statusEl.textContent = 'STANDBY';
      statusEl.className = '';
    } else {
      statusEl.textContent = 'BOOTING';
      statusEl.className = '';
    }
    timeEl.textContent = fmt(snap.seconds);

    requestAnimationFrame(loop);
  }
  loop();
}
