// Conversor de bibliotecas BIM/CAD que roda inteiro no navegador: os arquivos não saem do computador.
import { Biblioteca, Peca, Conector } from './modelo.js';
import { completar } from './deteccao.js';
import { agrupar } from './agrupamento.js';
import { lerIfc, gravarIfc } from './ifc.js';
import { lerStep } from './step.js';
import { lerMalha, gravarObj, gravarStl, gravarPly, gravarGlb } from './malhas.js';
import { lerDxf, gravarDxf } from './dxf.js';

export { Biblioteca, Peca, Conector };

export const ENTRADA = ['ifc', 'step', 'stp', 'iges', 'igs', 'brep', 'dxf', 'obj', 'stl', 'glb', 'gltf', 'ply', 'json'];

export const SAIDA = [
  { id: 'ifc', titulo: 'IFC 4', detalhe: 'Revit, ArchiCAD, Tekla, BricsCAD, Vectorworks...', ext: 'ifc' },
  { id: 'dxf', titulo: 'DXF com blocos', detalhe: 'AutoCAD, BricsCAD, ZWCAD, QCAD...', ext: 'dxf' },
  { id: 'obj', titulo: 'OBJ', detalhe: 'SketchUp, Blender, 3ds Max, Rhino...', ext: 'obj' },
  { id: 'stl', titulo: 'STL', detalhe: 'impressão 3D, SolidWorks, Inventor...', ext: 'stl' },
  { id: 'glb', titulo: 'glTF/GLB', detalhe: 'visualização web, Twinmotion, Unreal...', ext: 'glb' },
  { id: 'ply', titulo: 'PLY', detalhe: 'malha simples', ext: 'ply' },
  { id: 'json', titulo: 'Pacote neutro', detalhe: 'para o conector gratuito do Revit', ext: 'json' },
];

/** Lê um arquivo (bytes) e devolve a Biblioteca neutra, com conectores e famílias de tamanhos. */
export async function ler(bytes, nomeArquivo, opcoes = {}) {
  const ext = nomeArquivo.split('.').pop().toLowerCase();
  const nome = nomeArquivo.replace(/\.[^.]+$/, '');
  let bib;
  if (ext === 'ifc') bib = await lerIfc(bytes, nome);
  else if (['step', 'stp'].includes(ext)) bib = await lerStep(bytes, nome, 'STEP', opcoes);
  else if (['iges', 'igs'].includes(ext)) bib = await lerStep(bytes, nome, 'IGES', opcoes);
  else if (ext === 'brep') bib = await lerStep(bytes, nome, 'BREP', opcoes);
  else if (['obj', 'stl', 'ply', 'glb', 'gltf'].includes(ext)) bib = await lerMalha(bytes, nome, ext, opcoes);
  else if (ext === 'dxf') bib = lerDxf(bytes, nome, opcoes);
  else if (ext === 'json') bib = lerPacote(bytes, nome);
  else throw new Error(`Formato .${ext} ainda não suportado. Aceitos: ${ENTRADA.join(', ')}`);
  if (!bib.pecas.length) throw new Error('Nenhuma geometria 3D foi encontrada no arquivo.');
  if (opcoes.propriedades) aplicarPropriedades(bib, opcoes.propriedades);
  const n = completar(bib.pecas);
  if (n) bib.avisos.push(`Conectores de tubulação detectados pela geometria em ${n} peça(s). Confira as setas na prévia.`);
  bib.familias = agrupar(bib.pecas);
  return bib;
}

/** Converte para o formato de destino. Devolve { nome, dados } (dados: string ou Uint8Array). */
export function converter(bib, formato, base = bib.nome) {
  const s = SAIDA.find((x) => x.id === formato);
  if (!s) throw new Error(`Formato de destino '${formato}' não suportado.`);
  const dados = {
    ifc: gravarIfc, dxf: gravarDxf, obj: gravarObj, stl: gravarStl, glb: gravarGlb, ply: gravarPly, json: gravarPacote,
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
