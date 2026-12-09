// Gravação de STEP AP214 (ISO 10303-21): cada peça vira um produto com sólido de faces planas
// (MANIFOLD_SOLID_BREP com ADVANCED_FACE/PLANE), o tipo de geometria que SolidWorks, Inventor,
// Fusion, CATIA, NX, Creo e FreeCAD abrem como sólido. Malhas abertas viram superfícies (OPEN_SHELL).
// Unidade: milímetros.
import { soldar, analisar, facetas, contornos, ponto, sub, cross, unit, dot } from './geometria.js';

const real = (x) => {
  if (!Number.isFinite(x) || Math.abs(x) < 1e-12) return '0.';
  let s = String(Math.round(x * 1e8) / 1e8);
  if (s.includes('e')) { const [m, e] = s.split('e'); s = (m.includes('.') ? m : m + '.') + 'E' + e; }
  else if (!s.includes('.')) s += '.';
  return s;
};

function txt(s) {
  let r = '';
  for (const ch of String(s ?? '')) {
    const c = ch.codePointAt(0);
    if (ch === "'") r += "''";
    else if (ch === '\\') r += '\\\\';
    else if (c >= 32 && c < 127) r += ch;
    else r += `\\X2\\${c.toString(16).toUpperCase().padStart(4, '0')}\\X0\\`;
  }
  return `'${r}'`;
}

/** Ordena os vértices de um laço de borda em sequência (o laço vem como conjunto). */
function ordenarLaco(faces, membros, laco) {
  const noLaco = new Set(laco), prox = new Map();
  const conta = new Map();
  for (const f of membros) {
    const v = [faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]];
    for (let k = 0; k < 3; k++) {
      const a = v[k], b = v[(k + 1) % 3], chave = a < b ? `${a},${b}` : `${b},${a}`;
      conta.set(chave, (conta.get(chave) || 0) + 1);
    }
  }
  for (const f of membros) {
    const v = [faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]];
    for (let k = 0; k < 3; k++) {
      const a = v[k], b = v[(k + 1) % 3], chave = a < b ? `${a},${b}` : `${b},${a}`;
      if (conta.get(chave) === 1 && noLaco.has(a) && noLaco.has(b)) prox.set(a, b); // aresta de borda, no sentido da face
    }
  }
  const inicio = laco[0], ordem = [inicio];
  let atual = prox.get(inicio);
  while (atual !== undefined && atual !== inicio && ordem.length <= laco.length) { ordem.push(atual); atual = prox.get(atual); }
  return atual === inicio ? ordem : null;
}

