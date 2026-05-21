// relay/server.js
// In-memory state relay: the DOOM playfield POSTs a live signal, the DMD and
// backglass GET it. Pure Node, no dependencies.

const http = require('http');

let state = '{}';

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');

  if (req.method === 'POST' && req.url === '/state') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 600000) req.destroy(); // a downscaled screen grab fits
    });
    req.on('end', () => {
      state = body || '{}';
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('ok');
    });
    return;
  }

  if (req.method === 'GET' && req.url === '/state') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(state);
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('doom relay');
});

server.listen(8090, () => console.log('doom relay on :8090'));
