const $ = (s) => document.querySelector(s),
  el = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  };
const CAT = { curto: 'Curto', medio: 'Médio', longo: 'Longo', acessorios: 'Com acessórios', barba: 'Barba' },
  imgs = {};
const PESO = {
  Magro: ['Segure ↓ em Modelar > Peso, aos poucos', 'Em Formato > Pele, baixe Bochechas e Maxilar até o rosto secar.'],
  Médio: ['Deixe como está'],
  Cheio: ['Segure ↑ em Modelar > Peso até o limite', 'Em Formato > Pele: Bochechas perto de 85 e Maxilar perto de 79.'],
};
let res, esc; // esc = escolhas atuais
const imagem = (u) =>
  (imgs[u] ??= new Promise((r, j) => {
    const i = new Image();
    i.onload = () => r(i);
    i.onerror = j;
    i.src = u;
  }));

function recorte(url, x, y, w, h, larg, altu) {
  const c = el('canvas'),
    k = window.devicePixelRatio || 1;
  c.width = larg * k;
  c.height = altu * k;
  c.style.width = larg + 'px';
  c.style.height = altu + 'px';
  imagem(url).then((i) => {
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(i, x, y, w, h, 0, 0, c.width, c.height);
  });
  return c;
}
const miniTile = (t) => recorte(`img/${t.cat}/${t.cap}.jpg`, t.x + 2, t.y + 2, t.s - 4, t.s - 4, 96, 96);
function miniPeca(n, peca) {
  const b = Receita.R.rostos[n].caixas[peca] || [40, 20, 390, 480],
    cx = (b[0] + b[2]) / 2,
    cy = (b[1] + b[3]) / 2,
    w = Math.min(443, Math.max(b[2] - b[0], (b[3] - b[1]) * 1.5) * 1.3),
    h = w / 1.5;
  return recorte(
    `img/rostos/${n}.jpg`,
    Math.max(0, Math.min(443 - w, cx - w / 2)),
    Math.max(0, Math.min(516 - h, cy - h / 2)),
    w,
    h,
    126,
    84,
  );
}
const ORDEM = [
  23, 175, 170, 17, 260, 116, 249, 43, 52, 236, 93, 134, 33, 294, 9, 203, 241, 304, 57, 268, 99, 202, 226, 151, 299,
  1001, 1002, 1003, 1004, 1005, 1006,
]; // ordem dos rostos na grade do jogo, pelo numero que as pecas mostram (conferido um a um)
const onde = (n) => {
  const i = ORDEM.indexOf(n) + 3;
  return `linha ${((i / 4) | 0) + 1}, coluna ${(i % 4) + 1}`;
};

function item(pai, nome, sub) {
  const d = el('div', 'item'),
    c = el('input'),
    n = el('div', 'nome', nome),
    v = el('div');
  c.type = 'checkbox';
  c.setAttribute('aria-label', 'Já marquei: ' + nome);
  if (sub) n.append(el('small', '', sub));
  const id = nome + '|' + (sub || '');
  c.checked = esc.feitos.has(id);
  d.classList.toggle('feito', c.checked);
  c.onchange = () => {
    d.classList.toggle('feito', c.checked);
    esc.feitos[c.checked ? 'add' : 'delete'](id);
    guardar();
  };
  d.append(c, n, v);
  pai.append(d);
  return v;
}
function valor(v, t, s) {
  const e = el('div', 'valor', t);
  if (s) e.append(el('small', '', s));
  v.append(e);
  return e;
}
function opcoes(v, lista, atual, desenho, texto, aoEscolher) {
  const o = el('div', 'ops');
  for (const x of lista) {
    const b = el('button', desenho ? 'op' : 'op txt'),
      s = el('span');
    b.type = 'button';
    b.setAttribute('aria-pressed', x === atual);
    if (desenho) b.append(desenho(x));
    const t = texto(x);
    if (t instanceof Node) s.append(t);
    else s.textContent = t;
    b.append(s);
    b.onclick = () => {
      aoEscolher(x);
    };
    o.append(b);
  }
  v.append(o);
}
const bolinha = (c) => {
  const f = document.createDocumentFragment(),
    i = el('i');
  i.style.background = `rgb(${c.rgb})`;
  f.append(i, c.nome);
  return f;
};
function secao(titulo, txt) {
  const s = el('section');
  s.append(el('h2', '', titulo), el('p', '', txt));
  $('#receita').append(s);
  return s;
}

