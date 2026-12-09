// Agrupa peças iguais de diâmetros diferentes numa "família de tamanhos".
// Ex.: "Te 90 PPR DN20", "DN25" e "DN32" viram a família "Te 90 PPR" com 3 tamanhos.
// Para cada tamanho: centro da peça e distância do centro até cada boca (C1, C2...),
// na mesma ordem para todos os tamanhos. O conector do Revit usa isso para montar
// uma única família que muda de tamanho.
import { sub, dot } from './geometria.js';

// início de palavra sem depender de \b ("_" conta como letra para o \b: TE_90_DN25)
const I = '(?<![A-Za-z0-9])';
const TAMANHO = new RegExp(`(${I}DN[\\s_]*\\d+([.,]\\d+)?)|(Ø[\\s_]*\\d+([.,]\\d+)?)|(${I}DE[\\s_]*\\d+([.,]\\d+)?)`
  + `|(${I}\\d+([.,]\\d+)?[\\s_]*MM(?![A-Za-z]))|(${I}\\d+([.,]\\d+)?[\\s_]*("|POL(?![A-Za-z])))|(${I}\\d+\\/\\d+[\\s_]*("|POL(?![A-Za-z]))?)`, 'gi');

export function nomeBase(nome) {
  const base = nome.replace(TAMANHO, ' ').replace(/_/g, ' ').replace(/\s+/g, ' ').replace(/^[\s\-/]+|[\s\-/]+$/g, '');
  return base || nome;
}

function resolver3(a, b) {
  const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
    + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const d = det(a);
  if (Math.abs(d) < 1e-9) return null;
  return [0, 1, 2].map((k) => det(a.map((linha, i) => linha.map((x, j) => (j === k ? b[i] : x)))) / d);
}

/** Ponto mais próximo de todos os eixos dos conectores (centro da conexão). */
export function centro(peca) {
  const cs = peca.conectores;
  if (cs.length === 1) return cs[0].origem.slice();
  const a = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0];
  for (const c of cs) {
    const d = c.direcao;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const p = (i === j ? 1 : 0) - d[i] * d[j];
        a[i][j] += p;
        b[i] += p * c.origem[j];
      }
  }
  const r = resolver3(a, b);
  if (r) return r;
  return [0, 1, 2].map((k) => cs.reduce((s, c) => s + c.origem[k], 0) / cs.length); // eixos paralelos (luva)
}

export function tipoDePeca(direcoes, classe = '') {
  const n = direcoes.length;
  if (/Valve/i.test(classe)) return 'valvula';
  if (/Pump/i.test(classe)) return 'bomba';
  if (/FlowMeter|Meter/i.test(classe)) return 'medidor';
  if (n === 1) return 'tampao';
  if (n === 2) return dot(direcoes[0], direcoes[1]) < -0.99 ? 'luva' : 'joelho';
  if (n === 3) return 'te';
  if (n === 4) return 'cruzeta';
  return 'outro';
}

const r6 = (x) => Math.round(x * 1e6) / 1e6;

export function agrupar(pecas) {
  const candidatos = new Map();
  pecas.forEach((p, i) => {
    if (!p.conectores.length) return;
    const diams = new Set(p.conectores.map((c) => r6(c.diametro).toFixed(5)));
    if (diams.size !== 1) return; // reduções ficam de fora por enquanto
    const chave = `${nomeBase(p.nome).toLowerCase()}|${p.classe}|${p.conectores.length}`;
    (candidatos.get(chave) || candidatos.set(chave, []).get(chave)).push(i);
  });

  const familias = [];
  for (const indices of candidatos.values()) {
    if (indices.length < 2) continue;
    const ref = pecas[indices[0]];
    const dirsRef = ref.conectores.map((c) => c.direcao);
    const tamanhos = [], vistos = new Set();
    for (const i of indices) {
      const p = pecas[i], dn = r6(p.conectores[0].diametro);
      if (vistos.has(dn)) continue;
      // associa cada boca desta peça à boca de mesma direção na peça de referência
      let ordem = [];
      const livres = p.conectores.map((_, k) => k);
      for (const d of dirsRef) {
        let melhor = null, melhorDot = -2;
        for (const k of livres) { const x = dot(p.conectores[k].direcao, d); if (x > melhorDot) { melhorDot = x; melhor = k; } }
        if (melhor === null || melhorDot < 0.99) { ordem = null; break; }
        ordem.push(melhor);
        livres.splice(livres.indexOf(melhor), 1);
      }
      if (!ordem) continue; // outra orientação: não entra
      const c = centro(p);
      const dist = ordem.map((k, j) => dot(sub(p.conectores[k].origem, c), dirsRef[j]));
      if (Math.min(...dist) <= 0) continue;
      vistos.add(dn);
      tamanhos.push({ peca: i, nome: p.nome, diametro: dn, centro: c.map(r6), distancias: dist.map(r6) });
    }
    if (tamanhos.length < 2) continue;
    tamanhos.sort((a, b) => a.diametro - b.diametro);
    const direcoes = dirsRef.map((d) => d.map(r6));
    familias.push({ nome: nomeBase(ref.nome), classe: ref.classe, tipo: tipoDePeca(direcoes, ref.classe), direcoes, tamanhos });
  }
  return familias;
}
