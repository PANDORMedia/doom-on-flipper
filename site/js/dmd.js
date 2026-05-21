// dmd.js
// DOOM-themed dot-matrix screen: hellfire, the DOOM wordmark, a scrolling
// marquee, and a live feed of the playfield pulled from the relay.

import { subscribe } from './net.js';
import { createFire } from './fire.js';

const fmt = (s) => {
  const m = Math.floor((s || 0) / 60);
  const ss = (s || 0) % 60;
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};

export function start() {
  const root = document.getElementById('dmd-screen');
  root.innerHTML = `
    <canvas class="fire-bg" id="dmd-fire"></canvas>
    <div class="doom-wrap">
      <div class="doom-logo">DOOM</div>
      <div class="feed-frame">
        <img id="dmd-feed" alt="">
        <div id="dmd-nosig" class="nosig">NO SIGNAL</div>
        <div class="feed-tag">LIVE PLAYFIELD FEED</div>
      </div>
      <div class="doom-status" id="dmd-status">LOADING DOOM&hellip;</div>
      <div class="doom-marquee">
        <div class="doom-marquee-track" id="dmd-marq"></div>
      </div>
    </div>`;

  const fc = document.getElementById('dmd-fire');
  function sizeFire() {
    fc.width = Math.floor(window.innerWidth / 2);
    fc.height = Math.floor(window.innerHeight / 2);
  }
  sizeFire();
  window.addEventListener('resize', sizeFire);
  const fire = createFire(fc, 240, 96);

  const feed = document.getElementById('dmd-feed');
  const nosig = document.getElementById('dmd-nosig');
  const statusEl = document.getElementById('dmd-status');
  document.getElementById('dmd-marq').textContent =
    'RIP AND TEAR ◆ KNEE-DEEP IN THE DEAD ◆ ' +
    'YES THE PINBALL CABINET RUNS DOOM ◆ ' +
    'HANGAR ◆ NUCLEAR PLANT ◆ TOXIN REFINERY ◆ ' +
    'IT RUNS DOOM ◆ ';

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
      statusEl.textContent = `▶ DOOM RUNNING   ${fmt(snap.seconds)}`;
      statusEl.className = 'doom-status live';
    } else if (snap.booted) {
      statusEl.textContent = '■ STANDBY';
      statusEl.className = 'doom-status';
    } else {
      statusEl.textContent = 'LOADING DOOM…';
      statusEl.className = 'doom-status';
    }

    requestAnimationFrame(loop);
  }
  loop();
}
