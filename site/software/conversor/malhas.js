// Malhas (OBJ, STL, PLY, GLB/glTF): leitura com os carregadores do three.js; gravação direta.
import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { PLYLoader } from 'three/addons/loaders/PLYLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Biblioteca, Peca, Conector, UNIDADES } from './modelo.js';
import { dadosDoDae } from './dae.js';

const texto = (bytes) => new TextDecoder().decode(bytes);

export async function lerMalha(bytes, nome, formato, { unidade = 'mm' } = {}) {
  const bib = new Biblioteca(nome, formato.toUpperCase());
  let raiz, dadosDae = null;
  if (formato === 'obj') raiz = new OBJLoader().parse(texto(bytes));
  else if (formato === 'stl') raiz = new THREE.Mesh(new STLLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)));
  else if (formato === 'ply') raiz = new THREE.Mesh(new PLYLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)));
  else if (formato === 'dae') {
    const { ColladaLoader } = await import('three/addons/loaders/ColladaLoader.js');
    const xml = texto(bytes);
    raiz = new ColladaLoader().parse(xml, '').scene; // já em metros e com Y para cima
    dadosDae = dadosDoDae(xml);
  } else {
    const buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    raiz = (await new GLTFLoader().parseAsync(buf, '')).scene;
  }
  const gltf = formato === 'glb' || formato === 'gltf' || formato === 'dae'; // metros e Y para cima
  // glTF é sempre em metros e com Y para cima; os demais não guardam unidade
  const escala = gltf ? 1 : UNIDADES[unidade] || 0.001;
  if (!gltf) bib.avisos.push(`${formato.toUpperCase()} não guarda a unidade; foi considerado '${unidade}'.`);

  raiz.updateMatrixWorld(true);
  const contagem = new Map();
  raiz.traverse((o) => {
    if (!o.isMesh || !o.geometry?.attributes?.position) return;
    const g = o.geometry, p = g.attributes.position, mw = o.matrixWorld.elements, v = new Float64Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const X = mw[0] * x + mw[4] * y + mw[8] * z + mw[12];
      const Y = mw[1] * x + mw[5] * y + mw[9] * z + mw[13];
      const Z = mw[2] * x + mw[6] * y + mw[10] * z + mw[14];
      if (gltf) { v[3 * i] = X; v[3 * i + 1] = -Z; v[3 * i + 2] = Y; } // Y para cima -> Z para cima
      else { v[3 * i] = X * escala; v[3 * i + 1] = Y * escala; v[3 * i + 2] = Z * escala; }
    }
    const f = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: p.count }, (_, k) => k);
    // extras do glTF (gravados por esta plataforma): propriedades, classe e conectores
    let extras = o.userData && Object.keys(o.userData).length ? o.userData : o.parent?.userData || {};
    if (dadosDae) extras = dadosDae.get(o.name) || dadosDae.get(o.parent?.name) || extras;
    // o GLTFLoader troca espaços por "_" no nome; o nome original vai nos extras
    let n = extras.nome || o.name || o.parent?.name || nome;
    contagem.set(n, (contagem.get(n) || 0) + 1);
    if (contagem.get(n) > 1) n = `${n} ${contagem.get(n)}`;
    const props = extras.propriedades && typeof extras.propriedades === 'object' ? extras.propriedades : { Atributos: { Nome: n } };
    const conectores = (extras.conectores || []).map((c) => new Conector(c.origem, c.direcao, c.diametro, c.fonte));
    bib.pecas.push(new Peca(n, v, f, props, extras.classe || 'IfcBuildingElementProxy', conectores));
  });
  return bib;
}

// ------------------------------------------------------------------ gravação

function nomesUnicos(bib, limpar = (s) => s) {
  const vistos = new Map();
  return bib.pecas.map((p) => {
    const base = limpar(p.nome) || 'peca';
    vistos.set(base, (vistos.get(base) || 0) + 1);
    return vistos.get(base) === 1 ? base : `${base}_${vistos.get(base)}`;
  });
}

const fmt = (x) => (Math.round(x * 1e6) / 1e6).toString();

/** OBJ em milímetros, um objeto ("o") por peça. */
export function gravarObj(bib) {
  const nomes = nomesUnicos(bib, (s) => s.replace(/\s+/g, ' ').trim());
  const out = ['# Conversor BIM PipeSystem - unidade: milimetros'];
  let base = 1;
  bib.pecas.forEach((p, i) => {
    out.push(`o ${nomes[i]}`);
    for (let k = 0; k < p.vertices.length; k += 3)
      out.push(`v ${fmt(p.vertices[k] * 1000)} ${fmt(p.vertices[k + 1] * 1000)} ${fmt(p.vertices[k + 2] * 1000)}`);
    for (let k = 0; k < p.faces.length; k += 3) out.push(`f ${p.faces[k] + base} ${p.faces[k + 1] + base} ${p.faces[k + 2] + base}`);
    base += p.nVertices;
  });
  return out.join('\n') + '\n';
}

