// Gera uma página HTML própria (indexável pelo Google) para cada ficha do portal:
//   /sistemas/<id>   — sistemas / áreas de aplicação (SYSTEMS)
//   /materiais/<id>  — catálogo de produtos e materiais (CATALOG)
// Os dados vêm dos mesmos arquivos usados pelo site (site/*.js), executados num contexto isolado.
// Também gera o sitemap.xml com todas as URLs e imagens.
import { MEDIDAS } from './medidas-cotacao.mjs';
import { GLOSSARIO_EXTRA } from './glossario-extra.mjs';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { EMPRESA, institutionalPages } from './institucional.mjs';
import { artigosConvidadosPages } from './artigos-convidados.mjs';
import { ebookPagina, ebookBannerSistema, ebookBannerGlossario, ebookBannerComparativo, ebookBannerCursos, ebookBannerVagas } from './ebook.mjs';

export const BASE = 'https://www.pipesystem.com.br';

// Botão PT/EN: o mesmo da página inicial, para a tradução funcionar em todas as páginas
const IDIOMA = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8')
  .match(/<div class="lang notranslate"[\s\S]*?<div id="google_translate_element" hidden><\/div>/)[0];

// ---------- dados ----------
export function loadData(siteDir) {
  const files = ['webtools.js', 'normas.js', 'products.js', 'systems.js', 'revisoes.js', 'catalog.js', 'bim.js', 'glossario.js', 'sinapi-precos.js', 'comparativos.js', 'logos.js', 'resquimica.js'];
  const code = files.map(f => readFileSync(join(siteDir, f), 'utf8')).join('\n;\n') +
    '\n;({ ANUNCIOS, adFichaHTML, logoFab, certFab, certNota, origemFab, PRODUCT_GROUPS, PRODUCTS, SYSTEMS, SYSTEM_PHOTOS, CATALOG, MANUFACTURERS, MATERIAL_PHOTOS, MATERIAL_EXTRA, IA_CREDITO, MATERIAL_ART, MATERIAL_OF_PRODUCT, REVISAO, revisaoData, revisaoHTML, normTags, linkNorms, bimBoxHTML, GLOSSARIO, CMPS, comparativoHTML, cmpLinksHTML, cmpTiposHTML, rqFichaHTML, NORM_GROUPS, BIM_LIBS, WEB_TOOLS });';
  return vm.runInNewContext(code, { URL, console }, { filename: 'dados-do-site.js' });
}

// ---------- utilidades ----------
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const plain = s => String(s ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
function cut(text, max) {
  const t = plain(text);
  if (t.length <= max) return t;
  const s = t.slice(0, max - 1); return s.slice(0, s.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '') + '…';
}
// Título da página: a primeira opção que cabe no resultado do Google (65 caracteres); se nenhuma couber, a última
const titulo = (...opcoes) => opcoes.find(t => t.length <= 65) || opcoes[opcoes.length - 1];
// Título e descrição escritos à mão para páginas com muita impressão e pouco clique no Search Console
// (vigia de 07/12/2026). Título até 65 caracteres; descrição até 158. Responder direto ao que a pessoa buscou.
const SEO_MANUAL = {
  '/glossario/fecho-hidrico': {
    title: 'Fecho hídrico: o que é e altura mínima de 50 mm | PipeSystem',
    description: 'Fecho hídrico é a água retida no sifão que barra o cheiro do esgoto. A NBR 8160 exige 50 mm. Veja as três causas da perda e do mau cheiro.' },
  '/glossario/uhc': {
    title: 'UHC (Unidade Hunter): tabela por aparelho e ramal | PipeSystem',
    description: 'Quantas UHC vale cada aparelho (bacia 6, chuveiro 2, lavatório 1) e quantas cabem em cada ramal (DN 50, 75 e 100), com exemplo de banheiro pela NBR 8160.' },
  '/glossario/ramal-de-esgoto': {
    title: 'Ramal de esgoto: o que é, diâmetro e declividade | PipeSystem',
    description: 'Ramal de esgoto leva os efluentes da caixa sifonada ou dos aparelhos ao tubo de queda. Declividade mínima de 2% até DN 75 e 1% a partir de DN 100 (NBR 8160).' },
  '/glossario/numero-de-reynolds': {
    title: 'Número de Reynolds (Reynolds number): fórmula | PipeSystem',
    description: 'Número de Reynolds (Reynolds number): Re = V·D/ν. Abaixo de 2.000 o escoamento é laminar; acima de 4.000, turbulento. Exemplo de cálculo com água a 20 °C.' },
  '/glossario/hazen-williams': {
    title: 'Hazen-Williams: fórmula e coeficiente C | PipeSystem',
    description: 'Fórmula de Hazen-Williams (Hazen-Williams equation) para perda de carga em tubos de água, com o coeficiente C por material e quando usar Darcy-Weisbach.' },
  '/sistemas/ramais': {
    title: 'Ramal predial: cavalete, hidrômetro e esgoto | PipeSystem',
    description: 'Como é o ramal predial: ligação à rede pública, cavalete com registro e hidrômetro, alimentador até o reservatório e ligação de esgoto, com as normas.' },
};
const semParenteses = s => s.replace(/\s*\([^)]*\)/g, '');
// Parte principal de um título de comparativo: até a primeira pergunta ou até os dois-pontos
const ateInterrogacao = s => s.includes('?') ? s.slice(0, s.indexOf('?') + 1) : s;
const ateDoisPontos = s => s.split(':')[0].replace(/\?$/, '');
const abs = src => src.startsWith('http') ? src : `${BASE}/${src.replace(/^\//, '')}`;
const rel = src => src.startsWith('http') ? src : '/' + src.replace(/^\//, '');

export const pathOf = {
  sistema: id => `/sistemas/${id.replace(/^sis-/, '')}`,
  material: id => `/materiais/${id.replace(/^mat-/, '')}`,
};

// ---------- blocos reaproveitados das fichas do site ----------
// zoom (padrão): clicar na foto abre a imagem ampliada (site/lightbox.js)
function fotosHTML(fotos, titulo = '', zoom = true) {
  if (!fotos || !fotos.length) return '';
  const reais = fotos.filter(f => !f.ia);   // ia: true = imagem gerada por IA (crédito à parte)
  const credits = reais.filter((f, i, a) => a.findIndex(x => x.autor === f.autor && x.licenca === f.licenca) === i)
    .map(f => `<a href="${esc(f.fonte)}" target="_blank" rel="noopener noreferrer" class="notranslate" translate="no">${esc(f.autor)}</a> (<a href="${esc(f.licUrl)}" target="_blank" rel="noopener noreferrer">${esc(f.licenca)}</a>)`).join(', ');
  const legenda = [reais.length ? `Fotos: ${credits}${reais.every(f => f.divulgacao || f.fab) ? ', imagens de divulgação do fabricante' : reais.some(f => f.divulgacao || f.fab) ? ', via Wikimedia Commons e divulgação dos fabricantes' : ', via Wikimedia Commons'}` : '', fotos.some(f => f.ia) ? 'Imagem gerada por IA Pipesystem' : ''].filter(Boolean).join(' · ');
  return `<figure class="pfotos${zoom ? ' pfotos--zoom' : ''}">${titulo ? `<h2 class="page__h">${titulo}</h2>` : ''}
      <div class="pfotos__grid">${fotos.map((f, i) => `<div class="pfotos__item"${zoom ? ' tabindex="0" role="button" aria-label="Ampliar foto: ' + esc(plain(f.legenda)) + '"' : ''}><img src="${esc(rel(f.src))}" alt="${esc(f.alt)}"${dims(f.src)}${i ? ' loading="lazy"' : ''} decoding="async"><span>${f.legenda}</span></div>`).join('')}</div>
      <figcaption>${legenda}</figcaption>
    </figure>`;
}
function tabelasHTML(tabelas, linkNorms) {
  if (!tabelas) return '';
  const cell = (t, v, i) => {
    if (!(t.estrelas || []).includes(i)) return `<td>${linkNorms(v)}</td>`;
    return v ? `<td class="ptable__stars" aria-label="${v} de 5"><span aria-hidden="true">${'★'.repeat(v)}</span></td>` : '<td class="ptable__na" aria-label="não se aplica">—</td>';
  };
  return tabelas.map(t => `<section class="ptable">
      <h2 class="page__h">${t.titulo}</h2>
      <div class="ptable__wrap" tabindex="0" role="region" aria-label="${esc(t.titulo)}">
        <table><thead><tr>${t.colunas.map((c, i) => `<th scope="col"${(t.estrelas || []).includes(i) ? ' class="ptable__c"' : ''}>${c}</th>`).join('')}</tr></thead>
        <tbody>${t.linhas.map(l => `<tr>${l.map((v, i) => i === 0 ? `<th scope="row">${v}</th>` : cell(t, v, i)).join('')}</tr>`).join('')}</tbody></table>
      </div>
      ${t.nota ? `<p class="ptable__note">${linkNorms(t.nota)}</p>` : ''}
    </section>`).join('');
}
const list = (items, linkNorms) => items.map(i => `<li>${linkNorms(i)}</li>`).join('');
const contato = (assunto, msg) => `/?assunto=${encodeURIComponent(assunto)}&msg=${encodeURIComponent(msg)}#contato`;
// Cotação-desafio (/cotar) já com o item ou o sistema escrito na lista
const cotar = item => `/cotar?item=${encodeURIComponent(item)}`;
// Caixa "Cotar este item" das fichas: vai montando a lista de cotação (site/cotacao.js) ou cota só este item
// Lista com as opções mais comuns (scripts/medidas-cotacao.mjs) e "Outra (escrever)", que abre um campo livre (site/cotacao.js)
const cotLista = (nome, rotulo, ops, dica, naoSei) => `<label class="cotbox__op">${esc(rotulo)}<select name="${nome}_op" data-op="${nome}"><option value="">Escolha</option>${ops.map(o => `<option>${esc(o)}</option>`).join('')}${naoSei ? '<option>Não sei informar</option>' : ''}<option value="outra">Outra (escrever)</option></select><input name="${nome}" placeholder="${esc(dica)}" aria-label="${esc(rotulo)}: outra" hidden></label>`;
const cotBox = (m, slug) => { const un = m.cat === 'Tubos' ? 'm' : m.cat === 'Equipamentos' ? 'un' : 'pç', M = MEDIDAS[slug] || {};
  return `<form class="cotbox" data-item="${esc(m.name)}" data-slug="${esc(slug)}" novalidate>
        <h2 class="cotbox__t">Cotar este item</h2>
        <p class="cotbox__ja" hidden></p>
        <div class="cotbox__campos">
          ${M.p ? cotLista('peca', M.pl || 'Peça / figura', M.p, 'Escreva a peça') : ''}
          ${M.d ? cotLista('diam', M.dl || 'Diâmetro / bitola', M.d, 'Escreva a medida') : '<label>Modelo / capacidade<input name="diam" placeholder="Ex.: modelo, vazão, potência ou medida"></label>'}
          ${M.p && M.d ? cotLista('diam2', 'Redução para', M.d, 'Escreva a medida menor').replace('<label class="cotbox__op">', '<label class="cotbox__op cotbox__red" hidden>') : ''}
          ${M.e ? cotLista('ext', M.el || 'Extremidade', M.e, 'Escreva a extremidade') : ''}
          ${M.c ? cotLista('classe', M.cl || 'Classe de pressão', M.c, 'Escreva a classe', true) : ''}
          <label>Quantidade<input name="qtd" inputmode="decimal" placeholder="Ex.: 120"></label>
          <label>Unid.<select name="un">${['m', 'br', 'pç', 'un', 'cj', 'kg', 'rolo'].map(u => `<option${u === un ? ' selected' : ''}>${u}</option>`).join('')}</select></label>
          <label class="cotbox__spec">Especificação / marca (opcional)<input name="spec" placeholder="Ex.: norma, material, marca"></label>
        </div>
        <button type="submit" class="btn cotbox__add">+ Adicionar à lista de cotação</button>
        <button type="button" class="btn btn--ghost cotbox__so" data-so>Cotar só este item agora</button>
        <p class="cotbox__nota">Grátis para quem compra. Propostas de 3 ou mais fornecedores e o preço SINAPI do seu estado em até 48 h.</p>
      </form>`; };
const cotarFaixa = (item, txt) => `<a class="cotarcta" href="${cotar(item)}"><span class="cotarcta__tag">Cotação-desafio · grátis</span><span class="cotarcta__txt"><b>${txt}</b> 3 ou mais fornecedores e o preço SINAPI do seu estado em até 48 h.</span><span class="cotarcta__btn">Cotar agora →</span></a>`;
function materialPhoto(D, m) {
  const ref = D.MATERIAL_PHOTOS[m.id];
  if (Array.isArray(ref)) return (D.PRODUCTS.find(p => p.id === ref[0])?.fotos || [])[ref[1]];
  return ref;
}

// ---------- página ----------
const FONT_LINKS = `<!-- Fontes do próprio site (styles.css): Inter (texto), Space Grotesk 700 (títulos) e Montserrat só com as letras da logomarca -->
  <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/space-grotesk-700-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/montserrat-logo.woff2" as="font" type="font/woff2" crossorigin>`;

// Largura e altura reais das fotos (preenchido pelo build), para a página não "pular" enquanto elas carregam
export const SIZES = {};
const dims = src => SIZES[src] ? ` width="${SIZES[src][0]}" height="${SIZES[src][1]}"` : '';
const LOGO = `<svg class="logo__svg" viewBox="0 0 300 86" aria-hidden="true"><path d="M26 6c9 12 16 21 16 30a16 16 0 0 1-32 0c0-9 7-18 16-30z" fill="#1fb6c9"/><path d="M16 38c4 3 8 3 10 0s6-3 10 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><text x="56" y="40" textLength="230" lengthAdjust="spacingAndGlyphs" font-family="Montserrat, 'Arial Black', sans-serif" font-weight="800" font-size="28" fill="#fff">PIPESYSTEM</text><rect x="56" y="50" width="236" height="6" rx="3" fill="#1fb6c9"/><rect x="128" y="47" width="6" height="12" rx="1.5" fill="#0a2240" stroke="#7ee7f2" stroke-width="1.5"/><rect x="212" y="47" width="6" height="12" rx="1.5" fill="#0a2240" stroke="#7ee7f2" stroke-width="1.5"/><path d="M286 46l8 7-8 7" fill="none" stroke="#f2a03d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><text x="57" y="80" textLength="235" lengthAdjust="spacing" font-family="Montserrat, Arial, sans-serif" font-weight="500" font-size="14" fill="#f2a03d">conduzindo soluções</text></svg>`;

// Menu principal das páginas próprias: os mesmos itens, na mesma ordem, do menu da página inicial (site/index.html)
const MENU = [['/cotacoes', 'Cotações', 'pg-top__hot'], ['/sistemas', 'Sistemas'], ['/materiais', 'Produtos'], ['/estatisticas', 'Estatísticas'], ['/dimensionamento', 'Dimensionamento'],
  ['/bim-cad', 'BIM/CAD'], ['/guias-praticos', 'Guias'], ['/normas', 'Normas'], ['/artigos', 'Notícias']];
// Faixa superior (institucional). No menu de três linhas esses itens entram no fim da lista principal.
const MENU_TOPO = [['/pro', 'App Pro', '', true], ['/ebook?de=menu', 'E-book', '', true], ['/feiras', 'Feiras'], ['/anuncie', 'Anuncie'], ['/quem-somos', 'Quem somos'], ['/#contato', 'Cadastre-se', 'pg-barra__cta']];
// Item do menu marcado como atual em cada página própria
const secaoAtual = url => url === '/cotar' ? '/cotacoes' : url.startsWith('/sistemas') ? '/sistemas' : ['/estatisticas', '/importacoes', '/compras-publicas', '/investimentos'].includes(url) ? '/estatisticas' : url.startsWith('/materiais') ? '/materiais'
  : /^\/(comparativos|glossario)/.test(url) ? '/guias-praticos' : url === '/noticias' ? '/artigos' : ['/pro', '/feiras', '/anuncie', '/quem-somos'].includes(url) ? url : '';

// Tema claro (site/tema-claro.css), liberado por etapa. Etapa 2 (24/11/2026): fichas de materiais, sistemas,
// glossário e comparativos. Etapa 4 (24/11/2026): Radar de Importações e Radar de Compras Públicas.
// Etapa 5 (24/11/2026): Notícias, Estatísticas e páginas legais.
// As demais páginas deste modelo continuam no tema escuro.
const TEMA_CLARO_PG = /^\/(cotar|materiais|sistemas|glossario|comparativos|importacoes|compras-publicas|noticias|estatisticas|privacidade|termos|politica-editorial|ebook|artigos\/[a-z0-9-]+)(\/|$)/;
const temaClaro = url => TEMA_CLARO_PG.test(url);
function page({ url, title, description, image, imageAlt, crumbs, body, wide, keywords, reviewed, ld: extraLd = [], glossSkip }) {
  const canonical = BASE + url;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': canonical + '#pagina', url: canonical, name: title, description, inLanguage: 'pt-BR',
        isPartOf: { '@id': BASE + '/#site' }, publisher: { '@id': BASE + '/#organizacao' },
        ...(image ? { primaryImageOfPage: { '@type': 'ImageObject', url: image } } : {}),
        ...(keywords ? { keywords } : {}),
        ...(reviewed ? { lastReviewed: reviewed, reviewedBy: { '@id': BASE + '/#organizacao' } } : {}),
        breadcrumb: { '@id': canonical + '#trilha' } },
      { '@type': 'BreadcrumbList', '@id': canonical + '#trilha',
        itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, ...(c.url ? { item: BASE + c.url } : {}) })) },
      ...extraLd,
    ],
  };
  const ogImage = image || `${BASE}/img/og-pipesystem.jpg`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${canonical}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#061527">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="PipeSystem">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${esc(ogImage)}">
  <meta property="og:image:alt" content="${esc(imageAlt || title)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(ogImage)}">
  <link rel="icon" type="image/png" sizes="32x32" href="/img/icons/favicon-32.png">
  <link rel="apple-touch-icon" href="/img/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  ${FONT_LINKS}
  <link rel="stylesheet" href="/styles.css">${temaClaro(url) ? '\n  <link rel="stylesheet" href="/tema-claro.css">' : ''}
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body class="pg"${glossSkip ? ` data-gloss-skip="${glossSkip}"` : ''}>
<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
<header class="pg-top">
  <div class="pg-barra"><nav class="pg-barra__in" aria-label="Institucional"><div class="topbusca-wrap"><form class="topbusca" action="/" method="get" role="search"><svg class="topbusca__ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m20 20-4.2-4.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><input type="search" name="q" id="topBusca" placeholder="Buscar no site: válvulas, NBR 5626, PEX…" aria-label="Buscar em todo o site" autocomplete="off"><kbd class="topbusca__k" title="Atalho: tecla /">/</kbd></form></div>${MENU_TOPO.map(([href, nome, cls, novo]) => `<a href="${href}"${cls ? ` class="${cls}"` : ''}${novo ? ' data-novo' : ''}${href === secaoAtual(url) ? ' aria-current="page"' : ''}>${nome}</a>`).join('')}</nav></div>
  <div class="container pg-top__inner">
    <a href="/" class="logo" aria-label="PIPESYSTEM — página inicial">${LOGO}</a>
    <button class="topbusca-btn" type="button" aria-label="Buscar no site" aria-expanded="false" aria-controls="topBusca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m20 20-4.2-4.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
    <button class="pg-top__toggle" id="pgToggle" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="pgNav"><span></span><span></span><span></span></button>
    <nav class="pg-top__nav" id="pgNav" aria-label="Seções do portal">
      ${MENU.map(([href, nome, cls, novo]) => `<a href="${href}"${cls ? ` class="${cls}"` : ''}${novo ? ' data-novo' : ''}${href === secaoAtual(url) ? ' aria-current="page"' : ''}>${nome}</a>`).join('')}
      ${MENU_TOPO.map(([href, nome, cls, novo]) => `<a href="${href}" class="pg-sec${cls === 'pg-barra__cta' ? ' btn btn--sm' : ''}"${novo ? ' data-novo' : ''}>${nome}</a>`).join('')}
    </nav>
    ${IDIOMA}
  </div>
