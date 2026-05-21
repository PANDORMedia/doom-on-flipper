// main.js
// Screen router. The Fliphetic manifest points each cabinet screen here with
// a ?screen= query param.
//   (default)         -> playfield: real DOOM via js-dos
//   ?screen=dmd       -> DOOM-themed dot-matrix screen
//   ?screen=backglass -> DOOM-themed backglass

const screen = (new URLSearchParams(location.search).get('screen') || 'playfield')
  .toLowerCase();
document.body.dataset.screen = screen;

if (screen === 'dmd') {
  import('./dmd.js').then((m) => m.start());
} else if (screen === 'backglass') {
  import('./backglass.js').then((m) => m.start());
} else {
  import('./doom.js').then((m) => m.start());
}
