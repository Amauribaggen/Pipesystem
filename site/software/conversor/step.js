// STEP / IGES / BREP: leitura com occt-import-js (motor Open CASCADE compilado para o navegador).
import { Biblioteca, Peca } from './modelo.js';

const CDN = 'https://cdn.jsdelivr.net/npm/occt-import-js@0.0.23/dist/';
let occtPronto = null;

function carregarScript(url) {
  return new Promise((ok, erro) => {
    const s = document.createElement('script');
    s.src = url;
    s.onload = ok;
    s.onerror = () => erro(new Error('Não foi possível carregar o leitor de STEP (sem internet?).'));
    document.head.appendChild(s);
  });
}

async function occt() {
  if (!occtPronto) {
    occtPronto = (async () => {
      if (typeof window === 'undefined') { // testes no Node
        const { createRequire } = await import('node:module');
        return createRequire(import.meta.url)('occt-import-js')();
      }
      if (!window.occtimportjs) await carregarScript(CDN + 'occt-import-js.js');
      return window.occtimportjs({ locateFile: (arquivo) => CDN + arquivo });
    })();
  }
  return occtPronto;
}

export async function lerStep(bytes, nome, formato, { qualidade = 'media' } = {}) {
  const o = await occt();
  const params = {
    linearUnit: 'meter',
    linearDeflectionType: 'bounding_box_ratio',
    linearDeflection: { baixa: 0.004, media: 0.0015, alta: 0.0005 }[qualidade] || 0.0015,
    angularDeflection: { baixa: 0.6, media: 0.3, alta: 0.15 }[qualidade] || 0.3,
  };
  const ler = { STEP: o.ReadStepFile, IGES: o.ReadIgesFile, BREP: o.ReadBrepFile }[formato];
  const r = ler.call(o, bytes, params);
  if (!r.success) throw new Error(`O arquivo ${formato} não pôde ser lido (arquivo corrompido ou versão não suportada).`);

  // nome de cada malha: o do próprio sólido ou o do nó da árvore do produto que o contém
  const nomeDoNo = new Map();
  const percorrer = (no) => {
    for (const i of no.meshes || []) if (no.name) nomeDoNo.set(i, no.name);
    for (const f of no.children || []) percorrer(f);
  };
  if (r.root) percorrer(r.root);

  const bib = new Biblioteca(nome, formato);
  r.meshes.forEach((malha, i) => {
    const pos = malha.attributes.position.array;
    const idx = malha.index?.array || Array.from({ length: pos.length / 3 }, (_, k) => k);
    let n = (malha.name || nomeDoNo.get(i) || '').trim();
    if (!n || /STEP translator|Open CASCADE/i.test(n)) n = `Sólido ${i + 1}`;
    if (idx.length) bib.pecas.push(new Peca(n, pos, idx, { Atributos: { Nome: n } }));
  });
  bib.avisos.push(`${formato} guarda geometria exata; aqui ela foi convertida em malha de triângulos.`);
  return bib;
}