/** STL binário em milímetros (todas as peças num único sólido). */
export function gravarStl(bib) {
  const total = bib.pecas.reduce((s, p) => s + p.nTriangulos, 0);
  const buf = new ArrayBuffer(84 + 50 * total), dv = new DataView(buf);
  const cab = 'Conversor BIM PipeSystem - milimetros';
  for (let i = 0; i < cab.length; i++) dv.setUint8(i, cab.charCodeAt(i));
  dv.setUint32(80, total, true);
  let o = 84;
  for (const p of bib.pecas) {
    const v = p.vertices, f = p.faces;
    for (let k = 0; k < f.length; k += 3) {
      const a = f[k] * 3, b = f[k + 1] * 3, c = f[k + 2] * 3;
      const u = [v[b] - v[a], v[b + 1] - v[a + 1], v[b + 2] - v[a + 2]], w = [v[c] - v[a], v[c + 1] - v[a + 1], v[c + 2] - v[a + 2]];
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(...n) || 1;
      for (const x of n) { dv.setFloat32(o, x / l, true); o += 4; }
      for (const i of [a, b, c]) for (let e = 0; e < 3; e++) { dv.setFloat32(o, v[i + e] * 1000, true); o += 4; }
      o += 2;
    }
  }
  return new Uint8Array(buf);
}

/** PLY (texto) em milímetros, todas as peças numa malha. */
export function gravarPly(bib) {
  const nv = bib.pecas.reduce((s, p) => s + p.nVertices, 0), nf = bib.pecas.reduce((s, p) => s + p.nTriangulos, 0);
  const out = ['ply', 'format ascii 1.0', 'comment Conversor BIM PipeSystem - milimetros', `element vertex ${nv}`,
    'property float x', 'property float y', 'property float z', `element face ${nf}`, 'property list uchar int vertex_indices', 'end_header'];
  for (const p of bib.pecas) for (let k = 0; k < p.vertices.length; k += 3)
    out.push(`${fmt(p.vertices[k] * 1000)} ${fmt(p.vertices[k + 1] * 1000)} ${fmt(p.vertices[k + 2] * 1000)}`);
  let base = 0;
  for (const p of bib.pecas) {
    for (let k = 0; k < p.faces.length; k += 3) out.push(`3 ${p.faces[k] + base} ${p.faces[k + 1] + base} ${p.faces[k + 2] + base}`);
    base += p.nVertices;
  }
  return out.join('\n') + '\n';
}

/** GLB (glTF binário): metros, Y para cima; propriedades, classe e conectores nos "extras" de cada nó. */
export function gravarGlb(bib) {
  const nomes = nomesUnicos(bib);
  const partes = [], views = [], acessores = [], malhas = [], nos = [];
  let offset = 0;
  const adicionarBuffer = (arr, alvo) => {
    const bytes = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
    const pad = (4 - (bytes.byteLength % 4)) % 4;
    partes.push(bytes, new Uint8Array(pad));
    views.push({ buffer: 0, byteOffset: offset, byteLength: bytes.byteLength, target: alvo });
    offset += bytes.byteLength + pad;
    return views.length - 1;
  };
  bib.pecas.forEach((p, i) => {
    const pos = new Float32Array(p.vertices.length), min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let k = 0; k < p.vertices.length; k += 3) {
      const xyz = [p.vertices[k], p.vertices[k + 2], -p.vertices[k + 1]]; // Z para cima -> Y para cima
      xyz.forEach((x, e) => { pos[k + e] = x; min[e] = Math.min(min[e], x); max[e] = Math.max(max[e], x); });
    }
    const vPos = adicionarBuffer(pos, 34962), vIdx = adicionarBuffer(Uint32Array.from(p.faces), 34963);
    acessores.push({ bufferView: vPos, componentType: 5126, count: p.nVertices, type: 'VEC3', min, max });
    acessores.push({ bufferView: vIdx, componentType: 5125, count: p.faces.length, type: 'SCALAR' });
    malhas.push({ name: nomes[i], primitives: [{ attributes: { POSITION: acessores.length - 2 }, indices: acessores.length - 1 }] });
    nos.push({ name: nomes[i], mesh: i, extras: { nome: p.nome, propriedades: p.propriedades, classe: p.classe, conectores: p.conectores.map((c) => c.comoDict()) } });
  });
  const bin = new Uint8Array(offset);
  let o = 0;
  for (const parte of partes) { bin.set(parte, o); o += parte.byteLength; }
  const json = {
    asset: { version: '2.0', generator: 'Conversor BIM PipeSystem' },
    scene: 0, scenes: [{ name: bib.nome, nodes: nos.map((_, i) => i) }], nodes: nos, meshes: malhas,
    accessors: acessores, bufferViews: views, buffers: [{ byteLength: offset }],
  };
  let jsonBytes = new TextEncoder().encode(JSON.stringify(json));
  const padJ = (4 - (jsonBytes.byteLength % 4)) % 4;
  const jsonFinal = new Uint8Array(jsonBytes.byteLength + padJ).fill(0x20);
  jsonFinal.set(jsonBytes);
  const total = 12 + 8 + jsonFinal.byteLength + 8 + bin.byteLength;
  const glb = new Uint8Array(total), dv = new DataView(glb.buffer);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
  dv.setUint32(12, jsonFinal.byteLength, true); dv.setUint32(16, 0x4e4f534a, true); glb.set(jsonFinal, 20);
  const b = 20 + jsonFinal.byteLength;
  dv.setUint32(b, bin.byteLength, true); dv.setUint32(b + 4, 0x004e4942, true); glb.set(bin, b + 8);
  return glb;
}
