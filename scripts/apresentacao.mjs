// Folder de apresentação do portal (para patrocinadores e divulgação): /apresentacao
// Conta os números direto dos dados do site, monta o folder em HTML (estudos/apresentacao/folder.html),
// imprime o PDF com o Chrome sem janela (site/apresentacao/PipeSystem-apresentacao.pdf, 9 páginas A4, com capturas do site)
// e grava a página de download (site/apresentacao.html), fora do Google (noindex e fora do sitemap).
// Uso: node scripts/apresentacao.mjs   (depois: npm run build e publicar)
// Revisão a cada 20 dias pela tarefa agendada "pipesystem-folder-apresentacao".
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import { loadData } from './pages.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'site');
const D = loadData(src);
const trecho = (arq, ini, fim, nome) => {
  const s = readFileSync(join(src, arq), 'utf8'), i = s.indexOf(ini);
  return vm.runInNewContext(s.slice(i, s.indexOf(fim, i) + fim.length) + ';' + nome);
};
const json = f => JSON.parse(readFileSync(join(src, f), 'utf8'));

// ---------- números (mesma conta do script.js da página inicial) ----------
const CALCS = trecho('calcfichas.js', 'const CALCS', '\n];', 'CALCS');
const GUIAS = trecho('guias.js', 'const GUIAS', '\n];', 'GUIAS');
const VIDEOS = trecho('guias.js', 'const VIDEOS', '\n};', 'VIDEOS');
const logos = readFileSync(join(src, 'logos.js'), 'utf8');
const PAIS_FAB = vm.runInNewContext('(' + logos.match(/const PAIS_FAB = (\{.*?\});/)[1] + ')');
const N = {
  fichas: D.CATALOG.length,
  fabricantes: new Set(Object.values(D.MANUFACTURERS).flat().map(f => f[0].replace(/ \(.*/, ''))).size,
  paises: new Set(Object.values(PAIS_FAB)).size,
  sistemas: D.SYSTEMS.length,
  calculadoras: CALCS.length,
  areasCalc: new Set(CALCS.map(c => c[2])).size,
  guias: GUIAS.length,
  videos: Object.keys(VIDEOS).length,
  normas: new Set(D.NORM_GROUPS.flatMap(g => g.normas.map(n => n.code))).size,
  glossario: D.GLOSSARIO.length,
  comparativos: D.CMPS.length,
  bim: D.BIM_LIBS.length,
  ferramentas: D.WEB_TOOLS.length,
  noticias: json('noticias.json').itens.length,
  vagas: json('vagas.json').itens.length,
  cursos: json('cursos.json').itens.length,
};
const cat = c => D.CATALOG.filter(m => m.cat === c).length;
const hoje = new Date();
const DATA = hoje.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
const MES = hoje.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' });
const f = n => n.toLocaleString('pt-BR');

// Logomarca do site (a mesma do cabeçalho), com o texto na cor do fundo
const logo = (txt, sub = '#f2a03d') => `<svg viewBox="0 0 300 86" aria-label="PipeSystem"><path d="M26 6c9 12 16 21 16 30a16 16 0 0 1-32 0c0-9 7-18 16-30z" fill="#1fb6c9"/><path d="M16 38c4 3 8 3 10 0s6-3 10 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><text x="56" y="40" textLength="230" lengthAdjust="spacingAndGlyphs" font-family="Montserrat, 'Arial Black', sans-serif" font-weight="800" font-size="28" fill="${txt}">PIPESYSTEM</text><rect x="56" y="50" width="236" height="6" rx="3" fill="#1fb6c9"/><rect x="128" y="47" width="6" height="12" rx="1.5" fill="#0a2240" stroke="#7ee7f2" stroke-width="1.5"/><rect x="212" y="47" width="6" height="12" rx="1.5" fill="#0a2240" stroke="#7ee7f2" stroke-width="1.5"/><path d="M286 46l8 7-8 7" fill="none" stroke="#f2a03d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><text x="57" y="80" textLength="235" lengthAdjust="spacing" font-family="Montserrat, Arial, sans-serif" font-weight="500" font-size="14" fill="${sub}">conduzindo soluções</text></svg>`;

const fontes = pathToFileURL(join(src, 'fonts')).href;

// Capturas das páginas do próprio site (estudos/apresentacao/capturas, fora do git).
// Refeitas com "node scripts/apresentacao.mjs --capturas" (do site no ar) ou quando faltar alguma.
const CAPTURAS = { cotacoes: '/cotacoes', ficha: '/materiais/valvulas', sistema: '/sistemas/incendio', dimensionamento: '/dimensionamento',
  bim: '/bim-cad', guias: '/guias-praticos', ebook: '/ebook', estatisticas: '/estatisticas', importacoes: '/importacoes',
  compras: '/compras-publicas', quimica: '/resistencia-quimica', noticias: '/noticias', feiras: '/feiras', anuncie: '/anuncie', assinaturas: '/assinaturas' };
const dirCap = join(root, 'estudos', 'apresentacao', 'capturas');
mkdirSync(dirCap, { recursive: true });
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (!chrome) throw new Error('Chrome ou Edge não encontrado');
const refazer = process.argv.includes('--capturas');
for (const [n, url] of Object.entries(CAPTURAS)) {
  const arq = join(dirCap, n + '.png');
  // quimica: a página abre em branco no Chrome sem janela; captura feita à mão no navegador (1280 × 800)
  if ((!refazer || n === 'quimica') && existsSync(arq)) continue;
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1280,800', '--virtual-time-budget=8000',
    `--screenshot=${arq}`, 'https://www.pipesystem.com.br' + url], { stdio: 'ignore', timeout: 90000 });
}
// JPEG leve para o PDF (o Chrome guardaria PNG e WebP sem compressão): capturas cortadas em 16:9 no topo
const dirJpg = join(dirCap, 'jpg');
mkdirSync(dirJpg, { recursive: true });
const IMGS = ['materiais/ia-esfera-tripartida-explodida.webp', 'sistemas/ia-coletores-pex.webp', 'sistemas/ia-sprinkler-vga.webp', 'sistemas/ia-hidrante-abrigo.webp', 'sistemas/ia-central-agua-quente.webp', 'sistemas/ia-casa-bombas-incendio.webp', 'sistemas/ia-sala-compressores.webp', 'ebook/capa.jpg', 'divulgacao/pro-banner-4-telas.jpg'];
const jobs = [...Object.keys(CAPTURAS).map(n => [join(dirCap, n + '.png'), join(dirJpg, n + '.jpg'), 1100, 1]),
  ...IMGS.map(p => [join(src, 'img', p), join(dirJpg, p.replace(/[\/]/g, '-').replace(/\.\w+$/, '.jpg')), 900, 0])];
execFileSync('python', ['-I', '-c', `
import json, sys
from PIL import Image
for a, b, w, corta in json.loads(sys.argv[1]):
    im = Image.open(a).convert('RGB')
    if corta: im = im.crop((0, 0, im.width, round(im.width * 9 / 16)))
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(b, 'JPEG', quality=80, optimize=True)
`, JSON.stringify(jobs)], { stdio: 'inherit' });
const cap = n => pathToFileURL(join(dirJpg, n + '.jpg')).href;
const img = p => pathToFileURL(join(dirJpg, p.replace(/[\/]/g, '-').replace(/\.\w+$/, '.jpg'))).href;

const rodape = (n) => `<footer class="rod"><span>PipeSystem · Apresentação do portal · atualizada em ${DATA}</span><span>${n} / ${TOTAL}</span></footer>`;
const TOTAL = 9;
const card = (t, d, extra = '') => `<div class="card"${extra}><h3>${t}</h3><p>${d}</p></div>`;
const tela = (n, leg) => `<figure class="tela"><img src="${cap(n)}" alt=""><figcaption>${leg}</figcaption></figure>`;
const topo = (eyebrow, h2, lead = '') => `<div class="barra"></div><span class="eyebrow">${eyebrow}</span><h2>${h2}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}`;