function desenhar() {
  const topo = scrollY,
    R = Receita,
    r = res;
  $('#receita').replaceChildren();
  let s = secao('1. Rosto inicial', 'Na aba Cabeça, selecione este rosto e abra Personalizar (tecla T).'),
    v = item(s, 'Rosto pronto');
  valor(v, onde(esc.base));
  opcoes(
    v,
    r.base.slice(0, 4),
    esc.base,
    (n) => recorte(`img/rostos/${n}.jpg`, 0, 0, 443, 516, 96, 112),
    (n) => onde(n).replace('linha ', 'L').replace(', coluna ', ' C'),
    (n) => {
      esc.base = n;
      desenhar();
    },
  );

  s = secao('2. Pele', 'A luz da foto muda a cor. Compare com o personagem e ajuste se precisar.');
  v = item(s, 'Tom de pele', 'aproximado');
  valor(v, `${r.pele.tom}% da barra`, 'da esquerda para a direita');
  const b = el('div', 'barra'),
    m = el('b');
  m.style.left = r.pele.tom + '%';
  b.append(m);
  v.append(b);
  v = item(s, 'Cor da pele', 'aproximado');
  valor(v, 'Cor da pele ' + esc.cor);
  opcoes(v, r.pele.cor, esc.cor, null, String, (n) => {
    esc.cor = n;
    desenhar();
  });

  const pecas = (sec, l) => {
    for (const p of l) {
      v = item(sec, p);
      valor(v, `${p} ${esc.pecas[p]}`);
      opcoes(
        v,
        [...new Set([...r.rank[p].slice(0, 3).map((x) => x.n), esc.pecas[p]])],
        esc.pecas[p],
        (n) => miniPeca(n, p),
        String,
        (n) => {
          esc.pecas[p] = n;
          desenhar();
        },
      );
    }
  };
  s = secao('3. Cabeça', 'Escolha as peças pelo número. As alternativas estão em ordem de semelhança.');
  pecas(s, ['Testa', 'Maxilar', 'Bochechas', 'Queixo']);
  v = item(s, 'Orelhas e Pescoço', 'não medidos');
  valor(v, 'Deixe Predefinida');
  v.append(el('p', 'nota', 'A foto de frente não mede bem estas partes. Compare com uma foto de lado.'));
  s = secao('4. Rosto', 'Cor dos olhos e as peças do centro do rosto.');
  v = item(s, 'Cor dos olhos');
  valor(v, esc.olho);
  opcoes(v, r.olho, esc.olho, null, String, (n) => {
    esc.olho = n;
    desenhar();
  });
  pecas(s, ['Olhos', 'Arco da sobrancelha', 'Nariz', 'Boca']);

  s = secao('5. Cabelo e barba', 'As miniaturas são do próprio jogo. Clique na mais parecida com a foto.');
  if (r.corCabelo) {
    v = item(s, 'Cor do cabelo', 'aproximado');
    valor(v, esc.corCab.nome);
    opcoes(v, r.corCabelo, esc.corCab, null, bolinha, (c) => {
      esc.corCab = c;
      desenhar();
    });
  }
  v = item(s, 'Corte e penteado');
  let q = R.rotulo(esc.corte);
  valor(v, `${CAT[esc.corte.cat]}: ${q.nome}`, q.onde);
  const filtro = ['todos', 'curto', 'medio', 'longo', 'acessorios'];
  opcoes(
    v,
    filtro,
    esc.cat,
    null,
    (c) => (c === 'todos' ? 'Todos' : CAT[c]),
    (c) => {
      esc.cat = c;
      esc.nCorte = 12;
      desenhar();
    },
  );
  const cortes = r.cabelos.filter((t) => esc.cat === 'todos' || t.cat === esc.cat);
  opcoes(
    v,
    cortes.slice(0, esc.nCorte),
    esc.corte,
    miniTile,
    (t) => `${t.cat === 'acessorios' ? 'Acess.' : CAT[t.cat]} L${t.linha} C${t.col}`,
    (t) => {
      esc.corte = t;
      desenhar();
    },
  );
  if (cortes.length > esc.nCorte) {
    const mais = el('button', 'mais', 'Mostrar mais cortes');
    mais.onclick = () => {
      esc.nCorte += 24;
      desenhar();
    };
    v.append(mais);
  }
  v = item(s, 'Sobrancelhas', 'aproximado');
  valor(v, `${r.sobr.formato}, ${r.sobr.arcoNome.toLowerCase()}`);
  v.append(
    el(
      'p',
      'nota',
      `Na foto ela é ${r.sobr.grossa}. Comece pela Sobrancelhas ${r.sobr.numeros.join(', depois ')} e troque até a grossura bater.`,
    ),
  );
  if (r.corPelo) {
    v = item(s, 'Cor da sobrancelha e barba', 'aproximado');
    valor(v, esc.corPelo.nome);
    opcoes(v, r.corPelo, esc.corPelo, null, bolinha, (c) => {
      esc.corPelo = c;
      desenhar();
    });
  }
  v = item(s, 'Barba e bigode');
  q = R.rotulo(esc.barba);
  valor(v, q.nome, q.onde);
  const semB = r.barbas.find((t) => t.linha === 1 && t.col === 1);
  opcoes(
    v,
    [
      ...new Set([
        ...(r.temBarba
          ? r.barbas.slice(0, esc.nBarba)
          : [semB, ...r.barbas.filter((t) => t !== semB).slice(0, esc.nBarba - 1)]),
        semB,
        esc.barba,
      ]),
    ],
    esc.barba,
    miniTile,
    (t) => (t === semB ? 'Nenhum' : `L${t.linha} C${t.col}`),
    (t) => {
      esc.barba = t;
      desenhar();
    },
  );
  if (esc.nBarba < 61) {
    const mais = el('button', 'mais', 'Mostrar todas as barbas');
    mais.onclick = () => {
      esc.nBarba = 61;
      desenhar();
    };
    v.append(mais);
  }

  s = secao(
    '6. Modelar',
    'Faça depois de escolher as peças. Primeiro o peso, depois Formato, Esqueleto. Cada peça começa com um número diferente: some ou tire do número que aparecer na tela.',
  );
  v = item(s, 'Peso', 'escolha olhando a foto');
  valor(v, PESO[esc.peso][0]);
  opcoes(v, Object.keys(PESO), esc.peso, null, String, (p) => {
    esc.peso = p;
    if (esc.conf) {
      esc.conf.r = Receita.conferir(res, esc.conf.g, esc.pecas, p);
      esc.antes = undefined;
    }
    desenhar();
  });
  for (const n of PESO[esc.peso].slice(1)) v.append(el('p', 'nota', n));
  const sl = R.sliders(r.q, esc.pecas);
  if (!sl.length) s.append(el('p', 'nota', 'As peças escolhidas já batem com a foto. Nenhum ajuste necessário.'));
  for (const x of sl) {
    v = item(s, x.regiao === x.sub ? x.regiao : `${x.regiao}: ${x.sub}`, x.eixo);
    const [a, z] = x.eixo.split(' ↔ ');
    valor(v, (x.delta > 0 ? '+' : '−') + Math.abs(x.delta), `para o lado ${x.delta > 0 ? z : a}`);
    if (x.limite) v.append(el('p', 'nota', 'A diferença é grande. Se ficar estranho, teste outra peça antes.'));
  }
  if (r.temBarba)
    s.append(el('p', 'nota', 'A barba esconde o contorno: confira os ajustes de queixo e maxilar com mais cuidado.'));
  s.append(
    el(
      'p',
      'nota',
      'Largura do queixo, bochechas e altura do maxilar não entram aqui: no teste o efeito foi pequeno demais para medir. Ajuste no olho.',
    ),
  );

  s = secao(
    '7. Conferir no olho',
    'A foto não mostra estes detalhes com segurança. Clique para ver as opções do jogo.',
  );
  const refs = el('div', 'refs');
  for (const [u, t] of [
    ['superficie1', 'Superfície da pele'],
    ['superficie2', 'Superfície (mais marcada)'],
    ['sardas1', 'Sardas'],
    ['pintas1', 'Pintas'],
    ['cicatrizes1', 'Cicatrizes'],
    ['corcabelo1', 'Cores de cabelo'],
    ['olhos1', 'Cores dos olhos'],
  ]) {
    const k = el('button'),
      i = el('img');
    i.src = `img/ref/${u}.jpg`;
    i.alt = '';
    k.append(i, el('span', '', t));
    k.onclick = () => {
      const d = $('#ampliar');
      d.querySelector('img').src = i.src;
      d.querySelector('img').alt = t;
      d.showModal();
    };
    refs.append(k);
  }
  s.append(refs);
  s.append(
    el('p', 'nota', 'Rosto com olheira ou pálpebra pesada: use Modelar > Definição, Bolsas nos olhos e Pálpebras.'),
  );
  desenharConferencia();
  guardar();
  scrollTo(0, topo);
}

