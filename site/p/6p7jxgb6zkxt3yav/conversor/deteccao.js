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

export function detectar(peca) {
  const { vertices, faces } = soldar(peca.vertices, peca.faces);
  if (faces.length < 12) return [];
  const info = analisar(vertices, faces);
  const [mn, mx] = peca.caixa();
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
