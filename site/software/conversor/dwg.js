// DWG: lido com LibreDWG (projeto GNU de código aberto, compilado para o navegador pelo @mlightcad/libredwg-web).
// O DWG é traduzido para DXF dentro do navegador e segue pelo leitor de DXF (blocos, 3DFACE, MESH, POLYFACE, atributos).
import { lerDxf } from './dxf.js';

const CDN = 'https://cdn.jsdelivr.net/npm/@mlightcad/libredwg-web@0.9.10/wasm';
let pronto = null;

async function libredwg() {
  pronto ??= (async () => {
    const { LibreDwg } = await import('@mlightcad/libredwg-web');
    if (typeof window === 'undefined') { // testes no Node
      const { fileURLToPath } = await import('node:url');
      return LibreDwg.create(fileURLToPath(new URL('../node_modules/@mlightcad/libredwg-web/wasm', import.meta.url)));
    }
    return LibreDwg.create(CDN);
  })();
  return pronto;
}

export async function lerDwg(bytes, nome, opcoes = {}) {
  const lib = await libredwg();
  const versao = new TextDecoder().decode(bytes.subarray(0, 6));
  let dxf;
  try {
    dxf = lib.dwg_write_dxf(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  } catch (erro) {
    throw new Error(`o DWG (${versao}) não pôde ser lido: ${erro.message || erro}`);
  }
  if (!dxf || !dxf.length) throw new Error(`o DWG (${versao}) não pôde ser lido (arquivo corrompido ou versão não suportada).`);
  const bib = lerDxf(dxf, nome, opcoes);
  bib.formatoOrigem = 'DWG';
  if (!bib.pecas.length) {
    const acis = bib.avisos.some((a) => /3DSOLID \(\d+\)|REGION \(\d+\)|BODY \(\d+\)|SURFACE \(\d+\)/.test(a));
    throw new Error(acis
      ? 'este DWG usa sólidos ACIS (3DSOLID), um formato fechado que ainda não é lido. Peça ao fabricante a versão STEP ou IFC, que quase todos oferecem.'
      : 'este DWG não tem peças 3D (parece ser um desenho 2D).');
  }
  bib.avisos.push('DWG lido com LibreDWG (código aberto). Desenhos muito recentes ou com objetos especiais podem ter partes ignoradas: confira a prévia.');
  return bib;
}
