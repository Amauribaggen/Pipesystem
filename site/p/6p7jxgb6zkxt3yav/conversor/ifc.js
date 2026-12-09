// IFC: leitura com web-ifc (código aberto, roda no navegador) e gravação em IFC4 (texto STEP).
import * as WebIFC from 'web-ifc';
import { Biblioteca, Peca, Conector, valorSimples } from './modelo.js';
import { cross, unit, dot } from './geometria.js';

const WASM = 'https://cdn.jsdelivr.net/npm/web-ifc@0.0.66/';
let apiPronta = null;

async function ifcApi() {
  if (!apiPronta) {
    apiPronta = (async () => {
      const api = new WebIFC.IfcAPI();
      const noNavegador = typeof window !== 'undefined';
      await api.Init(noNavegador ? (arquivo) => WASM + arquivo : undefined, true);
      return api;
    })();
  }
  return apiPronta;
}

// classes IFC conhecidas (o web-ifc devolve o nome em maiúsculas)
const CLASSES = ['IfcPipeFitting', 'IfcPipeSegment', 'IfcValve', 'IfcPump', 'IfcTank', 'IfcBoiler', 'IfcFlowMeter',
  'IfcSanitaryTerminal', 'IfcFireSuppressionTerminal', 'IfcWasteTerminal', 'IfcFilter', 'IfcBuildingElementProxy',
  'IfcFlowFitting', 'IfcFlowSegment', 'IfcFlowController', 'IfcFlowTerminal', 'IfcFlowMovingDevice',
  'IfcFlowStorageDevice', 'IfcFlowTreatmentDevice', 'IfcDuctFitting', 'IfcDuctSegment', 'IfcAirTerminal',
  'IfcFurnishingElement', 'IfcFurniture', 'IfcDiscreteAccessory', 'IfcMechanicalFastener', 'IfcFastener',
  'IfcMember', 'IfcPlate', 'IfcBeam', 'IfcColumn', 'IfcCompressor', 'IfcHeatExchanger', 'IfcDamper',
  'IfcUnitaryEquipment', 'IfcSpaceHeater', 'IfcInterceptor', 'IfcFlowInstrument', 'IfcSensor', 'IfcElectricMotor'];
const PELO_NOME = new Map(CLASSES.map((c) => [c.toUpperCase(), c]));
const IGNORAR = new Set(['IFCSPACE', 'IFCOPENINGELEMENT', 'IFCDISTRIBUTIONPORT', 'IFCSITE', 'IFCBUILDING',
  'IFCBUILDINGSTOREY', 'IFCANNOTATION', 'IFCGRID', 'IFCVIRTUALELEMENT']);

const valor = (x) => (x && typeof x === 'object' && 'value' in x ? x.value : x);

export async function lerIfc(bytes, nome) {
  const api = await ifcApi();
  const m = api.OpenModel(bytes, { COORDINATE_TO_ORIGIN: false });
  const bib = new Biblioteca(nome, 'IFC');
  try {
    const escala = escalaDeComprimento(api, m);
    const portasPorElemento = lerPortas(api, m, escala);
    const brutas = new Map(); // expressID -> {vertices, faces}

    api.StreamAllMeshes(m, (fm) => {
      const id = fm.expressID;
      const tipo = String(api.GetNameFromTypeCode(api.GetLineType(m, id))).toUpperCase();
      if (IGNORAR.has(tipo)) return;
      const v = [], f = [];
      for (let i = 0; i < fm.geometries.size(); i++) {
        const pg = fm.geometries.get(i);
        const g = api.GetGeometry(m, pg.geometryExpressID);
        const va = api.GetVertexArray(g.GetVertexData(), g.GetVertexDataSize());
        const ix = api.GetIndexArray(g.GetIndexData(), g.GetIndexDataSize());
        const t = pg.flatTransformation, base = v.length / 3;
        for (let k = 0; k < va.length; k += 6) {
          const x = va[k], y = va[k + 1], z = va[k + 2];
          const X = t[0] * x + t[4] * y + t[8] * z + t[12];
          const Y = t[1] * x + t[5] * y + t[9] * z + t[13];
          const Z = t[2] * x + t[6] * y + t[10] * z + t[14];
          v.push(X, -Z, Y); // o web-ifc entrega com Y para cima; volta para Z para cima
        }
        for (const k of ix) f.push(base + k);
        g.delete?.();
      }
      if (f.length) brutas.set(id, { tipo, v, f });
    });

    for (const [id, { tipo, v, f }] of brutas) {
      const linha = api.GetLine(m, id);
      const props = await propriedades(api, m, id, linha);
      const classe = PELO_NOME.get(tipo) || 'IfcBuildingElementProxy';
      if (!PELO_NOME.has(tipo)) (props['Atributos'] ||= {})['Classe IFC original'] = tipo;
      bib.pecas.push(new Peca(valor(linha.Name) || classe, v, f, props, classe, portasPorElemento.get(id) || []));
    }
    if (!bib.pecas.length) bib.avisos.push('O IFC não tem objetos com geometria posicionados no modelo.');
  } finally {
    api.CloseModel(m);
  }
  return bib;
}

