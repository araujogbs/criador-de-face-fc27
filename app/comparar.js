// Compara o rosto medido com as 31 cabecas do jogo, peca por peca.
const Comparar = (() => {
  const R = {
    // indices da malha por peca do criador
    Testa: [10, 338, 297, 332, 284, 251, 109, 67, 103, 54, 21, 151, 9, 108, 337, 69, 299, 104, 333],
    'Arco da sobrancelha': [
      70, 63, 105, 66, 107, 55, 65, 52, 53, 46, 300, 293, 334, 296, 336, 285, 295, 282, 283, 276, 9, 8,
    ],
    Olhos: [
      33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246, 263, 249, 390, 373, 374, 380, 381,
      382, 362, 398, 384, 385, 386, 387, 388, 466,
    ],
    Nariz: [
      168, 6, 197, 195, 5, 4, 1, 2, 98, 327, 97, 326, 48, 278, 64, 294, 129, 358, 49, 279, 220, 440, 115, 344, 131, 360,
      198, 420, 122, 351,
    ],
    Bochechas: [
      50, 280, 117, 346, 118, 347, 123, 352, 147, 376, 187, 411, 205, 425, 116, 345, 101, 330, 36, 266, 207, 427, 213,
      433,
    ],
    Boca: [
      61, 291, 0, 17, 37, 267, 39, 269, 40, 270, 185, 409, 84, 314, 181, 405, 91, 321, 146, 375, 13, 14, 82, 312, 87,
      317, 78, 308,
    ],
    Queixo: [152, 148, 377, 176, 400, 149, 378, 175, 199, 200, 18, 83, 313, 171, 396, 140, 369, 32, 262],
    Maxilar: [234, 454, 93, 323, 132, 361, 58, 288, 172, 397, 136, 365, 150, 379, 177, 401, 215, 435, 138, 367],
  };
  let espelho;
  function prepararEspelho(lista) {
    // acha o ponto simetrico de cada ponto na media das cabecas
    const m = lista[0].map((_, i) => [0, 1, 2].map((k) => lista.reduce((s, p) => s + p[i][k], 0) / lista.length));
    espelho = m.map((a) => {
      let b = 0,
        d = 9;
      m.forEach((q, j) => {
        const e = Math.hypot(a[0] + q[0], a[1] - q[1], a[2] - q[2]);
        if (e < d) {
          d = e;
          b = j;
        }
      });
      return b;
    });
  }
  const simetrico = (p) =>
    p.map((v, i) => {
      const e = p[espelho[i]];
      return [(v[0] - e[0]) / 2, (v[1] + e[1]) / 2, (v[2] + e[2]) / 2];
    });
  // distancia = posicao no rosto + formato proprio da peca
  function distancia(a, b, idx) {
    const c = (p) => [0, 1, 2].map((k) => idx.reduce((s, i) => s + p[i][k], 0) / idx.length),
      ca = c(a),
      cb = c(b);
    let f = 0;
    for (const i of idx)
      f +=
        (a[i][0] - ca[0] - (b[i][0] - cb[0])) ** 2 +
        (a[i][1] - ca[1] - (b[i][1] - cb[1])) ** 2 +
        0.15 * (a[i][2] - ca[2] - (b[i][2] - cb[2])) ** 2;
    return Math.sqrt(f / idx.length + 0.35 * ((ca[0] - cb[0]) ** 2 + (ca[1] - cb[1]) ** 2));
  }
  return { R, prepararEspelho, simetrico, distancia };
})();