// números extras (Guias práticos, Literatura, setor)
const stub = { document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} }, window: { addEventListener() {} }, addEventListener() {}, console };
const avalia = (arq, expr) => vm.runInNewContext(readFileSync(join(src, arq), 'utf8') + ';' + expr, { ...stub });
const scr = readFileSync(join(src, 'script.js'), 'utf8');
const lista = n => vm.runInNewContext(scr.slice(scr.indexOf('const ' + n + ' ='), scr.indexOf('\n];', scr.indexOf('const ' + n + ' =')) + 3) + ';' + n);
const gs = readFileSync(join(src, 'guias.js'), 'utf8');
const home = readFileSync(join(src, 'index.html'), 'utf8');
Object.assign(N, {
  detalhes: avalia('detalhes.js', 'DETALHES.length'),
  precos: avalia('precos.js', 'PRECOS.itens.length'),
  quimica: avalia('resquimica.js', 'RQ_FLUIDOS.length'),
  rqMateriais: avalia('resquimica.js', 'Object.keys(RQ_MATERIAIS).length'),
  patologias: trecho('guias.js', 'const PATS', '\n];', 'PATS').length,
  checklists: vm.runInNewContext(gs.slice(gs.indexOf('const CHECK_ENTREGA'), gs.indexOf('(() => {', gs.indexOf('const CHECKS'))) + ';CHECKS').length,
  artigos: lista('ARTICLES').length, revistas: lista('MAGAZINES').length, livros: lista('LIVROS').length,
  feiras: (home.match(/<article class="fair">/g) || []).length,
  entidades: (home.match(/<li id="ent-/g) || []).length,
});
const areas = [...new Set(CALCS.map(c => c[2]))];

const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>PipeSystem — Apresentação do portal (${DATA})</title>
<style>
@font-face { font-family: Inter; src: url('${fontes}/inter-latin.woff2') format('woff2'); font-weight: 100 900; }
@font-face { font-family: Montserrat; src: url('${fontes}/montserrat-logo.woff2') format('woff2'); font-weight: 100 900; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --ink: #0b1220; --graphite: #3a4556; --muted: #5f6b7a; --line: #e4e7ec; --bg: #f6f7f9; --teal: #1fb6c9; --teal-d: #0e7f8f; --teal-l: #8ff0f8; --accent: #f2a03d; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: Inter, system-ui, sans-serif; color: var(--graphite); font-size: 10.5pt; line-height: 1.5; }
.pg { width: 210mm; height: 297mm; padding: 16mm 18mm 16mm; position: relative; overflow: hidden; page-break-after: always; background: #fff; }
.pg:last-child { page-break-after: auto; }
h1, h2, h3 { font-weight: 800; color: var(--ink); letter-spacing: -.03em; line-height: 1.08; }
h2 { font-size: 22pt; margin-bottom: 3mm; }
h3 { font-size: 11pt; letter-spacing: -.01em; margin-bottom: 1.2mm; }
.eyebrow { font-size: 7.5pt; letter-spacing: .18em; font-weight: 700; text-transform: uppercase; color: var(--teal-d); margin-bottom: 2.5mm; display: block; }
.lead { font-size: 11pt; color: var(--graphite); max-width: 165mm; margin-bottom: 5mm; }
b, strong { color: var(--ink); }
.rod { position: absolute; left: 18mm; right: 18mm; bottom: 9mm; display: flex; justify-content: space-between; font-size: 7.5pt; color: var(--muted); border-top: 1px solid var(--line); padding-top: 2.5mm; }
.barra { position: absolute; top: 0; left: 0; right: 0; height: 3mm; background: var(--teal); }
/* capa */
.capa { background: var(--ink); color: #c9d3df; padding: 20mm 20mm; }
.capa .logo svg { width: 88mm; }
.capa h1 { color: #fff; font-size: 34pt; margin: 16mm 0 5mm; max-width: 165mm; }
.capa h1 em { font-style: normal; color: var(--teal-l); }
.capa .sub { font-size: 12.5pt; max-width: 160mm; color: #c9d3df; }
.pilares { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; margin-top: 7mm; }
.pilares div { border: 1px solid #2b3a52; border-radius: 2.5mm; padding: 3mm; font-size: 8.6pt; line-height: 1.35; color: #c9d3df; }
.pilares b { display: block; color: #fff; font-size: 9.6pt; margin-bottom: .8mm; }
.pilares .dest { border-color: var(--accent); }
.pilares .dest b { color: var(--accent); }
.fotos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; margin-top: 7mm; }
.fotos4 { grid-template-columns: repeat(4, 1fr); }
.fotos img { width: 100%; height: 36mm; object-fit: cover; border-radius: 2.5mm; display: block; }
.capa .nums { position: absolute; left: 20mm; right: 20mm; bottom: 36mm; display: grid; grid-template-columns: repeat(4, 1fr); gap: 5mm; }
.capa .nums div { border-top: 2px solid var(--teal); padding-top: 2.5mm; }
.capa .nums strong { display: block; color: #fff; font-size: 24pt; font-weight: 800; letter-spacing: -.03em; line-height: 1; }
.capa .nums span { font-size: 8.6pt; color: #aab6c4; }
.capa .pe { position: absolute; left: 20mm; right: 20mm; bottom: 14mm; display: flex; justify-content: space-between; align-items: flex-end; font-size: 9pt; color: #aab6c4; }
.capa .pe b { color: #fff; font-size: 13pt; }
.capa .credito { position: absolute; right: 20mm; bottom: 8mm; font-size: 6.5pt; color: #6f7d8f; }
/* grades */
.grid { display: grid; gap: 3.5mm; }
.g2 { grid-template-columns: 1fr 1fr; } .g3 { grid-template-columns: repeat(3, 1fr); } .g4 { grid-template-columns: repeat(4, 1fr); }
.card { background: var(--bg); border: 1px solid var(--line); border-radius: 3mm; padding: 3.5mm 4mm; }
.card p { font-size: 8.9pt; line-height: 1.42; }
.card .para { display: block; font-size: 7.8pt; color: var(--teal-d); font-weight: 600; margin-top: 1.2mm; }
.num { background: #fff; border: 1px solid var(--line); border-top: 2px solid var(--teal); border-radius: 2mm; padding: 2.6mm 3.2mm; }
.num strong { display: block; font-size: 17pt; font-weight: 800; letter-spacing: -.03em; line-height: 1.05; color: var(--ink); }
.num span { font-size: 8pt; color: var(--muted); line-height: 1.28; display: block; }
.tags { display: flex; flex-wrap: wrap; gap: 1.8mm; margin: 1.5mm 0 5mm; }
.tags span { font-size: 8.4pt; background: #e6f6f8; color: #0b5560; border-radius: 99px; padding: .9mm 2.8mm; }
.tags.mini span { font-size: 7.6pt; padding: .6mm 2.2mm; }
ul.check { list-style: none; } ul.check li { padding-left: 6mm; position: relative; margin-bottom: 2mm; font-size: 9.6pt; }
ul.check li::before { content: ""; position: absolute; left: 0; top: 1.5mm; width: 2.6mm; height: 2.6mm; border-radius: 50%; background: var(--teal); }
.escuro { background: var(--ink); color: #c9d3df; border-radius: 3mm; padding: 5.5mm 6.5mm; }
.escuro h3 { color: #fff; } .escuro b { color: #fff; }
.escuro .eyebrow { color: var(--teal-l); }
.plano { border: 1px solid var(--line); border-radius: 3mm; padding: 3.5mm 4mm; background: #fff; }
.plano .tit { margin-bottom: 1.2mm; }
.plano .tit small { display: block; margin-bottom: 1mm; font-size: 7pt; font-weight: 700; color: var(--teal-d); text-transform: uppercase; letter-spacing: .1em; }
.plano p { font-size: 8.9pt; line-height: 1.4; }
.plano.dest { border: 2px solid var(--teal); }
.sec { margin-top: 5mm; }
.tela { margin: 0; }
.tela img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; object-position: top; border-radius: 2.5mm; border: 1px solid var(--line); display: block; box-shadow: 0 6px 18px -10px rgba(11,18,32,.35); }
.tela figcaption { font-size: 7.4pt; color: var(--muted); margin-top: 1.2mm; }
.lado { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; align-items: start; }
.lado.l3 { grid-template-columns: 1.15fr 1fr; }
.foto { width: 100%; border-radius: 2.5mm; border: 1px solid var(--line); display: block; }
.passos > div { border-top: 2px solid var(--teal); padding-top: 2.2mm; }
.passos b { display: block; font-size: 16pt; font-weight: 800; color: var(--teal-d); line-height: 1; margin-bottom: 1.2mm; }
.passos p { font-size: 8.8pt; line-height: 1.4; }
.contato { display: grid; grid-template-columns: 1fr auto; gap: 6mm; align-items: center; }
.contato .logo svg { width: 60mm; }
.cotac { border: 2px solid var(--teal); border-radius: 3mm; padding: 4.5mm 5mm; display: grid; grid-template-columns: 1fr 1.25fr; gap: 5mm; align-items: center; }
.destaque { display: grid; grid-template-columns: 1.05fr 1fr; gap: 6mm; align-items: center; }
</style></head><body>

<section class="pg capa">
  <div class="logo">${logo('#fff')}</div>
  <h1>O portal brasileiro da <em>hidráulica</em> e da condução de fluidos</h1>
  <p class="sub">Informação técnica, ferramentas de cálculo, consultoria, pesquisa de mercado e intermediação de negócios num só lugar, para quem projeta, instala, compra e vende tubos, conexões, válvulas e equipamentos.</p>
  <div class="pilares">
    <div><b>Informação técnica</b>Catálogo, sistemas, normas, guias e notícias</div>
    <div><b>Ferramentas</b>Calculadoras, Dimensionamento Inteligente, BIM/CAD e app Pro</div>
    <div class="dest"><b>Consultoria e Pesquisa de Mercado</b>Consultor on-line e estudos por nicho e região</div>
    <div><b>Intermediação de negócios</b>Cotações com planilha para o comprador, fornecedores e leilões</div>
  </div>
  <div class="fotos">
    <img src="${img('sistemas/ia-central-agua-quente.webp')}" alt="">
    <img src="${img('sistemas/ia-casa-bombas-incendio.webp')}" alt="">
    <img src="${img('sistemas/ia-sala-compressores.webp')}" alt="">
  </div>
  <div class="nums">
    <div><strong>${f(N.fichas)}</strong><span>fichas técnicas de produtos</span></div>
    <div><strong>${f(N.fabricantes)}</strong><span>fabricantes citados</span></div>
    <div><strong>${N.calculadoras}</strong><span>calculadoras com normas NBR</span></div>
    <div><strong>${N.normas}</strong><span>normas técnicas resumidas</span></div>
  </div>
  <div class="pe"><div><b>www.pipesystem.com.br</b><br>Apresentação para parceiros e patrocinadores</div><div style="text-align:right">Atualizada em ${DATA}<br>PipeSystem Serviços de Consultoria Ltda.</div></div>
  <div class="credito">Imagens ilustrativas geradas por IA PipeSystem</div>
</section>

<section class="pg">
  ${topo('O que é o portal', 'Tudo o que o profissional de hidráulica procura, sem precisar garimpar a internet',
    'O PipeSystem reúne, num só endereço, o catálogo técnico de produtos, as normas, os cálculos de dimensionamento, os guias de instalação, os dados do mercado de tubulações e os serviços de consultoria, pesquisa de mercado e intermediação de negócios. Nasceu em Itajaí (SC) para resolver um problema simples: quem buscava “hidráulica” na internet recebia milhares de respostas sem filtro.')}
  <span class="eyebrow">Para quem</span>
  <div class="tags">
    <span>Projetistas e escritórios de projeto</span><span>Construtoras e incorporadoras</span><span>Instaladoras e empreiteiras</span><span>Engenheiros e arquitetos</span><span>Encanadores e técnicos</span><span>Indústria e manutenção</span><span>Petróleo, gás e química</span><span>Saneamento e irrigação</span><span>Hospitais, hotéis e condomínios</span><span>Compras e suprimentos</span><span>Órgãos públicos</span><span>Fabricantes, importadores e distribuidores</span><span>Revendas e representantes</span><span>Estudantes, professores e escolas</span>
  </div>
  <span class="eyebrow">O portal em números</span>
  <div class="grid g4">
    <div class="num"><strong>${f(N.fichas)}</strong><span>fichas técnicas de produtos</span></div>
    <div class="num"><strong>${f(N.fabricantes)}</strong><span>fabricantes nacionais e estrangeiros nas fichas</span></div>
    <div class="num"><strong>${N.sistemas}</strong><span>sistemas hidráulicos explicados</span></div>
    <div class="num"><strong>${N.calculadoras}</strong><span>calculadoras de dimensionamento</span></div>
    <div class="num"><strong>${N.guias}</strong><span>guias práticos passo a passo</span></div>
    <div class="num"><strong>${N.normas}</strong><span>normas técnicas resumidas</span></div>
    <div class="num"><strong>${N.comparativos}</strong><span>comparativos de materiais</span></div>
    <div class="num"><strong>${N.glossario}</strong><span>termos no glossário técnico</span></div>
    <div class="num"><strong>${N.bim}</strong><span>bibliotecas BIM e CAD</span></div>
    <div class="num"><strong>${N.quimica}</strong><span>fluidos na tabela de resistência química</span></div>
    <div class="num"><strong>${f(N.noticias)}</strong><span>notícias do setor publicadas</span></div>
    <div class="num"><strong>${N.vagas + N.cursos}</strong><span>vagas, cursos e eventos divulgados</span></div>
  </div>
  <p style="font-size:8pt;color:var(--muted);margin-top:3mm">Números contados no conteúdo publicado em ${DATA}. O portal é atualizado toda semana.</p>
  <div class="escuro sec">
    <span class="eyebrow">Nossa missão</span>
    <p style="font-size:12pt;color:#fff;line-height:1.45">Ser o primeiro portal de negócios e de soluções técnicas para a hidráulica e a condução de fluidos na América Latina: uma fonte rápida e confiável para profissionais, empresas e estudantes comprometidos com qualidade e produtividade.</p>
  </div>
  ${rodape(2)}
</section>

<section class="pg">
  ${topo('Serviços, consultoria e intermediação de negócios', 'Da dúvida técnica ao fechamento do negócio')}
  <div class="escuro destaque" style="margin-top:2mm;padding:5mm 6mm">
    <div>
      <span class="eyebrow">Destaque</span>
      <h3 style="font-size:15pt;margin-bottom:2mm">Pesquisa de Mercado &amp; Consultoria</h3>
      <p style="font-size:9.4pt;line-height:1.45">Estudos segmentados por nicho de produto e pelo perfil do público cadastrado no banco de dados PipeSystem: <b>quem compra, o que procura e em quais regiões</b>. Úteis para lançamentos, definição de preços e planejamento comercial, com relatório sob medida.</p>
      <p style="font-size:8pt;color:var(--teal-l);margin-top:2mm">Para fabricantes, distribuidores, agências e entidades de classe</p>
    </div>
    <img class="foto" style="border-color:#2b3a52" src="${cap('cotacoes')}" alt="">
  </div>
  <div class="cotac sec">
    <div class="cotac__txt">
      <span class="eyebrow">Intermediação de negócios</span>
      <h3 style="font-size:14pt;margin-bottom:1.5mm">Cotações de produtos hidráulicos</h3>
      <p style="font-size:9.2pt">O PipeSystem faz a <b>intermediação de negócios</b> entre quem compra e quem vende: recebe o pedido do comprador, encaminha às revendas parceiras do segmento certo e devolve uma <b>planilha completa</b> com as propostas lado a lado, para a tomada de decisão.</p>
      <p class="para" style="font-size:7.8pt;color:var(--teal-d);font-weight:600;margin-top:1.5mm">Para construtoras, indústrias, instaladoras, órgãos públicos e compradores</p>
    </div>
    <div class="grid passos" style="grid-template-columns:repeat(3,1fr);gap:3mm">
      <div><b>1</b><h3>Coleta</h3><p>Lista de materiais com itens, diâmetros, quantidades e local de entrega (PDF, Excel ou foto).</p></div>
      <div><b>2</b><h3>Encaminha</h3><p>O pedido vai às revendas e distribuidores parceiros que vendem aqueles produtos.</p></div>
      <div><b>3</b><h3>Planilha</h3><p>O comprador recebe a planilha completa com preço, prazo e condições de cada proposta.</p></div>
    </div>
  </div>
  <div class="grid g2 sec">
    ${card('Consultor on-line', 'Dúvidas de projeto, instalação ou manutenção respondidas por profissionais e consultores de hidráulica: interpretar normas, escolher materiais, resolver problemas de obra. Especialistas podem se tornar Consultor PipeSystem.<span class="para">Para projetistas, instaladores, síndicos e estudantes</span>')}
    ${card('Receba cotações (assinatura)', 'Distribuidores e revendas recebem os pedidos de cotação das suas categorias com os dados do comprador: Plano Premium na hora em que o pedido é publicado, Plano Básico 12 horas depois.<span class="para">Para distribuidores e revendedores</span>')}
    ${card('Negócios &amp; leilões', 'Sobras de obra, estoques parados e equipamentos usados: o portal divulga o lote para compradores interessados (B2B e B2C) e ajuda a pesquisar leilões de materiais hidráulicos nas plataformas.<span class="para">Para empresas com estoque parado e compradores</span>')}
    ${card('Cadastro de empresas e guia de fornecedores', 'Diretório por categoria de produto e por estado: fabricantes, distribuidores, instaladoras, escolas e entidades são encontrados por quem procura e recebem as cotações do seu segmento. Cadastro de usuários gratuito.<span class="para">Para quem quer ser encontrado</span>')}
  </div>
  ${rodape(3)}
</section>

<section class="pg">
  ${topo('Catálogo técnico', 'Produtos e sistemas: o que é, como escolher e quem fabrica')}
  <div class="lado" style="margin-top:3mm">
    <div>
      ${tela('ficha', 'Ficha de válvulas: fotos, tipos, comparativo, normas e fabricantes')}
      <h3 style="margin-top:3mm">${f(N.fichas)} fichas de produtos e materiais</h3>
      <p style="font-size:9pt">Tubos (${cat('Tubos')}), conexões (${cat('Conexões')}), válvulas (${cat('Válvulas')}), acessórios (${cat('Acessórios')}), equipamentos (${cat('Equipamentos')}) e ferramentas (${cat('Ferramentas')}), com fotos, dados técnicos, tipos, como escolher, normas e a lista de ${f(N.fabricantes)} fabricantes, com logomarca, país de origem e catálogos.</p>
    </div>
    <div>
      ${tela('sistema', 'Sistema de incêndio: esquema de funcionamento, componentes e normas')}
      <h3 style="margin-top:3mm">${N.sistemas} sistemas hidráulicos</h3>
      <p style="font-size:9pt">Água fria e quente, esgoto, pluvial, incêndio, gás, vapor, ar comprimido, gases medicinais e industriais, irrigação, saneamento, climatização, piscinas e processos industriais: explicação técnica, esquema, cuidados, normas e os produtos envolvidos.</p>
    </div>
  </div>
  <div class="grid g3 sec">
    ${card('Normas técnicas', `${N.normas} normas ABNT, NR e internacionais (NFPA, ASME e outras) resumidas por segmento e produto, com link para consultar e comprar no órgão oficial.`)}
    ${card('Glossário técnico', `${N.glossario} termos com o nome em inglês, a fórmula, a norma e o link para a ficha ou a calculadora.`)}
    ${card('Comparativos de materiais', `${N.comparativos} comparativos lado a lado (pressão, vida útil, custo, aplicação) para escolher entre materiais e sistemas.`)}
    ${card('Selos e certificações', 'Certificado INMETRO, qualificação PBQP-H e aprovações UL/FM indicados nas fichas, com a fonte oficial.')}
    ${card('Preços de referência', `Comparativo de ${N.precos} itens: preço de lojas on-line lado a lado com o insumo SINAPI equivalente.`)}
    ${card('Busca em todo o site', 'Uma busca única encontra fichas, normas, guias, calculadoras, vídeos e fornecedores. Leitura também em inglês.')}
  </div>
  <div class="fotos fotos4 sec">
    <img src="${img('materiais/ia-esfera-tripartida-explodida.webp')}" alt="">
    <img src="${img('sistemas/ia-coletores-pex.webp')}" alt="">
    <img src="${img('sistemas/ia-sprinkler-vga.webp')}" alt="">
    <img src="${img('sistemas/ia-hidrante-abrigo.webp')}" alt="">
  </div>
  <p style="font-size:6.8pt;color:var(--muted);margin-top:1.2mm">Imagens ilustrativas geradas por IA PipeSystem, como as usadas nas fichas e nos sistemas.</p>
  ${rodape(4)}
</section>

<section class="pg">
  ${topo('Dimensionamento e projeto', 'Ferramentas de cálculo e de projeto, grátis e com as normas NBR')}
  <div class="lado l3" style="margin-top:3mm">
    <div>
      <h3 style="font-size:13pt">Dimensionamento Inteligente</h3>
      <p style="font-size:9.4pt;margin-bottom:2.5mm">Informe as características do prédio, das casas ou do galpão e receba a lista de tubos, conexões e equipamentos de todas as instalações (água fria e quente, esgoto, pluvial, incêndio e mais), com quantidades, metragens, preços de referência SINAPI e o desenho em corte e em 3D. Serve para orçar e pedir cotações.</p>
      <h3>${N.calculadoras} calculadoras em ${N.areasCalc} áreas</h3>
      <div class="tags mini">${areas.map(a => `<span>${a}</span>`).join('')}</div>
    </div>
    ${tela('dimensionamento', 'Dimensionamento: do tipo de obra à lista de materiais')}
  </div>
  <div class="lado sec">
    <div>
      ${tela('bim', 'Bibliotecas BIM e CAD com filtros por formato, aplicação e origem')}
    </div>
    <div class="grid" style="gap:3mm">
      ${card('Bibliotecas BIM e CAD', `${N.bim} bibliotecas oficiais dos fabricantes: famílias Revit, objetos IFC, blocos DWG, STEP e plugins, com o guia de qual formato serve para quê.`)}
      ${card('Detalhes típicos para baixar', `${N.detalhes} detalhes de instalação desenhados pelo PipeSystem, em SVG e DXF (abre no AutoCAD, BricsCAD, LibreCAD e QCAD).`)}
    </div>
  </div>
  <div class="lado sec" style="grid-template-columns:1fr 1fr">
    ${tela('quimica', 'Tabela de resistência química com a calculadora de pressão')}
    <div class="grid" style="gap:3mm">
    ${card('Tabela de resistência química', `${N.quimica} fluidos × ${N.rqMateriais} materiais (plásticos, metais e vedações) de 20 a 100 °C, com a calculadora de pressão admissível de PVC, CPVC, PP-R e PEAD.`)}
    ${card('Ferramentas on-line grátis', `${N.ferramentas} ferramentas externas selecionadas (seletores de bombas, simuladores, tabelas de vapor, EPANET, softwares livres de CAD e mapas) organizadas por tema.`)}
    </div>
  </div>
  ${rodape(5)}
</section>

<section class="pg">
  ${topo('Aprender e trabalhar na obra', 'Guias, formação e o portal no bolso')}
  <div class="lado l3" style="margin-top:3mm">
    <div>
      <h3 style="font-size:13pt">Guias práticos</h3>
      <p style="font-size:9.4pt">${N.guias} guias passo a passo de instalação, teste e manutenção, ${N.videos} vídeos dos fabricantes, ${N.patologias} erros e patologias com causa e solução, ${N.checklists} checklists de obra e ensaios e o glossário, tudo com a norma de referência.</p>
    </div>
    ${tela('guias', 'Guias práticos: comparativos, passo a passo, vídeos, checklists, preços')}
  </div>
  <div class="lado sec" style="grid-template-columns:52mm 1fr;align-items:center">
    <img class="foto" src="${img('ebook/capa.jpg')}" alt="">
    <div>
      <span class="eyebrow">E-book de formação</span>
      <h3 style="font-size:13pt">Hidráulica Predial na Prática</h3>
      <p style="font-size:9.4pt">Guia prático para encanadores e técnicos hidráulicos: 53 páginas, 12 módulos (água fria e quente, esgoto, pluvial, obra nova, manutenção e urgências), normas ABNT e NRs, exemplos de obra e 50 questões com gabarito comentado. Certificado para quem acerta 38 ou mais. <b>R$ 56,25 no PIX</b> (25% de desconto sobre R$ 75).</p>
    </div>
  </div>
  <div class="lado sec" style="grid-template-columns:1fr 1.1fr;align-items:center">
    <div>
      <span class="eyebrow">Aplicativo gratuito</span>
      <h3 style="font-size:13pt">PipeSystem Pro</h3>
      <p style="font-size:9.4pt">Calculadoras, conversor, normas, tabelas, checklists, diário de obra, nível digital, lista de materiais e preços SINAPI no celular, funcionando até sem internet. Leva as fichas, o glossário e o guia de fornecedores para o canteiro.</p>
    </div>
    <img class="foto" src="${img('divulgacao/pro-banner-4-telas.jpg')}" alt="">
  </div>
  <div class="grid g3 sec">
    ${card('Livros técnicos', `${N.livros} livros de referência em hidráulica, bombas e tubulações, com editora, edição e ISBN.`)}
    ${card('Artigos técnicos', `${N.artigos} artigos de revistas científicas do Brasil e do exterior, com resumo e link. Concurso de monografias para estudantes.`)}
    ${card('Revistas especializadas', `${N.revistas} revistas do setor no Brasil e no exterior, reunidas num só lugar.`)}
  </div>
  ${rodape(6)}
</section>

<section class="pg">
  ${topo('Mercado e setor', 'Dados oficiais e o dia a dia do setor, toda semana')}
  <div class="grid g3" style="margin-top:3mm">
    <div>${tela('importacoes', 'Radar de Importações')}<p style="font-size:8.8pt;margin-top:1.5mm">Quanto o Brasil importa de cada tubo, válvula e bomba: países de origem, preço por kg, estados e portos (Comex Stat, MDIC).</p></div>
    <div>${tela('compras', 'Radar de Compras Públicas')}<p style="font-size:8.8pt;margin-top:1.5mm">O que o governo federal compra: quem compra, quem vende, onde e a que preço, pelas notas fiscais do Portal da Transparência.</p></div>
    <div>${tela('estatisticas', 'Monitor de Investimentos')}<p style="font-size:8.8pt;margin-top:1.5mm">Investimentos anunciados por empresas no Brasil, por setor e estado, para antecipar obras e fábricas que vão comprar materiais.</p></div>
  </div>
  <div class="lado sec" style="grid-template-columns:1fr 1fr">
    ${tela('noticias', 'Notícias do setor, com filtros por assunto e estado')}
    <div class="grid" style="gap:3mm">
      ${card('Notícias do setor', `${f(N.noticias)} notícias de saneamento, instalações, gás, indústria e incêndio: investimentos, obras, leilões, lançamentos e normas, selecionadas toda semana.`)}
      ${card('Vagas, cursos e eventos', `${N.vagas} vagas e ${N.cursos} cursos, treinamentos e eventos do setor, atualizados aos domingos.`)}
    </div>
  </div>
  <div class="lado sec" style="grid-template-columns:1fr 1fr">
    ${tela('feiras', 'Agenda de feiras e eventos do setor')}
    <div class="grid" style="gap:3mm">
    ${card('Feiras e eventos', `Agenda das ${N.feiras} principais feiras do setor no Brasil e no exterior, com a data prevista da próxima edição.`)}
    ${card('Associações e entidades', `${N.entidades} entidades do setor: normas e certificação, instaladores e projetistas, fabricantes, saneamento e entidades no exterior.`)}
    </div>
  </div>
  ${rodape(7)}
</section>

<section class="pg">
  ${topo('Diferenciais', 'Por que o PipeSystem é o lugar certo para a sua marca')}
  <div class="grid g2" style="margin-top:3mm">
    ${card('Público técnico e qualificado', 'Quem chega ao portal está projetando, especificando, instalando ou comprando. Não é audiência genérica: é o profissional na hora da decisão.')}
    ${card('Sua marca no momento da escolha', 'O banner aparece dentro da ficha técnica, logo antes da lista de fabricantes: o ponto em que o comprador está escolhendo de quem comprar.')}
    ${card('Conteúdo independente e confiável', 'Fichas com normas citadas e revisão técnica. Anúncio sempre com o rótulo “Patrocinado”, sem mudar o conteúdo nem a ordem dos fabricantes.')}
    ${card('Gratuito e sempre atualizado', 'Notícias, vagas e cursos toda semana; preços SINAPI e dados oficiais de importações e compras públicas atualizados com a fonte.')}
    ${card('Ferramentas que trazem o usuário de volta', 'Calculadoras, Dimensionamento Inteligente, checklists e o aplicativo Pro fazem parte da rotina de quem projeta e instala.')}
    ${card('Exclusividade por local', 'Cada espaço é de uma empresa só. Sem disputa com o concorrente na mesma página.')}
  </div>
  <div class="lado sec" style="grid-template-columns:1.1fr 1fr;align-items:center">
    ${tela('anuncie', 'Página Anuncie: planos e o mapa dos espaços disponíveis')}
    <div>
      <span class="eyebrow">Onde seu banner aparece</span>
      <p style="font-size:9.4pt">Os espaços marcados com “Seu banner aqui!” estão em todo o portal: fichas técnicas, calculadoras, catálogo, sistemas, normas, BIM/CAD, feiras, estatísticas, cotações e a página inicial. O mapa completo está em <b>pipesystem.com.br/anuncie</b>.</p>
    </div>
  </div>
  <span class="eyebrow sec">Como funciona o patrocínio</span>
  <div class="grid g4 passos">
    <div><b>1</b><h3>Escolha o local</h3><p>No mapa dos espaços: uma ficha, uma categoria, uma seção ou a página inicial.</p></div>
    <div><b>2</b><h3>Peça a reserva</h3><p>Pelo e-mail ou WhatsApp. Respondemos com a proposta e a disponibilidade.</p></div>
    <div><b>3</b><h3>Entre no ar</h3><p>Com a primeira mensalidade paga, o banner é publicado com o link para o seu site.</p></div>
    <div><b>4</b><h3>Fique enquanto valer</h3><p>O local é seu enquanto renovar. Para sair, basta não renovar.</p></div>
  </div>
  ${rodape(8)}
</section>

<section class="pg">
  ${topo('Formas de patrocínio e visibilidade', 'Escolha onde a sua empresa aparece')}
  <div class="grid g3" style="margin-top:3mm">
    <div class="plano"><div class="tit"><h3>Banner Básico</h3><small>Compacto</small></div><p>Patrocinador de uma categoria de fichas, das calculadoras de Dimensionamento ou cartão no catálogo de materiais.</p></div>
    <div class="plano dest"><div class="tit"><h3>Banner Padrão</h3><small>Mais procurado</small></div><p>Cotações, Sistemas, Normas, Feiras, BIM/CAD ou o patrocínio principal do Catálogo, com divulgação de lançamentos nos boletins técnicos por e-mail.</p></div>
    <div class="plano"><div class="tit"><h3>Banner Premium</h3><small>Página inicial</small></div><p>Faixa de destaque da página inicial, a mais vista do portal, com boletins e a opção de patrocinador PipeSystem.</p></div>
    <div class="plano"><div class="tit"><h3>Patrocínio de ficha</h3><small>Produto</small></div><p>Uma ficha à sua escolha entre as ${f(N.fichas)} do catálogo, com o banner antes da lista de fabricantes.</p></div>
    <div class="plano"><div class="tit"><h3>Patrocínio de categoria</h3><small>Linha inteira</small></div><p>Todas as fichas de Tubos, Conexões, Válvulas (${cat('Válvulas')}), Acessórios, Equipamentos ou Ferramentas.</p></div>
    <div class="plano"><div class="tit"><h3>Guia de fornecedores</h3><small>Básico e Destaque</small></div><p>Página própria com logo, contato e categorias; no Destaque, fotos, catálogos, botão “Pedir orçamento” e quadro nas fichas.</p></div>
    <div class="plano"><div class="tit"><h3>Assinatura de cotações</h3><small>Básico e Premium</small></div><p>Receba os pedidos de cotação das suas categorias, em 12 horas ou na hora da publicação.</p></div>
    <div class="plano"><div class="tit"><h3>Pesquisa de mercado</h3><small>Sob medida</small></div><p>Estudo do seu nicho de produto e região com o público cadastrado no PipeSystem.</p></div>
    <div class="plano"><div class="tit"><h3>Parcerias</h3><small>Institucional</small></div><p>Universidades, institutos, entidades e órgãos públicos: conteúdo técnico e divulgação conjunta.</p></div>
  </div>
  <ul class="check sec">
    <li>Cada local de banner é <b>exclusivo de uma empresa</b>; com o local ocupado, a sua entra na lista de espera, por ordem de pedido.</li>
    <li><b>Mensalidade antecipada</b>: o banner entra no ar com o primeiro pagamento e sai quando não for renovado, sem fidelidade.</li>
    <li>Banners animados são aceitos e podem levar ao endereço que você escolher. Todo anúncio leva o rótulo <b>Patrocinado</b>.</li>
    <li>Valores e propostas sob medida pelo contato abaixo.</li>
  </ul>
  <div class="escuro sec contato">
    <div>
      <h3 style="font-size:15pt;margin-bottom:2mm">Vamos conversar?</h3>
      <p style="font-size:10pt;line-height:1.6">Amauri Baggenstoss · Diretor<br>E-mail: <b>info@pipesystem.com.br</b><br>WhatsApp: <b>+55 (47) 98802-7372</b><br>Site: <b>www.pipesystem.com.br</b></p>
      <p style="font-size:8pt;color:#aab6c4;margin-top:2mm">PipeSystem Serviços de Consultoria Ltda.<br>CNPJ 66.598.446/0001-78 · Itajaí/SC</p>
    </div>
    <div class="logo">${logo('#fff')}</div>
  </div>
  ${rodape(9)}
</section>
</body></html>
`;

const dirEst = join(root, 'estudos', 'apresentacao');
mkdirSync(dirEst, { recursive: true });
const folder = join(dirEst, 'folder.html');
writeFileSync(folder, html);

// ---------- PDF ----------
const dirPdf = join(src, 'apresentacao');
mkdirSync(dirPdf, { recursive: true });
const pdf = join(dirPdf, 'PipeSystem-apresentacao.pdf');
execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files', `--print-to-pdf=${pdf}`, pathToFileURL(folder).href], { stdio: 'ignore' });
const paginas = (readFileSync(pdf, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
if (paginas !== TOTAL) throw new Error(`O folder ficou com ${paginas} páginas (devem ser ${TOTAL})`);
const kb = Math.round(statSync(pdf).size / 1024);

// ---------- versão em inglês (mesmos números e mesma diagramação) ----------
const DATA_EN = hoje.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/Sao_Paulo' });
const fe = n => n.toLocaleString('en-US');
const AREAS_EN = { 'Água fria e quente': 'Cold and hot water', 'Esgoto e águas pluviais': 'Sewage and stormwater', 'Canais e drenagem urbana': 'Channels and urban drainage',
  'Saneamento urbano': 'Urban sanitation', 'Irrigação': 'Irrigation', 'Gás': 'Gas', 'Tubulações e bombas': 'Piping and pumps', 'Incêndio': 'Fire protection',
  'Industrial': 'Industrial', 'Climatização': 'HVAC', 'Conversões e tabelas': 'Conversions and tables' };
const rodapeEN = (n) => `<footer class="rod"><span>PipeSystem · Portal presentation · updated on ${DATA_EN}</span><span>${n} / ${TOTAL}</span></footer>`;
const CSS = html.slice(html.indexOf('<style>'), html.indexOf('</style>') + 8);
const htmlEN = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>PipeSystem — Portal presentation (${DATA_EN})</title>
${CSS}</head><body>

<section class="pg capa">
  <div class="logo">${logo('#fff')}</div>
  <h1>Brazil's portal for <em>plumbing, piping</em> and fluid handling</h1>
  <p class="sub">Technical information, calculation tools, consulting, market research and business brokerage in one place, for those who design, install, buy and sell pipes, fittings, valves and equipment.</p>
  <div class="pilares">
    <div><b>Technical information</b>Catalog, systems, standards, guides and news</div>
    <div><b>Tools</b>Calculators, Smart Sizing, BIM/CAD and the Pro app</div>
    <div class="dest"><b>Consulting and Market Research</b>Online consultant and studies by niche and region</div>
    <div><b>Business brokerage</b>Quotes with a comparison sheet for the buyer, suppliers and auctions</div>
  </div>
  <div class="fotos">
    <img src="${img('sistemas/ia-central-agua-quente.webp')}" alt="">
    <img src="${img('sistemas/ia-casa-bombas-incendio.webp')}" alt="">
    <img src="${img('sistemas/ia-sala-compressores.webp')}" alt="">
  </div>
  <div class="nums">
    <div><strong>${fe(N.fichas)}</strong><span>product data sheets</span></div>
    <div><strong>${fe(N.fabricantes)}</strong><span>manufacturers listed</span></div>
    <div><strong>${N.calculadoras}</strong><span>calculators based on Brazilian NBR standards</span></div>
    <div><strong>${N.normas}</strong><span>technical standards summarized</span></div>
  </div>
  <div class="pe"><div><b>www.pipesystem.com.br</b><br>Presentation for partners and sponsors</div><div style="text-align:right">Updated on ${DATA_EN}<br>PipeSystem Serviços de Consultoria Ltda.</div></div>
  <div class="credito">Illustrative images generated by PipeSystem AI</div>
</section>

<section class="pg">
  ${topo('What the portal is', 'Everything a plumbing and piping professional looks for, without digging through the internet',
    'PipeSystem brings together, at a single address, the technical product catalog, standards, sizing calculations, installation guides, piping market data and consulting, market research and business brokerage services. It was born in Itajaí, Santa Catarina, Brazil, to solve a simple problem: anyone searching for “plumbing” online got thousands of unfiltered answers.')}
  <span class="eyebrow">Who it is for</span>
  <div class="tags">
    <span>Designers and design firms</span><span>Builders and developers</span><span>Installers and contractors</span><span>Engineers and architects</span><span>Plumbers and technicians</span><span>Industry and maintenance</span><span>Oil, gas and chemicals</span><span>Water, sanitation and irrigation</span><span>Hospitals, hotels and condominiums</span><span>Purchasing and procurement</span><span>Public agencies</span><span>Manufacturers, importers and distributors</span><span>Resellers and sales representatives</span><span>Students, teachers and schools</span>
  </div>
  <span class="eyebrow">The portal in numbers</span>
  <div class="grid g4">
    <div class="num"><strong>${fe(N.fichas)}</strong><span>product data sheets</span></div>
    <div class="num"><strong>${fe(N.fabricantes)}</strong><span>Brazilian and foreign manufacturers in the data sheets</span></div>
    <div class="num"><strong>${N.sistemas}</strong><span>plumbing and piping systems explained</span></div>
    <div class="num"><strong>${N.calculadoras}</strong><span>sizing calculators</span></div>
    <div class="num"><strong>${N.guias}</strong><span>step-by-step practical guides</span></div>
    <div class="num"><strong>${N.normas}</strong><span>technical standards summarized</span></div>
    <div class="num"><strong>${N.comparativos}</strong><span>material comparisons</span></div>
    <div class="num"><strong>${N.glossario}</strong><span>terms in the technical glossary</span></div>
    <div class="num"><strong>${N.bim}</strong><span>BIM and CAD libraries</span></div>
    <div class="num"><strong>${N.quimica}</strong><span>fluids in the chemical resistance chart</span></div>
    <div class="num"><strong>${fe(N.noticias)}</strong><span>industry news items published</span></div>
    <div class="num"><strong>${N.vagas + N.cursos}</strong><span>jobs, courses and events listed</span></div>
  </div>
  <p style="font-size:8pt;color:var(--muted);margin-top:3mm">Numbers counted from the content published on ${DATA_EN}. The portal is updated every week. Portal content is in Portuguese, with English reading available on the site.</p>
  <div class="escuro sec">
    <span class="eyebrow">Our mission</span>
    <p style="font-size:12pt;color:#fff;line-height:1.45">To be the leading business and technical solutions portal for plumbing, piping and fluid handling in Latin America: a fast and reliable source for professionals, companies and students committed to quality and productivity.</p>
  </div>
  ${rodapeEN(2)}
</section>

<section class="pg">
  ${topo('Services, consulting and business brokerage', 'From the technical question to closing the deal')}
  <div class="escuro destaque" style="margin-top:2mm;padding:5mm 6mm">
    <div>
      <span class="eyebrow">Highlight</span>
      <h3 style="font-size:15pt;margin-bottom:2mm">Market Research &amp; Consulting</h3>
      <p style="font-size:9.4pt;line-height:1.45">Studies segmented by product niche and by the profile of the audience registered in the PipeSystem database: <b>who buys, what they look for and in which regions</b>. Useful for product launches, pricing and sales planning, with a tailor-made report.</p>
      <p style="font-size:8pt;color:var(--teal-l);margin-top:2mm">For manufacturers, distributors, agencies and trade associations</p>
    </div>
    <img class="foto" style="border-color:#2b3a52" src="${cap('cotacoes')}" alt="">
  </div>
  <div class="cotac sec">
    <div class="cotac__txt">
      <span class="eyebrow">Business brokerage</span>
      <h3 style="font-size:14pt;margin-bottom:1.5mm">Quotes for plumbing and piping products</h3>
      <p style="font-size:9.2pt">PipeSystem acts as a <b>business broker</b> between buyers and sellers: it receives the buyer's request, forwards it to partner resellers in the right segment and returns a <b>complete comparison sheet</b> with the offers side by side, to support the decision.</p>
      <p class="para" style="font-size:7.8pt;color:var(--teal-d);font-weight:600;margin-top:1.5mm">For builders, industries, installers, public agencies and buyers</p>
    </div>
    <div class="grid passos" style="grid-template-columns:repeat(3,1fr);gap:3mm">
      <div><b>1</b><h3>Collect</h3><p>Bill of materials with items, diameters, quantities and delivery location (PDF, Excel or photo).</p></div>
      <div><b>2</b><h3>Forward</h3><p>The request goes to the partner resellers and distributors who sell those products.</p></div>
      <div><b>3</b><h3>Compare</h3><p>The buyer receives the full sheet with price, lead time and terms of each offer.</p></div>
    </div>
  </div>
  <div class="grid g2 sec">
    ${card('Online consultant', 'Design, installation or maintenance questions answered by plumbing and piping professionals and consultants: interpreting standards, choosing materials, solving site problems. Specialists can become a PipeSystem Consultant.<span class="para">For designers, installers, building managers and students</span>')}
    ${card('Receive quote requests (subscription)', 'Distributors and resellers receive the quote requests for their categories with the buyer details: Premium plan as soon as the request is published, Basic plan 12 hours later.<span class="para">For distributors and resellers</span>')}
    ${card('Deals &amp; auctions', 'Leftover materials, idle stock and used equipment: the portal promotes the lot to interested buyers (B2B and B2C) and helps find auctions of plumbing and piping materials on the platforms.<span class="para">For companies with idle stock and buyers</span>')}
    ${card('Company listings and supplier guide', 'Directory by product category and state: manufacturers, distributors, installers, schools and associations are found by those searching and receive the quotes for their segment. Free user registration.<span class="para">For those who want to be found</span>')}
  </div>
  ${rodapeEN(3)}
</section>

<section class="pg">
  ${topo('Technical catalog', 'Products and systems: what they are, how to choose and who makes them')}
  <div class="lado" style="margin-top:3mm">
    <div>
      ${tela('ficha', 'Valves data sheet: photos, types, comparison, standards and manufacturers')}
      <h3 style="margin-top:3mm">${fe(N.fichas)} product and material data sheets</h3>
      <p style="font-size:9pt">Pipes (${cat('Tubos')}), fittings (${cat('Conexões')}), valves (${cat('Válvulas')}), accessories (${cat('Acessórios')}), equipment (${cat('Equipamentos')}) and tools (${cat('Ferramentas')}), with photos, technical data, types, how to choose, standards and the list of ${fe(N.fabricantes)} manufacturers, with logo, country of origin and catalogs.</p>
    </div>
    <div>
      ${tela('sistema', 'Fire protection system: operating diagram, components and standards')}
      <h3 style="margin-top:3mm">${N.sistemas} plumbing and piping systems</h3>
      <p style="font-size:9pt">Cold and hot water, sewage, stormwater, fire protection, gas, steam, compressed air, medical and industrial gases, irrigation, sanitation, HVAC, swimming pools and industrial processes: technical explanation, diagram, precautions, standards and the products involved.</p>
    </div>
  </div>
  <div class="grid g3 sec">
    ${card('Technical standards', `${N.normas} ABNT (Brazilian), NR and international standards (NFPA, ASME and others) summarized by segment and product, with a link to consult and buy them from the official body.`)}
    ${card('Technical glossary', `${N.glossario} terms with the English name, formula, standard and a link to the data sheet or calculator.`)}
    ${card('Material comparisons', `${N.comparativos} side-by-side comparisons (pressure, service life, cost, application) to choose between materials and systems.`)}
    ${card('Seals and certifications', 'INMETRO certification, PBQP-H qualification and UL/FM approvals shown in the data sheets, with the official source.')}
    ${card('Reference prices', `Comparison of ${N.precos} items: online store prices side by side with the equivalent SINAPI (Brazilian construction cost index) item.`)}
    ${card('Site-wide search', 'A single search finds data sheets, standards, guides, calculators, videos and suppliers. Reading also available in English.')}
  </div>
  <div class="fotos fotos4 sec">
    <img src="${img('materiais/ia-esfera-tripartida-explodida.webp')}" alt="">
    <img src="${img('sistemas/ia-coletores-pex.webp')}" alt="">
    <img src="${img('sistemas/ia-sprinkler-vga.webp')}" alt="">
    <img src="${img('sistemas/ia-hidrante-abrigo.webp')}" alt="">
  </div>
  <p style="font-size:6.8pt;color:var(--muted);margin-top:1.2mm">Illustrative images generated by PipeSystem AI, like those used in the data sheets and systems.</p>
  ${rodapeEN(4)}
</section>

<section class="pg">
  ${topo('Sizing and design', 'Free calculation and design tools based on Brazilian NBR standards')}
  <div class="lado l3" style="margin-top:3mm">
    <div>
      <h3 style="font-size:13pt">Smart Sizing</h3>
      <p style="font-size:9.4pt;margin-bottom:2.5mm">Enter the features of the building, houses or warehouse and get the list of pipes, fittings and equipment for every installation (cold and hot water, sewage, stormwater, fire protection and more), with quantities, lengths, SINAPI reference prices and section and 3D drawings. Useful for budgeting and requesting quotes.</p>
      <h3>${N.calculadoras} calculators in ${N.areasCalc} areas</h3>
      <div class="tags mini">${areas.map(a => `<span>${AREAS_EN[a] || a}</span>`).join('')}</div>
    </div>
    ${tela('dimensionamento', 'Sizing: from the type of building to the bill of materials')}
  </div>
  <div class="lado sec">
    <div>
      ${tela('bim', 'BIM and CAD libraries with filters by format, application and origin')}
    </div>
    <div class="grid" style="gap:3mm">
      ${card('BIM and CAD libraries', `${N.bim} official manufacturer libraries: Revit families, IFC objects, DWG blocks, STEP files and plugins, with a guide to which format is used for what.`)}
      ${card('Typical details to download', `${N.detalhes} installation details drawn by PipeSystem, in SVG and DXF (opens in AutoCAD, BricsCAD, LibreCAD and QCAD).`)}
    </div>
  </div>
  <div class="lado sec" style="grid-template-columns:1fr 1fr">
    ${tela('quimica', 'Chemical resistance chart with the pressure calculator')}
    <div class="grid" style="gap:3mm">
    ${card('Chemical resistance chart', `${N.quimica} fluids × ${N.rqMateriais} materials (plastics, metals and seals) from 20 to 100 °C, with the allowable pressure calculator for PVC, CPVC, PP-R and HDPE.`)}
    ${card('Free online tools', `${N.ferramentas} selected external tools (pump selectors, simulators, steam tables, EPANET, free CAD software and maps) organized by topic.`)}
    </div>
  </div>
  ${rodapeEN(5)}
</section>

<section class="pg">
  ${topo('Learning and working on site', 'Guides, training and the portal in your pocket')}
  <div class="lado l3" style="margin-top:3mm">
    <div>
      <h3 style="font-size:13pt">Practical guides</h3>
      <p style="font-size:9.4pt">${N.guias} step-by-step guides for installation, testing and maintenance, ${N.videos} manufacturer videos, ${N.patologias} common errors and defects with cause and solution, ${N.checklists} site and testing checklists and the glossary, all with the reference standard.</p>
    </div>
    ${tela('guias', 'Practical guides: comparisons, step by step, videos, checklists, prices')}
  </div>
  <div class="lado sec" style="grid-template-columns:52mm 1fr;align-items:center">
    <img class="foto" src="${img('ebook/capa.jpg')}" alt="">
    <div>
      <span class="eyebrow">Training e-book (in Portuguese)</span>
      <h3 style="font-size:13pt">Hidráulica Predial na Prática</h3>
      <p style="font-size:9.4pt">Practical building plumbing guide for plumbers and technicians: 53 pages, 12 modules (cold and hot water, sewage, stormwater, new construction, maintenance and emergencies), ABNT standards and NRs, site examples and 50 questions with a commented answer key. Certificate for those who score 38 or more. <b>BRL 56.25 via PIX</b> (25% off BRL 75).</p>
    </div>
  </div>
  <div class="lado sec" style="grid-template-columns:1fr 1.1fr;align-items:center">
    <div>
      <span class="eyebrow">Free app</span>
      <h3 style="font-size:13pt">PipeSystem Pro</h3>
      <p style="font-size:9.4pt">Calculators, unit converter, standards, tables, checklists, site diary, digital level, bill of materials and SINAPI prices on your phone, working even offline. It takes the data sheets, glossary and supplier guide to the job site.</p>
    </div>
    <img class="foto" src="${img('divulgacao/pro-banner-4-telas.jpg')}" alt="">
  </div>
  <div class="grid g3 sec">
    ${card('Technical books', `${N.livros} reference books on plumbing, pumps and piping, with publisher, edition and ISBN.`)}
    ${card('Technical articles', `${N.artigos} articles from scientific journals in Brazil and abroad, with abstract and link. Thesis contest for students.`)}
    ${card('Trade magazines', `${N.revistas} industry magazines in Brazil and abroad, gathered in one place.`)}
  </div>
  ${rodapeEN(6)}
</section>

<section class="pg">
  ${topo('Market and industry', 'Official data and the day-to-day of the industry, every week')}
  <div class="grid g3" style="margin-top:3mm">
    <div>${tela('importacoes', 'Import Radar')}<p style="font-size:8.8pt;margin-top:1.5mm">How much Brazil imports of each pipe, valve and pump: countries of origin, price per kg, states and ports (Comex Stat, Brazilian Ministry of Development, Industry and Trade).</p></div>
    <div>${tela('compras', 'Public Procurement Radar')}<p style="font-size:8.8pt;margin-top:1.5mm">What the Brazilian federal government buys: who buys, who sells, where and at what price, from the invoices published on the Transparency Portal.</p></div>
    <div>${tela('estatisticas', 'Investment Monitor')}<p style="font-size:8.8pt;margin-top:1.5mm">Investments announced by companies in Brazil, by sector and state, to anticipate projects and plants that will buy materials.</p></div>
  </div>
  <div class="lado sec" style="grid-template-columns:1fr 1fr">
    ${tela('noticias', 'Industry news, with filters by topic and state')}
    <div class="grid" style="gap:3mm">
      ${card('Industry news', `${fe(N.noticias)} news items on sanitation, building services, gas, industry and fire protection: investments, projects, auctions, launches and standards, selected every week.`)}
      ${card('Jobs, courses and events', `${N.vagas} jobs and ${N.cursos} courses, training sessions and industry events, updated on Sundays.`)}
    </div>
  </div>
  <div class="lado sec" style="grid-template-columns:1fr 1fr">
    ${tela('feiras', 'Calendar of industry trade fairs and events')}
    <div class="grid" style="gap:3mm">
    ${card('Trade fairs and events', `Calendar of the ${N.feiras} main industry trade fairs in Brazil and abroad, with the expected date of the next edition.`)}
    ${card('Associations and organizations', `${N.entidades} industry organizations: standards and certification, installers and designers, manufacturers, sanitation and international bodies.`)}
    </div>
  </div>
  ${rodapeEN(7)}
</section>

<section class="pg">
  ${topo('Why PipeSystem', 'Why PipeSystem is the right place for your brand')}
  <div class="grid g2" style="margin-top:3mm">
    ${card('Qualified technical audience', 'Visitors are designing, specifying, installing or buying. This is not a generic audience: it is the professional at the moment of decision.')}
    ${card('Your brand at the moment of choice', 'The banner appears inside the data sheet, right before the list of manufacturers: the point where the buyer is choosing whom to buy from.')}
    ${card('Independent and reliable content', 'Data sheets cite the standards and are technically reviewed. Ads always carry the “Sponsored” label, without changing the content or the order of manufacturers.')}
    ${card('Free and always up to date', 'News, jobs and courses every week; SINAPI prices and official import and public procurement data updated with the source.')}
    ${card('Tools that bring users back', 'Calculators, Smart Sizing, checklists and the Pro app are part of the routine of those who design and install.')}
    ${card('Exclusive placements', 'Each space belongs to one company only. No competing with a rival on the same page.')}
  </div>
  <div class="lado sec" style="grid-template-columns:1.1fr 1fr;align-items:center">
    ${tela('anuncie', 'Advertise page: plans and the map of available spaces')}
    <div>
      <span class="eyebrow">Where your banner appears</span>
      <p style="font-size:9.4pt">The spaces marked “Your banner here!” are found across the portal: data sheets, calculators, catalog, systems, standards, BIM/CAD, trade fairs, statistics, quotes and the home page. The full map is at <b>pipesystem.com.br/anuncie</b>.</p>
    </div>
  </div>
  <span class="eyebrow sec">How sponsorship works</span>
  <div class="grid g4 passos">
    <div><b>1</b><h3>Choose the spot</h3><p>On the map of spaces: a data sheet, a category, a section or the home page.</p></div>
    <div><b>2</b><h3>Request a booking</h3><p>By e-mail or WhatsApp. We reply with the proposal and availability.</p></div>
    <div><b>3</b><h3>Go live</h3><p>Once the first monthly fee is paid, the banner is published with a link to your website.</p></div>
    <div><b>4</b><h3>Stay as long as you like</h3><p>The spot is yours while you renew. To leave, simply do not renew.</p></div>
  </div>
  ${rodapeEN(8)}
</section>

<section class="pg">
  ${topo('Sponsorship and visibility options', 'Choose where your company appears')}
  <div class="grid g3" style="margin-top:3mm">
    <div class="plano"><div class="tit"><h3>Basic Banner</h3><small>Compact</small></div><p>Sponsor of a data sheet category, the Sizing calculators or a card in the materials catalog.</p></div>
    <div class="plano dest"><div class="tit"><h3>Standard Banner</h3><small>Most popular</small></div><p>Quotes, Systems, Standards, Trade fairs, BIM/CAD or the main Catalog sponsorship, with product launches promoted in the technical e-mail newsletters.</p></div>
    <div class="plano"><div class="tit"><h3>Premium Banner</h3><small>Home page</small></div><p>Featured strip on the home page, the most viewed page of the portal, with newsletters and the option to be a PipeSystem sponsor.</p></div>
    <div class="plano"><div class="tit"><h3>Data sheet sponsorship</h3><small>Product</small></div><p>One data sheet of your choice among the ${fe(N.fichas)} in the catalog, with the banner before the list of manufacturers.</p></div>
    <div class="plano"><div class="tit"><h3>Category sponsorship</h3><small>Whole line</small></div><p>All data sheets for Pipes, Fittings, Valves (${cat('Válvulas')}), Accessories, Equipment or Tools.</p></div>
    <div class="plano"><div class="tit"><h3>Supplier guide</h3><small>Basic and Featured</small></div><p>Your own page with logo, contact and categories; in Featured, photos, catalogs, a “Request a quote” button and a box in the data sheets.</p></div>
    <div class="plano"><div class="tit"><h3>Quote subscription</h3><small>Basic and Premium</small></div><p>Receive the quote requests for your categories, within 12 hours or as soon as they are published.</p></div>
    <div class="plano"><div class="tit"><h3>Market research</h3><small>Tailor-made</small></div><p>A study of your product niche and region with the audience registered on PipeSystem.</p></div>
    <div class="plano"><div class="tit"><h3>Partnerships</h3><small>Institutional</small></div><p>Universities, institutes, associations and public agencies: technical content and joint promotion.</p></div>
  </div>
  <ul class="check sec">
    <li>Each banner spot is <b>exclusive to one company</b>; if the spot is taken, yours joins the waiting list, in order of request.</li>
    <li><b>Monthly fee paid in advance</b>: the banner goes live with the first payment and comes down when not renewed, with no lock-in.</li>
    <li>Animated banners are accepted and can link to the address of your choice. Every ad carries the <b>Sponsored</b> label.</li>
    <li>Prices and tailor-made proposals through the contact below.</li>
  </ul>
  <div class="escuro sec contato">
    <div>
      <h3 style="font-size:15pt;margin-bottom:2mm">Shall we talk?</h3>
      <p style="font-size:10pt;line-height:1.6">Amauri Baggenstoss · Director<br>E-mail: <b>info@pipesystem.com.br</b><br>WhatsApp: <b>+55 (47) 98802-7372</b><br>Website: <b>www.pipesystem.com.br</b></p>
      <p style="font-size:8pt;color:#aab6c4;margin-top:2mm">PipeSystem Serviços de Consultoria Ltda.<br>CNPJ 66.598.446/0001-78 · Itajaí, SC, Brazil</p>
    </div>
    <div class="logo">${logo('#fff')}</div>
  </div>
  ${rodapeEN(9)}
</section>
</body></html>
`;
const folderEN = join(dirEst, 'folder-en.html');
writeFileSync(folderEN, htmlEN);
const pdfEN = join(dirPdf, 'PipeSystem-presentation-en.pdf');
execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files', `--print-to-pdf=${pdfEN}`, pathToFileURL(folderEN).href], { stdio: 'ignore' });
const paginasEN = (readFileSync(pdfEN, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
if (paginasEN !== TOTAL) throw new Error(`O folder em inglês ficou com ${paginasEN} páginas (devem ser ${TOTAL})`);
const kbEN = Math.round(statSync(pdfEN).size / 1024);

// ---------- página de download ----------
const iso = hoje.toISOString().slice(0, 10);
const pagina = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Apresentação do portal PipeSystem (PDF)</title>
  <meta name="robots" content="noindex, nofollow">
  <meta name="description" content="Folder de apresentação do PipeSystem para parceiros e patrocinadores.">
  <link rel="icon" href="/img/icons/favicon-32.png" type="image/png">
  <style>
    @font-face { font-family: Inter; src: url('/fonts/inter-latin.woff2') format('woff2'); font-weight: 100 900; font-display: swap; }
    @font-face { font-family: Montserrat; src: url('/fonts/montserrat-logo.woff2') format('woff2'); font-weight: 100 900; font-display: swap; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Inter, system-ui, sans-serif; background: #f6f7f9; color: #3a4556; line-height: 1.55; }
    header { background: #0b1220; padding: 20px 24px; }
    header a { display: inline-block; } header svg { width: 190px; display: block; }
    main { max-width: 760px; margin: 0 auto; padding: 48px 24px 64px; }
    .eyebrow { font-size: .74rem; letter-spacing: .18em; font-weight: 700; text-transform: uppercase; color: #0e7f8f; }
    h1 { font-weight: 800; letter-spacing: -.035em; color: #0b1220; font-size: clamp(2rem, 5vw, 2.8rem); line-height: 1.08; margin: 8px 0 16px; }
    .card { background: #fff; border: 1px solid #e4e7ec; border-radius: 12px; padding: 24px; margin-top: 28px; box-shadow: 0 1px 2px rgba(11,18,32,.06), 0 8px 24px -12px rgba(11,18,32,.18); }
    .card ul { padding-left: 20px; margin: 8px 0 0; }
    .acoes { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
    .btn { display: inline-flex; align-items: center; min-height: 44px; padding: 0 20px; border-radius: 10px; background: #0b1220; color: #fff; font-weight: 700; text-decoration: none; border: 0; font: inherit; font-weight: 700; cursor: pointer; }
    .btn:hover { background: #24324a; }
    .btn--sec { background: #fff; color: #0b1220; border: 1px solid #c9d0da; }
    .btn--sec:hover { background: #eef1f5; }
    .btn--wa { background: #1fa855; } .btn--wa:hover { background: #178a45; }
    .data { font-size: .88rem; color: #5f6b7a; margin-top: 16px; }
    .lingua { font-size: .8rem; letter-spacing: .14em; text-transform: uppercase; color: #0b1220; margin: 28px 0 0; }
    .en { margin-top: 28px; padding: 20px 24px 24px; border-radius: 12px; background: #fff; border: 1px solid #e4e7ec; }
    .en .lingua { margin-top: 0; } .en p { margin: 8px 0 0; } .en .acoes { margin-top: 16px; }
    a { color: #0e7f8f; }
    .btn:focus-visible, a:focus-visible { outline: 3px solid #1fb6c9; outline-offset: 2px; }
    footer { text-align: center; font-size: .85rem; color: #5f6b7a; padding: 0 24px 40px; }
  </style>
</head>
<body>
  <header><a href="/" aria-label="PipeSystem — início">${logo('#fff')}</a></header>
  <main>
    <span class="eyebrow">Para parceiros e patrocinadores</span>
    <h1>Apresentação do portal PipeSystem</h1>
    <p>Um resumo em ${TOTAL} páginas do que é o portal, para quem ele é, todos os serviços que ele oferece (inclusive consultoria e pesquisa de mercado) e como a sua empresa pode aparecer para o público técnico de hidráulica e condução de fluidos.</p>
    <h2 class="lingua">Em português</h2>
    <div class="acoes">
      <a class="btn" href="/apresentacao/PipeSystem-apresentacao.pdf" download>Baixar o PDF (${kb} KB)</a>
      <a class="btn btn--sec" href="/apresentacao/PipeSystem-apresentacao.pdf" target="_blank" rel="noopener">Abrir no navegador</a>
      <button class="btn btn--sec" type="button" id="copiar">Compartilhar o link</button>
      <a class="btn btn--wa" href="https://wa.me/?text=${encodeURIComponent('Apresentação do portal PipeSystem: https://www.pipesystem.com.br/apresentacao')}" target="_blank" rel="noopener">Enviar pelo WhatsApp</a>
    </div>
    <div class="en" lang="en" id="english">
      <h2 class="lingua">In English</h2>
      <p>PipeSystem portal presentation for partners and sponsors: ${TOTAL} pages on what the portal is, who it is for, all its services (including consulting and market research) and how your company can reach the plumbing, piping and fluid handling audience in Brazil.</p>
      <div class="acoes">
        <a class="btn" href="/apresentacao/PipeSystem-presentation-en.pdf" download>Download the PDF (${kbEN} KB)</a>
        <a class="btn btn--sec" href="/apresentacao/PipeSystem-presentation-en.pdf" target="_blank" rel="noopener">Open in the browser</a>
        <button class="btn btn--sec" type="button" id="copiarEN">Copy the link</button>
        <a class="btn btn--wa" href="https://wa.me/?text=${encodeURIComponent('PipeSystem portal presentation (English): https://www.pipesystem.com.br/apresentacao#english')}" target="_blank" rel="noopener">Send via WhatsApp</a>
      </div>
    </div>
    <p class="data">Atualizada em <time datetime="${iso}">${DATA}</time>, com os números do portal nessa data · Updated on ${DATA_EN}.</p>
    <div class="card">
      <strong style="color:#0b1220">No folder</strong>
      <ul>
        <li>O que é o PipeSystem e para quem ele foi feito</li>
        <li>O portal em números: ${f(N.fichas)} fichas, ${f(N.fabricantes)} fabricantes, ${N.calculadoras} calculadoras, ${N.normas} normas</li>
        <li>Serviços: consultoria, pesquisa de mercado, intermediação de negócios (cotações com planilha para o comprador), leilões e guia de fornecedores</li>
        <li>As seções: produtos, sistemas, normas, dimensionamento, BIM/CAD, guias, Pro, e-book, estatísticas, notícias, vagas e feiras</li>
        <li>Formas de patrocínio e visibilidade, e o contato comercial</li>
      </ul>
    </div>
    <p style="margin-top:28px">Quer ver os espaços disponíveis? <a href="/anuncie">Mapa dos banners e planos</a> · Fale com a gente: <a href="mailto:info@pipesystem.com.br">info@pipesystem.com.br</a> · <a href="https://wa.me/5547988027372" target="_blank" rel="noopener">WhatsApp +55 (47) 98802-7372</a></p>
  </main>
  <footer>© PipeSystem Serviços de Consultoria Ltda. · CNPJ 66.598.446/0001-78 · Itajaí/SC</footer>
  <script>
    document.getElementById('copiar').addEventListener('click', e => {
      const b = e.currentTarget, url = 'https://www.pipesystem.com.br/apresentacao';
      (navigator.share ? navigator.share({ title: 'Apresentação do portal PipeSystem', url }) : navigator.clipboard.writeText(url).then(() => { b.textContent = 'Link copiado'; setTimeout(() => b.textContent = 'Compartilhar o link', 2500); })).catch(() => {});
    });
    document.getElementById('copiarEN').addEventListener('click', e => {
      const b = e.currentTarget, url = 'https://www.pipesystem.com.br/apresentacao#english';
      navigator.clipboard.writeText(url).then(() => { b.textContent = 'Link copied ✓'; setTimeout(() => b.textContent = 'Copy the link', 2500); }).catch(() => prompt('Copy the link:', url));
    });
  </script>
</body>
</html>
`;
writeFileSync(join(src, 'apresentacao.html'), pagina);
console.log(`Folder: ${paginas} páginas, ${kb} KB (PT) e ${paginasEN} páginas, ${kbEN} KB (EN) · ${MES}`);
console.log(N);
