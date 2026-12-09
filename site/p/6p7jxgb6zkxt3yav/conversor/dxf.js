// DXF: leitor próprio (3DFACE, MESH, POLYFACE, blocos, atributos) e gravador (R12, blocos com 3DFACE e atributos).
import { Biblioteca, Peca, UNIDADES, valorSimples } from './modelo.js';

// ------------------------------------------------------------------ leitura

function pares(texto) {
  const linhas = texto.split(/\r?\n/), r = [];
  for (let i = 0; i + 1 < linhas.length; i += 2) r.push([parseInt(linhas[i].trim(), 10), linhas[i + 1]]);
  return r;
}

/** Separa as entidades: cada uma é { tipo, codigos: [[c, v]...] }. */
function entidades(lista) {
  const r = [];
  let atual = null;
  for (const [c, v] of lista) {
    if (c === 0) { atual = { tipo: v.trim(), codigos: [] }; r.push(atual); }
    else if (atual) atual.codigos.push([c, v]);
  }
  return r;
}

const num = (e, c, padrao = 0) => { const x = e.codigos.find(([k]) => k === c); return x ? parseFloat(x[1]) : padrao; };
const str = (e, c, padrao = '') => { const x = e.codigos.find(([k]) => k === c); return x ? x[1].trim() : padrao; };

function mesh(e) {
  // AcDbSubDMesh: 92 = nº de vértices, depois 10/20/30; 93 = tamanho da lista de faces, depois 90 = [n, i1..in]...
  const v = [], f = [], cods = e.codigos;
  let i = cods.findIndex(([c]) => c === 92);
  if (i < 0) return { v, f };
  const nv = parseInt(cods[i][1], 10);
  i++;
  while (v.length < nv * 3 && i < cods.length) {
    if (cods[i][0] === 10) v.push(parseFloat(cods[i][1]), parseFloat(cods[i + 1][1]), parseFloat(cods[i + 2][1]));
    i += cods[i][0] === 10 ? 3 : 1;
  }
  const j = cods.findIndex(([c], k) => k >= i && c === 93);
  if (j < 0) return { v, f };
  const tamanho = parseInt(cods[j][1], 10), vals = [];
  for (let k = j + 1; k < cods.length && vals.length < tamanho; k++) if (cods[k][0] === 90) vals.push(parseInt(cods[k][1], 10));
  for (let k = 0; k < vals.length;) {
    const n = vals[k], poli = vals.slice(k + 1, k + 1 + n);
    for (let t = 1; t < n - 1; t++) f.push(poli[0], poli[t], poli[t + 1]);
    k += n + 1;
  }
  return { v, f };
}

