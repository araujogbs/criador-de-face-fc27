// Transforma as medidas da foto em escolhas do criador do FC 27.
const Receita = (() => {
  const A = Aparencia;
  let R, C;
  const larg = (q, ps) => ps.reduce((s, [a, b]) => s + Math.abs(q[b][0] - q[a][0]), 0) / ps.length,
    alt = (q, is) => is.reduce((s, i) => s + q[i][1], 0) / is.length;
  // Ganhos medidos no jogo: quanto a medida muda quando o slider vai de 0 a 100
  const SL = [
    [
      'Cabeça',
      'Crânio',
      'Fino ↔ Ampliar',
      'Testa',
      (q) =>
        larg(q, [
          [127, 356],
          [162, 389],
          [21, 251],
        ]),
      0,
    ],
    [
      'Arco da sobrancelha',
      'Sobrancelhas',
      'Baixo ↔ Cima',
      'Arco da sobrancelha',
      (q) => alt(q, [105, 334, 66, 296, 63, 293]),
      1,
    ],
    [
      'Olhos',
      'Olhos',
      'Fino ↔ Ampliar',
      'Olhos',
      (q) =>
        larg(q, [
          [33, 263],
          [133, 362],
        ]),
      2,
    ],
    ['Olhos', 'Olhos', 'Baixo ↔ Cima', 'Olhos', (q) => alt(q, [33, 263, 133, 362, 159, 386, 145, 374]), 3],
    ['Olhos', 'Olhos', 'Maior ↔ Menor', 'Olhos', (q) => alt(q, [145, 374, 153, 380]) - alt(q, [159, 386, 158, 385]), 4],
    [
      'Nariz',
      'Nariz',
      'Fino ↔ Ampliar',
      'Nariz',
      (q) =>
        larg(q, [
          [129, 358],
          [64, 294],
          [48, 278],
        ]),
      5,
    ],
    ['Nariz', 'Nariz', 'Baixo ↔ Cima', 'Nariz', (q) => alt(q, [1, 2, 98, 327, 4]), 6],
    ['Boca', 'Boca', 'Fino ↔ Ampliar', 'Boca', (q) => larg(q, [[61, 291]]), 9],
    ['Boca', 'Boca', 'Baixo ↔ Cima', 'Boca', (q) => alt(q, [13, 14, 61, 291, 0, 17]), 10],
    ['Boca', 'Parte superior externa da boca', 'Baixo ↔ Cima', 'Boca', (q) => alt(q, [61, 291]) - alt(q, [13, 14]), 12],
    ['Queixo', 'Queixo', 'Baixo ↔ Cima', 'Queixo', (q) => alt(q, [152, 148, 377]) - alt(q, [17]), 14],
    [
      'Maxilar',
      'Maxilar',
      'Fino ↔ Ampliar',
      'Maxilar',
      (q) =>
        larg(q, [
          [172, 397],
          [136, 365],
          [58, 288],
        ]),
      15,
    ],
  ];
  const RUIDO = { 0: 12, 1: 15, 2: 8, 3: 17, 4: 8, 5: 19, 6: 17, 9: 16, 10: 6, 12: 20, 14: 8, 15: 10 }; // variacao em pontos medida em 11 capturas do mesmo personagem
  async function carregar() {
    if (R) return;
    [R, C] = await Promise.all(['dados/rostos.json', 'dados/cabelos.json'].map((u) => fetch(u).then((r) => r.json())));
    Comparar.prepararEspelho(Object.values(R.rostos).map((r) => r.pts));
  }
  const rankPeca = (q, peca) =>
    Object.entries(R.rostos)
      .map(([n, r]) => ({ n: +n, d: Comparar.distancia(q, r.pts, Comparar.R[peca]) }))
      .sort((a, b) => a.d - b.d);
  // Selfie de perto distorce as medidas: usa metade da diferenca, no maximo 25 pontos
  function sliders(q, pecas) {
    return SL.map(([regiao, sub, eixo, peca, f, i]) => {
      const bruto = ((f(q) - f(R.rostos[pecas[peca]].pts)) / R.ganhos[i]) * 100;
      return {
        regiao,
        sub,
        eixo,
        delta: Math.max(-25, Math.min(25, Math.round(bruto / 2))),
        limite: Math.abs(bruto) > 50,
        vale: Math.abs(bruto) > Math.max(16, RUIDO[i] * 1.5),
      };
    }).filter((s) => s.vale);
  }
  const TOM = [
    [0, [72, 11, 16]],
    [13, [70, 12, 19]],
    [26, [68, 14, 19]],
    [39, [65, 15, 22]],
    [52, [62.5, 15, 21]],
    [65, [58, 16, 23]],
    [78, [52.5, 17, 24]],
    [100, [39, 9, 12]],
  ]; // barra de tom -> cor vista na tela do jogo
  function pele(c) {
    const t = TOM;
    let pos = 0; // luminosidade cai de forma continua ao longo da barra
    if (c[0] <= t[t.length - 1][1][0]) pos = 100;
    else
      for (let i = 0; i < t.length - 1; i++) {
        const a = t[i][1][0],
          b = t[i + 1][1][0];
        if (c[0] <= a && c[0] >= b) {
          pos = t[i][0] + ((t[i + 1][0] - t[i][0]) * (a - c[0])) / (a - b || 1);
          break;
        }
      }
    let k = 0;
    while (k < t.length - 2 && t[k + 1][0] < pos) k++;
    const w = (pos - t[k][0]) / (t[k + 1][0] - t[k][0]),
      esp = [1, 2].map((j) => t[k][1][j] * (1 - w) + t[k + 1][1][j] * w);
    const c7 = R.cor.find((x) => x[0] === 7)[1],
      ord = R.cor
        .map(([n, l]) => ({
          n,
          h: Math.atan2(esp[1] + l[2] - c7[2], esp[0] + l[1] - c7[1]),
          k: Math.hypot(esp[0] + l[1] - c7[1], esp[1] + l[2] - c7[2]),
        }))
        .map((x) => ({
          n: x.n,
          d: Math.abs(x.h - Math.atan2(c[2], c[1])) * 40 + Math.abs(x.k - Math.hypot(c[1], c[2])) * 0.25,
        }))
        .sort((a, b) => a.d - b.d); // o matiz engana menos que a intensidade, que muda com a luz
    return { tom: Math.round(pos), cor: ord.slice(0, 4).map((o) => o.n) };
  }
  function corOlho(c) {
    if (!c) return ['Castanho', 'Castanho-claro', 'Castanho-escuro'];
    const [L, a, b] = c;
    if (L < 23 || (L < 30 && b < 2 && b > -14)) return ['Castanho-escuro', 'Castanho', 'Castanho-claro']; // olho escuro reflete azul do ambiente
    if (b < -1)
      return L > 52
        ? ['Azul-claro', 'Azul médio', 'Cinza-claro']
        : L > 38
          ? ['Azul médio', 'Azul', 'Azul-claro']
          : ['Azul', 'Azul médio', 'Cinza'];
    if (Math.hypot(a, b) < 5 && L > 36) return ['Cinza', 'Cinza-claro', 'Azul médio'];
    if (a < 1.5 && b > 2 && L > 28)
      return L > 46 ? ['Verde-claro', 'Verde', 'Avelã'] : ['Verde', 'Avelã', 'Verde-claro'];
    if (L > 44 && b > 24) return ['Âmbar', 'Avelã', 'Castanho-claro'];
    return L < 27
      ? ['Castanho', 'Castanho-claro', 'Castanho-escuro']
      : L < 38
        ? ['Castanho-claro', 'Castanho', 'Avelã']
        : ['Avelã', 'Castanho-claro', 'Verde'];
  }
  function corCabelo(c, jogo) {
    if (!c) return c;
    if (c[0] < 32) c = [Math.max(2, c[0] - (jogo ? 0 : 14)), Math.max(c[1], 0.5), Math.max(c[2], 1.5)]; // cabelo escuro reflete azul do ambiente e clareia na foto
    const l = R.coresCabelo.map((k) => ({ ...k, d: A.dE(c, k.lab, 0.9) })).sort((a, b) => a.d - b.d);
    if (c[0] > 52 && Math.hypot(c[1], c[2]) < 7) {
      const claro = ['Branco', 'Prata', 'Cinza'];
      l.sort(
        (a, b) =>
          claro.includes(b.nome) - claro.includes(a.nome) || claro.indexOf(a.nome) - claro.indexOf(b.nome) || a.d - b.d,
      );
    } // branco sempre sai cinza por causa da sombra entre os fios
    return l.slice(0, 4);
  }
  // Selfie de perto mostra menos topo e laterais que a camera do jogo
  const selfie = (m) => ({
    ...m,
    topo: m.topo * 1.05,
    larg: m.larg * 1.13,
    area: (Math.sqrt(m.area) + 0.16) ** 2,
    fora: (Math.sqrt(m.fora) + 0.2) ** 2,
  });
  const vetor = (m) => [m.topo, m.linha, m.larg, Math.sqrt(m.area), Math.sqrt(m.fora), m.lado, m.base, m.tex];
  const mini = (cat, i, d) => ({ cat, linha: i[0], col: i[1], cap: i[2], x: i[3], y: i[4], s: i[5], d });
  function cabelos(cab, jogo) {
    // C.ajuste = [ganho, base, erro] de cada medida, calibrado com cortes vistos no jogo e na miniatura
    const e = cab.careca
        ? null
        : vetor(jogo ? cab.medidas : selfie(cab.medidas)).map((v, j) => C.ajuste[j][0] * v + C.ajuste[j][1]),
      l = [];
    for (const cat of ['curto', 'medio', 'longo', 'acessorios'])
      for (const i of C[cat].itens) {
        const nenhum = cat === 'curto' && i[0] === 1 && i[1] === 1;
        l.push(
          mini(
            cat,
            i,
            nenhum
              ? e
                ? 1e4
                : 0
              : e
                ? i[6].reduce((s, v, j) => s + ((v - e[j]) / C.ajuste[j][2]) ** 2, 0) + (cat === 'acessorios' ? 4 : 0)
                : 100 + i[6][3] * 100,
          ),
        );
      }
    return l.sort((a, b) => a.d - b.d);
  }
  function barbas(z) {
    const t = A.tipoBarba(z),
      perto = {
        cavanhaque: ['mosca', 'bigode'],
        cheia: ['contorno'],
        contorno: ['cheia', 'rala'],
        rala: ['contorno'],
        bigode: ['cavanhaque'],
        nenhuma: ['rala'],
      };
    return C.barba.itens
      .map((i) => mini('barba', i, A.distBarba(z, i[6]) + (i[7] === t ? 0 : perto[t].includes(i[7]) ? 0.06 : 0.14)))
      .sort((a, b) => a.d - b.d);
  }
  function rotulo(t) {
    // numero que o jogo mostra; so foi lido na primeira coluna de algumas linhas
    if (t.linha === 1 && t.col === 1 && (t.cat === 'curto' || t.cat === 'barba'))
      return { nome: 'Nenhum', onde: 'linha 1, coluna 1' };
    const n = C[t.cat].numeros,
      onde = `linha ${t.linha}, coluna ${t.col}`;
    if (t.col === 1 && n[t.linha]) return { nome: 'nº ' + n[t.linha], onde };
    for (const a of [t.linha, t.linha - 1])
      for (const k of [1, 2])
        if (a + k > t.linha && n[a] && n[a + k] - n[a] === 4 * k)
          return { nome: 'nº ' + (n[a] + (t.linha - a) * 4 + t.col - 1), onde }; // numeros seguidos entre duas linhas lidas
    const perto = Object.keys(n)
        .map(Number)
        .sort((a, b) => Math.abs(a - t.linha) - Math.abs(b - t.linha))[0],
      k = t.linha - perto;
    const ref =
      k === 0
        ? `mesma linha do nº ${n[perto]}`
        : `${Math.abs(k)} ${Math.abs(k) > 1 ? 'linhas' : 'linha'} ${k > 0 ? 'abaixo' : 'acima'} do nº ${n[perto]}, que fica na 1ª coluna`;
    return { nome: `Linha ${t.linha}, coluna ${t.col}`, onde: ref };
  }
  function sobrancelha(s) {
    // limites tirados das duas fotos ja montadas no jogo
    const formato = s.arco < 1.8 ? 'Reta' : s.arco < 3.2 ? 'Ângulo suave' : 'Arredondada',
      arco = s.arco < 3 ? 'Arco baixo' : s.arco < 4.2 ? 'Arco médio' : 'Arco alto';
    return {
      ...s,
      formato,
      arcoNome: arco,
      grossa: s.grossura > 5 ? 'grossa' : s.grossura > 3 ? 'média' : 'fina',
      numeros: s.grossura > 5 ? [3] : s.grossura > 3 ? [212, 228, 215] : [5, 8],
    };
  }
  // Foto real e camera do jogo deformam o rosto de jeitos diferentes. R.camera e o desvio comum medido em pessoas ja montadas no jogo
  const deCamera = (q, jogo) => (jogo ? q : q.map((v, i) => v.map((c, k) => c - R.camera[i][k])));
  function ordenar(q) {
    const rank = {},
      soma = {};
    for (const peca in Comparar.R) {
      rank[peca] = rankPeca(q, peca);
      const m = rank[peca][15].d;
      for (const r of rank[peca]) soma[r.n] = (soma[r.n] || 0) + r.d / m;
    }
    return {
      rank,
      base: Object.entries(soma)
        .sort((a, b) => a[1] - b[1])
        .map((e) => +e[0]),
    };
  }
  function combinar(l) {
    // media do formato entre fotos; cor, cabelo e barba vem da mais frontal
    l = l.filter((r) => !r.erro);
    if (!l.length) return { erro: 'rosto' };
    l.sort((a, b) => a.giro - b.giro);
    const bons = l.filter((r, i) => !i || r.giro < 25);
    if (bons.length < 2) return { ...l[0], fotos: 1, fora: l.length - 1 };
    const ps = bons.map((r) => 1 / (8 + r.giro)),
      s = ps.reduce((a, b) => a + b, 0),
      q = l[0].q.map((v, i) => v.map((_, k) => bons.reduce((t, r, n) => t + r.q[i][k] * ps[n], 0) / s));
    return { ...l[0], q, ...ordenar(q), fotos: bons.length, fora: l.length - bons.length };
  }
  // Compara a foto com a imagem do personagem no jogo e diz o que ainda falta mudar
  function conferir(f, g, pecas, peso) {
    const volume = peso === 'Cheio' ? ['Bochechas', 'Maxilar'] : []; // de frente a malha nao ve volume e mandaria afinar um rosto cheio
    const o = [],
      add = (forca, onde, oque, nota) => o.push({ forca, onde, oque, nota }),
      partes = {};
    for (const p in Comparar.R)
      if (!volume.includes(p)) partes[p] = Comparar.distancia(f.q, g.q, Comparar.R[p]) / f.rank[p][15].d; // 1 = tao longe quanto uma peca qualquer
    for (const p in partes)
      if (partes[p] > 1.15) {
        const n = f.rank[p].find((x) => x.n !== pecas[p]).n;
        add(3 + partes[p], p, `Teste a peça ${n}`, 'a atual está longe da foto');
      }
    for (const [regiao, sub, eixo, peca, fn, i] of SL) {
      if (volume.includes(peca) || partes[peca] > 1.15) continue; // troca a peca antes de mexer no slider dela
      const bruto = ((fn(f.q) - fn(g.q)) / R.ganhos[i]) * 100,
        d = Math.max(-25, Math.min(25, Math.round(bruto / 2))),
        [a, z] = eixo.split(' ↔ ');
      if (Math.abs(bruto) > Math.max(16, RUIDO[i] * 1.5))
        add(
          Math.min(3.9, Math.abs(bruto) / 25),
          `Modelar: ${regiao}${sub === regiao ? '' : ', ' + sub} (${eixo})`,
          `${d > 0 ? 'Some' : 'Tire'} ${Math.abs(d)}`,
          `para o lado ${d > 0 ? z : a}`,
        );
    }
    const dt = f.pele.tom - g.pele.tom;
    if (Math.abs(dt) >= 15)
      add(
        Math.abs(dt) / 14,
        'Tom de pele',
        dt > 0 ? 'Escureça um pouco' : 'Clareie um pouco',
        'só se a foto não estiver escura ou estourada',
      );
    if (f.careca !== g.careca) add(3, 'Cabelo', f.careca ? 'Tire o cabelo' : 'Coloque um corte', '');
    else if (!f.careca) {
      const m = selfie(f.cab.medidas),
        n = g.cab.medidas,
        dv = Math.sqrt(m.area) - Math.sqrt(n.area),
        d1 = m.topo - n.topo,
        d2 = m.linha - n.linha;
      if (Math.abs(dv) > 0.13)
        add(Math.abs(dv) * 12, 'Corte', dv > 0 ? 'Escolha um com mais volume' : 'Escolha um com menos volume', '');
      else if (Math.abs(d1) > 6)
        add(Math.abs(d1) / 5, 'Corte', d1 > 0 ? 'Escolha um mais alto em cima' : 'Escolha um mais baixo em cima', '');
      if (Math.abs(d2) > 3.5)
        add(
          Math.abs(d2) / 3,
          'Corte',
          d2 > 0 ? 'Escolha um com a linha da testa mais baixa' : 'Escolha um com a linha da testa mais alta',
          '',
        );
      if (f.corCabelo && g.corCabelo && Math.abs(f.cab.cor[0] - g.cab.cor[0]) > 22)
        add(
          1.5,
          'Cor do cabelo',
          f.cab.cor[0] > g.cab.cor[0] ? 'Use uma cor mais clara' : 'Use uma cor mais escura',
          '',
        );
    }
    const zf = A.zonasBarba(f.zb),
      zg = A.zonasBarba(g.zb),
      dg = f.sobr.grossura - g.sobr.grossura;
    for (const [k, nome] of [
      ['bigode', 'Bigode'],
      ['queixo', 'Barba no queixo'],
      ['lateral', 'Barba na lateral'],
    ]) {
      const d = zf[k] - zg[k];
      if (Math.abs(d) > 0.3)
        add(Math.abs(d) * 3, nome, d > 0 ? 'Escolha uma mais cheia aqui' : 'Escolha uma mais rala aqui', '');
    }
    if (Math.abs(dg) > 1.4)
      add(Math.abs(dg) / 1.5, 'Sobrancelhas', dg > 0 ? 'Escolha uma mais grossa' : 'Escolha uma mais fina', '');
    return {
      lista: o.sort((a, b) => b.forca - a.forca),
      partes,
      total: Object.values(partes).reduce((s, v) => s + v, 0) / Object.keys(partes).length,
    };
  }
  async function gerar(canvas, jogo) {
    await carregar();
    const p = await Medir.pontos(canvas);
    if (!p) return { erro: 'rosto' };
    const k = Medir.canonico(p),
      q = deCamera(Comparar.simetrico(k.pts), jogo),
      img = A.leitor(canvas),
      cp = A.pele(img, p),
      mask = await Medir.pessoa(canvas);
    const cab = A.cabeloFoto(canvas, img, p, mask, cp),
      zb = A.barbaFoto(img, p, cp),
      { rank, base } = ordenar(q);
    const sobr = sobrancelha(A.sobrancelha(img, p));
    const abre = Math.hypot(p[13][0] - p[14][0], p[13][1] - p[14][1]) / A.geo(p).H,
      avisos = [];
    if (Math.abs(k.yaw) > 14)
      avisos.push('O rosto está virado de lado. Uma foto de frente deixa nariz, olhos e maxilar mais certos.');
    if (Math.abs(k.pitch) > 14)
      avisos.push('A câmera está muito acima ou abaixo do rosto. Refaça com ela na altura dos olhos.');
    if (abre > 0.025)
      avisos.push('A boca está aberta ou sorrindo. Isso muda boca, bochechas e queixo; prefira uma foto séria.');
    if (A.geo(p).H < 130) avisos.push('O rosto está pequeno na foto. Aproxime ou recorte para medir melhor.');
    return {
      q,
      p,
      rank,
      base,
      pele: pele(cp),
      corPele: cp,
      olho: corOlho(A.iris(img, p)),
      careca: cab.careca,
      cab,
      corCabelo: corCabelo(cab.cor, jogo),
      cabelos: cabelos(cab, jogo),
      zb,
      temBarba: A.temBarba(zb),
      barbas: barbas(zb),
      sobr,
      corPelo: corCabelo(sobr.cor, jogo),
      giro: Math.max(Math.abs(k.yaw), Math.abs(k.pitch)),
      canvas,
      avisos,
    };
  }
  return {
    carregar,
    gerar,
    combinar,
    conferir,
    sliders,
    rotulo,
    SL,
    get R() {
      return R;
    },
    get C() {
      return C;
    },
  };
})();
