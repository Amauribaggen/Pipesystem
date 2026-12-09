// Utilidades de geometria: soldar vértices, normais, faces planas (facetas) e bordas.

export function soldar(vertices, faces, tolerancia = 1e-7) {
  // junta vértices repetidos (os leitores costumam repetir vértices nas arestas)
  const mapa = new Map(), novos = [], remap = new Uint32Array(vertices.length / 3);
  for (let i = 0; i < vertices.length / 3; i++) {
    const x = vertices[3 * i], y = vertices[3 * i + 1], z = vertices[3 * i + 2];
    const chave = `${Math.round(x / tolerancia)},${Math.round(y / tolerancia)},${Math.round(z / tolerancia)}`;
    let j = mapa.get(chave);
    if (j === undefined) { j = novos.length / 3; mapa.set(chave, j); novos.push(x, y, z); }
    remap[i] = j;
  }
  const f = [];
  for (let i = 0; i < faces.length; i += 3) {
    const a = remap[faces[i]], b = remap[faces[i + 1]], c = remap[faces[i + 2]];
    if (a !== b && b !== c && a !== c) f.push(a, b, c);
  }
  return { vertices: Float64Array.from(novos), faces: Uint32Array.from(f) };
}

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norma = (a) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a) => { const n = norma(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };

export function ponto(v, i) { return [v[3 * i], v[3 * i + 1], v[3 * i + 2]]; }

/** Analisa a malha: normais, arestas, se é fechada e com normais para fora. */
export function analisar(vertices, faces) {
  const nF = faces.length / 3, normais = new Array(nF), areas = new Float64Array(nF);
  const arestas = new Map(); // "a,b" (a<b) -> [faces]
  let volume = 0;
  for (let f = 0; f < nF; f++) {
    const a = faces[3 * f], b = faces[3 * f + 1], c = faces[3 * f + 2];
    const pa = ponto(vertices, a), pb = ponto(vertices, b), pc = ponto(vertices, c);
    const n = cross(sub(pb, pa), sub(pc, pa));
    areas[f] = norma(n) / 2;
    normais[f] = unit(n);
    volume += dot(pa, cross(pb, pc)) / 6;
    for (const [u, w] of [[a, b], [b, c], [c, a]]) {
      const k = u < w ? `${u},${w}` : `${w},${u}`;
      const l = arestas.get(k);
      if (l) l.push(f); else arestas.set(k, [f]);
    }
  }
  let fechada = true;
  for (const l of arestas.values()) if (l.length !== 2) { fechada = false; break; }
  if (fechada && volume < 0) for (let f = 0; f < nF; f++) normais[f] = normais[f].map((x) => -x);
  return { normais, areas, arestas, fechada };
}

/** Agrupa triângulos vizinhos e coplanares em facetas (faces planas). */
export function facetas(vertices, faces, info) {
  const nF = faces.length / 3, grupo = new Int32Array(nF).fill(-1), lista = [];
  const vizinhos = (f) => {
    const a = faces[3 * f], b = faces[3 * f + 1], c = faces[3 * f + 2], r = [];
    for (const [u, w] of [[a, b], [b, c], [c, a]]) {
      const l = info.arestas.get(u < w ? `${u},${w}` : `${w},${u}`);
      if (l && l.length === 2) r.push(l[0] === f ? l[1] : l[0]);
    }
    return r;
  };
  for (let f = 0; f < nF; f++) {
    if (grupo[f] >= 0 || info.areas[f] === 0) continue;
    const n = info.normais[f], p0 = ponto(vertices, faces[3 * f]), membros = [f], fila = [f];
    grupo[f] = lista.length;
    while (fila.length) {
      const atual = fila.pop();
      for (const v of vizinhos(atual)) {
        if (grupo[v] >= 0 || info.areas[v] === 0) continue;
        if (dot(info.normais[v], n) < 0.9999) continue;
        if (Math.abs(dot(sub(ponto(vertices, faces[3 * v]), p0), n)) > 1e-6) continue;
        grupo[v] = lista.length;
        membros.push(v);
        fila.push(v);
      }
    }
    lista.push({ normal: n, faces: membros });
  }
  return lista;
}

/** Contornos (laços) da borda de uma faceta: listas de índices de vértices. */
export function contornos(faces, membros) {
  const conta = new Map();
  for (const f of membros) {
    const a = faces[3 * f], b = faces[3 * f + 1], c = faces[3 * f + 2];
    for (const [u, w] of [[a, b], [b, c], [c, a]]) {
      const k = u < w ? `${u},${w}` : `${w},${u}`;
      conta.set(k, (conta.get(k) || 0) + 1);
    }
  }
  const adj = new Map();
  for (const [k, n] of conta) {
    if (n !== 1) continue;
    const [u, w] = k.split(',').map(Number);
    (adj.get(u) || adj.set(u, []).get(u)).push(w);
    (adj.get(w) || adj.set(w, []).get(w)).push(u);
  }
  const visto = new Set(), lacos = [];
  for (const inicio of adj.keys()) {
    if (visto.has(inicio)) continue;
    const comp = [], pilha = [inicio];
    visto.add(inicio);
    while (pilha.length) {
      const v = pilha.pop();
      comp.push(v);
      for (const w of adj.get(v)) if (!visto.has(w)) { visto.add(w); pilha.push(w); }
    }
    if (comp.length >= 3) lacos.push(comp);
  }
  return lacos;
}