// ---- comparar com a imagem do jogo ----
function alinhado(r, w, h) {
  // mesma distancia olhos-queixo e olhos na horizontal, para sobrepor
  const c = el('canvas'),
    g = c.getContext('2d'),
    p = r.p,
    o = [0, 1].map((k) => (p[33][k] + p[263][k] + p[133][k] + p[362][k]) / 4),
    ang = Math.atan2(p[263][1] - p[33][1], p[263][0] - p[33][0]),
    e = (h * 0.42) / Math.hypot(p[152][0] - o[0], p[152][1] - o[1]);
  c.width = w;
  c.height = h;
  g.fillStyle = '#222';
  g.fillRect(0, 0, w, h);
  g.imageSmoothingQuality = 'high';
  g.translate(w / 2, h * 0.44);
  g.rotate(-ang);
  g.scale(e, e);
  g.drawImage(r.canvas, -o[0], -o[1]);
  return c;
}
function desenharConferencia() {
  const s = secao(
    '8. Comparar com o jogo',
    'Depois de montar, deixe o personagem de frente e tire uma foto da tela (Win + PrtSc, ou Shift + Win + S só no rosto). O app compara com a sua foto e diz o que falta mudar. Repita até a lista ficar curta.',
  );
  const l = el('label', 'mais'),
    i = el('input');
  l.append('Abrir imagem do jogo');
  i.type = 'file';
  i.accept = 'image/*';
  i.className = 'oculto';
  i.onchange = () => conferirArquivo(i.files[0]);
  l.append(i);
  s.append(l, el('p', 'nota', 'Ou cole aqui com Ctrl+V. Com a receita aberta, imagem colada é sempre a do jogo.'));
  if (esc.confErro) s.append(el('p', 'erro', esc.confErro));
  if (!esc.conf) return;
  const { g, r } = esc.conf,
    W = 300,
    H = 350;
  const par = el('div', 'par'),
    fig = (c, t) => {
      const f = el('figure');
      f.append(c, el('figcaption', '', t));
      return f;
    },
    mix = el('div', 'mix'),
    a = alinhado(res, W, H),
    b = alinhado(g, W, H),
    faixa = el('input');
  mix.append(a, b);
  b.style.opacity = 0.5;
  faixa.type = 'range';
  faixa.min = 0;
  faixa.max = 100;
  faixa.value = 50;
  faixa.setAttribute('aria-label', 'Misturar foto e jogo');
  faixa.oninput = () => {
    b.style.opacity = faixa.value / 100;
  };
  const fm = fig(mix, 'Arraste: foto ↔ jogo');
  fm.append(faixa);
  par.append(fig(alinhado(res, W, H), 'Foto'), fig(alinhado(g, W, H), 'Jogo'), fm);
  s.append(par);
  if (g.giro > 14)
    s.append(el('p', 'erro', 'O personagem está virado. Deixe de frente e tire outra imagem para os números valerem.'));
  if (esc.antes) {
    const v = Math.round(((esc.antes - r.total) / esc.antes) * 100);
    s.append(
      el(
        'p',
        'nota',
        Math.abs(v) < 2
          ? 'Formato do rosto: igual à imagem anterior.'
          : `Formato do rosto: ${Math.abs(v)}% ${v > 0 ? 'mais perto' : 'mais longe'} da foto que na imagem anterior.`,
      ),
    );
  }
  if (esc.peso === 'Cheio')
    s.append(
      el(
        'p',
        'nota',
        'Bochechas e maxilar ficam fora da comparação em rosto cheio: de frente o app não mede volume. Confira na mistura das imagens.',
      ),
    );
  s.append(
    el(
      'h3',
      '',
      r.lista.length
        ? 'O que mudar, do mais importante para o menos'
        : 'Nenhuma diferença grande. Confira os detalhes no olho.',
    ),
    ...(r.lista.length
      ? [el('p', 'nota', 'Troque as peças e o cabelo primeiro, tire outra imagem e só então ajuste os números.')]
      : []),
  );
  const ol = el('ol', 'mudar');
  for (const x of r.lista.slice(0, 10)) {
    const li = el('li');
    li.append(el('b', '', x.oque), el('span', '', x.onde + (x.nota ? ', ' + x.nota : '')));
    ol.append(li);
  }
  s.append(ol);
}
async function conferirArquivo(arq) {
  if (!arq || !res) return;
  const dono = res;
  estado('Comparando com o jogo…');
  let g,
    erro = '';
  try {
    const bmp = await createImageBitmap(arq);
    g = await (fila = fila.catch(() => {}).then(async () => Receita.gerar(await Medir.enquadrar(bmp), true)));
    if (g.erro) erro = 'Não encontrei o rosto do personagem. Aproxime a câmera no criador e tire outra imagem.';
  } catch (e) {
    console.error(e);
    erro = 'Não consegui abrir essa imagem.';
  }
  if (dono !== res) return;
  esc.confErro = erro;
  if (!erro) {
    esc.antes = esc.conf && esc.conf.r.total;
    esc.conf = { g, r: Receita.conferir(res, g, esc.pecas, esc.peso) };
  }
  estado(erro || 'Comparação pronta.', !!erro);
  desenhar();
  $('#receita').lastElementChild.scrollIntoView({ block: 'start' });
}

