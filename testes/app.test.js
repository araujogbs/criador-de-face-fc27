const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const vm = require('node:vm');

const RAIZ = path.join(__dirname, '..');
const APP = path.join(RAIZ, 'app');
const PORTA = 5399;
const json = (nome) => JSON.parse(fs.readFileSync(path.join(APP, 'dados', nome), 'utf8'));
const rostos = json('rostos.json');
const cabelos = json('cabelos.json');

// Os módulos do app são scripts de navegador; aqui rodam juntos num contexto isolado.
const contexto = vm.createContext({
  fetch: async (u) => ({ json: async () => json(path.basename(u)) }),
});
const fonte = ['medir.js', 'comparar.js', 'aparencia.js', 'receita.js'].map((f) =>
  fs.readFileSync(path.join(APP, f), 'utf8'),
);
const { Comparar, Aparencia, Receita } = vm.runInContext(
  fonte.join('\n') + '\n;({ Comparar, Aparencia, Receita })',
  contexto,
);
const pecasDo = (n) => Object.fromEntries(Object.keys(Comparar.R).map((p) => [p, n]));

let servidor;
before(async () => {
  await Receita.carregar();
  servidor = spawn(process.execPath, ['servidor.js'], { cwd: RAIZ, env: { ...process.env, PORT: String(PORTA) } });
  await new Promise((ok, erro) => {
    servidor.stdout.once('data', ok);
    servidor.once('exit', (c) => erro(new Error('servidor saiu com código ' + c)));
  });
});
after(() => servidor.kill());

// http.request envia o caminho como está; fetch resolveria o ".." antes de enviar.
const pedir = (caminho) =>
  new Promise((ok, erro) => {
    http
      .get({ host: '127.0.0.1', port: PORTA, path: caminho }, (r) => {
        r.resume();
        r.on('end', () => ok({ status: r.statusCode, tipo: r.headers['content-type'] }));
      })
      .on('error', erro);
  });

test('servidor entrega a página e o WebAssembly com o tipo certo', async () => {
  assert.deepEqual(await pedir('/'), { status: 200, tipo: 'text/html; charset=utf-8' });
  const wasm = await pedir('/lib/mesh/face_mesh_solution_simd_wasm_bin.wasm');
  assert.deepEqual(wasm, { status: 200, tipo: 'application/wasm' });
});

test('servidor não entrega arquivos de fora da pasta app', async () => {
  for (const c of ['/../servidor.js', '/..%2fservidor.js', '/..%5cservidor.js']) {
    assert.notEqual((await pedir(c)).status, 200, c);
  }
  assert.equal((await pedir('/nao-existe')).status, 404);
  assert.equal((await pedir('/%')).status, 400);
});

test('dados têm os 31 rostos com 478 pontos e as imagens existem', () => {
  assert.equal(Object.keys(rostos.rostos).length, 31);
  assert.equal(rostos.camera.length, 478);
  for (const [n, r] of Object.entries(rostos.rostos)) {
    assert.equal(r.pts.length, 478, 'rosto ' + n);
    assert.ok(fs.existsSync(path.join(APP, 'img/rostos', n + '.jpg')), 'imagem do rosto ' + n);
  }
});

test('toda miniatura de cabelo e barba aponta para uma imagem que existe', () => {
  for (const cat of ['curto', 'medio', 'longo', 'acessorios', 'barba']) {
    assert.equal(cabelos[cat].itens.length, cabelos[cat].total, cat);
    for (const i of cabelos[cat].itens) {
      assert.ok(fs.existsSync(path.join(APP, 'img', cat, i[2] + '.jpg')), `${cat}/${i[2]}`);
    }
  }
});

test('cada rosto do jogo é reconhecido como ele mesmo', () => {
  for (const [n, r] of Object.entries(rostos.rostos)) {
    for (const [peca, pontos] of Object.entries(Comparar.R)) {
      const perto = Object.entries(rostos.rostos)
        .map(([k, o]) => [k, Comparar.distancia(r.pts, o.pts, pontos)])
        .sort((a, b) => a[1] - b[1])[0];
      assert.equal(perto[0], n, peca);
    }
  }
});

test('rosto igual às peças não pede ajuste, e boca mais larga pede para ampliar', () => {
  const pts = rostos.rostos['175'].pts;
  assert.equal(Receita.sliders(pts, pecasDo('175')).length, 0);
  const larga = pts.map((p) => [...p]);
  larga[61][0] -= 0.02;
  larga[291][0] += 0.02;
  const boca = Receita.sliders(larga, pecasDo('175')).find((s) => s.sub === 'Boca' && s.eixo.startsWith('Fino'));
  assert.ok(boca.delta > 0);
});

test('conversão de cor para Lab', () => {
  const [L, a, b] = Aparencia.lab(255, 255, 255);
  assert.ok(Math.abs(L - 100) < 0.1 && Math.abs(a) < 0.1 && Math.abs(b) < 0.1);
  assert.ok(Aparencia.lab(0, 0, 0)[0] < 0.1);
});