async function propriedades(api, m, id, linha) {
  const grupos = {};
  const juntar = (sets) => {
    for (const ps of sets || []) {
      if (!ps || !ps.HasProperties) continue;
      const g = (grupos[valor(ps.Name) || 'Propriedades'] ||= {});
      for (const p of ps.HasProperties) {
        const nome = valor(p?.Name);
        if (!nome || nome in g) continue;
        const v = valor(p.NominalValue);
        if (v !== undefined && v !== null && v !== '') g[nome] = valorSimples(v);
      }
    }
  };
  juntar(await api.properties.getPropertySets(m, id, true));
  try {
    for (const tipo of await api.properties.getTypeProperties(m, id, true)) juntar(tipo.HasPropertySets);
  } catch { /* sem tipo */ }
  const attrs = { Nome: valor(linha.Name) };
  for (const a of ['Description', 'ObjectType', 'Tag', 'PredefinedType']) if (valor(linha[a])) attrs[a] = valorSimples(valor(linha[a]));
  grupos['Atributos'] = { ...(grupos['Atributos'] || {}), ...Object.fromEntries(Object.entries(attrs).filter(([, x]) => x)) };
  return grupos;
}

function escalaDeComprimento(api, m) {
  const prefixos = { MILLI: 0.001, CENTI: 0.01, DECI: 0.1, KILO: 1000 };
  for (const id of api.GetLineIDsWithType(m, WebIFC.IFCSIUNIT) || []) {
    const u = api.GetLine(m, id);
    if (valor(u.UnitType) === 'LENGTHUNIT') return prefixos[valor(u.Prefix)] || 1;
  }
  for (const id of api.GetLineIDsWithType(m, WebIFC.IFCCONVERSIONBASEDUNIT) || []) {
    const u = api.GetLine(m, id);
    if (valor(u.UnitType) !== 'LENGTHUNIT') continue;
    const n = String(valor(u.Name)).toUpperCase();
    if (n.includes('INCH')) return 0.0254;
    if (n.includes('FOOT') || n.includes('FEET')) return 0.3048;
  }
  return 1;
}

function lista(v) { const r = []; for (let i = 0; i < (v?.size?.() ?? 0); i++) r.push(v.get(i)); return r; }