// ---- lembra as escolhas de cada foto neste computador ----
const chaveT = (t) => t && [t.cat, t.linha, t.col].join('/');
function guardar() {
  try {
    localStorage['face:' + esc.id] = JSON.stringify({
      ...esc,
      feitos: [...esc.feitos],
      corte: chaveT(esc.corte),
      barba: chaveT(esc.barba),
      corCab: esc.corCab?.nome,
      corPelo: esc.corPelo?.nome,
      conf: undefined,
      antes: undefined,
      confErro: undefined,
    });
  } catch {}
}
function restaurar() {
  let g;
  try {
    g = JSON.parse(localStorage['face:' + esc.id]);
  } catch {
    return;
  }
  const nome = (n) => Receita.R.coresCabelo.find((c) => c.nome === n);
  Object.assign(esc, {
    ...g,
    feitos: new Set(g.feitos),
    corte: res.cabelos.find((t) => chaveT(t) === g.corte) || esc.corte,
    barba: res.barbas.find((t) => chaveT(t) === g.barba) || esc.barba,
    corCab: nome(g.corCab) || esc.corCab,
    corPelo: nome(g.corPelo) || esc.corPelo,
  });
}
$('#ampliar button').onclick = () => $('#ampliar').close();

function texto() {
  const c = Receita.rotulo(esc.corte),
    b = Receita.rotulo(esc.barba),
    l = [
      'RECEITA FC 27',
      '',
      'Rosto pronto: ' + onde(esc.base),
      `Tom de pele: ${res.pele.tom}% da barra`,
      'Cor da pele: ' + esc.cor,
      '',
    ];
  for (const p of ['Testa', 'Maxilar', 'Bochechas', 'Queixo', 'Olhos', 'Arco da sobrancelha', 'Nariz', 'Boca'])
    l.push(`${p}: ${esc.pecas[p]}`);
  l.push(
    'Cor dos olhos: ' + esc.olho,
    '',
    ...(esc.corCab ? ['Cor do cabelo: ' + esc.corCab.nome] : []),
    `Corte: ${CAT[esc.corte.cat]}, ${c.nome} (${c.onde})`,
    `Sobrancelhas: ${res.sobr.formato}, ${res.sobr.arcoNome}, começar pela ${res.sobr.numeros[0]}`,
    ...(esc.corPelo ? ['Cor da sobrancelha e barba: ' + esc.corPelo.nome] : []),
    `Barba: ${b.nome} (${b.onde})`,
    '',
    'Peso: ' + PESO[esc.peso].join('. '),
    '',
    'MODELAR > FORMATO > ESQUELETO (somar ao número da tela)',
  );
  for (const x of Receita.sliders(res.q, esc.pecas))
    l.push(`${x.regiao} > ${x.sub} > ${x.eixo}: ${x.delta > 0 ? '+' : ''}${x.delta}`);
  return l.join('\n');
}
$('#copiar').onclick = async (e) => {
  try {
    await navigator.clipboard.writeText(texto());
    e.target.textContent = 'Receita copiada';
  } catch {
    e.target.textContent = 'Não consegui copiar';
  }
  setTimeout(() => (e.target.textContent = 'Copiar receita em texto'), 2000);
};