</header>
<script>
(() => {
  // O menu nunca passa da tela: se não couber, aperta (pg-tight, pg-tighter) e, por fim, vira o botão de três linhas (pg-collapse)
  const html = document.documentElement, nav = document.getElementById('pgNav'), btn = document.getElementById('pgToggle');
  const inner = nav.parentElement, logo = inner.querySelector('.logo'), lang = inner.querySelector('.lang');
  const cabe = () => logo.getBoundingClientRect().width + 24 + nav.scrollWidth + 16 + lang.offsetWidth <= inner.clientWidth;
  const ajusta = () => {
    html.classList.remove('pg-tight', 'pg-tighter', 'pg-collapse');
    if (cabe()) return;
    html.classList.add('pg-tight'); if (cabe()) return;
    html.classList.add('pg-tighter'); if (cabe()) return;
    html.classList.remove('pg-tight', 'pg-tighter'); html.classList.add('pg-collapse');
  };
  ajusta();
  addEventListener('resize', ajusta);
  if (document.fonts) document.fonts.ready.then(ajusta);
  // Busca do topo: leva à busca completa da página inicial (/?q=); no celular, a lupa abre a faixa só com a busca; atalho "/"
  const busca = document.getElementById('topBusca'), header = busca.closest('header'), lupa = header.querySelector('.topbusca-btn');
  const abreBusca = on => { header.classList.toggle('busca-aberta', on); lupa.setAttribute('aria-expanded', on); if (on) busca.focus(); };
  lupa.addEventListener('click', () => abreBusca(!header.classList.contains('busca-aberta')));
  busca.addEventListener('keydown', e => { if (e.key === 'Escape') { busca.value = ''; abreBusca(false); } });
  busca.form.addEventListener('submit', e => { if (busca.value.trim().length < 2) e.preventDefault(); });
  document.addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    e.preventDefault();
    if (busca.offsetParent !== null) busca.focus(); else abreBusca(true);
  });
  btn.addEventListener('click', () => { const a = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', a); btn.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); });
})();
</script>
<main id="conteudo" tabindex="-1" class="pg-main">
  <div class="container">
    <nav class="crumbs" aria-label="Você está em">
      <ol>${crumbs.map((c, i) => `<li>${c.url && i < crumbs.length - 1 ? `<a href="${c.url}">${esc(c.name)}</a>` : `<span aria-current="page">${esc(c.name)}</span>`}</li>`).join('')}</ol>
    </nav>
    <article class="sheet sheet--page${wide ? ' sheet--wide' : ''}">
${body}
    </article>
  </div>
</main>
<footer class="pg-foot">
  <div class="container pg-foot__inner">
    <p><strong>PipeSystem</strong> — o portal de hidráulica e sistemas de condução de fluidos.</p>
    <p><a href="/">Página inicial</a> · <a href="/materiais">Catálogo de produtos e materiais</a> · <a href="/normas">Normas</a> · <a href="/ebook?de=rodape">E-book de formação</a> · <a href="mailto:info@pipesystem.com.br">info@pipesystem.com.br</a> · <a href="https://wa.me/5547988027372" target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
    <div class="social" aria-label="PipeSystem nas redes sociais">
      <a href="https://www.instagram.com/pipesystembr/" target="_blank" rel="noopener noreferrer" aria-label="Instagram do PipeSystem" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8zm5.4-9.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/></svg></a>
      <a href="https://www.facebook.com/people/Pipesystem/61597286227739/" target="_blank" rel="noopener noreferrer" aria-label="Facebook do PipeSystem" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21.9v-7.7h2.6l.4-3h-3V9.3c0-.9.3-1.5 1.5-1.5h1.6V5.1c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6v7.7h3.1z"/></svg></a>
      <a href="https://www.linkedin.com/company/pipesystem-br/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn do PipeSystem" title="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.9 8.6H3.6V20h3.3V8.6zM5.3 3.4a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM20.4 13.5c0-3.1-1.7-4.6-3.9-4.6-1.8 0-2.6 1-3.1 1.7V8.6h-3.3V20h3.3v-5.9c0-1.6.3-3.1 2.2-3.1 1.9 0 1.9 1.8 1.9 3.2V20h3.3v-6.5h-.4z"/></svg></a>
    </div>
    <p class="pg-foot__copy">© ${new Date().getFullYear()} ${[EMPRESA.razao, EMPRESA.cnpj && 'CNPJ ' + EMPRESA.cnpj, EMPRESA.endereco].filter(Boolean).join(' · ')} · <a href="/politica-editorial">Política Editorial</a> · <a href="/privacidade">Política de Privacidade</a> · <a href="/termos">Termos de Uso</a></p>
  </div>
