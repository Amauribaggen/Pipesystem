// Detecção automática das bocas de ligação (conectores) a partir da geometria.
// A boca de uma conexão é uma face plana na ponta da peça com um furo circular (coroa)
// ou, em modelos maciços, um disco circular. Centro do círculo = posição; normal da face =
// direção; diâmetro do furo = diâmetro.
import { Conector } from './modelo.js';
import { soldar, analisar, facetas, contornos, ponto, sub, dot, norma } from './geometria.js';

const DESVIO_MAX = 0.03; // variação aceita do raio (3%)
const MIN_PONTOS = 8;

function circulo(pontos, normal) {
  if (pontos.length < MIN_PONTOS) return null;
  const c = [0, 0, 0];
  for (const p of pontos) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }
  c[0] /= pontos.length; c[1] /= pontos.length; c[2] /= pontos.length;
  const d = pontos.map((p) => norma(sub(p, c)));
  const raio = d.reduce((s, x) => s + x, 0) / d.length;
  if (raio <= 0) return null;
  const desvio = Math.sqrt(d.reduce((s, x) => s + (x - raio) ** 2, 0) / d.length);
  if (desvio / raio > DESVIO_MAX) return null;
  if (Math.max(...pontos.map((p) => Math.abs(dot(sub(p, c), normal)))) > raio * 0.02) return null;
  return { centro: c, raio };
}

function temAlgoAlem(vertices, centro, normal, raio) {
  for (let i = 0; i < vertices.length; i += 3) {
    const r = [vertices[i] - centro[0], vertices[i + 1] - centro[1], vertices[i + 2] - centro[2]];
    const alem = dot(r, normal);
    if (alem <= raio * 0.02) continue;
    const lateral = norma([r[0] - alem * normal[0], r[1] - alem * normal[1], r[2] - alem * normal[2]]);
    if (lateral < raio * 0.98) return true;
  }
  return false;
}

export function detectar(peca) {
  const { vertices, faces } = soldar(peca.vertices, peca.faces);
  if (faces.length < 12) return [];
  // uma malha pode ter vários corpos soltos (STL/PLY juntam todas as peças): cada corpo é analisado sozinho
  const corpos = separarCorpos(vertices, faces);
  if (corpos.length > 1) return corpos.flatMap((c) => detectarMalha(c.vertices, c.faces));
  return detectarMalha(vertices, faces);
}

function separarCorpos(vertices, faces) {
  const pai = Int32Array.from({ length: vertices.length / 3 }, (_, i) => i);
  const raiz = (i) => { while (pai[i] !== i) { pai[i] = pai[pai[i]]; i = pai[i]; } return i; };
  for (let k = 0; k < faces.length; k += 3) {
    const a = raiz(faces[k]);
    for (const v of [faces[k + 1], faces[k + 2]]) { const b = raiz(v); if (a !== b) pai[b] = a; }
  }
  const grupos = new Map();
  for (let k = 0; k < faces.length; k += 3) {
    const r = raiz(faces[k]);
    (grupos.get(r) || grupos.set(r, []).get(r)).push(faces[k], faces[k + 1], faces[k + 2]);
  }
  return [...grupos.values()].map((f) => {
    const mapa = new Map(), v = [];
    const nf = f.map((i) => {
      if (!mapa.has(i)) { mapa.set(i, v.length / 3); v.push(vertices[3 * i], vertices[3 * i + 1], vertices[3 * i + 2]); }
      return mapa.get(i);
    });
    return { vertices: Float64Array.from(v), faces: Uint32Array.from(nf) };
  });
}

function detectarMalha(vertices, faces) {
  if (faces.length < 12) return [];
  const info = analisar(vertices, faces);
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < vertices.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], vertices[i + k]); mx[k] = Math.max(mx[k], vertices[i + k]); }
  const tamanho = norma(sub(mx, mn)) || 1;

  const coroas = [], discos = [];
  for (const fac of facetas(vertices, faces, info)) {
    if (fac.faces.length < 2) continue;
    const circs = [];
    for (const laco of contornos(faces, fac.faces)) {
      const c = circulo(laco.map((i) => ponto(vertices, i)), fac.normal);
      if (c) circs.push(c);
    }
    if (!circs.length) continue;
    circs.sort((a, b) => a.raio - b.raio);
    const maior = circs[circs.length - 1];
    const internos = circs.slice(0, -1).filter((c) => norma(sub(c.centro, maior.centro)) < maior.raio * 0.05);
    // a boca fica na ponta da peça: nada da peça pode estar além da face, perto do eixo
    // (descarta, por exemplo, o verso de um flange, onde o corpo da válvula continua)
    if (temAlgoAlem(vertices, maior.centro, fac.normal, maior.raio)) continue;
    if (internos.length) {
      const c = internos[internos.length - 1];
      coroas.push(new Conector(c.centro, fac.normal, 2 * c.raio));
    } else if (circs.length === 1 && maior.raio > tamanho * 0.02) {
      discos.push(new Conector(maior.centro, fac.normal, 2 * maior.raio));
    }
  }
  const unicos = [];
  for (const c of coroas.length ? coroas : discos)
    if (!unicos.some((u) => norma(sub(c.origem, u.origem)) < 1e-4 && dot(c.direcao, u.direcao) > 0.99)) unicos.push(c);
  return unicos;
}

/** Detecta conectores nas peças que ainda não têm. Devolve quantas peças receberam conectores. */
export function completar(pecas) {
  let total = 0;
  for (const p of pecas) {
    if (p.conectores.length) continue;
    try { p.conectores = detectar(p); } catch { p.conectores = []; }
    if (p.conectores.length) total++;
  }
  return total;
}