const estado = (t, erro) => {
  $('#estado').textContent = t;
  $('#estado').classList.toggle('erro', !!erro);
};
let vez = 0;
async function abrir(arqs) {
  arqs = [...arqs].filter((a) => a.type.startsWith('image/')).slice(0, 5);
  if (!arqs.length) return estado('Esse arquivo não é uma imagem. Use JPG, PNG ou WebP.', true);
  const minha = ++vez,
    bmps = [];
  for (const a of arqs)
    try {
      bmps.push(await createImageBitmap(a, { imageOrientation: 'from-image' }));
    } catch {}
  if (minha !== vez) return;
  if (!bmps.length) return estado('Não consegui abrir essa imagem. Salve como JPG ou PNG e tente de novo.', true);
  const mostrar = (b) => {
    const k = Math.min(1, 1280 / Math.max(b.width, b.height)),
      c = $('#foto');
    c.width = b.width * k;
    c.height = b.height * k;
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    c.hidden = false;
    $('#convite').hidden = true;
  };
  mostrar(bmps[0]);
  res = null;
  $('#receita').replaceChildren();
  $('#avisos').replaceChildren();
  $('#copiar').hidden = true;
  try {
    const l = [];
    for (const [i, b] of bmps.entries()) {
      estado(
        bmps.length > 1
          ? `Medindo a foto ${i + 1} de ${bmps.length}…`
          : 'Medindo o rosto… Na primeira vez pode demorar um pouco.',
      );
      l.push(await (fila = fila.catch(() => {}).then(async () => Receita.gerar(await Medir.enquadrar(b)))));
      if (minha !== vez) return;
    }
    const r = Receita.combinar([...l]);
    if (r.erro)
      return estado('Não encontrei um rosto nessa foto. Tente uma de frente, com o rosto maior e bem iluminado.', true);
    res = r;
    mostrar(bmps[l.findIndex((x) => x.canvas === r.canvas)]);
    esc = {
      id: arqs.map((a) => a.name + a.size).join('|'),
      feitos: new Set(),
      base: r.base[0],
      cor: r.pele.cor[0],
      peso: 'Médio',
      pecas: Object.fromEntries(Object.keys(r.rank).map((p) => [p, r.rank[p][0].n])),
      olho: r.olho[0],
      corCab: r.corCabelo && r.corCabelo[0],
      corPelo: r.corPelo && r.corPelo[0],
      corte: r.cabelos[0],
      cat: 'todos',
      nCorte: 12,
      nBarba: 8,
      barba: r.temBarba ? r.barbas[0] : r.barbas.find((t) => t.linha === 1 && t.col === 1),
    };
    restaurar();
    for (const a of r.avisos) $('#avisos').append(el('li', '', a));
    if (r.fora) $('#avisos').append(el('li', '', 'Foto muito virada não entrou na média.'));
    $('#dicas').hidden = true;
    $('#copiar').hidden = false;
    estado(
      r.fotos > 1 ? `Receita pronta com a média de ${r.fotos} fotos.` : 'Receita pronta. Clique na foto para trocar.',
    );
    desenhar();
  } catch (e) {
    console.error(e);
    if (minha === vez) estado('Algo falhou ao medir. Recarregue a página e tente de novo.', true);
  }
}
let fila = Promise.resolve();
$('#arquivo').onchange = (e) => {
  abrir(e.target.files);
  e.target.value = '';
};
addEventListener('paste', (e) => {
  const f = e.clipboardData.files;
  if (f.length) res ? conferirArquivo(f[0]) : abrir(f);
});
for (const t of ['dragover', 'dragleave', 'drop'])
  addEventListener(t, (e) => {
    e.preventDefault();
    $('#solta').classList.toggle('sobre', t === 'dragover');
    if (t === 'drop') {
      if (e.target.closest && e.target.closest('#receita') && res) conferirArquivo(e.dataTransfer.files[0]);
      else abrir(e.dataTransfer.files);
    }
  });
