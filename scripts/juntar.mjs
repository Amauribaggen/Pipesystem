// Junta scripts e estilos no build para a visita fazer menos pedidos ao servidor (a Vercel conta cada pedido).
// Os arquivos de site/ continuam separados para editar; aqui eles viram:
//   portal.js       os scripts da página inicial e das áreas (21 pedidos -> 2)
//   pagina.js       os scripts comuns das fichas, sistemas, glossário etc.
//   ferramentas.js  as calculadoras e o Dimensionamento, carregados só quando preciso
//   portal.css      styles.css + tema-claro.css
// Roda depois de compactar e antes de pôr a versão nos endereços. Se algo não bater com o esperado, o build para.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const COMUNS = ['lightbox.js', 'glossario.js', 'idioma.js', 'cotacao.js'];
const paginas = dir => readdirSync(dir).flatMap(n => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? paginas(p) : n.endsWith('.html') ? [p] : [];
});

export function juntar(out) {
  const ler = f => readFileSync(join(out, f), 'utf8');
  const junta = (lista, destino) => writeFileSync(join(out, destino), lista.map(f => ler(f).trim()).join('\n;\n') + '\n');

  // calculadoras: script.js passa a pedir um arquivo só
  const s = ler('script.js'), lista = s.match(/\["agua\.js",[^\]]*\]/);
  if (!lista) throw new Error('juntar: lista TOOLS_JS não encontrada em script.js');
  junta(JSON.parse(lista[0]), 'ferramentas.js');
  writeFileSync(join(out, 'script.js'), s.replace(lista[0], '["ferramentas.js"]'));

  writeFileSync(join(out, 'portal.css'), ler('styles.css').trim() + '\n' + ler('tema-claro.css').trim() + '\n');
  junta(COMUNS, 'pagina.js');

  const CSS = /<link rel="stylesheet" href="\/?styles\.css">\s*<link rel="stylesheet" href="\/?tema-claro\.css">/;
  const BLOCO = /<script src="webtools\.js"><\/script>(?:\s*<script src="[a-z-]+\.js"><\/script>)*/;
  let portal = '', nPortal = 0, nPagina = 0, nCss = 0;
  for (const p of paginas(out)) {
    const h = readFileSync(p, 'utf8');
    let n = h;
    if (CSS.test(n)) { n = n.replace(CSS, '<link rel="stylesheet" href="/portal.css">'); nCss++; }
    const b = n.match(BLOCO);
    if (b) {
      const arqs = [...b[0].matchAll(/src="([^"]+)"/g)].map(x => x[1]).join(' ');
      if (portal && portal !== arqs) throw new Error(`juntar: ${p} usa outra lista de scripts`);
      portal = arqs; nPortal++;
      n = n.replace(b[0], '<script src="/portal.js"></script>');
    } else if (COMUNS.every(f => n.includes(`<script src="/${f}" defer></script>`))) {
      COMUNS.forEach((f, i) => { n = n.replace(new RegExp(`<script src="/${f.replace('.', '\\.')}" defer></script>\\n?`), i ? '' : '@@PAGINA@@'); });
      n = n.replace('@@PAGINA@@', '<script src="/pagina.js" defer></script>\n'); nPagina++;
    }
    if (n !== h) writeFileSync(p, n);
  }
  if (!nPortal || !nPagina || !nCss) throw new Error('juntar: nenhuma página encontrada para um dos grupos');
  junta(portal.split(' '), 'portal.js');
  return { nPortal, nPagina, nCss };
}