</footer>
<script src="/idioma.js" defer></script>
<script src="/lightbox.js" defer></script>
<script src="/glossario.js" defer></script>
<script src="/cotacao.js" defer></script>
<!-- Medição de audiência sem cookies (Vercel Web Analytics): dados agregados e anônimos -->
<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
<script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
`;
}

// ---------- Radar de Importações (site/importacoes-dados.json, gerado por scripts/comex.mjs) ----------
const IMP = existsSync('site/importacoes-dados.json') ? JSON.parse(readFileSync('site/importacoes-dados.json', 'utf8')) : null;
// Exportações dos mesmos NCMs (site/exportacoes-dados.json, também do scripts/comex.mjs): visão Exportações do mesmo radar
const EXP = existsSync('site/exportacoes-dados.json') ? JSON.parse(readFileSync('site/exportacoes-dados.json', 'utf8')) : null;
// Radar de Compras Públicas (site/compras-dados.json, gerado por scripts/compras.py com as NF-e do Portal da Transparência)
// "Como funciona" animado das válvulas (site/como-funciona.json, gerado por scripts/animacoes_valvulas.py)
const COMO = existsSync('site/como-funciona.json') ? JSON.parse(readFileSync('site/como-funciona.json', 'utf8')) : {};
const CP = existsSync('site/compras-dados.json') ? JSON.parse(readFileSync('site/compras-dados.json', 'utf8')) : null;
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const lcPrimeira = s => /^[A-ZÀ-Ú][a-zà-ú]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
const mesLongo = ym => `${MESES[+ym.slice(5) - 1]}/${ym.slice(0, 4)}`;
const nfBR = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const usd = v => v >= 1e9 ? `US$ ${nfBR(v / 1e9, 1)} bi` : v >= 1e6 ? `US$ ${nfBR(v / 1e6, 1)} mi` : v >= 1e3 ? `US$ ${nfBR(v / 1e3, 0)} mil` : `US$ ${nfBR(v, 0)}`;
const ton = kg => kg >= 1e6 ? `${nfBR(kg / 1e6, 1)} mil t` : kg >= 1e3 ? `${nfBR(kg / 1e3, 0)} t` : `${nfBR(kg, 0)} kg`;
const pctBR = (v, sinal = true) => `${sinal && v > 0 ? '+' : ''}${nfBR(v * 100, Math.abs(v) < .1 ? 1 : 0)}%`;
function ultimosMeses(fim, n) { const out = []; let [a, m] = fim.split('-').map(Number); for (let i = 0; i < n; i++) { out.unshift(`${a}-${String(m).padStart(2, '0')}`); if (--m === 0) { m = 12; a--; } } return out; }
// Resumo de 12 meses de uma ficha: soma dos seus NCMs
function impResumo(id) {
  const c = IMP && IMP.materiais[id];
  if (!c) return null;
  const ult = new Set(ultimosMeses(IMP.ultimoMes, 12)), ant = new Set(ultimosMeses(ultimosMeses(IMP.ultimoMes, 13)[0], 12));
  let f = 0, kg = 0, fa = 0; const pais = {};
  for (const n of c.ncm) {
    for (const [ym, v, k] of IMP.serie[n] || []) { if (ult.has(ym)) { f += v; kg += k; } else if (ant.has(ym)) fa += v; }
    for (const [p, v] of IMP.pais[n] || []) pais[p] = (pais[p] || 0) + v;
  }
  if (!f) return null;
  const top = Object.entries(pais).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return { f, kg, var: fa ? f / fa - 1 : null, top, c };
}
// Exportação de 12 meses de uma ficha (mesmos NCMs), com o saldo contra a importação
function expResumo(id) {
  const c = EXP && EXP.materiais[id];
  if (!c) return null;
  const ult = new Set(ultimosMeses(EXP.ultimoMes, 12)), ant = new Set(ultimosMeses(ultimosMeses(EXP.ultimoMes, 13)[0], 12));
  let f = 0, kg = 0, fa = 0, fi = 0; const pais = {};
  for (const n of c.ncm) {
    for (const [ym, v, k] of EXP.serie[n] || []) { if (ult.has(ym)) { f += v; kg += k; } else if (ant.has(ym)) fa += v; }
    for (const [p, v] of EXP.pais[n] || []) pais[p] = (pais[p] || 0) + v;
    if (IMP) for (const [ym, v] of IMP.serie[n] || []) if (ult.has(ym)) fi += v;
  }
  if (!f) return null;
  return { f, kg, var: fa ? f / fa - 1 : null, top: Object.entries(pais).sort((a, b) => b[1] - a[1]).slice(0, 3), saldo: f - fi };
}
// Exportações da ficha para o PipeSystem Pro: FOB e peso em 12 meses (ef, ek), variação (ev), destinos (ed) e série de 24 meses (es)
function expPro(ncms, ult, ult12) {
  if (!EXP) return {};
  const ant = new Set(ultimosMeses(ultimosMeses(EXP.ultimoMes, 13)[0], 12)), s = {}, pais = {};
  let f = 0, kg = 0, fa = 0;
  for (const n of ncms) {
    for (const [ym, v, k] of EXP.serie[n] || []) { s[ym] = (s[ym] || 0) + v; if (ult12.has(ym)) { f += v; kg += k; } else if (ant.has(ym)) fa += v; }
    for (const [p, v, k] of EXP.pais[n] || []) { const x = (pais[p] ||= [0, 0]); x[0] += v; x[1] += k; }
  }
  if (!f) return {};
  return { ef: Math.round(f), ek: Math.round(kg), ev: fa ? Math.round((f / fa - 1) * 1000) / 1000 : null,
    ed: Object.entries(pais).map(([p, [v, k]]) => [p, Math.round(v), Math.round(k)]).filter(x => x[2] > 0 && x[1] / f >= .01).sort((a, b) => b[1] - a[1]).slice(0, 6),
    es: ult.map(ym => Math.round(s[ym] || 0)) };
}
// Resumo compacto de cada ficha do Radar, para a busca do site (busca.json) e o PipeSystem Pro (bolso-dados.json)
const TARIFAS = existsSync('site/importacoes-tarifas.json') ? JSON.parse(readFileSync('site/importacoes-tarifas.json', 'utf8')) : null;
export function impResumoMateriais(D) {
  if (!IMP) return null;
  const ult = ultimosMeses(IMP.ultimoMes, 24), ult12 = new Set(ult.slice(12));
  const itens = [];
  for (const m of D.CATALOG) {
    const r = impResumo(m.id);
    if (!r) continue;
    const s = {}, pais = {}; let cif = 0;
    for (const n of r.c.ncm) {
      for (const [ym, f, , c] of IMP.serie[n] || []) { s[ym] = (s[ym] || 0) + f; if (ult12.has(ym)) cif += c; }
      for (const [p, f, kg] of IMP.pais[n] || []) { const x = (pais[p] ||= [0, 0]); x[0] += f; x[1] += kg; }
    }
    // alíquotas: média dos NCMs ponderada pelo valor importado em 12 meses
    const peso = n => (IMP.serie[n] || []).reduce((t, [ym, f]) => t + (ult12.has(ym) ? f : 0), 0) || 1e-9;
    const media = campo => { let a = 0, w = 0; for (const n of r.c.ncm) { const v = TARIFAS?.ncm[n]?.[campo]; if (v != null) { a += v * peso(n); w += peso(n); } } return w ? Math.round(a / w * 100) / 100 : null; };
    itens.push({ id: m.id, slug: m.id.replace(/^mat-/, ''), n: m.name, cat: m.cat, ch: (m.chaves || []).join(' '), ncm: r.c.ncm, nota: r.c.nota || '',
      f: Math.round(r.f), kg: Math.round(r.kg), v: r.var == null ? null : Math.round(r.var * 1000) / 1000, fr: r.f ? Math.round((cif / r.f - 1) * 1000) / 1000 : 0,
      pa: Object.entries(pais).map(([p, [f, kg]]) => [p, Math.round(f), Math.round(kg)]).filter(x => x[2] > 0 && x[1] / r.f >= .01).sort((a, b) => b[1] - a[1]).slice(0, 8),
      s: ult.map(ym => Math.round(s[ym] || 0)), ii: media('ii'), ipi: media('ipi'), ...expPro(r.c.ncm, ult, ult12) });
  }
  return { ultimoMes: IMP.ultimoMes, inicio: ult[0], ptax: TARIFAS?.ptax || null, itens };
}
// Banner das páginas de Estatísticas (mesmo molde do patrocínio das fichas): anúncio contratado em ANUNCIOS[lugar] ou convite para anunciar
function adEstatHTML(D, lugar) {
  const ad = D.ANUNCIOS && D.ANUNCIOS[lugar];
  if (ad) return `<div class="adslot adslot--sheet"><a class="ad ad--basico ad--sponsored" href="${ad.url}" target="_blank" rel="sponsored noopener">
    <span class="ad__label">Patrocinado</span><img src="/${ad.img}" alt="Anúncio: ${esc(ad.anunciante)}" loading="lazy"></a></div>`;
  const q = `Tenho interesse no espaço publicitário: ${lugar} (Banner Básico, 300 × 100 px). `;
  return `<div class="adslot adslot--sheet"><a class="ad ad--basico" href="/anuncie?assunto=${encodeURIComponent('Banner Básico')}&amp;msg=${encodeURIComponent(q)}#contato" data-plan="Banner Básico" data-question="${esc(q)}">
    <span class="ad__label">Espaço publicitário</span>
    <span class="ad__main"><b>Anuncie para quem pesquisa o mercado</b><small>${esc(lugar)}</small></span>
    <span class="ad__meta"><span class="ad__size">Banner Básico · 300 × 100 px</span><span class="ad__cta">Anuncie →</span></span></a></div>`;
}
// Radar de Compras Públicas no PipeSystem Pro: resumo por ficha (12 meses)
export function cpResumoMateriais(D) {
  if (!CP) return null;
  const itens = [];
  for (const m of D.CATALOG) {
    const k = CP.materiais[m.id], A = k && CP.grupos[k];
    if (!A) continue;
    itens.push({ slug: m.id.replace(/^mat-/, ''), n: m.name, cat: m.cat, ch: (m.chaves || []).join(' '), ncm: CP.ncmPorMat[m.id] || [],
      v: Math.round(A.v), nn: A.n, nc: A.nc, nf: A.nf, s: A.s.map(x => Math.round(x[1])),
      c: A.comp.slice(0, 5).map(x => [x[0], x[2], Math.round(x[3])]), f: A.forn.slice(0, 5).map(x => [x[0], x[1], Math.round(x[3])]),
      pr: A.pr[0] || null });
  }
  return { inicio: CP.meses[0], fim: CP.meses[CP.meses.length - 1], itens };
}
// Itens do Radar no índice de busca do site
export function impItensBusca(D) {
  const R = impResumoMateriais(D);
  if (!R) return [];
  return R.itens.map(x => ({ p: `/importacoes/${x.slug}`, s: 'Radar de Importações e Exportações', id: '', t: x.n,
    x: `${x.n} ${x.cat} ${x.ch} importação importações importado exportação exportações exportado balança comercial NCM ${x.ncm.map(n => n + ' ' + n.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3')).join(' ')}`,
    r: `${usd(x.f)} importados em 12 meses${x.v != null ? ` (${pctBR(x.v)})` : ''}${x.pa[0] ? ` · principal origem: ${x.pa[0][0]} (${pctBR(x.pa[0][1] / x.f, false)})` : ''}${(e => e ? ` · ${usd(e.f)} exportados` : '')(expResumo(x.id))}` }));
}
function impBoxHTML(m) {
  const r = impResumo(m.id);
  if (!r) return '';
  const slug = m.id.replace(/^mat-/, ''), e = expResumo(m.id);
  return `<aside class="impbox">
        <p class="eyebrow">Radar de Importações e Exportações</p>
        <h2 class="page__h">${e ? 'Comércio exterior' : 'Importações'} no Brasil</h2>
        <div class="impbox__kpis"><div><b>${usd(r.f)}</b><small>${e ? 'importados (FOB)' : 'FOB'}, ${mesLongo(ultimosMeses(IMP.ultimoMes, 12)[0])} a ${mesLongo(IMP.ultimoMes)}</small></div>
          ${r.var != null ? `<div><b>${pctBR(r.var)}</b><small>contra os 12 meses anteriores</small></div>` : ''}
          <div><b>${ton(r.kg)}</b><small>${r.kg ? `US$ ${nfBR(r.f / r.kg, 2)}/kg em média` : 'importadas'}</small></div></div>
        <p class="impbox__txt">Principais origens: ${r.top.map(([p, v]) => `${esc(p)} (${pctBR(v / r.f, false)})`).join(', ')}. Dados do Comex Stat (MDIC) até ${mesLongo(IMP.ultimoMes)}, NCM ${r.c.ncm.map(n => n.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3')).join(', ')}.</p>
        ${e ? `<p class="impbox__txt"><b>Exportações:</b> ${usd(e.f)} em 12 meses${e.var != null ? ` (${pctBR(e.var)})` : ''}${e.top[0] ? `, sobretudo para ${e.top.slice(0, 2).map(([p]) => esc(p)).join(' e ')}` : ''}. Saldo comercial: ${e.saldo >= 0 ? '+' : '−'}${usd(Math.abs(e.saldo))}.</p>` : ''}
        <a class="btn btn--sm" href="/importacoes/${slug}">Ver evolução, países, estados e preço por kg →</a>${e ? `
        <a class="btn btn--sm btn--ghost" href="/importacoes/${slug}#exportacoes">Ver as exportações →</a>` : ''}
      </aside>`;
}

