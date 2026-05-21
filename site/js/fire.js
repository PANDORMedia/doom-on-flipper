// fire.js
// The classic DOOM PSX fire effect (Fabien Sanglard's algorithm).

const PALETTE = [
  [7, 7, 7], [31, 7, 7], [47, 15, 7], [71, 15, 7], [87, 23, 7], [103, 31, 7],
  [119, 31, 7], [143, 39, 7], [159, 47, 7], [175, 63, 7], [191, 71, 7],
  [199, 71, 7], [223, 79, 7], [223, 87, 7], [223, 87, 7], [215, 95, 7],
  [215, 95, 7], [215, 103, 15], [207, 111, 15], [207, 119, 15], [207, 127, 15],
  [207, 135, 23], [199, 135, 23], [199, 143, 23], [199, 151, 31], [191, 159, 31],
  [191, 159, 31], [191, 167, 39], [191, 167, 39], [191, 175, 47], [183, 175, 47],
  [183, 183, 47], [183, 183, 55], [207, 207, 111], [223, 223, 159],
  [239, 239, 199], [255, 255, 255],
];
const MAX = PALETTE.length - 1;

// Builds a fire renderer on `canvas`. The simulation grid is cols x rows and
// is scaled up to the canvas size. Call step() each frame you want it to move.
export function createFire(canvas, cols, rows) {
  const ctx = canvas.getContext('2d');
  const off = document.createElement('canvas');
  off.width = cols;
  off.height = rows;
  const octx = off.getContext('2d');
  const buf = octx.createImageData(cols, rows);
  const fire = new Uint8Array(cols * rows);

  // hottest at the bottom row
  for (let x = 0; x < cols; x++) fire[(rows - 1) * cols + x] = MAX;

  function spread(src) {
    const px = fire[src];
    if (px === 0) {
      fire[src - cols] = 0;
      return;
    }
    const rnd = (Math.random() * 3) | 0;
    const dst = src - rnd + 1;
    if (dst - cols >= 0) fire[dst - cols] = Math.max(0, px - (rnd & 1));
  }

  function step() {
    for (let x = 0; x < cols; x++) {
      for (let y = 1; y < rows; y++) spread(y * cols + x);
    }
    const d = buf.data;
    for (let i = 0; i < cols * rows; i++) {
      const c = PALETTE[fire[i]];
      const j = i * 4;
      d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255;
    }
    octx.putImageData(buf, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
  }

  // douse / relight the fire source (for "standby" vs "running" moods)
  function setHeat(level) {
    const v = Math.round(MAX * Math.max(0, Math.min(1, level)));
    for (let x = 0; x < cols; x++) fire[(rows - 1) * cols + x] = v;
  }

  return { step, setHeat };
}