/** Portas (IfcDistributionPort) de cada elemento: posição, direção e diâmetro informados pelo fabricante. */
function lerPortas(api, m, escala) {
  const porElemento = new Map();
  const adicionar = (elem, porta) => (porElemento.get(elem) || porElemento.set(elem, []).get(elem)).push(porta);
  const pares = [];
  for (const id of lista(api.GetLineIDsWithType(m, WebIFC.IFCRELNESTS))) {
    const rel = api.GetLine(m, id);
    for (const o of rel.RelatedObjects || []) pares.push([valor(rel.RelatingObject), valor(o)]);
  }
  for (const id of lista(api.GetLineIDsWithType(m, WebIFC.IFCRELCONNECTSPORTTOELEMENT))) { // IFC2x3
    const rel = api.GetLine(m, id);
    pares.push([valor(rel.RelatedElement), valor(rel.RelatingPort)]);
  }
  for (const [elem, portaId] of pares) {
    if (String(api.GetNameFromTypeCode(api.GetLineType(m, portaId))).toUpperCase() !== 'IFCDISTRIBUTIONPORT') continue;
    const porta = api.GetLine(m, portaId);
    if (!porta.ObjectPlacement) continue;
    adicionar(elem, { t: matrizDePosicao(api, m, valor(porta.ObjectPlacement)), portaId });
  }
  const diametros = diametrosDasPortas(api, m, escala);
  const saida = new Map();
  for (const [elem, portas] of porElemento) {
    saida.set(elem, portas.map(({ t, portaId }) => new Conector(
      [t[12] * escala, t[13] * escala, t[14] * escala], unit([t[8], t[9], t[10]]), diametros.get(portaId) || 0, 'IFC')));
  }
  return saida;
}

function diametrosDasPortas(api, m, escala) {
  const d = new Map();
  for (const id of lista(api.GetLineIDsWithType(m, WebIFC.IFCRELDEFINESBYPROPERTIES))) {
    const rel = api.GetLine(m, id);
    const pset = api.GetLine(m, valor(rel.RelatingPropertyDefinition));
    if (!pset?.HasProperties) continue;
    for (const pr of pset.HasProperties) {
      const p = api.GetLine(m, valor(pr));
      const nome = String(valor(p?.Name) || '').toLowerCase();
      const v = valor(p?.NominalValue);
      if (typeof v !== 'number' || !(nome.includes('diam') || nome.includes('diâm'))) continue;
      const metros = v * (nome.includes('(mm)') ? 0.001 : escala);
      for (const o of rel.RelatedObjects || []) d.set(valor(o), metros);
    }
  }
  return d;
}

/** Matriz 4x4 (coluna-maior) de um IfcLocalPlacement, seguindo a cadeia de posicionamentos. */
function matrizDePosicao(api, m, id) {
  const p = api.GetLine(m, id);
  const pai = p.PlacementRelTo ? matrizDePosicao(api, m, valor(p.PlacementRelTo)) : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const ax = api.GetLine(m, valor(p.RelativePlacement));
  const coords = (ref) => api.GetLine(m, valor(ref)).Coordinates.map(valor);
  const dir = (ref, padrao) => (ref ? api.GetLine(m, valor(ref)).DirectionRatios.map(valor) : padrao);
  const o = coords(ax.Location);
  while (o.length < 3) o.push(0);
  const z = unit(dir(ax.Axis, [0, 0, 1]));
  let x = dir(ax.RefDirection, [1, 0, 0]);
  x = unit(x.map((c, i) => c - dot(x, z) * z[i]));
  const y = cross(z, x);
  const local = [...x, 0, ...y, 0, ...z, 0, ...o, 1];
  return multiplicar(pai, local);
}

function multiplicar(a, b) {
  const r = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) r[c * 4 + l] += a[k * 4 + l] * b[c * 4 + k];
  return r;
}

// ------------------------------------------------------------------ gravação IFC4

const B64 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$';
function guid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  let n = 0n;
  for (const x of b) n = (n << 8n) | BigInt(x);
  let s = '';
  for (let i = 0; i < 22; i++) { s = B64[Number(n & 63n)] + s; n >>= 6n; }
  return s;
}

/** Texto IFC: aspas duplicadas e caracteres fora do ASCII em \X2\....\X0\ */
function txt(s) {
  if (s === null || s === undefined || s === '') return '$';
  let r = '';
  for (const ch of String(s)) {
    const c = ch.codePointAt(0);
    if (ch === "'") r += "''";
    else if (ch === '\\') r += '\\\\';
    else if (c >= 32 && c < 127) r += ch;
    else r += `\\X2\\${c.toString(16).toUpperCase().padStart(4, '0')}\\X0\\`;
  }
  return `'${r}'`;
}

function real(x) {
  if (!Number.isFinite(x)) return '0.';
  let s = String(Math.round(x * 1e9) / 1e9);
  if (s.includes('e')) { const [mant, exp] = s.split('e'); s = (mant.includes('.') ? mant : mant + '.') + 'E' + exp; }
  else if (!s.includes('.')) s += '.';
  return s;
}

