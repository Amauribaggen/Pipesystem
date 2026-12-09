// Conversor de bibliotecas BIM/CAD que roda inteiro no navegador: os arquivos não saem do computador.
import { Biblioteca, Peca, Conector } from './modelo.js';
import { completar } from './deteccao.js';
import { agrupar } from './agrupamento.js';
import { lerIfc, gravarIfc } from './ifc.js';
import { lerStep } from './step.js';
import { lerMalha, gravarObj, gravarStl, gravarPly, gravarGlb } from './malhas.js';
import { lerDxf, gravarDxf } from './dxf.js';
import { lerDwg } from './dwg.js';
import { gravarStep } from './step_gravar.js';
import { gravarDae } from './dae.js';

export { Biblioteca, Peca, Conector };

export const ENTRADA = ['ifc', 'step', 'stp', 'iges', 'igs', 'brep', 'dwg', 'dxf', 'dae', 'obj', 'stl', 'glb', 'gltf', 'ply', 'json'];
export const ACEITOS = [...ENTRADA, 'zip']; // .zip: biblioteca inteira do fabricante
// formatos fechados que aparecem em bibliotecas de fabricante: o caminho que funciona para cada um
const FECHADOS = {
  rfa: 'use o conector do Revit (Exportar famílias)',
  skp: 'use a extensão do SketchUp (Exportar para pacote neutro)',
  x_t: 'Parasolid ainda não é lido; use o STEP do fabricante',
  x_b: 'Parasolid ainda não é lido; use o STEP do fabricante',
  sat: 'ACIS ainda não é lido; use o STEP do fabricante',
};

export const SAIDA = [
  { id: 'json', titulo: 'Pacote neutro', detalhe: 'Revit e SketchUp, pelos conectores gratuitos', ext: 'json' },
  { id: 'ifc', titulo: 'IFC 4', detalhe: 'Revit, ArchiCAD, Tekla, SketchUp Pro, Vectorworks...', ext: 'ifc' },
  { id: 'step', titulo: 'STEP (AP214)', detalhe: 'SolidWorks, Inventor, Fusion, CATIA, NX, Creo, FreeCAD...', ext: 'step' },
  { id: 'dxf', titulo: 'DXF com blocos', detalhe: 'AutoCAD, BricsCAD, ZWCAD (salve como DWG)...', ext: 'dxf' },
  { id: 'dae', titulo: 'DAE (Collada)', detalhe: 'SketchUp (todas as versões), Blender, 3ds Max...', ext: 'dae' },
  { id: 'obj', titulo: 'OBJ', detalhe: 'Rhino, Blender, 3ds Max, Cinema 4D...', ext: 'obj' },
  { id: 'stl', titulo: 'STL', detalhe: 'impressão 3D', ext: 'stl' },
  { id: 'glb', titulo: 'glTF/GLB', detalhe: 'visualização web, Twinmotion, Unreal...', ext: 'glb' },
  { id: 'ply', titulo: 'PLY', detalhe: 'malha simples', ext: 'ply' },
];

const GENERICO = /^(Sólido \d+|.*STEP translator.*)$/i;

/** Lê um único arquivo, sem detectar conectores nem agrupar (isso é feito no final, para a biblioteca toda). */
async function lerBruto(bytes, nomeArquivo, opcoes) {
  const ext = nomeArquivo.split('.').pop().toLowerCase();
  const nome = nomeArquivo.replace(/\.[^.]+$/, '');
  let bib;
  if (ext === 'ifc') bib = await lerIfc(bytes, nome);
  else if (['step', 'stp'].includes(ext)) bib = await lerStep(bytes, nome, 'STEP', opcoes);
  else if (['iges', 'igs'].includes(ext)) bib = await lerStep(bytes, nome, 'IGES', opcoes);
  else if (ext === 'brep') bib = await lerStep(bytes, nome, 'BREP', opcoes);
  else if (['obj', 'stl', 'ply', 'glb', 'gltf', 'dae'].includes(ext)) bib = await lerMalha(bytes, nome, ext, opcoes);
  else if (ext === 'dxf') bib = lerDxf(bytes, nome, opcoes);
  else if (ext === 'dwg') bib = await lerDwg(bytes, nome, opcoes);
  else if (ext === 'json') bib = lerPacote(bytes, nome);
  else throw new Error(`Formato .${ext} ainda não suportado. Aceitos: ${ENTRADA.join(', ')}`);
  // arquivo de uma peça só, sem nome de produto: a peça recebe o nome do arquivo (ex.: "Te 90 DN25.step")
  if (bib.pecas.length === 1 && GENERICO.test(bib.pecas[0].nome)) {
    bib.pecas[0].nome = nome;
    bib.pecas[0].propriedades['Atributos'] = { ...(bib.pecas[0].propriedades['Atributos'] || {}), Nome: nome };
  }
  return bib;
}

