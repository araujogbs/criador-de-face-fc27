// Le cor de pele, olhos, cabelo e barba na foto e nas miniaturas do jogo.
const Aparencia = (() => {
  const lin = (v) => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  function lab(r, g, b) {
    r = lin(r);
    g = lin(g);
    b = lin(b);
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047),
      y = f(0.2126 * r + 0.7152 * g + 0.0722 * b),
      z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  const dE = (a, b, pl = 1) => Math.sqrt(pl * (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
  const mediana = (l) => {
    const s = [...l].sort((a, b) => a - b);
    return s.length ? s[s.length >> 1] : 0;
  };
  const medLab = (l) => [0, 1, 2].map((k) => mediana(l.map((v) => v[k])));
  function leitor(canvas) {
    const { width: w, height: h } = canvas,
      d = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
    const px = (x, y) => {
      x |= 0;
      y |= 0;
      if (x < 0 || y < 0 || x >= w || y >= h) return null;
      const i = (y * w + x) * 4;
      return lab(d[i], d[i + 1], d[i + 2]);
    };
    const disco = (x, y, r) => {
      const l = [];
      const p = Math.max(1, r / 4);
      for (let a = -r; a <= r; a += p)
        for (let b = -r; b <= r; b += p)
          if (a * a + b * b <= r * r) {
            const c = px(x + a, y + b);
            if (c) l.push(c);
          }
      return l;
    };
    return { w, h, px, disco };
  }
  function geo(p) {
    // referencia do rosto na imagem
    const m = (a, b) => [(p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2];
    const olhos = [
      (p[33][0] + p[263][0] + p[133][0] + p[362][0]) / 4,
      (p[33][1] + p[263][1] + p[133][1] + p[362][1]) / 4,
    ];
    const H = Math.hypot(p[152][0] - p[10][0], p[152][1] - p[10][1]),
      L = Math.hypot(p[454][0] - p[234][0], p[454][1] - p[234][1]);
    const dx = p[263][0] - p[33][0],
      dy = p[263][1] - p[33][1],
      ang = Math.atan2(dy, dx),
      cx = m(234, 454)[0];
    return { olhos: [cx * 0.5 + olhos[0] * 0.5, olhos[1]], H, L, cos: Math.cos(ang), sin: Math.sin(ang) };
  }
  // coordenadas relativas ao rosto -> pixel
  const paraPx = (g, u, v) => {
    const x = u * g.L,
      y = v * g.H;
    return [g.olhos[0] + x * g.cos - y * g.sin, g.olhos[1] + x * g.sin + y * g.cos];
  };

  function pele(img, p) {
    const r = geo(p).H * 0.035,
      l = [];
    for (const i of [50, 280, 205, 425, 151, 108, 337, 117, 346]) l.push(medLab(img.disco(p[i][0], p[i][1], r)));
    l.sort((a, b) => a[0] - b[0]);
    return medLab(l.slice(2, 8)); // descarta sombra e brilho
  }
  function iris(img, p) {
    const l = [];
    for (const [c, borda] of [
      [468, [469, 470, 471, 472]],
      [473, [474, 475, 476, 477]],
    ]) {
      if (!p[c]) continue;
      const r = borda.reduce((s, i) => s + Math.hypot(p[i][0] - p[c][0], p[i][1] - p[c][1]), 0) / 4;
      for (let a = -0.6; a <= 3.8; a += 0.15)
        for (const k of [0.55, 0.68, 0.8]) {
          // evita pupila, reflexo e palpebra de cima
          if (Math.sin(a) < -0.45) continue;
          const c2 = img.px(p[c][0] + Math.cos(a) * r * k, p[c][1] + Math.sin(a) * r * k);
          if (c2) l.push(c2);
        }
    }
    if (!l.length) return null;
    l.sort((a, b) => a[0] - b[0]);
    return medLab(l.slice((l.length * 0.2) | 0, (l.length * 0.75) | 0));
  }

  // ---- cabelo ----
  function cabeloFoto(canvas, img, p, mascara, corPele) {
    const g = geo(p),
      mw = mascara.width,
      mh = mascara.height,
      md = mascara.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, mw, mh).data;
    const pessoa = (x, y) => {
      const i = ((((y * mh) / img.h) | 0) * mw + (((x * mw) / img.w) | 0)) * 4;
      return x >= 0 && y >= 0 && x < img.w && y < img.h && md[i + 3] > 110 && md[i] > 60;
    };
    const beira = (x, y) => {
      const i = ((((y * mh) / img.h) | 0) * mw + (((x * mw) / img.w) | 0)) * 4;
      return x >= 0 && y >= 0 && x < img.w && y < img.h && md[i + 3] > 12;
    }; // fios soltos ficam na borda da mascara
    const topo = (p[10][1] - g.olhos[1]) / g.H,
      sem = [];
    for (let v = topo - 0.05; v > topo - 0.24; v -= 0.02)
      for (let u = -0.3; u <= 0.3; u += 0.04) {
        const [x, y] = paraPx(g, u, v);
        if (pessoa(x, y)) {
          const c = img.px(x, y);
          if (c) sem.push(c);
        }
      }
    const difer = sem.filter((c) => dE(c, corPele, 0.8) > 17);
    if (sem.length < 12 || difer.length < sem.length * 0.3) return { careca: true, cor: null };
    const cor = medLab(difer),
      oval = [
        10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149,
        150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
      ].map((i) => p[i]);
    const dentro = (x, y) => {
      let c = false;
      for (let i = 0, j = oval.length - 1; i < oval.length; j = i++)
        if (
          oval[i][1] > y !== oval[j][1] > y &&
          x < ((oval[j][0] - oval[i][0]) * (y - oval[i][1])) / (oval[j][1] - oval[i][1]) + oval[i][0]
        )
          c = !c;
      return c;
    };
    const passo = g.H / 65,
      X0 = g.olhos[0] - 1.35 * g.L,
      Y0 = g.olhos[1] - 1.1 * g.H,
      NX = Math.ceil((2.7 * g.L) / passo),
      NY = Math.ceil((2.5 * g.H) / passo);
    const cand = new Uint8Array(NX * NY),
      ok = new Uint8Array(NX * NY),
      lum = new Float32Array(NX * NY),
      fila = [];
    const sobr = Math.min(p[105][1], p[334][1]);
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        const x = X0 + i * passo,
          y = Y0 + j * passo,
          c = img.px(x, y);
        if (!c) continue;
        lum[j * NX + i] = c[0];
        if ((dentro(x, y) && y > sobr) || !beira(x, y)) continue;
        const a = dE(c, cor, 0.6),
          b = dE(c, corPele, 0.6);
        if (!pessoa(x, y) && (y > g.olhos[1] || a > 16)) continue;
        const lateral = y < g.olhos[1] && !dentro(x, y) && b > 15; // lateral raspada tem outra cor, mas nao e pele
        if ((a < b && a < 38) || lateral) {
          cand[j * NX + i] = 1;
          if (y < p[10][1] - 0.03 * g.H) {
            ok[j * NX + i] = 1;
            fila.push(j * NX + i);
          }
        }
      }
    while (fila.length) {
      const k = fila.pop(),
        i = k % NX,
        j = (k / NX) | 0;
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const x = i + a,
          y = j + b;
        if (x < 0 || y < 0 || x >= NX || y >= NY) continue;
        const n = y * NX + x;
        if (cand[n] && !ok[n]) {
          ok[n] = 1;
          fila.push(n);
        }
      }
    }
    return {
      careca: false,
      cor,
      medidas: medirCabelo(ok, lum, NX, NY, (g.olhos[0] - X0) / passo, (g.olhos[1] - Y0) / passo, g.L / passo),
    };
  }
  // Medidas do cabelo de frente, em unidades de 1/65 da altura do rosto
  function medirCabelo(m, lum, W, H, cx, cy, L) {
    const lin = new Array(H).fill(0);
    let area = 0,
      fora = 0,
      topo = 0,
      base = 0,
      linha = 0,
      nl = 0,
      lado = 0,
      ln = 0,
      tx = 0,
      tn = 0;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (m[y * W + x]) {
          area++;
          lin[y]++;
          if (Math.abs(x - cx) > L * 0.52 || y < cy - CROA) fora++;
        }
    for (let y = 0; y < H; y++)
      if (lin[y] >= 6) {
        topo = cy - y;
        break;
      }
    for (let y = H - 1; y >= 0; y--)
      if (lin[y] >= 3) {
        base = y - cy;
        break;
      }
    for (let x = Math.round(cx - 6); x <= cx + 6; x++) {
      let u = -cy;
      for (let y = 0; y < cy; y++) if (m[y * W + x]) u = y - cy;
      linha += u;
      nl++;
    }
    const borda = (s) => {
      for (let d = W; d > 0; d--) {
        const x = Math.round(cx + s * d);
        if (x < 0 || x >= W) continue;
        let c = 0;
        for (let y = Math.max(0, (cy - 50) | 0); y < cy + 5; y++) c += m[y * W + x];
        if (c >= 5) return d;
      }
      return 0;
    };
    for (let y = Math.round(cy - 13); y <= cy + 1; y++)
      for (const s of [-1, 1])
        for (let q = 0.43; q <= 0.54; q += 0.02) {
          ln++;
          lado += m[y * W + Math.round(cx + s * q * L)] || 0;
        }
    for (let y = 2; y < H - 2; y++)
      for (let x = 2; x < W - 2; x++) {
        const k = y * W + x;
        if (m[k] && m[k - 2] && m[k + 2] && m[k - 2 * W] && m[k + 2 * W]) {
          tx += Math.abs(4 * lum[k] - lum[k - 2] - lum[k + 2] - lum[k - 2 * W] - lum[k + 2 * W]) / (lum[k] + 6);
          tn++;
        }
      }
    return {
      topo,
      linha: linha / nl,
      larg: (borda(-1) + borda(1)) / L,
      area: area / 4225,
      fora: fora / 4225,
      lado: lado / ln,
      base,
      tex: tn > 20 ? tx / tn : 0,
    };
  }
  const CROA = 48; // altura da cabeca sem cabelo acima dos olhos

  // ---- barba: malha presa ao nariz, a boca e ao queixo, com a cobertura de pelo em cada ponto ----
  const BX = [0, 0.12, 0.24, 0.36, 0.5, 0.64, 0.78, 0.9],
    BY = [
      [0, 0.3],
      [0, 0.6],
      [0, 0.9],
      [1, 0.25],
      [1, 0.75],
      [2, 0.12],
      [2, 0.35],
      [2, 0.6],
      [2, 0.85],
      [3, 0.12],
      [3, 0.3],
    ];
  function malhaBarba(p) {
    // devolve pares [esquerda, direita] em pixels; null = em cima dos labios
    const g = geo(p),
      loc = (i) => {
        const dx = p[i][0] - p[13][0],
          dy = p[i][1] - p[13][1];
        return [dx * g.cos + dy * g.sin, -dx * g.sin + dy * g.cos];
      };
    const n = loc(2)[1],
      s = loc(0)[1],
      l = loc(17)[1],
      q = loc(152)[1],
      boca = (loc(291)[0] - loc(61)[0]) / 2,
      ex = [loc(234)[0], loc(454)[0]],
      cxq = loc(152)[0],
      faixa = [
        [n, s],
        [s, l],
        [l, q],
        [q, q + (q - l)],
      ];
    const px = (x, y) => [p[13][0] + x * g.cos - y * g.sin, p[13][1] + x * g.sin + y * g.cos],
      o = [];
    for (const [f, t] of BY) {
      const y = faixa[f][0] + (faixa[f][1] - faixa[f][0]) * t,
        k = Math.max(0, Math.min(1.3, y / q)),
        meio = cxq * k,
        w = 1 - 0.5 * k * k;
      for (const u of BX) {
        const pos = [-1, 1].map((sg, e) => meio + (ex[e] - meio) * u * w);
        o.push(f === 1 && Math.abs(pos[0]) < boca * 1.12 ? null : pos.map((x) => px(x, y)));
      }
    }
    return o;
  }
  function barbaFoto(img, p, corPele) {
    const r = geo(p).H * 0.013,
      ref = [
        [117, 50, 205],
        [346, 280, 425],
      ].map((l) => {
        const v = medLab(l.map((i) => medLab(img.disco(p[i][0], p[i][1], r * 2))))[0];
        return Math.min(v, corPele[0] * 1.1);
      }),
      croma = Math.max(8, Math.hypot(corPele[1], corPele[2]));
    const v = malhaBarba(p).map(
      (c) =>
        c &&
        Math.min(
          ...c.map(([x, y], e) => {
            const m = medLab(img.disco(x, y, r));
            return (
              Math.max(0, Math.min(1, ((ref[e] - m[0]) / ref[e] - 0.16) / 0.42)) *
              Math.max(0, Math.min(1, (1 - Math.hypot(m[1], m[2]) / croma) / 0.38))
            );
          }),
        ),
    ); // pelo e acinzentado; sombra mantem a cor da pele // o menor dos dois lados descarta sombra
    const nx = BX.length,
      queixo = (v[6 * nx] + v[7 * nx] + v[7 * nx + 1]) / 3; // abaixo do queixo so vale se houver pelo no proprio queixo
    return v.map((x, k) => (x == null ? null : +(k >= 9 * nx ? x * (queixo > 0.5 ? 0.6 : 0) : x).toFixed(2)));
  }
  function distBarba(a, b) {
    // metade diferenca de cobertura, metade desenho
    let s = 0,
      w = 0,
      sa = 0,
      sb = 0,
      aa = 0,
      bb = 0,
      ab = 0;
    for (let k = 0; k < a.length; k++) {
      if (a[k] == null || b[k] == null) continue;
      const f = (k / BX.length) | 0,
        u = k % BX.length,
        p = (f > 8 ? 0.4 : f < 3 ? 1.5 : 1) * (u === 7 ? 0.3 : u === 6 ? 0.7 : 1);
      s += p * (a[k] - b[k]) ** 2;
      w += p;
      sa += p * a[k];
      sb += p * b[k];
      aa += p * a[k] * a[k];
      bb += p * b[k] * b[k];
      ab += p * a[k] * b[k];
    }
    const c =
      (ab / w - (sa * sb) / w / w) /
      Math.sqrt(Math.max(1e-4, aa / w - (sa / w) ** 2) * Math.max(1e-4, bb / w - (sb / w) ** 2));
    return Math.sqrt(s / w) * 0.5 + (1 - c) * 0.2;
  }
  function zonasBarba(z) {
    // media de cobertura: bigode, queixo e lateral do maxilar
    const m = (fs, us) => {
      let s = 0,
        n = 0;
      for (const f of fs)
        for (const u of us) {
          const v = z[f * BX.length + u];
          if (v != null) {
            s += v;
            n++;
          }
        }
      return n ? s / n : 0;
    };
    return { bigode: m([0, 1, 2], [0, 1, 2, 3]), queixo: m([7, 8], [0, 1, 2]), lateral: m([5, 6], [4, 5, 6]) };
  }
  function tipoBarba(z) {
    const { bigode: b, queixo: q, lateral: l } = zonasBarba(z);
    return l > 0.3 && l > 0.42 * q
      ? Math.max(q, l) < 0.4
        ? 'rala'
        : b > 0.13
          ? 'cheia'
          : 'contorno'
      : q > 0.3
        ? 'cavanhaque'
        : b > 0.12
          ? 'bigode'
          : b + q + l > 0.3
            ? 'rala'
            : 'nenhuma';
  }
  const temBarba = (z) => tipoBarba(z) !== 'nenhuma';
  function sobrancelha(img, p) {
    // corta a sobrancelha na vertical em 8 pontos: grossura, altura e curva, em % do rosto
    const g = geo(p),
      gr = [],
      arcos = [],
      alturas = [],
      cores = [];
    for (const l of [
      [107, 66, 105, 63, 70],
      [336, 296, 334, 293, 300],
    ]) {
      const pts = [];
      for (let s = 0; s < 4; s++)
        for (const t of [0.25, 0.75]) {
          const A = p[l[s]],
            B = p[l[s + 1]],
            x = A[0] + (B[0] - A[0]) * t,
            y = A[1] + (B[1] - A[1]) * t,
            v = [];
          for (let d = -0.05; d <= 0.075; d += 0.0025) {
            const c = img.px(x - g.sin * d * g.H, y + g.cos * d * g.H);
            v.push(c ? c[0] : 99);
          }
          const claro = Math.max(...v.slice(0, 12)),
            escuro = Math.min(...v.slice(8, 40)),
            lim = (claro + escuro) / 2;
          let i = v.indexOf(escuro),
            j = i;
          const dm = -0.05 + i * 0.0025,
            cm = img.px(x - g.sin * dm * g.H, y + g.cos * dm * g.H);
          if (cm && s < 3) cores.push(cm);
          while (i > 0 && v[i - 1] < lim) i--;
          while (j < v.length - 1 && v[j + 1] < lim) j++;
          pts.push({
            e: (j - i + 1) * 0.25,
            y: -100 * (((y - g.olhos[1]) * g.cos - (x - g.olhos[0]) * g.sin) / g.H + (i + j) * 0.00125 - 0.05),
          });
        }
      gr.push(...pts.slice(2, 6).map((q) => q.e));
      alturas.push(...pts.slice(1, 6).map((q) => q.y));
      arcos.push(Math.max(...pts.slice(2, 6).map((q) => q.y)) - (pts[0].y + pts[6].y) / 2);
    }
    return {
      cor: medLab(cores),
      grossura: mediana(gr),
      altura: alturas.reduce((s, v) => s + v, 0) / alturas.length,
      arco: (arcos[0] + arcos[1]) / 2,
    };
  }
  return {
    sobrancelha,
    lab,
    dE,
    medLab,
    leitor,
    geo,
    paraPx,
    pele,
    iris,
    cabeloFoto,
    malhaBarba,
    barbaFoto,
    distBarba,
    zonasBarba,
    tipoBarba,
    temBarba,
  };
})();