export function lerDxf(bytes, nome, { unidade = 'mm' } = {}) {
  const lista = pares(new TextDecoder('utf-8').decode(bytes));
  const bib = new Biblioteca(nome, 'DXF');

  // unidade ($INSUNITS)
  const iu = lista.findIndex(([c, v]) => c === 9 && v.trim() === '$INSUNITS');
  const porCodigo = { 1: 'pol', 2: 'pe', 4: 'mm', 5: 'cm', 6: 'm' };
  if (iu >= 0 && porCodigo[parseInt(lista[iu + 1][1], 10)]) unidade = porCodigo[parseInt(lista[iu + 1][1], 10)];
  else bib.avisos.push(`O DXF não informa a unidade; foi considerado '${unidade}'.`);
  const escala = UNIDADES[unidade] || 0.001;

  // seções BLOCKS e ENTITIES
  const secoes = {};
  for (let i = 0; i < lista.length; i++)
    if (lista[i][0] === 0 && lista[i][1].trim() === 'SECTION' && lista[i + 1]?.[0] === 2) {
      const nomeSec = lista[i + 1][1].trim(), fim = lista.findIndex(([c, v], k) => k > i && c === 0 && v.trim() === 'ENDSEC');
      secoes[nomeSec] = entidades(lista.slice(i + 2, fim));
      i = fim;
    }

  const blocos = new Map();
  let bloco = null;
  for (const e of secoes.BLOCKS || []) {
    if (e.tipo === 'BLOCK') { bloco = { nome: str(e, 2), base: [num(e, 10), num(e, 20), num(e, 30)], ents: [] }; blocos.set(bloco.nome, bloco); }
    else if (e.tipo === 'ENDBLK') bloco = null;
    else if (bloco) bloco.ents.push(e);
  }

  const ignorados = new Map();
  // converte uma lista de entidades em malha, aplicando uma transformação (para blocos inseridos)
  const malha = (ents, transf = (p) => p, profundidade = 0) => {
    const v = [], f = [];
    const add = (pts, polis) => {
      const base = v.length / 3;
      for (const p of pts) v.push(...transf(p));
      for (const poli of polis) for (let t = 1; t < poli.length - 1; t++) f.push(base + poli[0], base + poli[t], base + poli[t + 1]);
    };
    for (let i = 0; i < ents.length; i++) {
      const e = ents[i];
      if (e.tipo === '3DFACE') {
        const p = [0, 1, 2, 3].map((k) => [num(e, 10 + k), num(e, 20 + k), num(e, 30 + k)]);
        const quad = p[3].some((x, k) => Math.abs(x - p[2][k]) > 1e-12);
        add(p, [quad ? [0, 1, 2, 3] : [0, 1, 2]]);
      } else if (e.tipo === 'MESH') {
        const m = mesh(e), pts = [];
        for (let k = 0; k < m.v.length; k += 3) pts.push([m.v[k], m.v[k + 1], m.v[k + 2]]);
        const tris = [];
        for (let k = 0; k < m.f.length; k += 3) tris.push([m.f[k], m.f[k + 1], m.f[k + 2]]);
        add(pts, tris);
      } else if (e.tipo === 'POLYLINE' && (num(e, 70) & 64)) {
        const pts = [], polis = [];
        for (i++; i < ents.length && ents[i].tipo === 'VERTEX'; i++) {
          const x = ents[i], fl = num(x, 70);
          if (fl & 128 && !(fl & 64)) {
            const idx = [71, 72, 73, 74].map((c) => Math.abs(num(x, c))).filter((k) => k > 0).map((k) => k - 1);
            if (idx.length >= 3) polis.push(idx);
          } else pts.push([num(x, 10), num(x, 20), num(x, 30)]);
        }
        add(pts, polis);
      } else if (e.tipo === 'INSERT' && profundidade < 8) {
        const b = blocos.get(str(e, 2));
        if (!b) continue;
        const ins = [num(e, 10), num(e, 20), num(e, 30)], s = [num(e, 41, 1), num(e, 42, 1), num(e, 43, 1)];
        const ang = (num(e, 50) * Math.PI) / 180, cs = Math.cos(ang), sn = Math.sin(ang);
        const t2 = (p) => {
          const x = (p[0] - b.base[0]) * s[0], y = (p[1] - b.base[1]) * s[1], z = (p[2] - b.base[2]) * s[2];
          return transf([ins[0] + x * cs - y * sn, ins[1] + x * sn + y * cs, ins[2] + z]);
        };
        const r = malha(b.ents, t2, profundidade + 1), base = v.length / 3;
        v.push(...r.v);
        for (const k of r.f) f.push(base + k);
      } else if (!['ATTDEF', 'ATTRIB', 'SEQEND', 'VERTEX', 'ENDBLK', 'BLOCK'].includes(e.tipo)) {
        ignorados.set(e.tipo, (ignorados.get(e.tipo) || 0) + 1);
      }
    }
    return { v, f };
  };

  // cada bloco inserido no desenho vira uma peça; os atributos viram propriedades
  const modelo = secoes.ENTITIES || [];
  const inseridos = new Map();
  modelo.forEach((e, i) => {
    if (e.tipo !== 'INSERT' || inseridos.has(str(e, 2))) return;
    const attribs = {};
    for (let k = i + 1; k < modelo.length && modelo[k].tipo === 'ATTRIB'; k++) if (str(modelo[k], 1)) attribs[str(modelo[k], 2)] = str(modelo[k], 1);
    inseridos.set(str(e, 2), attribs);
  });
  for (const [nomeB, attribs] of inseridos) {
    const b = blocos.get(nomeB);
    if (!b || nomeB.startsWith('*')) continue;
    const { v, f } = malha(b.ents);
    if (!f.length) continue;
    const dados = {};
    for (const e of b.ents) if (e.tipo === 'ATTDEF' && str(e, 1)) dados[str(e, 2)] = str(e, 1);
    Object.assign(dados, attribs);
    const props = { Atributos: { Nome: nomeB } };
    if (Object.keys(dados).length) props['Atributos do bloco'] = dados;
    bib.pecas.push(new Peca(nomeB, v.map((x) => x * escala), f, props));
  }
  if (!bib.pecas.length) {
    ignorados.clear();
    const { v, f } = malha(modelo.filter((e) => e.tipo !== 'INSERT'));
    if (f.length) bib.pecas.push(new Peca(nome, v.map((x) => x * escala), f, { Atributos: { Nome: nome } }));
  }
  if (ignorados.size)
    bib.avisos.push(`Entidades sem volume 3D aberto foram ignoradas: ${[...ignorados].map(([k, n]) => `${k} (${n})`).join(', ')}. `
      + '3DSOLID usa o formato fechado ACIS e não é lido.');
  return bib;
}