// Classe IFC deduzida pelo nome, para formatos que não informam o tipo da peça (STEP, OBJ, DXF...)
const PELO_NOME = [
  [/\b(valvula|registro|torneira|globo|gaveta|retencao|borboleta)\b/, 'IfcValve'],
  [/\b(bomba|motobomba|pressurizador)\b/, 'IfcPump'],
  [/\b(hidrometro|medidor|manometro|termometro)\b/, 'IfcFlowMeter'],
  [/\b(sprinkler|chuveiro automatico)\b/, 'IfcFireSuppressionTerminal'],
  [/\b(te|joelho|curva|cotovelo|luva|niple|bucha|reducao|tampao|cap|uniao|cruzeta|adaptador|conexao|flange)\b/, 'IfcPipeFitting'],
  [/\b(tubo|cano)\b/, 'IfcPipeSegment'],
];

function classificarPeloNome(bib) {
  for (const p of bib.pecas) {
    if (p.classe !== 'IfcBuildingElementProxy') continue;
    const n = p.nome.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const achou = PELO_NOME.find(([re]) => re.test(n));
    if (achou) p.classe = achou[1];
  }
}

function finalizar(bib, opcoes) {
  if (!bib.pecas.length) throw new Error('Nenhuma geometria 3D foi encontrada.');
  if (opcoes.propriedades) aplicarPropriedades(bib, opcoes.propriedades);
  classificarPeloNome(bib);
  const n = completar(bib.pecas);
  if (n) bib.avisos.push(`Conectores de tubulação detectados pela geometria em ${n} peça(s). Confira as setas na prévia.`);
  bib.familias = agrupar(bib.pecas);
  return bib;
}

/** Lê um arquivo (bytes) e devolve a Biblioteca neutra, com conectores e famílias de tamanhos. */
export async function ler(bytes, nomeArquivo, opcoes = {}) {
  if (nomeArquivo.toLowerCase().endsWith('.zip')) return lerVarios([{ nome: nomeArquivo, bytes }], opcoes);
  return finalizar(await lerBruto(bytes, nomeArquivo, opcoes), opcoes);
}

/**
 * Lê vários arquivos de uma vez (ou .zip com a biblioteca inteira do fabricante) e junta tudo numa
 * Biblioteca só. arquivos: [{ nome, bytes }]. progresso(texto) informa o andamento.
 */
export async function lerVarios(arquivos, opcoes = {}, progresso = () => {}) {
  const lista = [], fechados = new Map();
  let nomeGeral = null;
  for (const a of arquivos) {
    if (!a.nome.toLowerCase().endsWith('.zip')) { lista.push(a); continue; }
    nomeGeral ??= a.nome.replace(/\.zip$/i, '');
    progresso(`Abrindo ${a.nome}…`);
    const JSZip = (await import('jszip')).default;
    const zip = await JSZip.loadAsync(a.bytes);
    for (const [caminho, entrada] of Object.entries(zip.files)) {
      const nome = caminho.split('/').pop();
      if (entrada.dir || !nome || nome.startsWith('.') || caminho.startsWith('__MACOSX')) continue;
      if (/\.propriedades\.json$/i.test(nome)) { opcoes = { ...opcoes, propriedades: await entrada.async('string') }; continue; }
      const ext = nome.split('.').pop().toLowerCase();
      if (ENTRADA.includes(ext)) lista.push({ nome, bytes: await entrada.async('uint8array') });
      else if (FECHADOS[ext]) fechados.set(ext, (fechados.get(ext) || 0) + 1);
    }
  }
  const avisosFechados = [...fechados].map(([ext, n]) => `${n} arquivo(s) .${ext} no .zip não foram lidos: ${FECHADOS[ext]}`);
  if (!lista.length) throw new Error(avisosFechados.length ? avisosFechados.join(' ') : 'Nenhum arquivo de formato aceito foi encontrado.');
  if (lista.length === 1 && !nomeGeral) return finalizar(await lerBruto(lista[0].bytes, lista[0].nome, opcoes), opcoes);

  const bib = new Biblioteca(nomeGeral || 'biblioteca', '');
  const formatos = new Set();
  let lidos = 0;
  for (const [i, a] of lista.entries()) {
    progresso(`Lendo ${i + 1} de ${lista.length}: ${a.nome}`);
    try {
      const b = await lerBruto(a.bytes, a.nome, opcoes);
      bib.pecas.push(...b.pecas);
      formatos.add(b.formatoOrigem);
      for (const aviso of b.avisos) if (!bib.avisos.includes(aviso)) bib.avisos.push(aviso);
      lidos++;
    } catch (erro) {
      bib.avisos.push(`${a.nome}: não foi lido (${erro.message})`);
    }
    await new Promise((r) => setTimeout(r, 0)); // deixa a tela atualizar
  }
  bib.formatoOrigem = [...formatos].join(', ');
  if (lista.length > 1) bib.avisos.unshift(`${lidos} de ${lista.length} arquivos lidos.`);
  bib.avisos.push(...avisosFechados);
  progresso('Procurando conectores e famílias de tamanhos…');
  return finalizar(bib, opcoes);
}

