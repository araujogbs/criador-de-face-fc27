// Servidor local do app. So atende este computador (127.0.0.1); nada sai para a internet.
const http = require('http'),
  fs = require('fs'),
  path = require('path');
const RAIZ = path.join(__dirname, 'app'),
  PORTA = Number(process.env.PORT) || 5227;
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.wasm': 'application/wasm',
};
http
  .createServer((req, res) => {
    let rel;
    try {
      rel = decodeURIComponent(req.url.split('?')[0]);
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (rel === '/') rel = '/index.html';
    const arq = path.join(RAIZ, rel);
    if (!arq.startsWith(RAIZ + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(arq, (e, dados) => {
      if (e) {
        res.writeHead(404).end('Nao encontrado');
        return;
      }
      res.writeHead(200, {
        'Content-Type': TIPOS[path.extname(arq)] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
      });
      res.end(dados);
    });
  })
  .listen(PORTA, '127.0.0.1', () => console.log(`Criador de Face aberto em http://localhost:${PORTA}`));