const CLASSES_GRAVAVEIS = new Set(['IfcPipeFitting', 'IfcPipeSegment', 'IfcValve', 'IfcPump', 'IfcTank', 'IfcBoiler',
  'IfcFlowMeter', 'IfcSanitaryTerminal', 'IfcFireSuppressionTerminal', 'IfcWasteTerminal', 'IfcFilter', 'IfcBuildingElementProxy',
  'IfcDuctFitting', 'IfcDuctSegment', 'IfcAirTerminal', 'IfcCompressor', 'IfcHeatExchanger', 'IfcDamper', 'IfcFlowInstrument',
  'IfcSensor', 'IfcInterceptor', 'IfcSpaceHeater', 'IfcUnitaryEquipment', 'IfcElectricMotor']);

export function gravarIfc(bib) {
  const linhas = [];
  let n = 0;
  const add = (s) => { linhas.push(`#${++n}=${s};`); return `#${n}`; };

  const origem = add('IFCCARTESIANPOINT((0.,0.,0.))');
  const eixoZ = add('IFCDIRECTION((0.,0.,1.))');
  const eixoX = add('IFCDIRECTION((1.,0.,0.))');
  const eixos = add(`IFCAXIS2PLACEMENT3D(${origem},${eixoZ},${eixoX})`);
  const ctx = add(`IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,1.E-05,${eixos},$)`);
  const corpo = add(`IFCGEOMETRICREPRESENTATIONSUBCONTEXT('Body','Model',*,*,*,*,${ctx},$,.MODEL_VIEW.,$)`);
  const metro = add('IFCSIUNIT(*,.LENGTHUNIT.,$,.METRE.)');
  const radiano = add('IFCSIUNIT(*,.PLANEANGLEUNIT.,$,.RADIAN.)');
  const unidades = add(`IFCUNITASSIGNMENT((${metro},${radiano}))`);
  const projeto = add(`IFCPROJECT('${guid()}',$,${txt(bib.nome)},$,$,$,$,(${ctx}),${unidades})`);
  const pos = (pai) => add(`IFCLOCALPLACEMENT(${pai || '$'},${eixos})`);
  const posTerreno = pos(), posEdificio = pos(posTerreno), posPavimento = pos(posEdificio);
  const terreno = add(`IFCSITE('${guid()}',$,'Terreno',$,$,${posTerreno},$,$,.ELEMENT.,$,$,$,$,$)`);
  const edificio = add(`IFCBUILDING('${guid()}',$,${txt('Edifício')},$,$,${posEdificio},$,$,.ELEMENT.,$,$,$)`);
  const pavimento = add(`IFCBUILDINGSTOREY('${guid()}',$,'Biblioteca',$,$,${posPavimento},$,$,.ELEMENT.,0.)`);
  add(`IFCRELAGGREGATES('${guid()}',$,$,$,${projeto},(${terreno}))`);
  add(`IFCRELAGGREGATES('${guid()}',$,$,$,${terreno},(${edificio}))`);
  add(`IFCRELAGGREGATES('${guid()}',$,$,$,${edificio},(${pavimento}))`);

  const elementos = [];
  for (const peca of bib.pecas) {
    const v = peca.vertices, f = peca.faces;
    const pts = [];
    for (let i = 0; i < v.length; i += 3) pts.push(`(${real(v[i])},${real(v[i + 1])},${real(v[i + 2])})`);
    const tris = [];
    for (let i = 0; i < f.length; i += 3) tris.push(`(${f[i] + 1},${f[i + 1] + 1},${f[i + 2] + 1})`);
    const lista3d = add(`IFCCARTESIANPOINTLIST3D((${pts.join(',')}))`);
    const malha = add(`IFCTRIANGULATEDFACESET(${lista3d},$,$,(${tris.join(',')}),$)`);
    const rep = add(`IFCSHAPEREPRESENTATION(${corpo},'Body','Tessellation',(${malha}))`);
    const forma = add(`IFCPRODUCTDEFINITIONSHAPE($,$,(${rep}))`);
    const posEl = pos(posPavimento);
    const classe = CLASSES_GRAVAVEIS.has(peca.classe) ? peca.classe : 'IfcBuildingElementProxy';
    const at = peca.propriedades['Atributos'] || {};
    const el = add(`${classe.toUpperCase()}('${guid()}',$,${txt(peca.nome)},${txt(at.Description)},${txt(at.ObjectType)},${posEl},${forma},${txt(at.Tag)},$)`);
    elementos.push(el);

    for (const [grupo, props] of Object.entries(peca.propriedades)) {
      const itens = [];
      for (const [k, x] of Object.entries(props)) {
        if (x === null || x === undefined || x === '') continue;
        if (grupo === 'Atributos' && ['Nome', 'Description', 'ObjectType', 'Tag', 'PredefinedType'].includes(k)) continue;
        const val = typeof x === 'boolean' ? `IFCBOOLEAN(.${x ? 'T' : 'F'}.)`
          : typeof x === 'number' ? (Number.isInteger(x) ? `IFCINTEGER(${x})` : `IFCREAL(${real(x)})`)
          : `IFCLABEL(${txt(String(x))})`;
        itens.push(add(`IFCPROPERTYSINGLEVALUE(${txt(k)},$,${val},$)`));
      }
      if (!itens.length) continue;
      const pset = add(`IFCPROPERTYSET('${guid()}',$,${txt(grupo)},$,(${itens.join(',')}))`);
      add(`IFCRELDEFINESBYPROPERTIES('${guid()}',$,$,$,(${el}),${pset})`);
    }

    // conectores de tubulação -> IfcDistributionPort aninhado ao elemento
    const portas = [];
    for (const c of peca.conectores) {
      const z = unit(c.direcao);
      const aux = Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      const x = unit(cross(aux, z));
      const p = add(`IFCCARTESIANPOINT((${c.origem.map(real).join(',')}))`);
      const dz = add(`IFCDIRECTION((${z.map(real).join(',')}))`);
      const dx = add(`IFCDIRECTION((${x.map(real).join(',')}))`);
      const ax = add(`IFCAXIS2PLACEMENT3D(${p},${dz},${dx})`);
      const pl = add(`IFCLOCALPLACEMENT(${posEl},${ax})`);
      const porta = add(`IFCDISTRIBUTIONPORT('${guid()}',$,${txt('Conector DN' + Math.round(c.diametro * 1000))},$,$,${pl},$,.SOURCEANDSINK.,.PIPE.,$)`);
      const d = add(`IFCPROPERTYSINGLEVALUE(${txt('Diâmetro (mm)')},$,IFCREAL(${real(c.diametro * 1000)}),$)`);
      const o = add(`IFCPROPERTYSINGLEVALUE('Origem',$,IFCLABEL(${txt(c.fonte)}),$)`);
      const ps = add(`IFCPROPERTYSET('${guid()}',$,'Conector',$,(${d},${o}))`);
      add(`IFCRELDEFINESBYPROPERTIES('${guid()}',$,$,$,(${porta}),${ps})`);
      portas.push(porta);
    }
    if (portas.length) add(`IFCRELNESTS('${guid()}',$,$,$,${el},(${portas.join(',')}))`);
  }
  if (elementos.length) add(`IFCRELCONTAINEDINSPATIALSTRUCTURE('${guid()}',$,$,$,(${elementos.join(',')}),${pavimento})`);

  const agora = new Date().toISOString().slice(0, 19);
  return [
    'ISO-10303-21;', 'HEADER;',
    "FILE_DESCRIPTION(('ViewDefinition [ReferenceView_V1.2]'),'2;1');",
    `FILE_NAME(${txt(bib.nome + '.ifc')},'${agora}',(''),(''),'Conversor BIM PipeSystem','Conversor BIM PipeSystem','');`,
    "FILE_SCHEMA(('IFC4'));", 'ENDSEC;', 'DATA;', ...linhas, 'ENDSEC;', 'END-ISO-10303-21;', '',
  ].join('\n');
}