/** Converte para o formato de destino. Devolve { nome, dados } (dados: string ou Uint8Array). */
export function converter(bib, formato, base = bib.nome) {
  const s = SAIDA.find((x) => x.id === formato);
  if (!s) throw new Error(`Formato de destino '${formato}' não suportado.`);
  const dados = {
    ifc: gravarIfc, dxf: gravarDxf, step: gravarStep, dae: gravarDae, obj: gravarObj, stl: gravarStl, glb: gravarGlb, ply: gravarPly, json: gravarPacote,
  }[formato](bib);
  return { nome: `${base}.${s.ext}`, dados };
}

/** Propriedades de todas as peças (vai junto no .zip, porque OBJ/STL/PLY não guardam esses dados). */
export function propriedadesJson(bib) {
  return JSON.stringify({
    nome: bib.nome,
    pecas: bib.pecas.map((p) => ({ nome: p.nome, classe: p.classe, propriedades: p.propriedades, conectores: p.conectores.map((c) => c.comoDict()) })),
  }, null, 2);
}

/** Pacote neutro: o que o conector do Revit lê para montar as famílias nativas. */
export function gravarPacote(bib) {
  const r6 = (x) => Math.round(x * 1e6) / 1e6;
  return JSON.stringify({
    formato: 'pacote-neutro-bim',
    versao: 1,
    unidade: 'm',
    nome: bib.nome,
    formato_origem: bib.formatoOrigem,
    familias: bib.familias,
    pecas: bib.pecas.map((p) => {
      const v = [];
      for (let k = 0; k < p.vertices.length; k += 3) v.push([r6(p.vertices[k]), r6(p.vertices[k + 1]), r6(p.vertices[k + 2])]);
      const f = [];
      for (let k = 0; k < p.faces.length; k += 3) f.push([p.faces[k], p.faces[k + 1], p.faces[k + 2]]);
      return { nome: p.nome, classe: p.classe, propriedades: p.propriedades, conectores: p.conectores.map((c) => c.comoDict()), vertices: v, faces: f };
    }),
  });
}

function lerPacote(bytes, nome) {
  const d = JSON.parse(new TextDecoder().decode(bytes));
  if (d.formato !== 'pacote-neutro-bim') throw new Error('O .json não é um pacote neutro do Conversor BIM.');
  const bib = new Biblioteca(d.nome || nome, 'Pacote neutro');
  for (const p of d.pecas) {
    bib.pecas.push(new Peca(p.nome, p.vertices.flat(), p.faces.flat(), p.propriedades || {}, p.classe || 'IfcBuildingElementProxy',
      (p.conectores || []).map((c) => new Conector(c.origem, c.direcao, c.diametro, c.fonte))));
  }
  return bib;
}

/** Recupera propriedades e conectores de um propriedades.json gerado por esta plataforma. */
function aplicarPropriedades(bib, texto) {
  const d = JSON.parse(texto), porNome = new Map((d.pecas || []).map((p) => [p.nome, p]));
  for (const p of bib.pecas) {
    const x = porNome.get(p.nome);
    if (!x) continue;
    p.propriedades = x.propriedades || p.propriedades;
    p.classe = x.classe || p.classe;
    if (x.conectores?.length) p.conectores = x.conectores.map((c) => new Conector(c.origem, c.direcao, c.diametro, c.fonte));
  }
}
