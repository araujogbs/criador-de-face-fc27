// Mede o rosto (478 pontos 3D) e separa a pessoa do fundo. Tudo roda no navegador.
const Medir = (() => {
  let mesh, seg, respMesh, respSeg;
  async function iniciar() {
    if (mesh) return;
    mesh = new FaceMesh({ locateFile: (f) => 'lib/mesh/' + f });
    mesh.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.4 });
    mesh.onResults((r) => {
      respMesh = r.multiFaceLandmarks && r.multiFaceLandmarks[0];
    });
    await mesh.initialize();
    seg = new SelfieSegmentation({ locateFile: (f) => 'lib/seg/' + f });
    seg.setOptions({ modelSelection: 0 });
    seg.onResults((r) => {
      const c = document.createElement('canvas');
      c.width = r.segmentationMask.width;
      c.height = r.segmentationMask.height;
      c.getContext('2d').drawImage(r.segmentationMask, 0, 0);
      respSeg = c;
    });
    await seg.initialize();
  }
  async function pontos(canvas) {
    await iniciar();
    respMesh = null;
    mesh.reset();
    for (let i = 0; i < 3; i++) await mesh.send({ image: canvas }); // repete para o rastreio estabilizar
    return respMesh ? respMesh.map((p) => [p.x * canvas.width, p.y * canvas.height, p.z * canvas.width]) : null;
  }
  // Acha o rosto mesmo pequeno (captura de tela cheia) e devolve um recorte grande dele
  async function enquadrar(bmp) {
    const W = bmp.width,
      H = bmp.height,
      lado = Math.min(W, H),
      sobra = Math.max(W, H) - lado;
    const corta = (X, Y, w, h) => {
      const k = Math.min(2.5, 1280 / Math.max(w, h)),
        c = document.createElement('canvas');
      c.width = Math.round(w * k);
      c.height = Math.round(h * k);
      const g = c.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingQuality = 'high';
      g.drawImage(bmp, X, Y, w, h, 0, 0, c.width, c.height);
      return c;
    };
    const areas = [
      [0, 0, W, H],
      ...[0.5, 1, 0.75, 0.25, 0].map((f) => (W > H ? [sobra * f, 0, lado, lado] : [0, sobra * f, lado, lado])),
    ];
    for (const [X, Y, w, h] of areas) {
      const c = corta(X, Y, w, h),
        p = await pontos(c);
      if (!p) continue;
      const e = w / c.width,
        f = Math.hypot(p[152][0] - p[10][0], p[152][1] - p[10][1]) * e;
      if (f < 40) continue;
      const cx = X + ((p[10][0] + p[152][0]) / 2) * e,
        cy = Y + ((p[10][1] + p[152][1]) / 2) * e,
        q = f * 1.75,
        x0 = Math.max(0, cx - q),
        y0 = Math.max(0, cy - q),
        x1 = Math.min(W, cx + q),
        y1 = Math.min(H, cy + q);
      return corta(x0, y0, x1 - x0, y1 - y0);
    }
    return corta(0, 0, W, H);
  }
  async function pessoa(canvas) {
    await iniciar();
    seg.reset();
    await seg.send({ image: canvas });
    return respSeg;
  }

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = (a) => {
    const l = Math.hypot(...a);
    return a.map((v) => v / l);
  };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // Pares simetricos usados para achar o eixo horizontal da cabeca
  const PARES = [
    [33, 263],
    [133, 362],
    [61, 291],
    [234, 454],
    [127, 356],
    [172, 397],
    [98, 327],
    [70, 300],
  ];
  // Gira a cabeca para ficar de frente e escala por largura x altura
  function canonico(p) {
    let ex = [0, 0, 0];
    for (const [a, b] of PARES) {
      const d = norm(sub(p[b], p[a]));
      ex = ex.map((v, i) => v + d[i]);
    }
    ex = norm(ex);
    let ey = sub(p[152], p[10]);
    const k = dot(ey, ex);
    ey = norm(ey.map((v, i) => v - k * ex[i]));
    const ez = cruz(ex, ey),
      o = p[168];
    const q = p.map((v) => {
      const d = sub(v, o);
      return [dot(d, ex), dot(d, ey), dot(d, ez)];
    });
    const larg = q[454][0] - q[234][0],
      alt = q[152][1] - q[10][1],
      s = Math.sqrt(larg * alt);
    return {
      pts: q.map((v) => v.map((c) => c / s)),
      yaw: (Math.atan2(ex[2], ex[0]) * 180) / Math.PI,
      pitch: (Math.atan2(ey[2], ey[1]) * 180) / Math.PI,
      roll: (Math.atan2(ex[1], ex[0]) * 180) / Math.PI,
    };
  }
  return { iniciar, enquadrar, pontos, pessoa, canonico };
})();