// ---------- Radar privado de uma NCM só (site/docs/i-…/radar.json + dados do scripts/comex.mjs com RADAR_NCM) ----------
// Página fora do Google (noindex, fora do sitemap, X-Robots-Tag do vercel.json em /docs/i-…), sem anúncios; só abre quem tem o link.
export function radarPrivadoHTML(url, cfg, imp) {
  const n = cfg.ncm, ncmF = n.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3'), mat = [{ id: 'mat-ncm-' + n, slug: 'ncm-' + n, name: cfg.nome, cat: cfg.setor || 'Comércio exterior', chaves: '' }];
  const j12 = ultimosMeses(imp.ultimoMes, 24);
  const body = `      <div class="sheet__head"><div><p class="eyebrow">Radar de Importações e Exportações · acesso pelo link</p><h1 id="sheetTitle" class="page__title">NCM ${ncmF}</h1></div></div>
      <p class="sheet__desc page__lead">${esc(cfg.resumo)} Quanto o Brasil importa e exporta, mês a mês: países, preço por kg, estados, portos, saldo comercial e custo de importação com impostos. Dados oficiais do Comex Stat (MDIC).</p>
      <div class="radar__modo" role="group" aria-label="Escolha a visão do radar">
        <button type="button" data-modo="imp" aria-pressed="true"><b>Importações</b><small>o que o Brasil compra</small></button>
        <button type="button" data-modo="exp" aria-pressed="false"><b>Exportações</b><small>o que o Brasil vende</small></button>
      </div>
      <div class="radar__per nt__chips" id="radarPer" role="group" aria-label="Escolha o período"><span class="radar__perrot">Período</span><button type="button" class="nt__chip" aria-pressed="true">Últimos 12 meses</button></div>
      <p class="radar__pertxt" id="radarPerTxt">Mostrando <b>${mesLongo(j12[12])} a ${mesLongo(imp.ultimoMes)}</b> (12 meses móveis), comparado com ${mesLongo(j12[0])} a ${mesLongo(j12[11])}.</p>
      <div class="imp" id="imp">
        <p class="imp__data" id="impData">Dados até ${mesLongo(imp.ultimoMes)}</p>
        <div id="impInicio" hidden><div id="impResumo"></div><div class="imp__busca"><input id="impBusca" type="search" hidden><div class="nt__chips" id="impCats"></div><ol class="imp__lista" id="impLista"></ol></div><div id="impDestaques"></div></div>
        <div id="impDetalhe"></div>
      </div>
      <div class="imp" id="exp" hidden>
        <p class="imp__data" id="expData">Dados até ${mesLongo(imp.ultimoMes)}</p>
        <div id="expInicio" hidden><div id="expResumo"></div><div class="imp__busca"><input id="expBusca" type="search" hidden><div class="nt__chips" id="expCats"></div><ol class="imp__lista" id="expLista"></ol></div><div id="expDestaques"></div></div>
        <div id="expDetalhe"></div>
      </div>
      <section class="imp__sobre">
        <h2 class="page__h">Sobre os dados</h2>
        <ul>
          <li><b>Fonte:</b> <a href="https://comexstat.mdic.gov.br/" target="_blank" rel="noopener noreferrer">Comex Stat</a> (MDIC), NCM ${ncmF}, desde janeiro de 2022. Atualizado pelo MDIC em ${imp.atualizado.split('-').reverse().join('/')}.</li>
          <li><b>Período:</b> o padrão são os últimos 12 meses publicados, comparados com os 12 anteriores. No seletor dá para ver cada ano desde 2022; o ano corrente vai de janeiro ao último mês publicado e é comparado com os mesmos meses do ano anterior.</li>
          <li><b>FOB:</b> valor no porto de embarque, em dólares. <b>CIF:</b> FOB mais frete e seguro internacional, sem impostos.</li>
          <li><b>Custo de importação:</b> o simulador usa o Imposto de Importação (Resolução Gecex 272/2021), o IPI (TIPI), PIS e COFINS-Importação, AFRMM, taxa Siscomex e ICMS "por dentro", com o dólar PTAX. É uma estimativa.</li>
          <li><b>Sigilo:</b> o Comex Stat não divulga o nome de importadores e exportadores; o estado é o da empresa.</li>
        </ul>
      </section>
      <script>window.IMP_MAT = ${JSON.stringify(mat).replace(/</g, '\\u003c')}; window.RADAR_CFG = { dados: '${url.replace(/\/$/, '')}', fixo: 'mat-ncm-${n}' };</script>
      <script src="/importacoes.js" defer></script>
      <script src="/exportacoes.js" defer></script>`;
  return page({ url, body, wide: true, glossSkip: '-', title: `Radar NCM ${ncmF}: importações e exportações | PipeSystem`,
    description: `Importações e exportações brasileiras da NCM ${ncmF} (Comex Stat).`, crumbs: [{ name: 'Início', url: '/' }, { name: `Radar NCM ${ncmF}`, url }] })
    .replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex, nofollow, noarchive">')
    .replace(/\s*<link rel="canonical"[^>]*>/, '')
    .replace(/<link rel="stylesheet" href="\/styles\.css">(?!\s*<link rel="stylesheet" href="\/tema-claro)/, '<link rel="stylesheet" href="/styles.css">\n  <link rel="stylesheet" href="/tema-claro.css">');
}

// ---------- geração ----------
export function generate(D, outDir) {
  const COTBOXES = {};   // caixas "Cotar este item" por ficha: as páginas próprias trazem a sua; a ficha aberta por cima do catálogo busca em /cotbox.json
  const pages = [];
  const { linkNorms, normTags } = D;
  const productById = Object.fromEntries(D.PRODUCTS.map(p => [p.id, p]));
  const materialById = Object.fromEntries(D.CATALOG.map(m => [m.id, m]));
  const materialOf = id => materialById[D.MATERIAL_OF_PRODUCT[id] || id];
  const systemsUsing = m => D.SYSTEMS.filter(s => (s.produtos || []).some(id => (D.MATERIAL_OF_PRODUCT[id] || id) === m.id));
  const normNote = '<p class="tags__note">Clique na norma para ver o resumo ou comprar no site oficial.</p>';
  const links = arr => `<p class="relprod">${arr.map(([href, name]) => `<a href="${href}">${esc(name)}</a>`).join('')}</p>`;

  // Sistemas
  for (const s of D.SYSTEMS) {
    const url = pathOf.sistema(s.id);
    const svg = s.svg.replace(/<path class="(p2?|pe)([^"]*)"([^>]*)\/>/g, m => m + m.replace(/class="[^"]*"/, 'class="flowline"'));
    const fotos = D.SYSTEM_PHOTOS[s.id] || [];
    const outros = D.SYSTEMS.filter(x => x.id !== s.id);
    const body = `      <div class="sheet__head"><span class="sys__dot sys__dot--lg" style="--c:${s.color}"></span>
        <div><p class="eyebrow">Sistema hidráulico</p><h1 id="sheetTitle" class="page__title"${s.novo ? ' data-novo' : ''}>${esc(s.name)}</h1></div></div>
      ${D.revisaoHTML(s)}
      <figure class="sysfig" style="--c:${s.color}">
        <svg viewBox="0 0 320 170" role="img" aria-label="Esquema ilustrativo: ${esc(s.name)}">${svg}</svg>
        <figcaption>Esquema ilustrativo, sem escala</figcaption>
      </figure>
      ${fotosHTML(fotos, fotos.some(f => f.ia) ? 'Instalações' : 'Instalações reais')}
      <p class="sheet__desc page__lead">${linkNorms(s.desc)}</p>
      <div class="prod__cols">
        <section><h2 class="page__h">Componentes principais</h2><ul>${list(s.componentes, linkNorms)}</ul></section>
        <section><h2 class="page__h">Pontos de atenção</h2><ul>${list(s.cuidados, linkNorms)}</ul></section>
      </div>
      <h2 class="page__h">Normas de referência</h2>
      <p class="tags tags--links">${normTags(s.normas)}</p>${normNote}
      ${D.adFichaHTML('Sistemas hidráulicos', true)}
      <h2 class="page__h">Produtos e materiais usados</h2>${links([...new Set(s.produtos.map(materialOf).filter(Boolean))].map(m => [pathOf.material(m.id), m.name]))}
      ${cotarFaixa(`Materiais para ${s.name}`, 'Vai comprar os materiais deste sistema?')}
      ${ebookBannerSistema(s.id)}
      <h2 class="page__h">Outros sistemas</h2>${links(outros.map(x => [pathOf.sistema(x.id), x.name]))}
      <div class="sheet__actions">
        <a href="${contato('Consulta técnica', `Pergunta sobre ${s.name}: `)}" class="btn">Fazer uma pergunta</a>
        <a href="${cotar(`Materiais para ${s.name}`)}" class="btn btn--ghost">Cotar os materiais</a>
      </div>`;
    pages.push({ url, images: fotos.map(f => abs(f.src)), html: page({
      url, body, reviewed: D.revisaoData(s),
      title: SEO_MANUAL[url]?.title || titulo(`${s.name} — sistema hidráulico: componentes e normas | PipeSystem`, `${s.name} — componentes e normas | PipeSystem`, `${s.name} — sistema hidráulico | PipeSystem`, `${s.name} | PipeSystem`, `${semParenteses(s.name)} | PipeSystem`),
      description: SEO_MANUAL[url]?.description || cut(`${plain(s.desc)}`, 158),
      image: fotos[0] && abs(fotos[0].src), imageAlt: fotos[0] && fotos[0].alt, keywords: [s.name, ...s.normas].join(', '),
      crumbs: [{ name: 'Início', url: '/' }, { name: 'Sistemas hidráulicos', url: '/sistemas' }, { name: s.name, url }],
    }) });
  }

  // Catálogo de materiais
  for (const m of D.CATALOG) {
    const url = pathOf.material(m.id); const foto = materialPhoto(D, m);
    const p = productById[m.rel] || (m.tipos ? { tipos: m.tipos, escolha: m.escolha || [], normas: [], fotos: m.fotos } : null); const vejas = [].concat(m.veja || []).map(id => materialById[id]).filter(Boolean); const fabs = D.MANUFACTURERS[m.id] || [];
    const normas = [...new Set([...m.normas, ...(p ? p.normas : [])])]; const sist = systemsUsing(m);
    // a foto de divulgação do fabricante (fab) vale mais que as fotos genéricas do guia técnico
    const fotos = foto && foto.fab ? null : p && p.fotos && p.fotos.length ? p.fotos : m.fotos && m.fotos.length ? m.fotos : null;
    const importers = fabs.length > 0 && fabs.every(f => f[2] === 'M'); const misto = fabs.some(f => f[2] === 'M');
    const mesmos = D.CATALOG.filter(x => (x.cat === m.cat || (x.tambem || []).includes(m.cat)) && x.id !== m.id);
    const fig = fotos ? fotosHTML(fotos) : foto ? `<figure class="matfig matfig--foto matfig--zoom" tabindex="0" role="button" aria-label="Ampliar foto: ${esc(plain(foto.legenda))}" data-legenda="${esc(plain(foto.legenda))}">
        <img src="${esc(rel(foto.src))}" alt="${esc(foto.alt)}"${dims(foto.src)}${foto.inteira ? ' class="inteira"' : ''} decoding="async">
        <figcaption>${foto.legenda} · Foto: <a href="${esc(foto.fonte)}" target="_blank" rel="noopener noreferrer" class="notranslate" translate="no">${esc(foto.autor)}</a>${foto.fab ? ' (imagem de divulgação do fabricante)' : ` (<a href="${esc(foto.licUrl)}" target="_blank" rel="noopener noreferrer">${esc(foto.licenca)}</a>), via Wikimedia Commons`}</figcaption>
      </figure>` : `<figure class="matfig" style="--m:${m.tone}">
        <svg viewBox="0 0 200 120" role="img" aria-label="Ilustração: ${esc(m.name)}">${D.MATERIAL_ART[m.art](m.tone, m.tone2)}</svg>
        <figcaption>Ilustração representativa</figcaption>
      </figure>`;
    const body = `      <div class="sheet__head"><div><p class="eyebrow">Catálogo · ${esc(m.cat)}</p><h1 id="sheetTitle" class="page__title"${m.novo ? ' data-novo' : ''}>${esc(m.name)}</h1></div><button type="button" class="sheet__print" data-imprimir>Imprimir ficha</button><a class="sheet__fechar" href="/materiais?cat=${encodeURIComponent(m.cat)}" data-fechar aria-label="Fechar ficha" title="Fechar ficha">×</a></div>
      ${D.revisaoHTML(m)}
      ${fig}${COMO[m.id] ? `<figure class="matfig matfig--anim"><figcaption class="matfig__tit">${esc(COMO[m.id].t)}</figcaption>${COMO[m.id].svg}</figure>` : ''}${(D.MATERIAL_EXTRA[m.id] || []).map(f => `<figure class="matfig matfig--foto matfig--zoom" tabindex="0" role="button" aria-label="Ampliar imagem: ${esc(plain(f.legenda))}" data-legenda="${esc(plain(f.legenda))}">
        <img src="${esc(rel(f.src))}" alt="${esc(f.alt)}"${dims(f.src)} class="inteira" loading="lazy" decoding="async">
        <figcaption>${f.legenda} · ${f.autor ? `Foto: <a href="${esc(f.fonte)}" target="_blank" rel="noopener noreferrer" class="notranslate" translate="no">${esc(f.autor)}</a> (imagem de divulgação do fabricante)` : D.IA_CREDITO}</figcaption>
      </figure>`).join('')}
      <p class="sheet__desc page__lead">${linkNorms(m.desc)}</p>
      ${(COTBOXES[m.id.replace(/^mat-/, '')] = cotBox(m, m.id.replace(/^mat-/, '')))}
      ${p ? tabelasHTML(p.tabelas, linkNorms) : ''}
      <h2 class="page__h">Dados técnicos</h2>
      <table class="specs"><tbody>${m.specs.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${linkNorms(v)}</td></tr>`).join('')}</tbody></table>
      ${tabelasHTML(m.tabelas, linkNorms)}
      ${p ? `<div class="prod__cols">
        <section><h2 class="page__h">Tipos</h2><ul>${list(p.tipos, linkNorms)}</ul></section>
        <section><h2 class="page__h">Como escolher</h2><ul>${list(p.escolha, linkNorms)}</ul></section>
      </div>` : ''}
      <h2 class="page__h">Aplicações</h2><p class="sheet__desc">${linkNorms(m.apps)}.</p>
      <h2 class="page__h">Normas de referência</h2>
      <p class="tags tags--links">${normTags(normas)}</p>${normNote}
      ${vejas.map(veja => `<p class="relprod"><a href="${pathOf.material(veja.id)}">Veja também: ${esc(veja.name)} →</a></p>`).join('')}
      ${sist.length ? `<h2 class="page__h">Onde é usado</h2>${links(sist.map(x => [pathOf.sistema(x.id), x.name]))}` : ''}
      ${impBoxHTML(m)}
      ${D.adFichaHTML(m.cat, true, m.name)}
      ${fabs.length ? `<h2 class="page__h">${importers ? 'Importadores' : misto ? 'Fabricantes e importadores' : 'Fabricantes'}</h2>
      <ul class="fabs">${fabs.map(([n, u, o]) => `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">
        <span class="fabs__name notranslate" translate="no">${esc(n)}</span><span class="fabs__site notranslate" translate="no">${new URL(u).hostname.replace(/^www\./, '')} ↗</span>${D.logoFab(u)}</a>`
        : `<span class="fabs__nolink"><span class="fabs__name notranslate" translate="no">${esc(n)}</span><span class="fabs__site">site em breve</span></span>`}
        ${D.certFab(m.id, n)}${D.origemFab(o, n)}</li>`).join('')}</ul>
      ${D.certNota(m.id)}<p class="fabs__note">Lista indicativa, sem vínculo comercial com a PipeSystem. Sua empresa ${importers ? 'importa ou distribui' : misto ? 'fabrica ou importa' : 'fabrica'} este produto? <a href="/anuncie">Anuncie aqui</a>.</p>` : ''}
      ${D.cmpTiposHTML(m.id, 'h2')}
      ${D.bimBoxHTML(m.id, 'h2')}
      ${D.cmpLinksHTML(m.id, 'h2')}
      ${D.rqFichaHTML(m.id, 'h2')}
      ${mesmos.length ? `<h2 class="page__h">Outros itens de ${esc(m.cat)}</h2>${links(mesmos.map(x => [pathOf.material(x.id), x.name]))}` : ''}
      <div class="sheet__actions">
        <a href="${cotar(m.name)}" class="btn">Cotar este item</a>
        <a href="${contato('Consulta técnica', `Consulta sobre ${m.name}: `)}" class="btn btn--ghost">Consulta técnica</a>
      </div>`;
    const imgs = fotos ? fotos.map(f => abs(f.src)) : foto ? [abs(foto.src)] : [];
    const capa = fotos ? fotos[0] : foto;
    pages.push({ url, images: imgs, html: page({
      url, body, wide: !!((p && p.tabelas) || m.tabelas), reviewed: D.revisaoData(m),
      title: titulo(`${m.name} — dados técnicos, tipos, normas e fabricantes | PipeSystem`, `${m.name} — tipos, normas e fabricantes | PipeSystem`, `${m.name} — ficha técnica | PipeSystem`, `${m.name} | PipeSystem`, `${semParenteses(m.name)} — ficha técnica | PipeSystem`, `${semParenteses(m.name)} | PipeSystem`, semParenteses(m.name)),
      description: cut(`${plain(m.desc)} Dados técnicos, normas e ${importers ? 'importadores' : 'fabricantes'}.`, 158),
      image: capa && abs(capa.src), imageAlt: capa && capa.alt, keywords: [...new Set([m.name, m.cat, ...normas, ...(m.chaves || []), ...fabs.map(f => f[0])])].join(', '),
      crumbs: [{ name: 'Início', url: '/' }, { name: 'Catálogo de produtos e materiais', url: '/materiais' }, { name: m.name, url }],
    }) });
  }

  // Glossário técnico: índice (/glossario) e uma página por termo (/glossario/<termo>)
  const G = D.GLOSSARIO, gById = Object.fromEntries(G.map(x => [x.id, x]));
  const SET_ID = BASE + '/glossario#glossario';
  const gCrumbs = [{ name: 'Início', url: '/' }, { name: 'Guias práticos', url: '/guias-praticos' }, { name: 'Glossário técnico', url: '/glossario' }];
  const letterOf = x => x.t.normalize('NFD').replace(/[̀-ͯ]/g, '')[0].toUpperCase();
  const gLetters = [...new Set(G.map(letterOf))];
  {
    const url = '/glossario';
    const body = `      <div class="sheet__head"><div><p class="eyebrow">Guias práticos</p><h1 id="sheetTitle" class="page__title">Glossário técnico da hidráulica</h1></div></div>
      <p class="sheet__desc page__lead">${G.length} termos da hidráulica com o nome em inglês, a fórmula, a norma e o link para a ficha ou a calculadora.</p>
      <nav class="glindex__letters" aria-label="Letra inicial">${gLetters.map(l => `<a href="#letra-${l}">${l}</a>`).join('')}</nav>
      <div class="glindex">${gLetters.map(l => `
        <h2 class="page__h" id="letra-${l}">${l}</h2>
        <dl>${G.filter(x => letterOf(x) === l).map(x => `<div><dt><a href="/glossario/${x.id}">${esc(x.t)}</a> <span class="glterm__en" lang="en">${esc(x.en)}</span></dt><dd>${esc(x.def)}</dd></div>`).join('')}</dl>`).join('')}
      </div>
      <div class="sheet__actions">
        <a href="/guias-praticos" class="btn">Ver os guias práticos</a>
        <a href="${contato('Consulta técnica', 'Sugestão de termo para o glossário: ')}" class="btn btn--ghost">Sugerir um termo</a>
      </div>`;
    pages.push({ url, images: [], html: page({ url, body, glossSkip: '-',
      title: 'Glossário de hidráulica e condução de fluidos | PipeSystem',
      description: cut(`${G.length} termos de instalações hidráulicas explicados: perda de carga, golpe de aríete, NPSH, fecho hídrico, SDR, UHC, termofusão e mais, com fórmulas e normas.`, 158),
      crumbs: gCrumbs,
      ld: [{ '@type': 'DefinedTermSet', '@id': SET_ID, name: 'Glossário técnico PipeSystem', url: BASE + url, inLanguage: 'pt-BR',
        hasDefinedTerm: G.map(x => ({ '@type': 'DefinedTerm', name: x.t, url: BASE + '/glossario/' + x.id })) }],
    }) });
  }
  for (const id of Object.keys(GLOSSARIO_EXTRA)) if (!gById[id]) throw new Error('Termo inexistente em glossario-extra: ' + id);
  const extraGlossario = e => !e ? '' : [e.pratica && `<h2 class="page__h">Na prática</h2><p class="sheet__desc">${e.pratica}</p>`,
    e.valores && `<h2 class="page__h">Valores de referência</h2><dl class="glpage__valores">${e.valores.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`,
    e.exemplo && `<h2 class="page__h">Exemplo</h2><p class="sheet__desc">${e.exemplo}</p>`,
    e.erros && `<h2 class="page__h">Erros comuns</h2><ul class="glpage__erros">${e.erros.map(t => `<li>${t}</li>`).join('')}</ul>`].filter(Boolean).join(' ');
  for (const x of G) {
    const url = '/glossario/' + x.id;
    const ver = x.ver.filter(v => gById[v]);
    const mesmos = G.filter(y => y.tema === x.tema && y.id !== x.id);
    const body = `      <div class="sheet__head"><div><p class="eyebrow">Glossário técnico · ${esc(x.tema)}</p><h1 id="sheetTitle" class="page__title">${esc(x.t)}</h1></div></div>
      <p class="glpage__en" lang="en">Em inglês: ${esc(x.en)}</p>
      <p class="glpage__answer"><b>O que é:</b> ${x.def}</p>
      ${x.exp ? `<h2 class="page__h">Como funciona</h2><p class="sheet__desc">${x.exp}</p>` : ''}
      ${x.f ? `<div class="formula">${x.f[0]}<small>${x.f[1]}</small></div>` : ''}
${extraGlossario(GLOSSARIO_EXTRA[x.id])}
      ${x.norma ? `<h2 class="page__h">Norma de referência</h2><p class="tags tags--links">${normTags(x.norma.split(' · '))}</p>${normNote}` : ''}
      ${x.links.length ? `<h2 class="page__h">No portal</h2>${links(x.links.map(([n, u]) => [u, n]))}` : ''}
      ${ver.length ? `<h2 class="page__h">Termos relacionados</h2>${links(ver.map(v => ['/glossario/' + v, gById[v].t]))}` : ''}
      ${mesmos.length ? `<h2 class="page__h">Outros termos de ${esc(x.tema)}</h2>${links(mesmos.map(y => ['/glossario/' + y.id, y.t]))}` : ''}
      ${ebookBannerGlossario()}
      <div class="sheet__actions">
        <a href="/glossario" class="btn">Ver todo o glossário</a>
        <a href="${contato('Consulta técnica', `Dúvida sobre ${x.t}: `)}" class="btn btn--ghost">Fazer uma pergunta</a>
      </div>`;
    pages.push({ url, images: [], html: page({ url, body, glossSkip: x.id,
      title: SEO_MANUAL[url]?.title || titulo(`${x.t}: o que é — Glossário técnico | PipeSystem`, `${x.t}: o que é — Glossário | PipeSystem`, `${x.t}: o que é | PipeSystem`, `${x.t} | PipeSystem`),
      description: SEO_MANUAL[url]?.description || cut(`${plain(x.def)} ${plain(x.exp || '')}`, 158),
      keywords: [x.t, x.en, x.tema, x.norma].filter(Boolean).join(', '),
      crumbs: [...gCrumbs, { name: x.t, url }],
      ld: [{ '@type': 'DefinedTerm', '@id': BASE + url + '#termo', name: x.t, alternateName: x.en, description: plain(x.def), url: BASE + url, inDefinedTermSet: SET_ID }],
    }) });
  }

  // Comparativos: índice (/comparativos) e uma página por comparativo (/comparativos/<tema>)
  {
    const cCrumbs = [{ name: 'Início', url: '/' }, { name: 'Guias práticos', url: '/guias-praticos' }, { name: 'Comparativos', url: '/comparativos' }];
    const url = '/comparativos';
    const body = `      <div class="sheet__head"><div><p class="eyebrow">Guias práticos</p><h1 id="sheetTitle" class="page__title">Comparativos: qual material ou sistema escolher?</h1></div></div>
      <p class="sheet__desc page__lead">Comparativos neutros, por material e sistema (sem marcas), com temperatura e pressão, vida útil, incêndio, junta, mão de obra, normas, custo de referência SINAPI e as fontes de cada dado.</p>
      <dl class="glindex">${D.CMPS.map(c => `<div><dt><a href="/comparativos/${c.id}">${esc(c.titulo)}</a></dt><dd>${esc(c.resumo.replace(/\{\w+\}/g, ''))}</dd></div>`).join('')}</dl>
      <div class="sheet__actions"><a href="/guias-praticos" class="btn">Ver os guias práticos</a></div>`;
    pages.push({ url, images: [], html: page({ url, body, glossSkip: '-',
      title: 'Comparativos de materiais e sistemas hidráulicos | PipeSystem',
      description: cut('Qual escolher? CPVC, PPR, PEX ou cobre; PVC ou ferro fundido no esgoto; PEAD, PVC-O ou ferro dúctil; gaveta ou esfera: comparativos com fontes e custo SINAPI.', 158),
      crumbs: cCrumbs }) });
    for (const c of D.CMPS) {
      const u = '/comparativos/' + c.id;
      const outros = D.CMPS.filter(x => x.id !== c.id);
      const body = `      <div class="sheet__head"><div><p class="eyebrow">Comparativo · ${esc(c.tema)}</p><h1 id="sheetTitle" class="page__title">${esc(c.titulo)}</h1></div></div>
      ${D.revisaoHTML({})}
      ${D.comparativoHTML(c, { page: true, uf: 'SP', erros: '/guias-praticos', cotacao: cotar(`Comparativo: ${c.titulo}`) })}
      <p class="cp-note">Custos em São Paulo. Na <a href="/guias-praticos">página de Guias práticos</a> você escolhe o estado.</p>
      ${ebookBannerComparativo()}
      <h2 class="page__h">Outros comparativos</h2>${links(outros.map(x => ['/comparativos/' + x.id, x.titulo]))}`;
      pages.push({ url: u, images: [], html: page({ url: u, body, wide: true, reviewed: D.revisaoData({}),
        title: titulo(`${c.titulo} Comparativo | PipeSystem`, `${c.titulo} | PipeSystem`, `${ateInterrogacao(c.titulo)} Comparativo | PipeSystem`, `${ateInterrogacao(c.titulo)} | PipeSystem`, `${ateDoisPontos(c.titulo)} — comparativo | PipeSystem`, `${ateDoisPontos(c.titulo)} | PipeSystem`, `${semParenteses(ateDoisPontos(c.titulo))} | PipeSystem`),
        description: cut(plain(c.resumo.replace(/\{\w+\}/g, '')), 158),
        keywords: [...new Set([c.tema, ...c.opcoes.map(o => o[0]), ...(c.chaves || [])])].join(', '),
        crumbs: [...cCrumbs, { name: c.titulo, url: u }] }) });
    }
  }

  // Notícias do setor (/noticias): lista curada toda semana em site/noticias.json, das mais novas para as mais antigas
  if (existsSync('site/noticias.json')) {
    const N = JSON.parse(readFileSync('site/noticias.json', 'utf8'));
    const url = '/noticias';
    const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const br = d => d.split('-').reverse().join('/');
    const cats = [...new Set(N.itens.map(n => n.categoria))];
    const ufs = [...new Set(N.itens.map(n => n.uf).filter(Boolean))].sort();
    const relTitulo = Object.fromEntries(D.CMPS.map(c => ['/comparativos/' + c.id, c.titulo]));
    // Lotes de 7 dias contados a partir da última atualização
    const ref = Date.parse(N.atualizado);
    const lote = d => {
      const k = Math.max(0, Math.floor((ref - Date.parse(d)) / 864e5 / 7));
      const fim = new Date(ref - k * 7 * 864e5), ini = new Date(fim - 6 * 864e5);
      const f = x => `${x.getUTCDate()} ${MES[x.getUTCMonth()]}`;
      return k === 0 ? `Atualização mais recente · ${f(ini)} a ${f(fim)}` : `${f(ini)} a ${f(fim)} de ${fim.getUTCFullYear()}`;
    };
    let atual = '';
    const lista = N.itens.map(n => {
      const g = lote(n.data); const cab = g !== atual ? `<li class="nt__lote">${g}</li>` : ''; atual = g;
      const [a, m, d] = n.data.split('-');
      return `${cab}<li class="nt__item" data-cat="${esc(n.categoria)}" data-uf="${esc(n.uf || '')}"${n.oportunidade ? ' data-op="1"' : ''}>
        <time class="nt__data" datetime="${n.data}"><b>${d}</b>${MES[m - 1]} ${a}</time>
        <div><p class="nt__meta"><span class="nt__tag nt__tag--cat">${esc(n.categoria)}</span>${n.uf ? `<span class="nt__tag">${esc(n.uf)}</span>` : ''}${n.valor ? `<span class="nt__tag nt__tag--valor">${esc(n.valor)}</span>` : ''}${n.oportunidade ? '<span class="nt__tag nt__tag--op">Oportunidade de negócio</span>' : ''}</p>
        <h2 class="nt__titulo"${n.novo ? ' data-novo' : ''}><a href="${esc(n.link)}" target="_blank" rel="noopener nofollow">${esc(n.titulo)}</a></h2>
        ${n.resumo ? `<p class="nt__resumo">${esc(n.resumo)}</p>` : ''}
        <p class="nt__fonte"><span>Fonte: ${esc(n.fonte)}</span>${n.relacionado && relTitulo[n.relacionado] ? `<a href="${n.relacionado}">No portal: ${esc(relTitulo[n.relacionado])} →</a>` : ''}</p></div></li>`;
    }).join('');
    const body = `      <div class="nt__hero">
        <p class="nt__sobre">Portal de Hidráulica</p>
        <h1 id="sheetTitle" class="nt__h1">Notícias do setor</h1>
        <p class="nt__lead">Investimentos, obras, leilões, lançamentos e normas de saneamento, instalações hidráulicas, gás, indústria e combate a incêndio. Selecionadas toda semana, das mais recentes para as mais antigas.</p>
        <p class="nt__abas"><a href="#ntLista">Notícias do setor</a><a href="#cursos">Cursos, treinamentos e eventos</a><a href="#vagas">Vagas do setor</a></p>
      </div>
      <div class="nt__filtros" role="group" aria-label="Filtrar notícias">
        <div class="nt__chips" id="ntCats"><button type="button" class="nt__chip" aria-pressed="true" data-c="">Todas</button>${cats.map(c => `<button type="button" class="nt__chip" aria-pressed="false" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
        <select id="ntUf" aria-label="Estado"><option value="">Todos os estados</option>${ufs.map(u => `<option>${u}</option>`).join('')}</select>
        <input id="ntBusca" type="search" placeholder="Buscar: Sanepar, adutora, leilão..." aria-label="Buscar nas notícias">
        <label class="nt__op"><input type="checkbox" id="ntOp"> Só oportunidades de negócio</label>
      </div>
      <ol class="nt" id="ntLista">${lista}</ol>
      <p class="nt__vazio" id="ntVazio" hidden>Nenhuma notícia com esses filtros.</p>
      <p class="nt__nota">Os títulos, as datas e os links são das fontes originais; cada notícia abre no site que a publicou. Os resumos são escritos pelo PipeSystem. Viu uma notícia do setor que não está aqui? <a href="${contato('Sugestão de notícia', 'Link da notícia: ')}">Envie para nós</a>.</p>
      <script>
      (() => {
        const $ = id => document.getElementById(id), itens = [...document.querySelectorAll('#ntLista .nt__item')], lotes = [...document.querySelectorAll('#ntLista .nt__lote')];
        let cat = '';
        const filtra = () => {
          const u = $('ntUf').value, q = $('ntBusca').value.trim().toLowerCase(), op = $('ntOp').checked;
          let n = 0;
          for (const li of itens) { const ok = (!cat || li.dataset.cat === cat) && (!u || li.dataset.uf === u) && (!op || li.dataset.op) && (!q || li.textContent.toLowerCase().includes(q)); li.hidden = !ok; n += ok ? 1 : 0; }
          for (const l of lotes) { let x = l.nextElementSibling, vis = false; while (x && !x.classList.contains('nt__lote')) { vis ||= !x.hidden; x = x.nextElementSibling; } l.hidden = !vis; }
          $('ntVazio').hidden = n > 0;
        };
        $('ntCats').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; $('ntCats').querySelectorAll('.nt__chip').forEach(x => x.setAttribute('aria-pressed', x === b)); filtra(); });
        ['ntUf', 'ntBusca', 'ntOp'].forEach(id => $(id).addEventListener('input', filtra));
      })();
      </script>
      ${cursosHTML()}
      ${vagasHTML()}`;
    pages.push({ url, images: [], html: page({ url, body, wide: true, glossSkip: '-',
      title: 'Notícias de hidráulica, saneamento, gás e construção | PipeSystem',
      description: cut('Investimentos, obras, leilões, lançamentos e normas de saneamento, instalações hidráulicas, gás, indústria e combate a incêndio, selecionados toda semana.', 158),
      keywords: ['notícias', 'saneamento', 'hidráulica', 'construção', 'leilão', 'investimento', 'lançamento', ...cats,
        'cursos', 'treinamentos', 'eventos', 'feiras', 'capacitação', 'curso de instalador hidráulico', 'curso de encanador', 'NBR 5626', 'sprinklers', 'bombas',
        'vagas', 'emprego', 'vaga de encanador', 'bombeiro hidráulico', 'projetista hidráulico', 'tubulação industrial', 'operador de ETA'].join(', '),
      crumbs: [{ name: 'Início', url: '/' }, { name: 'Notícias', url }],
      ld: [{ '@type': 'ItemList', '@id': BASE + url + '#lista', itemListOrder: 'https://schema.org/ItemListOrderDescending', numberOfItems: N.itens.length,
        itemListElement: N.itens.slice(0, 50).map((n, i) => ({ '@type': 'ListItem', position: i + 1, url: n.link, name: n.titulo })) }],
    }) });
  }

  // Radar de Importações: importações brasileiras dos materiais do catálogo (Comex Stat)
  if (IMP) {
    const url = '/importacoes';
    const mats = D.CATALOG.filter(m => IMP.materiais[m.id]).map(m => ({ id: m.id, slug: m.id.replace(/^mat-/, ''), name: m.name, cat: m.cat, chaves: (m.chaves || []).join(' ') }));
    const com = mats.map(m => ({ m, r: impResumo(m.id) })).filter(x => x.r);
    // Botão para escolher a visão (Importações ou Exportações) e o contêiner da visão Exportações (site/exportacoes.js)
    const RADAR_MODO = EXP ? `<div class="radar__modo" role="group" aria-label="Escolha a visão do radar">
        <button type="button" data-modo="imp" aria-pressed="true"><b>Importações</b><small>o que o Brasil compra</small></button>
        <button type="button" data-modo="exp" aria-pressed="false"><b>Exportações</b><small>o que o Brasil vende</small></button>
      </div>` : '';
    // Seletor de período (site/importacoes.js preenche os anos); o texto já sai com o padrão, para quem não roda JavaScript
    const j12 = ultimosMeses(IMP.ultimoMes, 24);
    const RADAR_PER = `<div class="radar__per nt__chips" id="radarPer" role="group" aria-label="Escolha o período"><span class="radar__perrot">Período</span><button type="button" class="nt__chip" aria-pressed="true">Últimos 12 meses</button></div>
      <p class="radar__pertxt" id="radarPerTxt">Mostrando <b>${mesLongo(j12[12])} a ${mesLongo(IMP.ultimoMes)}</b> (12 meses móveis), comparado com ${mesLongo(j12[0])} a ${mesLongo(j12[11])}.</p>`;
    const EXP_HTML = EXP ? `<div class="imp" id="exp" hidden>
        <p class="imp__data" id="expData">Dados até ${mesLongo(EXP.ultimoMes)}</p>
        <div id="expInicio">
          <div id="expResumo"></div>
          <div class="imp__busca">
            <label for="expBusca">Procure um material ou NCM</label>
            <input id="expBusca" type="search" placeholder="Ex.: torneira, bomba centrífuga, 8481.80" autocomplete="off">
            <div class="nt__chips" id="expCats" role="group" aria-label="Filtrar por categoria"></div>
            <ol class="imp__lista" id="expLista"></ol>
          </div>
          <div id="expDestaques"></div>
        </div>
        <div id="expDetalhe" hidden></div>
      </div>` : '';
    const body = `      <div class="sheet__head"><div><p class="eyebrow">Ferramenta gratuita · Novo</p><h1 id="sheetTitle" class="page__title">Radar de Importações e Exportações</h1></div></div>
      <p class="sheet__desc page__lead">Quanto o Brasil importa e exporta de cada material, mês a mês: países de origem e de destino, preço por kg, estados, portos e o saldo da balança comercial. Dados oficiais do Comex Stat.</p>
      ${adEstatHTML(D, 'Estatísticas — Radar de Importações')}
      ${RADAR_MODO}
      ${RADAR_PER}
      <div class="imp" id="imp">
        <p class="imp__data" id="impData">Dados até ${mesLongo(IMP.ultimoMes)}</p>
        <div id="impInicio">
          <div id="impResumo"></div>
          <div class="imp__busca">
            <label for="impBusca">Procure um material ou NCM</label>
            <input id="impBusca" type="search" placeholder="Ex.: válvula borboleta, PPR, 8481.80.97" autocomplete="off">
            <div class="nt__chips" id="impCats" role="group" aria-label="Filtrar por categoria"></div>
            <ol class="imp__lista" id="impLista">${com.map(({ m, r }) => `<li><a href="/importacoes/${m.slug}" data-m="${m.id}">${esc(m.name)}<small>${usd(r.f)}</small></a></li>`).join('')}</ol>
          </div>
          <div id="impDestaques"></div>
        </div>
        <div id="impDetalhe" hidden></div>
      </div>
      ${EXP_HTML}
      <section class="imp__sobre">
        <h2 class="page__h">Sobre os dados</h2>
        <ul>
          <li><b>Fonte:</b> <a href="https://comexstat.mdic.gov.br/" target="_blank" rel="noopener noreferrer">Comex Stat</a>, estatística oficial do comércio exterior brasileiro (Ministério do Desenvolvimento, Indústria, Comércio e Serviços), por NCM de 8 dígitos.</li>
          <li><b>Licença:</b> os dados organizados pela PipeSystem nesta página podem ser reutilizados sob a licença <a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" target="_blank" rel="license noopener noreferrer">Creative Commons Atribuição 4.0 (CC BY 4.0)</a>, citando a PipeSystem e o link desta página.</li>
          <li><b>Período:</b> o padrão são os últimos 12 meses publicados pelo MDIC (12 meses móveis), comparados com os 12 meses anteriores. No seletor de período dá para ver cada ano desde 2022; o ano corrente vai de janeiro ao último mês publicado e é comparado com os mesmos meses do ano anterior. Os gráficos mês a mês mostram sempre todo o histórico.</li>
          <li><b>FOB:</b> valor da mercadoria no porto de embarque, em dólares. <b>CIF:</b> FOB mais frete e seguro internacional, sem impostos de importação.</li>
          <li><b>NCM:</b> cada ficha usa o NCM mais próximo do material. Quando o NCM é mais amplo que a ficha, um aviso explica o que mais entra no número.</li>
          <li><b>Preço por kg:</b> média de tudo o que foi importado, com diâmetros, ligas e acabamentos misturados. Serve para comparar origens e tendências, não como cotação.</li>
          <li><b>Custo nacionalizado:</b> o simulador soma ao valor CIF o Imposto de Importação (alíquota aplicada no Brasil, pelos anexos da Resolução Gecex 272/2021), o IPI (TIPI), PIS e COFINS-Importação, AFRMM, taxa Siscomex e ICMS calculado "por dentro", com o dólar PTAX do Banco Central. É uma estimativa: créditos tributários, ex-tarifários, acordos comerciais e regimes especiais mudam a conta.</li>
          <li><b>Exportações:</b> os mesmos NCMs, pelo valor FOB de embarque. O país é o de destino, o estado é o da empresa exportadora e o local é o de despacho. O <b>saldo comercial</b> é a exportação menos a importação em 12 meses; a <b>cobertura</b> é quanto da importação a exportação paga.</li>
          <li><b>Sigilo:</b> o Comex Stat não divulga o nome de importadores e exportadores. O estado é o da empresa importadora ou exportadora.</li>
        </ul>
        <p class="tags__note">Importa ou fabrica algum destes materiais e quer aparecer para quem compra? <a href="/anuncie">Anuncie no PipeSystem</a>.</p>
      </section>
      <script>window.IMP_MAT = ${JSON.stringify(mats).replace(/</g, '\\u003c')};</script>
      <script src="/importacoes.js" defer></script>${EXP ? `
      <script src="/exportacoes.js" defer></script>` : ''}`;
    pages.push({ url, images: [], html: page({ url, body, wide: true, glossSkip: '-',
      title: 'Radar de Importações e Exportações: tubos, válvulas e bombas | PipeSystem',
      description: cut(`Quanto o Brasil importa e exporta de tubos, conexões, válvulas e bombas: evolução mensal, países, preço por kg, estados e balança comercial. Dados Comex Stat até ${mesLongo(IMP.ultimoMes)}.`, 158),
      keywords: ['importação', 'exportação', 'balança comercial', 'exportação de válvulas', 'exportação de bombas', 'Comex Stat', 'NCM', 'valor FOB', 'preço por kg', 'importação de válvulas', 'importação de tubos', 'importação de bombas', 'China', 'inteligência de mercado'].join(', '),
      crumbs: [{ name: 'Início', url: '/' }, { name: 'Catálogo de produtos e materiais', url: '/materiais' }, { name: 'Radar de Importações e Exportações', url }],
      ld: [{ '@type': 'Dataset', '@id': BASE + url + '#dados', name: 'Importações e exportações brasileiras de materiais hidráulicos por NCM', description: 'Importações (FOB, peso e CIF) e exportações (FOB e peso) mensais, por país, estado, local de despacho e via, dos NCMs dos materiais do catálogo PipeSystem.',
        creator: { '@type': 'Organization', '@id': BASE + '/#organizacao', name: 'PipeSystem', url: BASE + '/' }, license: 'https://creativecommons.org/licenses/by/4.0/', isBasedOn: 'https://comexstat.mdic.gov.br/', temporalCoverage: `${Object.values(IMP.serie)[0][0][0]}/${IMP.ultimoMes}`, spatialCoverage: 'Brasil' }],
    }) });

    // Uma página por material (/importacoes/<slug>): o Google indexa cada uma; o mesmo app abre já no material
    const resto = body.slice(body.indexOf('</p>', body.indexOf('page__lead')) + 4);   // depois do parágrafo de abertura do radar
    for (const { m, r } of com) {
      const u = `/importacoes/${m.slug}`, nome = lcPrimeira(m.name), e = expResumo(m.id);
      const ncm = r.c.ncm.map(n => n.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3')).join(', ');
      const lead = `Nos 12 meses até ${mesLongo(IMP.ultimoMes)}, o Brasil importou <b>${usd(r.f)}</b> em ${esc(nome)} (NCM ${ncm})`
        + `${r.var != null ? `, ${pctBR(r.var)} em relação aos 12 meses anteriores` : ''}, cerca de ${ton(r.kg)}${r.kg ? `, a US$ ${nfBR(r.f / r.kg, 2)} por kg em média` : ''}.`
        + `${r.top.length ? ` Principais origens: ${r.top.map(([p]) => esc(p)).join(', ')}.` : ''}`
        + `${e ? ` No mesmo período, exportou <b>${usd(e.f)}</b>${e.top[0] ? `, sobretudo para ${e.top.slice(0, 2).map(([p]) => esc(p)).join(' e ')}` : ''}: saldo comercial de ${e.saldo >= 0 ? '+' : '−'}${usd(Math.abs(e.saldo))}.` : ''}`
        + ` Abaixo, a evolução mês a mês, os países, os estados, os portos e o custo com impostos${e ? '; no botão Exportações, o lado das vendas' : ''}.`;
      const cab = `      <div class="sheet__head"><div><p class="eyebrow">Radar de Importações e Exportações · ${esc(m.cat)}</p><h1 id="sheetTitle" class="page__title">${e ? `Importação e exportação de ${esc(nome)}` : `Importação de ${esc(nome)} no Brasil`}</h1></div></div>
      <p class="sheet__desc page__lead">${lead}</p>`;
      pages.push({ url: u, images: [], html: page({ url: u, body: cab + resto, wide: true, glossSkip: '-',
        title: nome.length > 34 ? `Importação de ${nome} no Brasil | PipeSystem` : `Importação de ${nome} no Brasil: países e preço por kg | PipeSystem`,
        description: cut(`${m.name}: o Brasil importou ${usd(r.f)} em 12 meses${r.var != null ? ` (${pctBR(r.var)})` : ''}${r.top[0] ? `, sobretudo de ${r.top.map(([p]) => p).slice(0, 2).join(' e ')}` : ''}. Países, preço por kg, estados e custo com impostos (Comex Stat).`, 158),
        keywords: [`importação de ${nome}`, `${nome} importado`, ...(e ? [`exportação de ${nome}`, 'balança comercial'] : []), `NCM ${ncm}`, 'Comex Stat', 'preço por kg', 'país de origem'].join(', '),
        crumbs: [{ name: 'Início', url: '/' }, { name: 'Estatísticas', url: '/estatisticas' }, { name: 'Radar de Importações e Exportações', url: '/importacoes' }, { name: m.name, url: u }] }) });
    }
  }

  // Cotação-desafio (/cotar): página curta para o comprador mandar a lista (texto, anexo ou WhatsApp).
  // Os botões de cotação das fichas, sistemas, Dimensionamento e Pro trazem a lista pronta (?item= ou sessionStorage "cotarLista").
  {
    const url = '/cotar', WHATS = '5547988027372';
    // fabricantes do catálogo por segmento (categoria das fichas), cada nome uma vez só
    const seg = {};
    for (const m of D.CATALOG) for (const [nome] of (D.MANUFACTURERS[m.id] || [])) (seg[m.cat] ||= new Set()).add(nome);
    const segs = Object.entries(seg).map(([c, s]) => [c, s.size]).sort((a, b) => b[1] - a[1]);
    const exemplo = [['Tubo de aço carbono SCH 40 DN 65 (barra 6 m)', 40, 'br', 1128.40, [1015.00, 1089.90, 1062.50]],
      ['Válvula angular 45° DN 65 para hidrante', 12, 'pç', 318.70, [286.00, 299.00, 309.90]],
      ['Mangueira de incêndio tipo 2, DN 40, 15 m', 12, 'pç', 402.10, [389.00, 352.00, 371.40]],
      ['Esguicho regulável DN 40', 12, 'pç', 146.20, [139.90, 129.00, 118.50]]];
    const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const tot = i => exemplo.reduce((t, r) => t + r[1] * (i < 0 ? r[3] : r[4][i]), 0);
    const melhor = exemplo.reduce((t, r) => t + r[1] * Math.min(...r[4]), 0), sin = tot(-1);
    const msgWhats = encodeURIComponent('Olá! Quero fazer uma cotação-desafio pela PipeSystem. Minha lista:\n\nCEP de entrega:\nPrazo desejado:');
    const body = `      <div class="sheet__head"><div><p class="eyebrow">Cotação-desafio · grátis para quem compra</p><h1 id="sheetTitle" class="page__title">Mande sua lista. Nós comparamos.</h1></div></div>
      <p class="sheet__desc page__lead">Mande uma lista que você já cotou. Em até <b>48 h</b> devolvemos um <b>mapa comparativo com 3 ou mais fornecedores</b> e o <b>preço de referência do SINAPI do seu estado</b>. Se não melhorarmos preço ou prazo, você não perdeu nada.</p>
      <ul class="cotar__promessas">
        <li><b>1ª proposta em 24 h</b><span>e o mapa completo em até 48 h</span></li>
        <li><b>3 ou mais fornecedores</b><span>fabricantes e distribuidores do segmento</span></li>
        <li><b>Referência SINAPI</b><span>preço oficial do seu estado, item a item</span></li>
        <li><b>Sempre gratuito</b><span>para quem compra; seus dados não viram mala direta</span></li>
      </ul>
      <div class="cotar__grade">
        <form class="form cotar__form" id="cotarForm" method="POST" enctype="multipart/form-data" novalidate>
          <input type="hidden" name="form-name" value="cotar">
          <input type="hidden" name="assunto" value="Cotação-desafio">
          <input type="hidden" name="origem" id="cotarOrigem">
          <p hidden><label>Não preencha este campo: <input name="bot-field"></label></p>
          <label>Nome<input name="nome" required autocomplete="name"></label>
          <label>Empresa<input name="empresa" autocomplete="organization"></label>
          <label>E-mail<input name="email" type="email" autocomplete="email"></label>
          <label>ou WhatsApp<input name="telefone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(47) 99999-9999"></label>
          <label>CEP de entrega<input name="cep" inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" maxlength="9"></label>
          <label>Prazo desejado<select name="prazo">
            <option value="">Escolha</option><option>Urgente: até 3 dias</option><option>Até 1 semana</option><option>Até 15 dias</option><option>30 dias ou mais</option><option>Só orçamento, sem data</option>
          </select></label>
          <p class="cotar__itens full" id="cotarItens" hidden></p>
          <label class="full">Lista de materiais<textarea name="mensagem" id="cotarLista" rows="6" placeholder="Ex.: 40 barras de tubo aço carbono SCH 40 DN 65; 12 válvulas angulares 45° DN 65... ou anexe o arquivo abaixo"></textarea></label>
          <label class="full cotar__anexo" id="cotarAnexo">Anexo da lista (opcional)<input type="file" name="arquivo" accept=".pdf,.xls,.xlsx,.csv,.doc,.docx,.txt,.jpg,.jpeg,.png,.webp,.dwg,.dxf,.ifc,.rvt,.zip,image/*"><small>PDF, Excel, Word, foto, DWG, IFC ou Revit, até 4 MB</small></label>
          <label class="full">Já cotou esta lista? Quanto foi a melhor proposta (opcional)<input name="referencia" placeholder="Ex.: R$ 58.900,00 com entrega em 10 dias"></label>
          <label class="full artadd__check"><input type="checkbox" name="privacidade" value="sim" required> Li e concordo com a <a href="/privacidade" target="_blank" rel="noopener">Política de Privacidade</a> e autorizo repassar a lista aos fornecedores do segmento.</label>
          <button class="btn full" type="submit">Enviar a lista</button>
          <p class="cotar__msg full" id="cotarMsg" role="status" aria-live="polite"></p>
        </form>
        <aside class="cotar__lado">
          <a class="cotar__zap" href="https://wa.me/${WHATS}?text=${msgWhats}" target="_blank" rel="noopener noreferrer"><b>Prefere o WhatsApp?</b><span>Mande a lista ou a foto por lá: +55 (47) 98802-7372</span></a>
          <div class="cotar__box"><h2>Já tem a lista do Revit ou do CAD?</h2><p>Antes de mandar, confira no <a href="/dimensionamento#lmVal">validador de listas</a>: ele reconhece cada material e já dá o orçamento pelo SINAPI.</p></div>
          <div class="cotar__box"><h2>Fabricantes no catálogo por segmento</h2><ul class="cotar__segs">${segs.map(([c, n]) => `<li><span>${esc(c)}</span><b>${n}</b></li>`).join('')}</ul></div>
        </aside>
      </div>
      <section class="cotar__exemplo">
        <h2 class="page__h">Como chega a resposta: o mapa comparativo</h2>
        <p class="tags__note">Exemplo ilustrativo, com valores fictícios, de uma lista de combate a incêndio. Na resposta real, cada fornecedor aparece com nome, condição de pagamento e frete.</p>
        <div class="ptable__wrap" tabindex="0" role="region" aria-label="Exemplo de mapa comparativo"><table class="cotar__mapa">
          <thead><tr><th scope="col">Item</th><th scope="col">Qtde</th><th scope="col">SINAPI (SC)</th><th scope="col">Fornecedor A</th><th scope="col">Fornecedor B</th><th scope="col">Fornecedor C</th></tr></thead>
          <tbody>${exemplo.map(([n, q, u, s, p]) => { const m = Math.min(...p); return `<tr><th scope="row">${esc(n)}</th><td>${q} ${u}</td><td>${brl(s)}</td>${p.map(v => `<td${v === m ? ' class="cotar__melhor"' : ''}>${brl(v)}</td>`).join('')}</tr>`; }).join('')}
            <tr class="cotar__prazo"><th scope="row">Prazo de entrega</th><td></td><td>—</td><td>7 dias</td><td>12 dias</td><td>5 dias</td></tr></tbody>
          <tfoot><tr><th scope="row">Total</th><td></td><td>${brl(sin)}</td><td>${brl(tot(0))}</td><td>${brl(tot(1))}</td><td>${brl(tot(2))}</td></tr></tfoot>
        </table></div>
        <p class="cotar__resumo">Comprando o melhor preço de cada item: <b>${brl(melhor)}</b>, <b>${Math.round((1 - melhor / sin) * 100)}% abaixo da referência SINAPI</b>. O mapa também mostra quem entrega antes, para você decidir entre preço e prazo.</p>
      </section>
      <section class="imp__sobre">
        <h2 class="page__h">Como funciona</h2>
        <ol>
          <li><b>Você manda a lista</b> pelo formulário, por anexo ou pelo WhatsApp, com o CEP de entrega e o prazo.</li>
          <li><b>A PipeSystem confere a lista</b> (diâmetros, normas, quantidades) e envia aos fabricantes e distribuidores do segmento.</li>
          <li><b>Você recebe o mapa comparativo</b> com 3 ou mais propostas e o preço SINAPI do seu estado, e escolhe com quem fechar. A negociação é direta entre você e o fornecedor.</li>
        </ol>
        <p class="tags__note">Prazos contados em dias úteis. A PipeSystem não vende os materiais nem cobra de quem compra; quem paga são os fornecedores que assinam o serviço de cotações.</p>
      </section>
      <script>
      (() => {
        const f = document.getElementById('cotarForm'), lista = document.getElementById('cotarLista'), msg = document.getElementById('cotarMsg');
        const qs = new URLSearchParams(location.search), item = qs.get('item');
        let pronta = ''; try { pronta = sessionStorage.getItem('cotarLista') || ''; sessionStorage.removeItem('cotarLista'); } catch (e) { /* sem armazenamento */ }
        if (pronta) lista.value = pronta; else if (item) lista.value = item + ': (informe diâmetros, quantidades e normas) ';
        // Lista de cotação montada nas fichas (site/cotacao.js, carregado com defer: fica pronto no DOMContentLoaded)
        let gerado = '';
        const daLista = () => {
          const C = window.CotacaoLista; if (!C) return;
          const it = C.itens(), box = document.getElementById('cotarItens');
          box.hidden = !it.length;
          box.innerHTML = it.length ? it.length + (it.length > 1 ? ' itens' : ' item') + ' da sua lista · ' + it.slice(0, 3).map(x => x.item.replace(/[<>&]/g, '')).join(', ') + (it.length > 3 ? '…' : '') + ' <button type="button" class="cotar__editar">editar</button>' : '';
          if (!pronta && !item && (lista.value === '' || lista.value === gerado)) lista.value = gerado = it.length ? 'Lista de cotação:\\n' + C.texto() : '';
        };
        document.addEventListener('DOMContentLoaded', () => { daLista(); addEventListener('cotacao:mudou', daLista); });
        document.getElementById('cotarItens').addEventListener('click', e => { if (e.target.closest('.cotar__editar') && window.CotacaoLista) window.CotacaoLista.abre(); });
        document.getElementById('cotarOrigem').value = qs.get('de') || (item ? 'Ficha: ' + item : '') || document.referrer.replace(location.origin, '') || 'direto';
        f.addEventListener('submit', async e => {
          e.preventDefault();
          const email = f.email.value.trim(), zap = f.telefone.value.replace(/\\D/g, '');
          if (!f.nome.value.trim()) { msg.textContent = 'Informe seu nome.'; f.nome.focus(); return; }
          if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) && zap.length < 10) { msg.textContent = 'Informe um e-mail ou um WhatsApp com DDD para receber as propostas.'; f.email.focus(); return; }
          if (!lista.value.trim() && !(f.arquivo.files[0])) { msg.textContent = 'Escreva a lista ou anexe o arquivo.'; lista.focus(); return; }
          if (f.arquivo.files[0] && f.arquivo.files[0].size > 4 * 1024 * 1024) { msg.textContent = 'O anexo passa de 4 MB. Mande pelo WhatsApp ou reduza o arquivo.'; return; }
          if (!f.privacidade.checked) { msg.textContent = 'É preciso aceitar a Política de Privacidade.'; return; }
          const b = f.querySelector('button[type=submit]'); b.disabled = true; msg.textContent = 'Enviando...';
          try {
            const r = await fetch('/api/enviar', { method: 'POST', body: new FormData(f) }), j = await r.json().catch(() => ({}));
            if (!r.ok || !j.ok) throw new Error(j.erro || 'Não foi possível enviar agora.');
            f.reset(); if (window.CotacaoLista) window.CotacaoLista.limpa(); msg.innerHTML = '<b>Lista recebida!</b> A primeira proposta chega em até 24 h e o mapa comparativo em até 48 h (dias úteis).' + (email ? ' Mandamos a confirmação para o seu e-mail.' : '');
            if (window.va) window.va('event', { name: 'cotar_enviado' });
          } catch (err) { msg.textContent = err.message + ' Se preferir, mande pelo WhatsApp.'; }
          b.disabled = false;
        });
      })();
      </script>`;
    pages.push({ url, images: [], html: page({ url, body, wide: true, glossSkip: '-',
      title: 'Cotação-desafio: compare 3 fornecedores e o SINAPI em 48 h | PipeSystem',
      description: cut('Mande sua lista de tubos, conexões, válvulas e bombas. Em até 48 h você recebe um mapa comparativo com 3 ou mais fornecedores e o preço SINAPI do seu estado. Grátis para quem compra.', 158),
      keywords: ['cotação de materiais hidráulicos', 'cotação de tubos', 'cotação de válvulas', 'mapa comparativo', 'SINAPI', 'fornecedores', 'compras de obra', 'suprimentos'].join(', '),
      crumbs: [{ name: 'Início', url: '/' }, { name: 'Cotações', url: '/cotacoes' }, { name: 'Cotação-desafio', url }] }) });
  }

  // Radar de Compras Públicas: o que o governo federal compra dos materiais do catálogo (NF-e do Portal da Transparência)
  if (CP) {
    const url = '/compras-publicas';
    const mats = D.CATALOG.filter(m => CP.materiais[m.id]).map(m => ({ id: m.id, slug: m.id.replace(/^mat-/, ''), name: m.name, cat: m.cat, chaves: (m.chaves || []).join(' ') }));
    const ini = mesLongo(CP.meses[0]), fim = mesLongo(CP.meses[CP.meses.length - 1]);
    const body = `      <div class="sheet__head"><div><p class="eyebrow">Estatísticas · Ferramenta gratuita · Novo</p><h1 id="sheetTitle" class="page__title">Radar de Compras Públicas</h1></div></div>
      <p class="sheet__desc page__lead">O que o governo federal compra de cada material: <b>quem compra</b>, <b>quem vende</b>, <b>onde</b> e <b>a que preço</b>. Notas fiscais de ${ini} a ${fim}.</p>
      <div class="cpub__como">
        <h2 class="page__h">Como usar este radar para vender ao governo</h2>
        <ol>
          <li><b>Escolha o seu material</b> na lista abaixo e veja quanto o governo comprou dele em 12 meses.</li>
          <li><b>Veja quem compra:</b> os órgãos que mais compram são os clientes a acompanhar. Eles publicam licitações e dispensas no <a href="https://www.gov.br/compras/pt-br" target="_blank" rel="noopener noreferrer">Compras.gov.br</a>.</li>
          <li><b>Veja quem vende:</b> as empresas que já fornecem mostram a concorrência e também possíveis parceiros e revendas na sua região.</li>
          <li><b>Compare preços:</b> a faixa de preço pago por unidade ajuda a calibrar a sua proposta.</li>
        </ol>
      </div>
      ${adEstatHTML(D, 'Estatísticas — Radar de Compras Públicas')}
      <div class="imp" id="cpub">
        <p class="imp__data">Notas de ${ini} a ${fim}</p>
        <div id="cpInicio">
          <div id="cpResumo"></div>
          <div class="imp__busca">
            <label for="cpBuscaMat">Procure um material ou NCM</label>
            <input id="cpBuscaMat" type="search" placeholder="Ex.: tubo de PVC, válvula de esfera, 7307" autocomplete="off">
            <ol class="imp__lista" id="cpLista">${mats.map(m => `<li><a href="/compras-publicas/${m.slug}" data-m="${m.id}">${esc(m.name)}</a></li>`).join('')}</ol>
          </div>
          <div id="cpTop"></div>
        </div>
        <div id="cpDetalhe" hidden></div>
      </div>
      <section class="imp__sobre">
        <h2 class="page__h">Sobre os dados</h2>
        <ul>
          <li><b>Fonte:</b> <a href="https://portaldatransparencia.gov.br/download-de-dados/notas-fiscais" target="_blank" rel="noopener noreferrer">Portal da Transparência</a> (Controladoria-Geral da União), base de notas fiscais eletrônicas emitidas para órgãos do governo federal. Estados e municípios não entram.</li>
          <li><b>Licença:</b> os dados organizados pela PipeSystem nesta página podem ser reutilizados sob a licença <a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" target="_blank" rel="license noopener noreferrer">Creative Commons Atribuição 4.0 (CC BY 4.0)</a>, citando a PipeSystem e o link desta página.</li>
          <li><b>Material:</b> cada ficha usa os mesmos NCMs do <a href="/importacoes">Radar de Importações e Exportações</a>. Quando o NCM é mais amplo que a ficha, entram também produtos parecidos.</li>
          <li><b>Valor:</b> soma do valor dos itens do NCM em cada nota, só em vendas (devoluções, remessas e faturamentos de entrega futura ficam de fora).</li>
          <li><b>Preço por unidade:</b> mistura medidas e modelos diferentes. Serve como ordem de grandeza, não como cotação.</li>
          <li><b>Privacidade:</b> quando quem vendeu é pessoa física, o nome não aparece.</li>
        </ul>
        <p class="tags__note">Vende algum destes materiais e quer aparecer para quem compra? <a href="/anuncie">Anuncie no PipeSystem</a> ou <a href="/assinaturas">receba pedidos de cotação</a>.</p>
      </section>
      <script>window.CP_MAT = ${JSON.stringify(mats).replace(/</g, '\\u003c')};</script>
      <script src="/compras.js" defer></script>`;
    pages.push({ url, images: [], html: page({ url, body, wide: true, glossSkip: '-',
      title: 'Radar de Compras Públicas: o que o governo compra de tubos e válvulas | PipeSystem',
      description: cut(`Quem compra, quem vende e a que preço: compras do governo federal de tubos, conexões, válvulas e bombas, pelas notas fiscais do Portal da Transparência (${ini} a ${fim}).`, 158),
      keywords: ['compras públicas', 'licitação', 'governo federal', 'nota fiscal', 'Portal da Transparência', 'vender para o governo', 'fornecedores do governo', 'NCM', 'inteligência de mercado'].join(', '),
      crumbs: [{ name: 'Início', url: '/' }, { name: 'Estatísticas', url: '/estatisticas' }, { name: 'Radar de Compras Públicas', url }],
      ld: [{ '@type': 'Dataset', '@id': BASE + url + '#dados', name: 'Compras do governo federal de materiais hidráulicos por NCM', description: 'Notas fiscais eletrônicas destinadas a órgãos federais, agregadas por material: valor, compradores, fornecedores, estados e preços.',
        creator: { '@type': 'Organization', '@id': BASE + '/#organizacao', name: 'PipeSystem', url: BASE + '/' }, license: 'https://creativecommons.org/licenses/by/4.0/', isBasedOn: 'https://portaldatransparencia.gov.br/download-de-dados/notas-fiscais', temporalCoverage: `${CP.meses[0]}/${CP.meses[CP.meses.length - 1]}`, spatialCoverage: 'Brasil' }],
    }) });

    // Uma página por material (/compras-publicas/<slug>)
    const resto = body.slice(body.indexOf('</p>', body.indexOf('page__lead')) + 4);   // depois do parágrafo de abertura do radar
    const brlS = v => v >= 1e9 ? `R$ ${nfBR(v / 1e9, 2)} bi` : v >= 1e6 ? `R$ ${nfBR(v / 1e6, 2)} mi` : v >= 1e3 ? `R$ ${nfBR(v / 1e3, 1)} mil` : `R$ ${nfBR(v, 2)}`;
    const tit = s => String(s).toLowerCase().replace(/(^|[\s(/-])([a-zà-ú])/g, (x, a, b) => a + b.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E|Em|Para)\b/g, w => w.toLowerCase());
    for (const m of mats) {
      const A = CP.grupos[CP.materiais[m.id]];
      if (!A) continue;
      const u = `/compras-publicas/${m.slug}`, nome = lcPrimeira(m.name), c0 = A.comp[0], f0 = A.forn[0];
      const lead = `Entre ${ini} e ${fim}, o governo federal comprou <b>${brlS(A.v)}</b> em ${esc(nome)}, em ${nfBR(A.n)} notas fiscais de ${nfBR(A.nf)} empresas para ${nfBR(A.nc)} órgãos.`
        + `${c0 ? ` Quem mais comprou: ${esc(tit(c0[0]))}${c0[2] ? ` (${esc(c0[2])})` : ''}.` : ''}${f0 ? ` Quem mais vendeu: ${esc(tit(f0[0]))}.` : ''}`
        + ' Abaixo, as compras mês a mês, os órgãos, os fornecedores, os estados e o preço pago por unidade.';
      const cab = `      <div class="sheet__head"><div><p class="eyebrow">Radar de Compras Públicas · ${esc(m.cat)}</p><h1 id="sheetTitle" class="page__title">Compras públicas de ${esc(nome)}</h1></div></div>
      <p class="sheet__desc page__lead">${lead}</p>`;
      pages.push({ url: u, images: [], html: page({ url: u, body: cab + resto, wide: true, glossSkip: '-',
        title: nome.length > 34 ? `Compras públicas de ${nome} | PipeSystem` : `Compras públicas de ${nome}: quem compra e quem vende | PipeSystem`,
        description: cut(`O governo federal comprou ${brlS(A.v)} em ${nome} em 12 meses, de ${nfBR(A.nf)} fornecedores. Órgãos compradores, empresas que vendem, estados e preço pago (Portal da Transparência).`, 158),
        keywords: [`compras públicas de ${nome}`, `${nome} licitação`, `vender ${nome} para o governo`, 'governo federal', 'nota fiscal', 'Portal da Transparência'].join(', '),
        crumbs: [{ name: 'Início', url: '/' }, { name: 'Estatísticas', url: '/estatisticas' }, { name: 'Radar de Compras Públicas', url: '/compras-publicas' }, { name: m.name, url: u }] }) });
    }
  }

  // Estatísticas: página que reúne os painéis de dados do mercado
  {
    const url = '/estatisticas';
    const card = (href, tag, h, txt, usos, btn) => `<article class="est__card"><p class="eyebrow">${tag}</p><h2><a href="${href}">${h}</a></h2><p>${txt}</p><ul>${usos.map(u => `<li>${u}</li>`).join('')}</ul><a class="btn btn--sm" href="${href}">${btn} →</a></article>`;
    const body = `      <div class="sheet__head"><div><p class="eyebrow">Estatísticas do mercado · Gratuito</p><h1 class="page__title">Estatísticas</h1></div></div>
      <p class="sheet__desc page__lead">Três painéis com dados oficiais e públicos para quem fabrica, importa, distribui ou instala materiais hidráulicos: o que entra no país, o que o governo compra e quais obras e investimentos foram anunciados.</p>
      <div class="est">
        ${card('/importacoes', 'Comex Stat · MDIC', 'Radar de Importações e Exportações', 'Quanto o Brasil importa e exporta de cada material do catálogo, mês a mês: países de origem e de destino, preço por kg, custo com impostos e saldo da balança comercial.', ['Ver se a importação e a exportação crescem ou caem', 'Descobrir para onde o Brasil exporta cada produto', 'Simular o custo de um lote importado'], 'Abrir o radar')}
        ${card('/compras-publicas', 'Portal da Transparência · CGU', 'Radar de Compras Públicas', 'O que o governo federal compra de cada material: os órgãos que compram, as empresas que vendem, os estados e o preço pago por unidade.', ['Descobrir órgãos que compram o seu produto', 'Conhecer a concorrência nas vendas ao governo', 'Ter um preço de referência para propostas'], 'Abrir o Radar de Compras Públicas')}
        ${card('/investimentos', 'Boletim do Investimento · Bradesco', 'Monitor de Investimentos', 'Os investimentos anunciados por empresas no Brasil, por setor e estado, com a estimativa de quanto vai para cada elo da cadeia de fornecimento.', ['Antecipar obras e fábricas que vão comprar materiais', 'Ver os setores e estados que mais investem', 'Baixar a planilha completa'], 'Abrir o Monitor de Investimentos')}
      </div>
      ${adEstatHTML(D, 'Estatísticas — página dos painéis de mercado')}
      <p class="tags__note">O Monitor de Investimentos é um painel independente feito a partir do <a href="https://www.economiaemdia.com.br/home/monitores/boletim-de-investimentos" target="_blank" rel="noopener noreferrer">Boletim do Investimento</a> da Pesquisa Econômica Bradesco, sem vínculo com o banco.</p>`;
    pages.push({ url, images: [], html: page({ url, body, wide: true, glossSkip: '-',
      title: 'Estatísticas do mercado hidráulico: importações, compras públicas e investimentos | PipeSystem',
      description: 'Painéis gratuitos com dados oficiais: importações de materiais hidráulicos, compras do governo federal e investimentos anunciados no Brasil.',
      crumbs: [{ name: 'Início', url: '/' }, { name: 'Estatísticas', url }] }) });
  }

  // E-book Hidráulica Predial na Prática (só é gerada depois que o PIX for configurado: scripts/ebook-pix.py)
  {
    const e = ebookPagina();
    if (e) pages.push({ url: e.url, images: [e.image], html: page({ url: e.url, title: e.title, description: e.description,
      image: e.image, imageAlt: 'Capa do e-book Hidráulica Predial na Prática', body: e.body, glossSkip: '-',
      crumbs: [{ name: 'Início', url: '/' }, { name: 'E-book', url: e.url }] }) });
  }

  // Política de Privacidade e Termos de Uso
  for (const p of institutionalPages()) {
    pages.push({ url: p.url, images: [], html: page({ url: p.url, title: p.title, description: p.description, body: p.body,
      crumbs: [{ name: 'Início', url: '/' }, { name: p.h1, url: p.url }] }) });
  }

  for (const p of artigosConvidadosPages()) {
    pages.push({ url: p.url, images: [], html: page({ url: p.url, title: p.title, description: p.description, body: p.body, keywords: p.keywords, ld: p.ld,
      crumbs: [{ name: 'Início', url: '/' }, { name: 'Artigos', url: '/artigos' }, { name: p.h1, url: p.url }] }) });
  }

  writeFileSync(join(outDir, 'cotbox.json'), JSON.stringify(COTBOXES));
  for (const p of pages) {
    const file = join(outDir, p.url.replace(/^\//, '') + '.html');
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, p.html);
  }
  return pages;
}

// ---------- cursos, treinamentos e eventos (site/cursos.json, curado à mão junto com as notícias) ----------
// Itens com data saem sozinhos depois do fim; os sem data (programas contínuos, turmas a anunciar) ficam até serem retirados
const curSlug = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const CUR_PUB = { instalador: 'Instaladores', projeto: 'Projetistas e engenheiros', industrial: 'Industrial e tubulações', bombas: 'Bombas',
  incendio: 'Incêndio e sprinklers', clima: 'Água quente e climatização', evento: 'Feiras e eventos' };
function cursosData() {
  if (!existsSync('site/cursos.json')) return null;
  const C = JSON.parse(readFileSync('site/cursos.json', 'utf8')), hoje = new Date().toISOString().slice(0, 10);
  const datados = C.itens.filter(c => c.inicio && (c.fim || c.inicio) >= hoje).sort((a, b) => a.inicio.localeCompare(b.inicio));
  return { ...C, datados, continuos: C.itens.filter(c => !c.inicio) };
}
function cursosHTML() {
  const C = cursosData();
  if (!C) return '';
  const br = d => d.split('-').reverse().join('/');
  const item = c => `<li class="cur__item" data-p="${c.publico.join(' ')}">
          <div class="cur__quando"><b>${esc(c.quando)}</b>${c.detalhe ? `<small>${esc(c.detalhe)}</small>` : ''}</div>
          <div><p class="nt__meta"><span class="nt__tag nt__tag--cat">${esc(c.tipo)}</span>${c.publico.map(p => `<span class="nt__tag">${CUR_PUB[p]}</span>`).join('')}${c.situacao === 'ok' ? '' : '<span class="nt__tag nt__tag--valor">Confirmar data</span>'}</p>
          <h4 class="cur__titulo" id="curso-${curSlug(c.titulo + (c.inicio ? '-' + c.inicio : ''))}"><a href="${esc(c.link)}" target="_blank" rel="noopener nofollow">${esc(c.titulo)}</a></h4>
          <p class="cur__meta"><b>${esc(c.entidade)}</b> · ${esc(c.local)} · ${esc(c.carga)}</p>${c.obs ? `<p class="cur__obs">${esc(c.obs)}</p>` : ''}</div></li>`;
  return `<section class="cur" id="cursos">
        <h2 class="cur__h2">Cursos, treinamentos e eventos</h2>
        <p class="cur__lead">Capacitação de fabricantes, associações, escolas e entidades para instaladores, projetistas e engenheiros de instalações hidráulicas prediais, comerciais e industriais. Em ordem de data, da mais próxima para a mais distante.</p>
        ${ebookBannerCursos()}
        <div class="nt__chips" id="curPub" role="group" aria-label="Filtrar cursos por público"><button type="button" class="nt__chip" aria-pressed="true" data-p="">Todos</button>${Object.entries(CUR_PUB).map(([k, v]) => `<button type="button" class="nt__chip" aria-pressed="false" data-p="${k}">${v}</button>`).join('')}</div>
        <h3 class="cur__sub">Próximos, com data</h3>
        <ol class="cur__lista">${C.datados.map(item).join('')}</ol>
        <h3 class="cur__sub">Programas contínuos e turmas a anunciar</h3>
        <ol class="cur__lista">${C.continuos.map(item).join('')}</ol>
        <p class="nt__nota">"Confirmar data": a data veio de notícia ou de agenda de terceiros, ou a página do organizador não mostra o ano. Confirme sempre com o organizador. Promove um curso, treinamento ou evento do setor? <a href="${contato('Divulgação de curso ou evento', 'Nome, data, local e link do curso ou evento: ')}">Envie para nós</a>.</p>
        <script>
        (() => {
          const box = document.getElementById('curPub'), itens = [...document.querySelectorAll('#cursos .cur__item')];
          box.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; box.querySelectorAll('.nt__chip').forEach(x => x.setAttribute('aria-pressed', x === b));
            itens.forEach(li => { li.hidden = !!b.dataset.p && !li.dataset.p.split(' ').includes(b.dataset.p); }); });
        })();
        </script>
      </section>`;
}

// ---------- vagas do setor (site/vagas.json, curado à mão junto com as notícias) ----------
// Cada vaga sai sozinha no build depois do prazo (`ate`) ou, sem prazo, depois de `validadePadrao` dias da publicação
const VAGA_AREA = { predial: 'Instalações prediais', industrial: 'Tubulação industrial e caldeiraria', bombas: 'Manutenção e bombas',
  incendio: 'Combate a incêndio', saneamento: 'Saneamento', projeto: 'Projeto', vendas: 'Vendas técnicas' };
const UF_NOME = { AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás',
  MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí',
  RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins' };
function vagasData() {
  if (!existsSync('site/vagas.json')) return null;
  const V = JSON.parse(readFileSync('site/vagas.json', 'utf8')), hoje = new Date().toISOString().slice(0, 10);
  const fim = v => v.ate || new Date(Date.parse(v.publicada) + (V.validadePadrao || 30) * 864e5).toISOString().slice(0, 10);
  return { ...V, itens: V.itens.filter(v => fim(v) >= hoje).sort((a, b) => b.publicada.localeCompare(a.publicada)) };
}
function vagasHTML() {
  const V = vagasData();
  if (!V || !V.itens.length) return '';
  const br = d => d.split('-').reverse().join('/');
  const areas = Object.keys(VAGA_AREA).filter(k => V.itens.some(v => v.area === k));
  const item = v => `<li class="cur__item" data-a="${v.area}" data-uf="${v.uf || ''}">
          <div class="cur__quando"><b>${br(v.publicada)}</b><small>publicação${v.ate ? ` · inscrições até ${br(v.ate)}` : ''}</small></div>
          <div><p class="nt__meta"><span class="nt__tag nt__tag--cat">${VAGA_AREA[v.area]}</span></p>
          <h5 class="cur__titulo" id="vaga-${curSlug(v.titulo + '-' + v.local)}"${v.novo ? ' data-novo' : ''}><a href="${esc(v.link)}" target="_blank" rel="noopener nofollow">${esc(v.titulo)}</a></h5>
          <p class="cur__meta"><b>${esc(v.empresa)}</b> · ${esc(v.local)} · ${esc(v.contrato)}</p>${v.obs ? `<p class="cur__meta">${esc(v.obs)}</p>` : ''}</div></li>`;
  // Agrupa por estado e, dentro dele, por município (vagas em vários municípios e local a confirmar vão por último)
  const n = k => `${k} ${k === 1 ? 'vaga' : 'vagas'}`;
  const ufs = [...new Set(V.itens.map(v => v.uf || ''))].sort((a, b) => !a - !b || (UF_NOME[a] || a).localeCompare(UF_NOME[b] || b, 'pt'));
  const ultimo = c => c === 'Vários municípios' || !c;
  const grupos = ufs.map(uf => {
    const doUf = V.itens.filter(v => (v.uf || '') === uf);
    const cids = [...new Set(doUf.map(v => v.cidade || ''))].sort((a, b) => ultimo(a) - ultimo(b) || a.localeCompare(b, 'pt'));
    return `<div class="vg__uf" data-uf="${uf}"><h3 class="cur__sub" id="vagas-${uf ? uf.toLowerCase() : 'local-a-confirmar'}">${uf ? `${UF_NOME[uf] || uf} (${uf})` : 'Local a confirmar'} · <span class="vg__n">${n(doUf.length)}</span></h3>${cids.map(c => {
      const its = doUf.filter(v => (v.cidade || '') === c);
      return `<div class="vg__cid">${uf ? `<h4 class="vg__cidnome">${esc(c)} <small>${n(its.length)}</small></h4>` : ''}<ol class="cur__lista">${its.map(item).join('')}</ol></div>`;
    }).join('')}</div>`;
  }).join('');
  const ufsCom = ufs.filter(Boolean);
  return `<section class="cur" id="vagas">
        <h2 class="cur__h2">Vagas do setor</h2>
        <p class="cur__lead">Vagas de emprego para encanadores, bombeiros hidráulicos, tubulação industrial, manutenção e bombas, combate a incêndio, saneamento, projeto e vendas técnicas de materiais hidráulicos, publicadas em portais de emprego e empresas. Separadas por estado e município, da mais recente para a mais antiga.</p>
        ${ebookBannerVagas()}
        <div class="nt__chips" id="vagaArea" role="group" aria-label="Filtrar vagas por área"><button type="button" class="nt__chip" aria-pressed="true" data-a="">Todas as áreas (${V.itens.length})</button>${areas.map(k => `<button type="button" class="nt__chip" aria-pressed="false" data-a="${k}">${VAGA_AREA[k]} (${V.itens.filter(v => v.area === k).length})</button>`).join('')}</div>
        <div class="nt__chips" id="vagaUf" role="group" aria-label="Filtrar vagas por estado"><button type="button" class="nt__chip" aria-pressed="true" data-uf="">Todos os estados</button>${ufsCom.map(uf => `<button type="button" class="nt__chip" aria-pressed="false" data-uf="${uf}">${UF_NOME[uf] || uf} (${V.itens.filter(v => v.uf === uf).length})</button>`).join('')}</div>
        ${grupos}
        <p class="nt__nota">A candidatura é feita no site que publicou a vaga. O PipeSystem não participa da seleção. As vagas saem da lista depois do prazo ou cerca de 30 dias após a publicação; confirme na página da vaga se ela continua aberta. Sua empresa tem uma vaga no setor? <a href="${contato('Divulgação de vaga', 'Cargo, cidade, contrato e link da vaga: ')}">Envie para nós</a>.</p>
        <script>
        (() => {
          const sec = document.getElementById('vagas'), itens = [...sec.querySelectorAll('.cur__item')], f = { a: '', uf: '' };
          const aplica = () => {
            itens.forEach(li => { li.hidden = (f.a && li.dataset.a !== f.a) || (f.uf && li.dataset.uf !== f.uf); });
            sec.querySelectorAll('.vg__cid, .vg__uf').forEach(g => { g.hidden = !g.querySelector('.cur__item:not([hidden])'); });
          };
          [['vagaArea', 'a'], ['vagaUf', 'uf']].forEach(([id, k]) => { const box = document.getElementById(id);
            box.addEventListener('click', e => { const b = e.target.closest('.nt__chip'); if (!b) return; box.querySelectorAll('.nt__chip').forEach(x => x.setAttribute('aria-pressed', x === b)); f[k] = b.dataset[k]; aplica(); }); });
        })();
        </script>
      </section>`;
}

// ---------- últimas notícias na página inicial (seção Notícias, artigos e revistas) ----------
export function ultimasNoticiasHTML(qtd = 6) {
  if (!existsSync('site/noticias.json')) return '';
  const N = JSON.parse(readFileSync('site/noticias.json', 'utf8'));
  const br = d => d.split('-').reverse().join('/');
  const itens = N.itens.slice(0, qtd).map(n => `<li class="ntc__item"><time datetime="${n.data}">${br(n.data).slice(0, 5)}</time><div>
          <span class="nt__tag nt__tag--cat">${esc(n.categoria)}</span>${n.oportunidade ? ' <span class="nt__tag nt__tag--op">Oportunidade</span>' : ''}
          <a href="${esc(n.link)}" target="_blank" rel="noopener nofollow">${esc(n.titulo)}</a><small>${esc(n.fonte)}</small></div></li>`).join('');
  return `<div class="ntc" id="ultimas-noticias">
        <div class="ntc__head"><h3 class="mags__title">Notícias do setor</h3></div>
        <ol class="ntc__lista">${itens}</ol>${proximosCursos()}
        <p class="ntc__nota">Novas notícias toda semana: investimentos, obras, leilões, lançamentos, normas e feiras.</p>
      </div>`;
}

// próximos 3 cursos ou eventos com data, abaixo das últimas notícias da página inicial
function proximosCursos(qtd = 3) {
  const C = cursosData();
  if (!C || !C.datados.length) return '';
  return `
        <h4 class="ntc__sub">Próximos cursos e eventos <a href="/noticias#cursos">Ver todos</a></h4>
        <ol class="ntc__lista">${C.datados.slice(0, qtd).map(c => `<li class="ntc__item ntc__item--cur"><time datetime="${c.inicio}">${c.inicio.slice(8, 10)}/${c.inicio.slice(5, 7)}</time><div>
          <span class="nt__tag nt__tag--cat">${esc(c.tipo)}</span>
          <a href="${esc(c.link)}" target="_blank" rel="noopener nofollow">${esc(c.titulo)}</a><small>${esc(c.entidade)} · ${esc(c.local.replace(/^Presencial · /, ''))}</small></div></li>`).join('')}</ol>`;
}

// ---------- sitemap ----------
export function sitemap(pages, homeImages, outDir, datas = {}) {
  const today = new Date().toISOString().slice(0, 10);
  const urlEntry = (loc, imgs, priority, data) => [
    '  <url>', `    <loc>${loc}</loc>`, `    <lastmod>${data || today}</lastmod>`, `    <priority>${priority}</priority>`,
    ...imgs.map(i => `    <image:image><image:loc>${esc(i)}</image:loc></image:image>`), '  </url>'].join('\n');
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    urlEntry(BASE + '/', homeImages, '1.0', datas['/']),
    ...pages.map(p => urlEntry(BASE + p.url, p.images, '0.8', datas[p.url])),
    // Monitor de Investimentos: servido pelo projeto do Monitor (vercel.json encaminha /investimentos), atualizado toda semana
    urlEntry(BASE + '/investimentos', [], '0.8', today),
    '</urlset>', ''].join('\n');
  writeFileSync(join(outDir, 'sitemap.xml'), xml);
}