export function gravarStep(bib) {
  const L = [];
  let n = 0;
  const add = (s) => { L.push(`#${++n}=${s};`); return `#${n}`; };

  const appCtx = add("APPLICATION_CONTEXT('automotive design')");
  add(`APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,${appCtx})`);
  const prodCtx = add(`PRODUCT_CONTEXT('',${appCtx},'mechanical')`);
  const defCtx = add(`PRODUCT_DEFINITION_CONTEXT('part definition',${appCtx},'design')`);
  const mm = add('(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.))');
  const rad = add('(NAMED_UNIT(*)PLANE_ANGLE_UNIT()SI_UNIT($,.RADIAN.))');
  const sr = add('(NAMED_UNIT(*)SI_UNIT($,.STERADIAN.)SOLID_ANGLE_UNIT())');
  const inc = add(`UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-03),${mm},'distance_accuracy_value','confusion accuracy')`);
  const ctx = add(`(GEOMETRIC_REPRESENTATION_CONTEXT(3)GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((${inc}))GLOBAL_UNIT_ASSIGNED_CONTEXT((${mm},${rad},${sr}))REPRESENTATION_CONTEXT('Contexto','3D'))`);
  const origem = add("CARTESIAN_POINT('',(0.,0.,0.))");
  const eixoZ = add("DIRECTION('',(0.,0.,1.))");
  const eixoX = add("DIRECTION('',(1.,0.,0.))");
  const eixos = add(`AXIS2_PLACEMENT_3D('',${origem},${eixoZ},${eixoX})`);

  for (const peca of bib.pecas) {
    const { vertices, faces } = soldar(peca.vertices, peca.faces, 1e-7);
    const info = analisar(vertices, faces);
    // faces planas: triângulos coplanares vizinhos viram uma face só (arquivo menor e mais limpo no CAD)
    const grupos = [];
    for (const fac of facetas(vertices, faces, info)) {
      const lacos = contornos(faces, fac.faces);
      const ordenado = lacos.length === 1 ? ordenarLaco(faces, fac.faces, lacos[0]) : null;
      if (ordenado && ordenado.length >= 3) grupos.push({ normal: fac.normal, laco: ordenado });
      else for (const f of fac.faces) grupos.push({ normal: info.normais[f], laco: [faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]] });
    }

    const pts = new Map(), vtx = new Map(), arestas = new Map();
    const pt = (i) => {
      if (!pts.has(i)) { const p = ponto(vertices, i); pts.set(i, add(`CARTESIAN_POINT('',(${real(p[0] * 1000)},${real(p[1] * 1000)},${real(p[2] * 1000)}))`)); }
      return pts.get(i);
    };
    const vp = (i) => { if (!vtx.has(i)) vtx.set(i, add(`VERTEX_POINT('',${pt(i)})`)); return vtx.get(i); };
    const aresta = (a, b) => {
      const chave = a < b ? `${a},${b}` : `${b},${a}`;
      if (!arestas.has(chave)) {
        const [i, j] = a < b ? [a, b] : [b, a];
        const pi = ponto(vertices, i), pj = ponto(vertices, j), d = sub(pj, pi), comp = Math.hypot(...d) * 1000;
        const dir = add(`DIRECTION('',(${unit(d).map(real).join(',')}))`);
        const vec = add(`VECTOR('',${dir},${real(comp)})`);
        const linha = add(`LINE('',${pt(i)},${vec})`);
        arestas.set(chave, { ref: add(`EDGE_CURVE('',${vp(i)},${vp(j)},${linha},.T.)`), i });
      }
      const e = arestas.get(chave);
      return add(`ORIENTED_EDGE('',*,*,${e.ref},${e.i === a ? '.T.' : '.F.'})`);
    };

    // sólido com as faces viradas para dentro: inverte todos os laços para a casca ficar para fora
    let volume = 0;
    for (let f = 0; f < faces.length; f += 3) {
      const a = ponto(vertices, faces[f]), b = ponto(vertices, faces[f + 1]), c = ponto(vertices, faces[f + 2]);
      volume += dot(a, cross(b, c)) / 6;
    }
    const inverter = info.fechada && volume < 0;

    const facesStep = [];
    for (const g of grupos) {
      const laco = inverter ? g.laco.slice().reverse() : g.laco;
      // normal do plano pelo método de Newell, coerente com o sentido do laço
      const nw = [0, 0, 0];
      for (let k = 0; k < laco.length; k++) {
        const p = ponto(vertices, laco[k]), q = ponto(vertices, laco[(k + 1) % laco.length]);
        nw[0] += (p[1] - q[1]) * (p[2] + q[2]); nw[1] += (p[2] - q[2]) * (p[0] + q[0]); nw[2] += (p[0] - q[0]) * (p[1] + q[1]);
      }
      if (Math.hypot(...nw) < 1e-18) continue; // face degenerada
      const oe = laco.map((a, k) => aresta(a, laco[(k + 1) % laco.length]));
      const loop = add(`EDGE_LOOP('',(${oe.join(',')}))`);
      const bound = add(`FACE_OUTER_BOUND('',${loop},.T.)`);
      const p0 = ponto(vertices, laco[0]);
      const z = unit(nw);
      const aux = Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      const x = unit(cross(aux, z));
      const po = add(`CARTESIAN_POINT('',(${p0.map((c) => real(c * 1000)).join(',')}))`);
      const dz = add(`DIRECTION('',(${z.map(real).join(',')}))`);
      const dx = add(`DIRECTION('',(${x.map(real).join(',')}))`);
      const plano = add(`PLANE('',${add(`AXIS2_PLACEMENT_3D('',${po},${dz},${dx})`)})`);
      facesStep.push(add(`ADVANCED_FACE('',(${bound}),${plano},.T.)`));
    }

    const nome = peca.nome;
    let forma;
    if (info.fechada) {
      const casca = add(`CLOSED_SHELL('',(${facesStep.join(',')}))`);
      const brep = add(`MANIFOLD_SOLID_BREP(${txt(nome)},${casca})`);
      forma = add(`ADVANCED_BREP_SHAPE_REPRESENTATION(${txt(nome)},(${eixos},${brep}),${ctx})`);
    } else {
      const casca = add(`OPEN_SHELL('',(${facesStep.join(',')}))`);
      const modelo = add(`SHELL_BASED_SURFACE_MODEL(${txt(nome)},(${casca}))`);
      forma = add(`MANIFOLD_SURFACE_SHAPE_REPRESENTATION(${txt(nome)},(${eixos},${modelo}),${ctx})`);
    }
    const prod = add(`PRODUCT(${txt(nome)},${txt(nome)},${txt(peca.propriedades?.Atributos?.Description || '')},(${prodCtx}))`);
    add(`PRODUCT_RELATED_PRODUCT_CATEGORY('part',$,(${prod}))`);
    const form = add(`PRODUCT_DEFINITION_FORMATION('','',${prod})`);
    const def = add(`PRODUCT_DEFINITION('design','',${form},${defCtx})`);
    const pds = add(`PRODUCT_DEFINITION_SHAPE('','',${def})`);
    add(`SHAPE_DEFINITION_REPRESENTATION(${pds},${forma})`);
  }

  const agora = new Date().toISOString().slice(0, 19);
  return ['ISO-10303-21;', 'HEADER;', "FILE_DESCRIPTION(('Conversor BIM PipeSystem'),'2;1');",
    `FILE_NAME(${txt(bib.nome + '.step')},'${agora}',(''),(''),'Conversor BIM PipeSystem','Conversor BIM PipeSystem','');`,
    "FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));", 'ENDSEC;', 'DATA;', ...L, 'ENDSEC;', 'END-ISO-10303-21;', ''].join('\n');
}