// ------------------------------------------------------------------ gravação (DXF R12, milímetros)

const semAcento = (s) => String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '');
const nomeR12 = (s, n = 31) => semAcento(s).toUpperCase().replace(/[^A-Z0-9_$-]/g, '_').replace(/_+/g, '_').slice(0, n) || 'PECA';
const textoR12 = (s) => semAcento(s).replace(/[^\x20-\x7e]/g, '?').slice(0, 250);
const f6 = (x) => (Math.round(x * 1e6) / 1e6).toString();

export function gravarDxf(bib) {
  const out = [];
  const g = (c, v) => out.push(String(c), String(v));
  g(0, 'SECTION'); g(2, 'HEADER'); g(9, '$ACADVER'); g(1, 'AC1009'); g(9, '$INSUNITS'); g(70, 4); g(0, 'ENDSEC');
  g(0, 'SECTION'); g(2, 'BLOCKS');
  const vistos = new Map(), nomes = [];
  for (const p of bib.pecas) {
    let n = nomeR12(p.nome);
    vistos.set(n, (vistos.get(n) || 0) + 1);
    if (vistos.get(n) > 1) n = nomeR12(n, 27) + '_' + vistos.get(n);
    nomes.push(n);
  }
  const atributos = (p) => {
    const r = new Map();
    for (const props of Object.values(p.propriedades))
      for (const [k, v] of Object.entries(props)) if (v !== null && v !== undefined && v !== '') { const t = nomeR12(k); if (!r.has(t)) r.set(t, textoR12(valorSimples(v))); }
    return r;
  };
  bib.pecas.forEach((p, i) => {
    g(0, 'BLOCK'); g(8, '0'); g(2, nomes[i]); g(70, 2); g(10, 0); g(20, 0); g(30, 0); g(3, nomes[i]);
    const v = p.vertices, f = p.faces;
    for (let k = 0; k < f.length; k += 3) {
      g(0, '3DFACE'); g(8, '0');
      const idx = [f[k], f[k + 1], f[k + 2], f[k + 2]];
      idx.forEach((vi, j) => { g(10 + j, f6(v[3 * vi] * 1000)); g(20 + j, f6(v[3 * vi + 1] * 1000)); g(30 + j, f6(v[3 * vi + 2] * 1000)); });
    }
    let y = 0;
    for (const [tag, val] of atributos(p)) {
      g(0, 'ATTDEF'); g(8, '0'); g(10, 0); g(20, y); g(30, 0); g(40, 2.5); g(1, val); g(3, tag); g(2, tag); g(70, 1);
      y -= 4;
    }
    g(0, 'ENDBLK'); g(8, '0');
  });
  g(0, 'ENDSEC');
  g(0, 'SECTION'); g(2, 'ENTITIES');
  bib.pecas.forEach((p, i) => {
    const at = atributos(p);
    g(0, 'INSERT'); g(8, '0'); if (at.size) g(66, 1); g(2, nomes[i]); g(10, 0); g(20, 0); g(30, 0);
    if (at.size) {
      let y = 0;
      for (const [tag, val] of at) { g(0, 'ATTRIB'); g(8, '0'); g(10, 0); g(20, y); g(30, 0); g(40, 2.5); g(1, val); g(2, tag); g(70, 1); y -= 4; }
      g(0, 'SEQEND'); g(8, '0');
    }
  });
  g(0, 'ENDSEC'); g(0, 'EOF');
  return out.join('\r\n') + '\r\n';
}
