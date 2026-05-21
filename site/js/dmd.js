// dmd.js
// DOOM-themed dot-matrix display. Everything — the live DOOM feed, the logo,
// hellfire, the scrolling marquee — is rendered as a grid of glowing dots,
// like a real pinball DMD. We can't read DOOM's internal state (health, ammo,
// the face), so the "live" content is the emulator's own rendered output,
// grabbed from the playfield and dotified here.

import { subscribe } from './net.js';
import { createFire } from './fire.js';

const BUF_W = 128;          // dot columns (classic DMD width)
const BUF_H = 72;           // dot rows (fills a 16:9 panel)
const CONTENT_H = 58;       // top region: feed / logo / fire
const MARQUEE_Y = 60;       // marquee strip starts here
const MARQUEE_H = BUF_H - MARQUEE_Y;

// dot brightness ramp: off -> dark red -> red -> orange -> amber
const LEVELS = ['#1a0900', '#4a0f00', '#a82400', '#ff5a07', '#ffaa3c'];

const MARQUEE =
  'RIP AND TEAR   ◆   THE PINBALL CABINET RUNS DOOM   ◆   ' +
  'KNEE-DEEP IN THE DEAD   ◆   HANGAR   ◆   NUCLEAR PLANT   ◆   ' +
  'TOXIN REFINERY   ◆   YES. IT RUNS DOOM.   ◆   ';

export function start() {
  const root = document.getElementById('dmd-screen');
  root.innerHTML = '<canvas id="dmd-canvas"></canvas>';
  const canvas = document.getElementById('dmd-canvas');
  const ctx = canvas.getContext('2d');

  // dot-grid geometry
  let cw = 0, ch = 0, cell = 0, ox = 0, oy = 0;
  function resize() {
    cw = canvas.width = canvas.clientWidth;
    ch = canvas.height = canvas.clientHeight;
    cell = Math.min(cw / BUF_W, ch / BUF_H);
    ox = (cw - cell * BUF_W) / 2;
    oy = (ch - cell * BUF_H) / 2;
  }
  resize();
  window.addEventListener('resize', resize);

  // low-res source buffer — drawn, then sampled into dots
  const src = document.createElement('canvas');
  src.width = BUF_W;
  src.height = BUF_H;
  const sctx = src.getContext('2d', { willReadFrequently: true });

  // hellfire for the idle backdrop
  const fireCv = document.createElement('canvas');
  fireCv.width = BUF_W;
  fireCv.height = CONTENT_H;
  const fire = createFire(fireCv, BUF_W, CONTENT_H);

  const logo = new Image();
  logo.src = 'doom-logo.png';

  const feed = new Image();
  let lastShot = '';
  let snap = { running: false, booted: false, seconds: 0, shot: null };
  subscribe((s) => { snap = s; });

  // fit a w:h image into a region, centered
  function blit(img, rw, rh, dy, scale) {
    const a = img.naturalWidth / img.naturalHeight;
    let h = rh * scale, w = h * a;
    if (w > rw) { w = rw; h = w / a; }
    sctx.drawImage(img, (rw - w) / 2, dy + (rh - h) / 2, w, h);
  }

  let marqX = BUF_W;
  let last = 0;

  function frame() {
    // --- build the low-res source image -----------------------------------
    sctx.fillStyle = '#000';
    sctx.fillRect(0, 0, BUF_W, BUF_H);

    const live = snap.running && snap.shot;
    if (live) {
      if (snap.shot !== lastShot) { feed.src = snap.shot; lastShot = snap.shot; }
      if (feed.complete && feed.naturalWidth) blit(feed, BUF_W, CONTENT_H, 0, 1);
    } else {
      fire.step();
      sctx.drawImage(fireCv, 0, 0, BUF_W, CONTENT_H);
      if (logo.complete && logo.naturalWidth) blit(logo, BUF_W * 0.94, CONTENT_H, 0, 0.66);
    }

    // --- scrolling marquee strip ------------------------------------------
    sctx.fillStyle = '#000';
    sctx.fillRect(0, MARQUEE_Y - 1, BUF_W, MARQUEE_H + 1);
    sctx.font = '8px "Press Start 2P", monospace';
    sctx.textBaseline = 'middle';
    sctx.fillStyle = '#fff';
    sctx.fillText(MARQUEE, marqX, MARQUEE_Y + MARQUEE_H / 2 + 1);
    const tw = sctx.measureText(MARQUEE).width;
    marqX -= 1;
    if (marqX <= -tw) marqX = BUF_W;

    // --- dotify into the visible panel ------------------------------------
    const px = sctx.getImageData(0, 0, BUF_W, BUF_H).data;
    ctx.fillStyle = '#0a0400';
    ctx.fillRect(0, 0, cw, ch);
    const r = cell * 0.42;
    for (let y = 0; y < BUF_H; y++) {
      for (let x = 0; x < BUF_W; x++) {
        const i = (y * BUF_W + x) * 4;
        const lum = (px[i] * 0.5 + px[i + 1] * 0.36 + px[i + 2] * 0.14) / 255;
        const lvl = lum <= 0.05 ? 0 : lum < 0.3 ? 1 : lum < 0.55 ? 2 : lum < 0.8 ? 3 : 4;
        const cx = ox + x * cell + cell / 2;
        const cy = oy + y * cell + cell / 2;
        if (lvl >= 3) {
          ctx.globalAlpha = 0.2;
          ctx.fillStyle = LEVELS[4];
          ctx.beginPath();
          ctx.arc(cx, cy, r * 2, 0, 6.283);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = LEVELS[lvl];
        ctx.beginPath();
        ctx.arc(cx, cy, lvl === 0 ? r * 0.4 : r, 0, 6.283);
        ctx.fill();
      }
    }
  }

  function loop(t) {
    requestAnimationFrame(loop);
    if (t - last < 32) return;   // ~30fps
    last = t;
    frame();
  }
  requestAnimationFrame(loop);
}
