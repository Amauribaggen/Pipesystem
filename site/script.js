// Largura e altura reais das fotos (img-sizes.js é gerado no build), para a página não "pular" enquanto elas carregam
const imgDims = src => { const d = (window.IMG_SIZES || {})[src]; return d ? ` width="${d[0]}" height="${d[1]}"` : ''; };
// Fotos com caminho a partir da raiz: com a ficha aberta o endereço é /materiais/..., e "img/..." viraria /materiais/img/...
const imgUrl = src => /^(https?:|data:|\/)/.test(src) ? src : '/' + src;

// Para onde os formulários (contato e artigos) enviam os dados: a função api/enviar.js, que manda
// tudo (com o arquivo anexado) para info@pipesystem.com.br pelo Resend. Se ficar vazio, o envio
// volta a abrir o programa de e-mail do visitante, já preenchido.
const FORMS_ENDPOINT = '/api/enviar';
const FORM_POST_URL = FORMS_ENDPOINT || (/\.netlify\.app$/.test(location.hostname) ? '/' : '');
const postForm = data => fetch(FORM_POST_URL, { method: 'POST', body: data, headers: FORMS_ENDPOINT ? { Accept: 'application/json' } : {} });

// Menu mobile
const toggle = document.getElementById('navToggle');
const links = document.getElementById('navLinks');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
// (Os submenus de todos os itens são montados no fim deste arquivo — "Submenus do menu superior")

// ===== Páginas próprias (Materiais, Dimensionamento, BIM/CAD e Guias práticos) =====
// Essas seções saíram da página inicial (scripts/secoes.mjs). Um link "#id" para algo que não está nesta página
// leva à página que tem o id (mapa ID_PAGINA gerado no build); ids montados pelos scripts seguem o prefixo.
const PAGINA = document.body.dataset.pagina || '';
const ehFicha = id => [PRODUCTS, SYSTEMS, CATALOG].some(l => l.some(x => x.id === id));   // fichas abrem em qualquer página
function paginaDe(id) {
  if (ehFicha(id)) return null;
  const p = (window.ID_PAGINA || {})[id] || (/^(cmp|gl|gp|cp|preco)-/.test(id) ? '/guias-praticos' : /^bim-/.test(id) ? '/bim-cad' : /^livro-/.test(id) ? '/artigos' : '/');
  return p && p !== location.pathname && !(p === '/' && !PAGINA) ? p : null;
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const id = a.getAttribute('href').slice(1);
  if (!id || document.getElementById(id)) return;
  const p = paginaDe(id);
  if (!p) return;
  e.preventDefault(); e.stopImmediatePropagation();
  // Normas e Materiais em outra página: leva o modo/grupo das normas ou a categoria escolhidos no submenu
  const q = a.dataset.normMode ? '?modo=' + a.dataset.normMode + (a.dataset.normGroup ? '&grupo=' + encodeURIComponent(a.dataset.normGroup) : '')
    : a.dataset.catFiltro ? '?cat=' + encodeURIComponent(a.dataset.catFiltro) : '';
  location.href = p + q + '#' + id;
}, true);
// endereço antigo (/#materiais, /#cmp-..., /#lmatTool) aberto direto: vai para a página nova
if (location.hash.length > 1 && !document.getElementById(location.hash.slice(1))) {
  const p = paginaDe(location.hash.slice(1));
  if (p) location.replace(p + location.hash);
}

document.getElementById('year').textContent = new Date().getFullYear();

// Contadores
const fmt = n => n.toLocaleString('pt-BR');
const counters = document.querySelectorAll('[data-count]');
const countObs = new IntersectionObserver(entries => {
  entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    countObs.unobserve(target);
    const end = +target.dataset.count, t0 = performance.now(), dur = 1400;
    const pre = target.dataset.prefix ?? '+', suf = target.dataset.suffix ?? '', dec = +(target.dataset.dec || 0);
    const show = v => dec ? v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : fmt(Math.round(v));
    const step = t => {
      const p = Math.min((t - t0) / dur, 1);
      target.textContent = (p === 1 ? pre : pre.replace('+', '')) + show(end * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
});
counters.forEach(c => countObs.observe(c));

// Catálogo
const cats = ['Todos', ...new Set(CATALOG.map(c => c.cat))];
let activeCat = 'Todos';
const catEl = document.getElementById('catalog');
const searchEl = document.getElementById('catSearch');
const emptyEl = document.getElementById('catEmpty');
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Busca tolerante: ignora acentos, maiúsculas, ordem das palavras e plural (válvulas = válvula,
// conexões = conexão, metais = metal, anéis = anel, garagens = garagem) e aceita códigos com ou
// sem espaço (NBR5626 = NBR 5626). Cada palavra digitada vira o radical comum ao singular e ao
// plural, que aparece dentro das duas formas no texto.
const STOP = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'as', 'os', 'em', 'para', 'com', 'por', 'um', 'uma', 'no', 'na']);
const stem = w => {
  if (w.length < 4 || /\d/.test(w)) return w;            // siglas curtas, códigos e medidas ficam como estão
  if (w.length > 4 && /(oes|aes|ao)$/.test(w)) return w.slice(0, w.endsWith('ao') ? -2 : -3);   // conexão, conexões
  if (w.length > 4 && /[aeou]is$/.test(w)) return w.slice(0, -2);   // metais, anéis, faróis, azuis
  if (/[aeiou]l$/.test(w)) return w.slice(0, -1);                     // metal, anel, funil
  if (w.length > 4 && /ns$/.test(w)) return w.slice(0, -2);           // garagens
  if (w.length > 4 && /m$/.test(w)) return w.slice(0, -1);            // garagem
  if (w.length > 4 && /[rsz]es$/.test(w)) return w.slice(0, -2);      // condutores, gases, luzes
  return w.endsWith('s') ? w.slice(0, -1) : w;                        // válvulas, redes, caps
};
// Termo curto (anel → "ane", rede, caps → "cap") só vale no começo de uma palavra, marcado com "^",
// para "anel" não achar "planejamento" nem "rede" achar "parede"
function queryTerms(q) {
  const words = norm(q).replace(/[^a-z0-9.\-/ ]/g, ' ').split(/\s+/).filter(Boolean);
  const terms = words.filter(w => !STOP.has(w)).map(w => { const r = stem(w); return r.length < 5 && /^[a-z]+$/.test(r) ? '^' + r : r; });
  return terms.length ? terms : words;
}
function matchText(text, terms) {
  if (!terms.length) return true;
  const t = norm(text), compact = t.replace(/[\s.\-]/g, '');
  return terms.every(w => w[0] === '^' ? new RegExp('(^|[^a-z0-9])' + w.slice(1)).test(t)
    : t.includes(w) || compact.includes(w.replace(/[.\-]/g, '')));
}

searchEl?.addEventListener('input', () => { activeCat = 'Todos'; renderCatalog(); });   // a busca vale para todo o catálogo

// Foto real do item do catálogo (própria ou reaproveitada da ficha técnica em products.js)
function materialPhoto(m) {
  const ref = MATERIAL_PHOTOS[m.id];
  if (Array.isArray(ref)) return (PRODUCTS.find(p => p.id === ref[0])?.fotos || [])[ref[1]];
  return ref;
}

// Ficha que aparece em mais de uma categoria: cat é a principal, tambem lista as outras
const naCat = (m, c) => m.cat === c || (m.tambem || []).includes(c);

function renderCatalog() {
  if (!catEl) return;   // catálogo só na página de Materiais
  const terms = queryTerms(searchEl.value);
  const items = CATALOG.filter(m => (activeCat === 'Todos' || naCat(m, activeCat)) &&
    matchText([m.cat, m.name, m.apps, m.desc, ...m.normas, ...m.specs.flat(), ...(m.chaves || []), ...(MANUFACTURERS[m.id] || []).map(f => f[0])].join(' '), terms));
  catEl.innerHTML = items.map(m => {
    const f = materialPhoto(m);
    return `<a class="item" href="${'/materiais/' + m.id.slice(4)}" data-sheet="${m.id}">
      <figure class="item__art${f ? ' item__art--foto' : ''}" style="--m:${m.tone}">${f
        ? `<img src="${imgUrl(f.src)}" alt="${f.alt}"${imgDims(f.src)} loading="lazy"${f.inteira ? ' class="inteira"' : ''}>`
        : `<svg viewBox="0 0 200 120" aria-hidden="true">${MATERIAL_ART[m.art](m.tone, m.tone2)}</svg>`}</figure>
      <small>${activeCat !== 'Todos' && naCat(m, activeCat) ? activeCat : m.cat}</small><h3${m.novo ? ' data-novo' : ''}>${m.name}</h3><p>${m.apps}</p><em>Dados técnicos →</em>
    </a>`;
  }).join('');
  emptyEl.hidden = items.length > 0;
  let aviso = document.getElementById('catFiltro');
  if (activeCat === 'Todos') { aviso?.remove(); return; }
  if (!aviso) { aviso = document.createElement('p'); aviso.id = 'catFiltro'; aviso.className = 'cat-filtro'; catEl.before(aviso); }
  aviso.innerHTML = `Mostrando: <b>${activeCat}</b> · ${items.length} itens <button type="button">Ver todos os materiais</button>`;
  aviso.querySelector('button').onclick = () => { activeCat = 'Todos'; renderCatalog(); };
}
renderCatalog();

// Categoria escolhida no submenu de Materiais: mostra só os itens dela, com um aviso para voltar a todos
function filtraCategoria(cat) {
  if (!catEl) { location.href = '/materiais?cat=' + encodeURIComponent(cat); return; }
  activeCat = cat; searchEl.value = '';
  renderCatalog();
  catEl.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
function searchCatalog(q) {
  if (!catEl) { location.href = '/materiais?busca=' + encodeURIComponent(q); return; }   // outra página: abre Materiais já filtrado
  activeCat = 'Todos';
  searchEl.value = q;
  renderCatalog();
}
document.querySelectorAll('[data-catlink]').forEach(a => a.addEventListener('click', e => { if (!catEl) return; e.preventDefault(); filtraCategoria(a.dataset.catlink); }));   // nomes no texto do catálogo levam direto à categoria
document.querySelectorAll('[data-q]').forEach(a => a.addEventListener('click', e => { if (!catEl) e.preventDefault(); searchCatalog(a.dataset.q); }));
{ const b = new URLSearchParams(location.search).get('busca'); if (b && catEl) searchCatalog(b); }
{ const c = new URLSearchParams(location.search).get('cat'); if (c && catEl && CATALOG.some(m => m.cat === c)) filtraCategoria(c); }

// Fichas técnicas (products.js): o antigo guia de produtos agora aparece dentro dos itens do catálogo
const productById = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const materialOf = id => MATERIAL_OF_PRODUCT[id] || id;   // endereço antigo de produto -> item do catálogo

const sheet = document.getElementById('prodSheet');
const sheetBody = document.getElementById('sheetBody');
const list = items => items.map(i => `<li>${linkNorms(i)}</li>`).join('');

// Sistemas de aplicação
const systemById = Object.fromEntries(SYSTEMS.map(s => [s.id, s]));
const systemsEl = document.getElementById('systems');
// Apresentação agrupada por área (SYSTEM_GROUPS em systems.js); sem grupos, volta à grade simples
const SYS_ICONES = {
  predio: '<path d="M4 21V5l8-3v19M12 9l8 3v9M2 21h20M7 8h2M7 12h2M7 16h2M15 14h2M15 18h2"/>',
  fabrica: '<path d="M2 21V10l6 4V10l6 4V6h4l2 15zM2 21h20M17 6V3"/>',
  escudo: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM12 8c1.5 2 3 3 3 5a3 3 0 0 1-6 0c0-1 .5-2 1.2-2.8"/>',
  floco: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/>',
  gota: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
};
const sysChip = s => `<a class="sysch" href="${'/sistemas/' + s.id.slice(4)}" data-sheet="${s.id}"><span class="sysch__dot" style="--c:${s.color}"></span><span${s.novo ? ' data-novo' : ''}>${s.name}</span></a>`;
if (systemsEl && typeof SYSTEM_GROUPS !== 'undefined') {
  const usados = new Set(SYSTEM_GROUPS.flatMap(g => g.ids));
  const grupos = SYSTEM_GROUPS.map(g => ({ ...g, itens: g.ids.map(id => systemById[id]).filter(Boolean) }));
  const resto = SYSTEMS.filter(s => !usados.has(s.id));
  if (resto.length) grupos.push({ id: 'outras', nome: 'Outras áreas', resumo: '', cor: '#5c6b7d', icone: 'gota', itens: resto });
  systemsEl.classList.add('systems--grupos');
  systemsEl.innerHTML = grupos.filter(g => g.itens.length).map(g => `<section class="sysgrp" style="--c:${g.cor}" aria-labelledby="sysgrp-${g.id}">
    <header class="sysgrp__head"><span class="sysgrp__ico" aria-hidden="true"><svg viewBox="0 0 24 24">${SYS_ICONES[g.icone] || ''}</svg></span>
      <div><h3 id="sysgrp-${g.id}">${g.nome}</h3>${g.resumo ? `<p>${g.resumo}</p>` : ''}</div><span class="sysgrp__n">${g.itens.length}</span></header>
    <div class="sysgrp__chips">${g.itens.map(s => sysChip(s) + ((g.quebra || []).includes(s.id) ? '<span class="sysgrp__br" aria-hidden="true"></span>' : '')).join('')}</div></section>`).join('');
} else if (systemsEl) systemsEl.innerHTML = SYSTEMS.map(s =>
  `<a class="sys" href="${'/sistemas/' + s.id.slice(4)}" data-sheet="${s.id}"><span class="sys__dot" style="--c:${s.color}"></span><span${s.novo ? ' data-novo' : ''}>${s.name}</span><span class="sys__more" aria-hidden="true">→</span></a>`).join('');

// Galeria de fotos reais com créditos (licenças livres exigem a atribuição)
// zoom (padrão): clicar na foto abre a imagem ampliada (lightbox.js)
// créditos: fotos reais (autor e licença) e, à parte, as imagens geradas por IA (ia: true)
function creditosFotos(fotos) {
  const reais = fotos.filter(f => !f.ia);
  const txt = reais.length ? `Fotos: ${reais.filter((f, i, a) => a.findIndex(x => x.autor === f.autor && x.licenca === f.licenca) === i).map(f => `<a href="${f.fonte}" target="_blank" rel="noopener noreferrer" class="notranslate" translate="no">${f.autor}</a> (<a href="${f.licUrl}" target="_blank" rel="noopener noreferrer">${f.licenca}</a>)`).join(', ')}${reais.every(f => f.divulgacao || f.fab) ? ', imagens de divulgação do fabricante' : reais.some(f => f.divulgacao || f.fab) ? ', via Wikimedia Commons e divulgação dos fabricantes' : ', via Wikimedia Commons'}` : '';
  return [txt, fotos.some(f => f.ia) ? IA_CREDITO : ''].filter(Boolean).join(' · ');
}
// imagens geradas por IA abaixo da foto principal da ficha (MATERIAL_EXTRA)
const extraHTML = m => (MATERIAL_EXTRA[m.id] || []).map(f => `<figure class="matfig matfig--foto matfig--zoom" tabindex="0" role="button" aria-label="Ampliar imagem: ${f.legenda}" data-legenda="${f.legenda}">
      <img src="${imgUrl(f.src)}" alt="${f.alt}"${imgDims(f.src)} class="inteira" loading="lazy">
      <figcaption>${f.legenda} · ${f.autor ? `Foto: <a href="${f.fonte}" target="_blank" rel="noopener noreferrer" class="notranslate" translate="no">${f.autor}</a> (imagem de divulgação do fabricante)` : IA_CREDITO}</figcaption>
    </figure>`).join('');
function fotosHTML(fotos, titulo = '', zoom = true) {
  if (!fotos) return '';
  return `<figure class="pfotos${zoom ? ' pfotos--zoom' : ''}">${titulo ? `<h4>${titulo}</h4>` : ''}
      <div class="pfotos__grid">${fotos.map(f => `<div class="pfotos__item"${zoom ? ' tabindex="0" role="button" aria-label="Ampliar foto: ' + f.legenda + '"' : ''}><img src="${imgUrl(f.src)}" alt="${f.alt}"${imgDims(f.src)} loading="lazy"><span>${f.legenda}</span></div>`).join('')}</div>
      <figcaption>${creditosFotos(fotos)}</figcaption>
    </figure>`;
}

// Tabelas técnicas da ficha (ex.: comparativo de válvulas). Colunas listadas em "estrelas" recebem
// uma nota de 0 a 5: 0 vira "—" e as demais viram estrelas.
function tabelasHTML(tabelas) {
  if (!tabelas) return '';
  const cell = (t, v, i) => {
    if (!(t.estrelas || []).includes(i)) return `<td>${linkNorms(v)}</td>`;
    return v ? `<td class="ptable__stars" aria-label="${v} de 5"><span aria-hidden="true">${'★'.repeat(v)}</span></td>` : '<td class="ptable__na" aria-label="não se aplica">—</td>';
  };
  return tabelas.map(t => `<section class="ptable">
      <h4>${t.titulo}</h4>
      <div class="ptable__wrap" tabindex="0" role="region" aria-label="${t.titulo}">
        <table><thead><tr>${t.colunas.map((c, i) => `<th scope="col"${(t.estrelas || []).includes(i) ? ' class="ptable__c"' : ''}>${c}</th>`).join('')}</tr></thead>
        <tbody>${t.linhas.map(l => `<tr>${l.map((v, i) => i === 0 ? `<th scope="row">${v}</th>` : cell(t, v, i)).join('')}</tr>`).join('')}</tbody></table>
      </div>
      ${t.nota ? `<p class="ptable__note">${linkNorms(t.nota)}</p>` : ''}
    </section>`).join('');
}

function renderSystem(s) {
  sheetBody.innerHTML = `
    <div class="sheet__head"><span class="sys__dot sys__dot--lg" style="--c:${s.color}"></span>
      <div><p class="eyebrow">Sistema hidráulico</p><h3 id="sheetTitle"${s.novo ? ' data-novo' : ''}>${s.name}</h3></div></div>
    ${revisaoHTML(s)}
    <figure class="sysfig" style="--c:${s.color}">
      <svg viewBox="0 0 320 170" role="img" aria-label="Esquema ilustrativo: ${s.name}">${s.svg}</svg>
      <figcaption>Esquema ilustrativo, sem escala</figcaption>
    </figure>
    ${fotosHTML(SYSTEM_PHOTOS[s.id], SYSTEM_PHOTOS[s.id] && SYSTEM_PHOTOS[s.id].some(f => f.ia) ? 'Instalações' : 'Instalações reais')}
    <p class="sheet__desc">${linkNorms(s.desc)}</p>
    <div class="prod__cols">
      <div><h4>Componentes principais</h4><ul>${list(s.componentes)}</ul></div>
      <div><h4>Pontos de atenção</h4><ul>${list(s.cuidados)}</ul></div>
    </div>
    <h4>Normas de referência</h4>
    <p class="tags tags--links">${normTags(s.normas)}</p>
    <p class="tags__note">Clique na norma para ver o resumo ou comprar no site oficial.</p>
    <h4>Produtos e materiais usados</h4>
    <p class="relprod">${s.produtos.map(id => materialById[materialOf(id)]).filter(Boolean).map(m => `<a href="${'/materiais/' + m.id.slice(4)}" data-sheet="${m.id}">${m.name}</a>`).join('')}</p>
    <div class="sheet__actions">
      <a href="#contato" class="btn" data-subject="Consulta técnica" data-question="Pergunta sobre ${s.name}: ">Fazer uma pergunta</a>
      <a href="#contato" class="btn btn--ghost" data-subject="Cotação de materiais" data-question="Cotação para ${s.name}: ">Solicitar cotação</a>
    </div>`;
  // Fluxo animado sobre as tubulações do esquema
  sheetBody.querySelectorAll('.sysfig .p, .sysfig .p2, .sysfig .pe').forEach(p => {
    const f = p.cloneNode();
    f.setAttribute('class', 'flowline');
    p.after(f);
  });
}

// Catálogo de materiais
const materialById = Object.fromEntries(CATALOG.map(m => [m.id, m]));

function renderMaterial(m) {
  // ficha técnica completa (fotos, tipos, como escolher, tabelas): do antigo guia (products.js) ou do próprio item do catálogo
  const p = productById[m.rel] || (m.tipos ? { tipos: m.tipos, escolha: m.escolha || [], normas: [], fotos: m.fotos } : null);
  const vejas = [].concat(m.veja || []).map(id => materialById[id]).filter(Boolean);   // item principal que traz a visão geral (ex.: comparativo de válvulas)
  const normas = [...new Set([...m.normas, ...(p ? p.normas : [])])];
  const fabs = MANUFACTURERS[m.id] || [];
  const importers = fabs.length > 0 && fabs.every(f => f[2] === 'M'); // lista só de importadores
  const foto = materialPhoto(m);
  sheetBody.innerHTML = `
    <div class="sheet__head"><div><p class="eyebrow">Catálogo · ${m.cat}</p><h3 id="sheetTitle"${m.novo ? ' data-novo' : ''}>${m.name}</h3></div></div>
    ${revisaoHTML(m)}
    ${foto && foto.fab ? '' : p && p.fotos ? fotosHTML(p.fotos) : m.fotos ? fotosHTML(m.fotos) : ''}${(foto && foto.fab) || !(p && p.fotos || m.fotos) ? (foto ? `<figure class="matfig matfig--foto matfig--zoom" tabindex="0" role="button" aria-label="Ampliar foto: ${foto.legenda}" data-legenda="${foto.legenda}">
      <img src="${imgUrl(foto.src)}" alt="${foto.alt}"${imgDims(foto.src)}${foto.inteira ? ' class="inteira"' : ''}>
      <figcaption>${foto.legenda} · Foto: <a href="${foto.fonte}" target="_blank" rel="noopener noreferrer" class="notranslate" translate="no">${foto.autor}</a>${foto.fab ? ' (imagem de divulgação do fabricante)' : ` (<a href="${foto.licUrl}" target="_blank" rel="noopener noreferrer">${foto.licenca}</a>), via Wikimedia Commons`}</figcaption>
    </figure>` : `<figure class="matfig" style="--m:${m.tone}">
      <svg viewBox="0 0 200 120" role="img" aria-label="Ilustração: ${m.name}">${MATERIAL_ART[m.art](m.tone, m.tone2)}</svg>
      <figcaption>Ilustração representativa</figcaption>
    </figure>`) : ''}${extraHTML(m)}${['Válvulas', 'Equipamentos', 'Acessórios'].includes(m.cat) ? `<div data-como="${m.id}" hidden></div>` : ''}
    <p class="sheet__desc">${linkNorms(m.desc)}</p>
    ${p ? tabelasHTML(p.tabelas) : ''}
    <h4>Dados técnicos</h4>
    <table class="specs"><tbody>${m.specs.map(([k, v]) => `<tr><th>${k}</th><td>${linkNorms(v)}</td></tr>`).join('')}</tbody></table>
    ${tabelasHTML(m.tabelas)}
    ${p ? `<div class="prod__cols">
      <div><h4>Tipos</h4><ul>${list(p.tipos)}</ul></div>
      <div><h4>Como escolher</h4><ul>${list(p.escolha)}</ul></div>
    </div>` : ''}
    <h4>Aplicações</h4><p class="sheet__desc">${linkNorms(m.apps)}.</p>
    <h4>Normas de referência</h4>
    <p class="tags tags--links">${normTags(normas)}</p>
    <p class="tags__note">Clique na norma para ver o resumo ou comprar no site oficial.</p>
    ${vejas.map(veja => `<p class="relprod"><a href="${'/materiais/' + veja.id.slice(4)}" data-sheet="${veja.id}">Veja também: ${veja.name} →</a></p>`).join('')}
    ${fabs.length ? `<h4>${importers ? 'Importadores' : fabs.some(f => f[2] === 'M') ? 'Fabricantes e importadores' : 'Fabricantes'}</h4>
    <ul class="fabs">${fabs.map(([n, u, o]) => `<li>${u ? `<a href="${u}" target="_blank" rel="noopener noreferrer">
      <span class="fabs__name notranslate" translate="no">${n}</span><span class="fabs__site notranslate" translate="no">${new URL(u).hostname.replace(/^www\./, '')} ↗</span>${logoFab(u)}</a>`
      : `<span class="fabs__nolink"><span class="fabs__name notranslate" translate="no">${n}</span><span class="fabs__site">site em breve</span></span>`}
      ${certFab(m.id, n)}${origemFab(o, n)}</li>`).join('')}</ul>
    ${certNota(m.id)}<p class="fabs__note">Lista indicativa, sem vínculo comercial com a PipeSystem. Sua empresa ${importers ? 'importa ou distribui' : fabs.some(f => f[2] === 'M') ? 'fabrica ou importa' : 'fabrica'} este produto? <a href="#anuncie">Anuncie aqui</a>.</p>` : ''}
    ${cmpTiposHTML(m.id)}
    ${bimBoxHTML(m.id)}
    ${cmpLinksHTML(m.id)}
    ${typeof rqFichaHTML === 'function' ? rqFichaHTML(m.id) : ''}
    <div class="sheet__actions">
      <a href="#contato" class="btn" data-subject="Cotação de materiais" data-question="Cotação de ${m.name}: (informe diâmetros, quantidades e local de entrega) ">Solicitar cotação</a>
      <a href="#contato" class="btn btn--ghost" data-subject="Consulta técnica" data-question="Consulta sobre ${m.name}: ">Consulta técnica</a>
    </div>`;
  comoFunciona();
}
// "Como funciona" animado de válvulas e equipamentos (site/como-funciona.json, o mesmo das páginas das fichas): carregado só quando abre uma dessas fichas
let COMO_DADOS = null;
async function comoFunciona() {
  const el = sheetBody.querySelector('[data-como]');
  if (!el) return;
  try {
    COMO_DADOS ||= await fetch('/como-funciona.json').then(r => r.json());
    const c = COMO_DADOS[el.dataset.como];
    if (c && el.isConnected) el.outerHTML = `<figure class="matfig matfig--anim"><figcaption class="matfig__tit">${c.t}</figcaption>${c.svg}</figure>`;
  } catch { /* sem a animação, a ficha segue normal */ }
}

function openProduct(id) {
  const s = systemById[id], m = materialById[id];
  if (s || m) {
    s ? renderSystem(s) : renderMaterial(m);
    sheetBody.dataset.ficha = m ? m.id : '';
    if (m) poeCotbox(m);
    sheet.classList.toggle('sheet--wide', !!(m && ((productById[m.rel] && productById[m.rel].tabelas) || m.tabelas)));
    if (!sheet.open) sheet.showModal();
    setSheetTitle(id);
    sheet.scrollTop = 0;
    if (!/^\/(sistemas|materiais)\/./.test(location.pathname)) sheet.dataset.back = location.pathname + location.search;
    history.replaceState(null, '', sheetPath(id));   // endereço real da ficha (ex.: /materiais/bombas)
    return;
  }
  if (productById[id]) openProduct(materialOf(id));   // links antigos de produto (/produtos/...)
}
// Caixa "Cotar este item" na ficha aberta por cima do catálogo: a mesma das páginas próprias, gerada no build em /cotbox.json
let cotboxes;
function poeCotbox(m) {
  const slug = m.id.replace(/^mat-/, '');
  (cotboxes ||= fetch('/cotbox.json').then(r => r.ok ? r.json() : {}).catch(() => { cotboxes = null; return {}; })).then(map => {
    const html = map[slug], desc = sheetBody.querySelector('.sheet__desc');
    if (!html || !desc || !sheet.open || sheetBody.dataset.ficha !== m.id || sheetBody.querySelector('form.cotbox')) return;
    desc.insertAdjacentHTML('afterend', html);
    window.CotacaoLista?.liga?.(sheetBody.querySelector('form.cotbox'));
  });
}
// Título da aba do navegador acompanha a ficha aberta (volta ao original ao fechar)
const BASE_TITLE = document.title;
function setSheetTitle(id) {
  const t = document.getElementById('sheetTitle'); if (t) document.title = t.textContent + ' — PipeSystem';
  // link para a página própria da ficha (endereço para compartilhar)
  const path = sheetPath(id);
  sheetBody.insertAdjacentHTML('beforeend', `<p class="sheet__perma"><a href="${path}">🔗 Página desta ficha (para compartilhar)</a></p>`);
}
const closeSheet = () => sheet.open && sheet.close();
sheet.querySelector('.sheet__close').addEventListener('click', closeSheet);
sheet.addEventListener('click', e => {
  if (e.target === sheet) closeSheet(); // clique fora da ficha
  const a = e.target.closest('a[href^="#"]');
  if (a && !hasSheet(a.getAttribute('href').slice(1))) closeSheet(); // links para seções da página
});
sheet.addEventListener('close', () => {
  document.title = BASE_TITLE;
  history.replaceState(null, '', sheet.dataset.back || '/');   // volta ao endereço de onde a ficha foi aberta
});
// Endereço próprio de cada ficha (as páginas são geradas no build: /sistemas, /materiais)
function sheetPath(id) {
  return systemById[id] ? '/sistemas/' + id.slice(4) : '/materiais/' + id.slice(4);
}

// Qualquer link para um produto, sistema ou material (menu, cartões, fichas) abre a ficha
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-sheet]');
  if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  openProduct(a.dataset.sheet);
});
const hasSheet = id => productById[id] || systemById[id] || materialById[id];
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || !hasSheet(a.getAttribute('href').slice(1))) return;
  e.preventDefault();
  openProduct(a.getAttribute('href').slice(1));
});
window.addEventListener('hashchange', () => openProduct(location.hash.slice(1)));
openProduct(location.hash.slice(1));

const num = (n, d = 2) => n.toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: d });
// Calculadoras rápidas: só na página de Dimensionamento (as tabelas dimPipes e dimJ ficam globais: bom.js usa)
const temCalcs = !!document.getElementById('hwQ');
// Hazen-Williams
if (temCalcs) {
const hw = ['hwQ', 'hwD', 'hwL', 'hwC'].map(id => document.getElementById(id));
function calcHW() {
  const [Q, D, L, C] = hw.map(el => parseFloat(el.value));
  const out = { hf: '—', j: '—', v: '—' };
  const hint = document.getElementById('hwHint');
  hint.textContent = ''; hint.classList.remove('warn');
  if (Q > 0 && D > 0 && L >= 0 && C > 0) {
    const q = Q / 1000, d = D / 1000;
    const J = 10.67 * Math.pow(q, 1.852) / (Math.pow(C, 1.852) * Math.pow(d, 4.87)); // m/m
    const v = 4 * q / (Math.PI * d * d);
    out.hf = `${num(J * L)} mca`;
    out.j = `${num(J * 100)} m/100m`;
    out.v = `${num(v)} m/s`;
    if (v > 3) { hint.textContent = 'Velocidade acima de 3 m/s: risco de ruído e golpe de aríete. Considere aumentar o diâmetro.'; hint.classList.add('warn'); }
    else if (v < 0.5) hint.textContent = 'Velocidade baixa: o diâmetro pode estar superdimensionado.';
    else hint.textContent = 'Velocidade dentro da faixa usual para instalações prediais.';
  }
  document.getElementById('hwHf').textContent = out.hf;
  document.getElementById('hwJ').textContent = out.j;
  document.getElementById('hwV').textContent = out.v;
}
hw.forEach(el => el.addEventListener('input', calcHW));
calcHW();
}

// Conversão de unidades (fator para unidade base)
if (temCalcs) {
const units = {
  pressao: { bar: 1, psi: 0.0689476, kPa: 0.01, 'mca': 0.0980665, 'kgf/cm²': 0.980665, atm: 1.01325 },
  vazao: { 'L/s': 1, 'm³/h': 1 / 3.6, 'L/min': 1 / 60, 'gpm (US)': 0.0630902 },
  comprimento: { mm: 1, cm: 10, m: 1000, 'pol (")': 25.4, 'pé (ft)': 304.8 },
};
let convKind = 'pressao';
const convFrom = document.getElementById('convFrom');
const convVal = document.getElementById('convVal');
const convOut = document.getElementById('convOut');
function fillUnits() {
  convFrom.innerHTML = Object.keys(units[convKind]).map(u => `<option>${u}</option>`).join('');
  calcConv();
}
function calcConv() {
  const map = units[convKind], v = parseFloat(convVal.value);
  if (isNaN(v)) { convOut.innerHTML = ''; return; }
  const base = v * map[convFrom.value];
  convOut.innerHTML = Object.entries(map).filter(([u]) => u !== convFrom.value)
    .map(([u, f]) => `<li><span>${u}</span><b>${(base / f).toLocaleString('pt-BR', { maximumSignificantDigits: 5 })}</b></li>`).join('');
}
document.getElementById('convTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  convKind = b.dataset.k;
  document.querySelectorAll('#convTabs button').forEach(x => x.classList.toggle('is-on', x === b));
  fillUnits();
});
convFrom.addEventListener('change', calcConv);
convVal.addEventListener('input', calcConv);
fillUnits();
}

// Dimensionamento de água fria (NBR 5626): diâmetro pela velocidade máxima, perda por Fair-Whipple-Hsiao
const dimPipes = {
  pvc: [['20 mm (1/2")', 17], ['25 mm (3/4")', 21.6], ['32 mm (1")', 27.8], ['40 mm (1 1/4")', 35.2], ['50 mm (1 1/2")', 44], ['60 mm (2")', 53.4], ['75 mm (2 1/2")', 66.6], ['85 mm (3")', 75.6], ['110 mm (4")', 97.8]],
  cobre: [['15 mm', 14], ['22 mm', 20.8], ['28 mm', 26.8], ['35 mm', 33.6], ['42 mm', 40.4], ['54 mm', 52.2], ['66 mm', 64.7], ['79 mm', 77], ['104 mm', 102.4]],
  // PPR: PN 20 até 25 mm e PN 12 a partir de 32 mm (água fria)
  // PEX monocamada (NBR 15939, série de parede 16x2,2 a 32x4,4): água fria nos ramais e água quente
  pex: [['16 mm (PEX)', 11.6], ['20 mm (PEX)', 14.4], ['25 mm (PEX)', 18], ['32 mm (PEX)', 23.2]],
  ppr: [['20 mm (1/2")', 13.2], ['25 mm (3/4")', 16.6], ['32 mm (1")', 26.2], ['40 mm (1 1/4")', 32.6], ['50 mm (1 1/2")', 40.8], ['63 mm (2")', 51.4], ['75 mm (2 1/2")', 61.4], ['90 mm (3")', 73.6], ['110 mm (4")', 90]],
  aco: [['1/2" (DN 15)', 16], ['3/4" (DN 20)', 21.6], ['1" (DN 25)', 27], ['1 1/4" (DN 32)', 35.7], ['1 1/2" (DN 40)', 41.6], ['2" (DN 50)', 52.8], ['2 1/2" (DN 65)', 68.6], ['3" (DN 80)', 80.9], ['4" (DN 100)', 105.3]],
};
// J em kPa/m com Q em L/s e D em mm: tubos lisos (PVC, cobre) e aço galvanizado
const dimJ = (mat, Q, D) => mat === 'aco' ? 20.2e6 * Math.pow(Q, 1.88) * Math.pow(D, -4.88) : 8.69e6 * Math.pow(Q, 1.75) * Math.pow(D, -4.75);
if (temCalcs) {
const dimApps = [
  ['Bacia c/ caixa acoplada', 0.3, 2], ['Bacia c/ válvula de descarga', 32, 0], ['Chuveiro / ducha', 0.4, 2], ['Lavatório', 0.3, 2],
  ['Pia de cozinha', 0.7, 1], ['Tanque', 0.7, 1], ['Máquina de lavar roupa', 1, 1], ['Máquina de lavar louça', 1, 0],
  ['Bidê', 0.1, 0], ['Banheira', 1, 0], ['Mictório c/ válvula', 2.8, 0], ['Torneira de jardim', 0.4, 0],
];
const dimAppsEl = document.getElementById('dimApps');
dimAppsEl.innerHTML = dimApps.map(([n, p, q], i) =>
  `<label>${n} <span>peso ${String(p).replace('.', ',')}</span><input type="number" data-i="${i}" value="${q}" min="0" step="1" aria-label="Quantidade: ${n}"></label>`).join('');
let dimMode = 'vazao';
const dimEls = ['dimQ', 'dimMat', 'dimV', 'dimL'].map(id => document.getElementById(id));
function calcDim() {
  const [qEl, matEl, vEl, lEl] = dimEls;
  const mat = matEl.value, vmax = parseFloat(vEl.value), L = parseFloat(lEl.value) || 0;
  const hint = document.getElementById('dimHint'), rows = document.getElementById('dimRows');
  let Q = parseFloat(qEl.value), sumP = 0;
  if (dimMode === 'pesos') {
    sumP = [...dimAppsEl.querySelectorAll('input')].reduce((s, el) => s + (parseFloat(el.value) || 0) * dimApps[el.dataset.i][1], 0);
    Q = 0.3 * Math.sqrt(sumP);
  }
  const set = (d, v, h) => { document.getElementById('dimD').textContent = d; document.getElementById('dimVel').textContent = v; document.getElementById('dimHf').textContent = h; };
  hint.classList.remove('warn');
  if (!(Q > 0)) { set('—', '—', '—'); hint.textContent = dimMode === 'pesos' ? 'Informe a quantidade de aparelhos.' : 'Informe a vazão.'; rows.innerHTML = ''; desenhaDim(null); return; }
  const list = dimPipes[mat].map(([name, D]) => {
    const v = 4 * Q / 1000 / (Math.PI * Math.pow(D / 1000, 2));
    return { name, D, v, J: dimJ(mat, Q, D) / 9.80665 }; // kPa/m -> m/m
  });
  let k = list.findIndex(p => p.v <= vmax);
  const fits = k >= 0;
  if (!fits) k = list.length - 1;
  const p = list[k];
  set(p.name, `${num(p.v)} m/s`, `${num(p.J * L)} mca`);
  const qTxt = `Vazão de projeto: ${num(Q)} L/s (${num(Q * 3.6)} m³/h)` + (dimMode === 'pesos' ? `, ΣP = ${num(sumP, 1)}.` : '.');
  if (!fits) { hint.textContent = `${qTxt} Nenhum diâmetro da lista atende a ${num(vmax, 1)} m/s: divida a vazão em mais ramais ou consulte um projetista.`; hint.classList.add('warn'); }
  else hint.textContent = `${qTxt} Perda unitária: ${num(p.J * 100)} m/100m.`;
  rows.innerHTML = list.slice(Math.max(0, k - 1), k + 3).map(r =>
    `<tr${r === p ? ' class="is-on"' : ''}><td>${r.name}</td><td>${num(r.D, 1)}</td><td>${num(r.v)}</td><td>${num(r.J * 100)}</td></tr>`).join('');
  desenhaDim({ Q, D: p.D, nome: p.name, v: p.v, vmax, L, hf: p.J * L, fits });
}
// Desenho em movimento do trecho (figura #dimAnim): espessura do tubo pelo diâmetro interno, velocidade do fluxo
// pela velocidade calculada, queda da linha de pressão pela perda de carga e cor pela folga até a velocidade máxima.
// O movimento continua mesmo com "reduzir movimento" no aparelho (pedido do cliente).
function desenhaDim(r) {
  const fig = document.getElementById('dimAnim'); if (!fig) return;
  const $d = id => document.getElementById(id);
  fig.classList.remove('dimanim--ok', 'dimanim--perto', 'dimanim--acima', 'dimanim--parado');
  if (!r) { fig.classList.add('dimanim--parado'); $d('dimGauge').style.visibility = 'hidden'; $d('dimAnimLeg').textContent = 'Informe a vazão para ver o desenho do trecho.'; return; }
  $d('dimGauge').style.visibility = '';
  const t = 8 + Math.max(0, Math.min(1, (r.D - 13) / (105 - 13))) * 30;          // espessura da água no desenho (px)
  $d('dimParede').setAttribute('stroke-width', (t + 6).toFixed(1));
  $d('dimTubo').setAttribute('stroke-width', t.toFixed(1));
  $d('dimFluxo').setAttribute('stroke-width', (t * 0.4).toFixed(1));
  const dur = Math.max(0.15, Math.min(4, 0.9 / Math.max(r.v, 0.05)));           // mais rápido quanto maior a velocidade
  $d('dimFluxo').style.animationDuration = dur.toFixed(2) + 's';
  $d('dimGotas').style.setProperty('--gota', Math.max(0.35, Math.min(3, 1.1 / Math.max(r.v, 0.05))).toFixed(2) + 's');
  const queda = 4 + 70 * r.hf / (r.hf + 8);                                       // linha de pressão: cai com a perda de carga
  $d('dimLinha').setAttribute('y2', (58 + queda).toFixed(1));
  $d('dimLinhaFim').setAttribute('cy', (58 + queda).toFixed(1));
  $d('dimPerdaTxt').setAttribute('y', (50 + queda).toFixed(1));
  $d('dimPerdaTxt').textContent = `−${num(r.hf)} mca`;
  // velocímetro de ponteiro: 0 a 3,5 m/s em meia-volta; faixas turquesa (folga), laranja (perto do limite) e vermelha (acima)
  const ESC = 3.5, CX = 508, CY = 116, RA = 36;
  const ponto = (f, rr = RA) => { const a = Math.PI * (1 - Math.max(0, Math.min(1, f))); return [CX + rr * Math.cos(a), CY - rr * Math.sin(a)]; };
  const arco = (f0, f1) => { if (f1 <= f0) return ''; const [x0, y0] = ponto(f0), [x1, y1] = ponto(f1); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${RA} ${RA} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const pos = (id, x, y) => { $d(id).setAttribute('x', x.toFixed(1)); $d(id).setAttribute('y', y.toFixed(1)); };
  const fPerto = Math.min(1, 0.85 * r.vmax / ESC), fMax = Math.min(1, r.vmax / ESC);
  $d('dimGOk').setAttribute('d', arco(0, fPerto));
  $d('dimGPerto').setAttribute('d', arco(fPerto, fMax));
  $d('dimGAcima').setAttribute('d', arco(fMax, 1));
  $d('dimGTicks').innerHTML = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map(v => { const [a, b] = ponto(v / ESC, RA - 9), [c, d] = ponto(v / ESC, RA - (v % 1 ? 6 : 13)); return `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" class="dimanim__tick"/>`; }).join('');
  const [ix, iy] = ponto(fMax, RA - 12), [ox, oy] = ponto(fMax, RA + 7);
  $d('dimVMax').setAttribute('x1', ix.toFixed(1)); $d('dimVMax').setAttribute('y1', iy.toFixed(1));
  $d('dimVMax').setAttribute('x2', ox.toFixed(1)); $d('dimVMax').setAttribute('y2', oy.toFixed(1));
  const pl = $d('dimPontLin'); pl.setAttribute('x1', CX); pl.setAttribute('y1', CY); pl.setAttribute('x2', CX - RA + 8); pl.setAttribute('y2', CY);
  $d('dimGEixo').setAttribute('cx', CX); $d('dimGEixo').setAttribute('cy', CY);
  $d('dimPonteiro').style.transformOrigin = `${CX}px ${CY}px`;
  $d('dimPonteiro').style.transform = `rotate(${(Math.min(1, r.v / ESC) * 180).toFixed(1)}deg)`;
  pos('dimGTit', CX, CY - RA - 14); pos('dimGZero', CX - RA, CY + 15); pos('dimGFim', CX + RA, CY + 15); pos('dimVTxt', CX, CY + 32);
  $d('dimVTxt').textContent = `${num(r.v)} m/s`;
  $d('dimQTxt').textContent = `Q = ${num(r.Q)} L/s`;
  $d('dimQTxt').setAttribute('y', (150 - (t + 6) / 2 - 6).toFixed(1));            // o rótulo sobe quando o tubo engrossa
  $d('dimQTxt').setAttribute('x', '130');   // longe da curva de saída do reservatório
  $d('dimDTxt').textContent = `${r.nome} · Ø int. ${num(r.D, 1)} mm`;
  $d('dimLTxt').textContent = `L = ${num(r.L, 0)} m`;
  const folga = r.v / r.vmax, estado = !r.fits || folga > 1 ? 'acima' : folga > 0.85 ? 'perto' : 'ok';
  fig.classList.add('dimanim--' + estado);
  $d('dimAnimLeg').textContent = estado === 'acima'
    ? `Velocidade acima de ${num(r.vmax, 1)} m/s mesmo no maior diâmetro da lista: divida a vazão em mais ramais.`
    : estado === 'perto'
      ? `Velocidade perto do limite de ${num(r.vmax, 1)} m/s: pode haver ruído; o diâmetro seguinte dá mais folga.`
      : `Velocidade dentro do limite de ${num(r.vmax, 1)} m/s. Perda de ${num(r.hf)} mca em ${num(r.L, 0)} m de tubo.`;
}
document.getElementById('dimTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  dimMode = b.dataset.k;
  document.querySelectorAll('#dimTabs button').forEach(x => x.classList.toggle('is-on', x === b));
  document.querySelectorAll('#dimTool [data-dim]').forEach(el => { el.hidden = el.dataset.dim !== dimMode; });
  calcDim();
});
dimEls.forEach(el => el.addEventListener('input', calcDim));
dimAppsEl.addEventListener('input', calcDim);
calcDim();
}

// Planos -> assunto do formulário
const assunto = document.getElementById('assunto');
{
  const qs = new URLSearchParams(location.search);
  const as = qs.get('assunto'), msg = qs.get('msg');
  if (as && [...assunto.options].some(o => o.text === as || o.value === as)) assunto.value = as;
  if (msg) document.querySelector('#contactForm textarea').value = msg;
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-plan], [data-subject]');
  if (!a) return;
  // Pedido de cotação de materiais (fichas, sistemas, Dimensionamento): vai para a cotação-desafio (/cotar) com a lista já escrita
  if (!a.dataset.plan && /^Cotação de materiais/.test(a.dataset.subject || '') && a.tagName === 'A' && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    try { sessionStorage.setItem('cotarLista', a.dataset.question || ''); } catch (err) { /* sem armazenamento: vai sem a lista */ }
    location.href = '/cotar?de=' + encodeURIComponent(location.pathname);
    return;
  }
  assunto.value = a.dataset.plan || a.dataset.subject;
  if (a.dataset.question) {
    const msg = document.querySelector('#contactForm textarea');
    msg.value = a.dataset.question;
    setTimeout(() => { msg.focus({ preventScroll: true }); msg.setSelectionRange(msg.value.length, msg.value.length); }, 400);
  }
});

// "Você é": fornecedor que pede cadastro de usuário vira cadastro de empresa, e o contrário
{
  const pf = document.getElementById('perfil');
  if (pf) pf.addEventListener('change', () => {
    const vende = pf.value.startsWith('Vende:');
    if (vende && assunto.value === 'Cadastro de usuário') assunto.value = 'Cadastro de empresa';
    else if (pf.value && !vende && assunto.value === 'Cadastro de empresa') assunto.value = 'Cadastro de usuário';
  });
}

// Anexo da lista de materiais (aparece em cotações e negócios & leilões)
const UPLOAD_SUBJECTS = ['Cotação de materiais', 'Negócios & leilões'];
const MAX_FILE = 4 * 1024 * 1024; // 4 MB (limite de envio da Vercel)
const uploadBox = document.getElementById('uploadBox');
const fileInput = document.getElementById('arquivo');
const uploadDrop = document.getElementById('uploadDrop');
const uploadFile = document.getElementById('uploadFile');
const uploadError = document.getElementById('uploadError');
const fmtSize = b => b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
function syncUpload() {
  const on = UPLOAD_SUBJECTS.includes(assunto.value);
  uploadBox.hidden = !on;
  if (!on) clearFile();
}
function clearFile() {
  fileInput.value = '';
  uploadFile.hidden = true; uploadDrop.hidden = false; uploadError.hidden = true;
}
function showFile() {
  const f = fileInput.files[0];
  uploadError.hidden = true;
  if (!f) return clearFile();
  if (f.size > MAX_FILE) {
    clearFile();
    uploadError.textContent = `O arquivo tem ${fmtSize(f.size)}. O limite é 4 MB — envie uma versão menor ou em PDF.`;
    uploadError.hidden = false;
    return;
  }
  document.getElementById('uploadName').textContent = `${f.name} · ${fmtSize(f.size)}`;
  uploadFile.hidden = false; uploadDrop.hidden = true;
}
assunto.addEventListener('change', syncUpload);
document.addEventListener('click', e => { if (e.target.closest('[data-plan], [data-subject]')) syncUpload(); });
fileInput.addEventListener('change', showFile);
document.getElementById('uploadRemove').addEventListener('click', () => { clearFile(); fileInput.focus(); });
['dragenter', 'dragover'].forEach(ev => uploadDrop.addEventListener(ev, e => { e.preventDefault(); uploadDrop.classList.add('is-over'); }));
['dragleave', 'drop'].forEach(ev => uploadDrop.addEventListener(ev, () => uploadDrop.classList.remove('is-over')));
uploadDrop.addEventListener('drop', e => {
  e.preventDefault();
  if (!e.dataTransfer.files.length) return;
  const dt = new DataTransfer(); dt.items.add(e.dataTransfer.files[0]);
  fileInput.files = dt.files;
  showFile();
});
syncUpload();

// Formulário de contato: com um serviço de formulários configurado (FORM_POST_URL) envia direto,
// com anexo; sem ele, abre o e-mail do visitante.
const contactForm = document.getElementById('contactForm');
const PUBLISHED = !!FORM_POST_URL;
contactForm.addEventListener('submit', async e => {
  e.preventDefault();
  const f = new FormData(contactForm);
  const file = fileInput.files[0];
  if (!file) f.delete('arquivo');
  if (PUBLISHED) {
    const btn = contactForm.querySelector('[type=submit]');
    btn.disabled = true; btn.textContent = file ? 'Enviando arquivo…' : 'Enviando…';
    let falhou = false;
    try {
      const res = await postForm(f);
      if (!res.ok) throw new Error(res.status);
      contactForm.reset(); clearFile(); syncUpload();
      toast(file ? 'Mensagem e lista de materiais enviadas. Responderemos em breve.' : 'Mensagem enviada. Responderemos em breve.');
    } catch { falhou = true; }
    finally { btn.disabled = false; btn.textContent = 'Enviar mensagem'; }
    if (!falhou) return;
    // se o envio pelo site falhar, nenhum pedido se perde: abre o e-mail do visitante com a mensagem pronta
  }
  const head = `Nome: ${f.get('nome')}\nE-mail: ${f.get('email')}\nEmpresa: ${f.get('empresa') || '-'}\n\n`;
  const mailto = body => `mailto:info@pipesystem.com.br?subject=${encodeURIComponent('[Site] ' + f.get('assunto'))}&body=${encodeURIComponent(body)}`;
  let url = mailto((file ? attachLine(file.name) : '') + head + f.get('mensagem'));
  // O Windows não abre o e-mail (Outlook etc.) quando o link mailto passa de ~2.000 caracteres, sem nenhum aviso.
  // Mensagem longa (ex.: lista de materiais): copia o texto completo, baixa a planilha e abre o e-mail com um texto curto.
  const long = url.length > MAILTO_MAX;
  if (long) {
    const msg = f.get('mensagem'), isList = window.lmatXlsx && msg.startsWith('Cotação para a lista de materiais');
    let copied = false;
    try { await navigator.clipboard.writeText(msg); copied = true; } catch {}
    if (isList) window.lmatXlsx();
    const steps = [copied ? '>>> A LISTA COMPLETA FOI COPIADA: CLIQUE AQUI E COLE COM Ctrl+V <<<' : '>>> COLE AQUI A LISTA DE MATERIAIS (botão "Copiar" no site) <<<'];
    if (isList) steps.push(`>>> ANEXE A PLANILHA "${LMAT_FILE}" (baixada agora, pasta Downloads) <<<`);
    if (file) steps.push(`>>> ANEXE O ARQUIVO "${file.name}" <<<`);
    url = mailto(steps.join('\n') + '\n\n' + head + msg.split('\n')[0] + '\n\n');
    longNote(contactForm, copied, isList, file && file.name);
  }
  window.location.href = url;
  if (long) return;
  if (file) attachNote(contactForm, file.name); else toast('Abrindo seu programa de e-mail para enviar a mensagem…');
});
const MAILTO_MAX = 1900, LMAT_FILE = 'dimensionamento-inteligente-pipesystem.xlsx';
function longNote(form, copied, isList, fileName) {
  let n = form.querySelector('.attach-note');
  if (!n) {
    n = document.createElement('div'); n.className = 'attach-note full'; n.setAttribute('role', 'alert');
    form.querySelector('[type=submit]').insertAdjacentElement('beforebegin', n);
  }
  const items = [copied ? '<li><b>Cole a lista:</b> ela já foi copiada. Clique no corpo do e-mail e use <b>Ctrl+V</b>.</li>'
    : '<li><b>Cole a lista:</b> volte ao Dimensionamento Inteligente, clique em “Copiar” e cole no e-mail com <b>Ctrl+V</b>.</li>'];
  if (isList) items.push(`<li><b>Anexe a planilha</b> “${LMAT_FILE}”, baixada agora na pasta Downloads (botão 📎 do e-mail).</li>`);
  if (fileName) items.push('<li><b>Anexe o arquivo</b> <span class="attach-note__file"></span>.</li>');
  n.innerHTML = '<b>A mensagem é grande demais para ir inteira pelo link de e-mail.</b> Seu programa de e-mail abriu com um texto curto. Antes de enviar:' +
    `<ol>${items.join('')}</ol><button type="button" class="attach-note__close" aria-label="Fechar aviso">×</button>`;
  if (fileName) n.querySelector('.attach-note__file').textContent = `“${fileName}”`;
  n.querySelector('.attach-note__close').addEventListener('click', () => n.remove());
  n.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Anexos: enquanto os formulários abrem o e-mail do visitante (mailto), o arquivo não vai junto (o navegador
// não permite). Por isso o site avisa em três lugares: ao escolher o arquivo, no topo do e-mail e num aviso fixo.
const attachLine = name => `>>> ATENÇÃO: ANEXE A ESTE E-MAIL O ARQUIVO "${name}" ANTES DE ENVIAR <<<\n\n`;
function attachNote(form, name) {
  let n = form.querySelector('.attach-note');
  if (!n) {
    n = document.createElement('div'); n.className = 'attach-note full'; n.setAttribute('role', 'alert');
    form.querySelector('[type=submit]').insertAdjacentElement('beforebegin', n);
  }
  n.innerHTML = '<b>Falta um passo: anexe o arquivo no e-mail.</b> Seu programa de e-mail abriu com a mensagem pronta, mas o arquivo ' +
    '<span class="attach-note__file"></span> não vai junto automaticamente. Use o botão de anexar (📎) do e-mail, escolha o arquivo e depois envie.' +
    '<button type="button" class="attach-note__close" aria-label="Fechar aviso">×</button>';
  n.querySelector('.attach-note__file').textContent = `“${name}”`;
  n.querySelector('.attach-note__close').addEventListener('click', () => n.remove());
  n.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
if (!PUBLISHED) document.querySelectorAll('.upload__file').forEach(box => {
  const hint = document.createElement('small'); hint.className = 'upload__hint';
  hint.textContent = 'Ao enviar, seu e-mail vai abrir com a mensagem pronta: anexe este arquivo nele antes de enviar.';
  box.insertAdjacentElement('afterend', hint);
  hint.hidden = box.hidden;
  new MutationObserver(() => { hint.hidden = box.hidden; }).observe(box, { attributes: true, attributeFilter: ['hidden'] });
});
function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

// Animação de entrada
const revealObs = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); }
}), { threshold: 0, rootMargin: '0px 0px -8% 0px' }); // sem exigir % da altura: bloco alto (formulário no celular) nunca caberia na tela e ficaria invisível
document.querySelectorAll('.section__head, .card, .sys, .tool, .plan, .audience > div, .person, .fair').forEach(el => {
  el.classList.add('reveal'); revealObs.observe(el);
});

// ===== Fale conosco flutuante =====
// Número do WhatsApp com DDI + DDD, só dígitos (ex.: '5547999999999'). Enquanto vazio, a opção avisa que está em configuração.
const WHATSAPP = '5547988027372'; // +55 (47) 98802-7372
const CONTACT_EMAIL = 'info@pipesystem.com.br';
(() => {
  const fab = document.getElementById('fab');
  const btn = document.getElementById('fabBtn');
  const panel = document.getElementById('fabPanel');
  const wa = document.getElementById('fabWa');
  const note = document.getElementById('fabNote');
  const setOpen = open => { panel.hidden = !open; btn.setAttribute('aria-expanded', open); if (!open) note.hidden = true; };
  btn.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('click', e => { if (!fab.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  if (WHATSAPP) {
    wa.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Olá! Vim pelo site da PipeSystem e gostaria de falar sobre ')}`;
  } else {
    wa.addEventListener('click', e => {
      e.preventDefault();
      note.textContent = 'O atendimento por WhatsApp está sendo configurado. Por enquanto, fale conosco por e-mail.';
      note.hidden = false;
    });
  }
  // E-mail: abre o programa de e-mail padrão do visitante (mailto) e mostra alternativas na web
  const mail = document.getElementById('fabMail');
  const mailAlt = document.getElementById('fabMailAlt');
  const subject = 'Contato pelo site PipeSystem';
  const body = 'Olá! Vim pelo site da PipeSystem e gostaria de falar sobre ';
  document.getElementById('fabGmail').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  document.getElementById('fabOutlook').href = `https://outlook.live.com/mail/0/deeplink/compose?to=${CONTACT_EMAIL}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  mail.addEventListener('click', e => {
    e.preventDefault();
    window.location.href = mail.href; // chama o aplicativo de e-mail configurado no aparelho
    mailAlt.hidden = false;
  });
  const resetAlt = () => { mailAlt.hidden = true; };
  btn.addEventListener('click', resetAlt);
  panel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    if (a === mail || (a === wa && !WHATSAPP)) return; // mantém o painel aberto
    setOpen(false);
  }));
  document.getElementById('fabCopy').addEventListener('click', e => {
    const b = e.currentTarget;
    const ok = () => { b.textContent = 'E-mail copiado ✓'; setTimeout(() => { b.textContent = 'Copiar e-mail'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(CONTACT_EMAIL).then(ok).catch(() => { b.textContent = CONTACT_EMAIL; });
    else b.textContent = CONTACT_EMAIL;
  });
})();

// ===== Ferramentas gratuitas na internet =====
(() => {
  const grid = document.getElementById('webtoolGrid');
  const chips = document.getElementById('webtoolChips');
  if (!grid) return;   // só na página de Dimensionamento
  const cats =['Todas', ...new Set(WEB_TOOLS.map(t => t.cat))];
  let active = 'Todas';
  chips.innerHTML = cats.map(c => {
    const n = c === 'Todas' ? WEB_TOOLS.length : WEB_TOOLS.filter(t => t.cat === c).length;
    return `<button type="button" role="tab" aria-selected="${c === active}" data-cat="${c}">${c} <span>${n}</span></button>`;
  }).join('');
  const host = u => new URL(u).hostname.replace(/^www\./, '');
  const render = () => {
    grid.innerHTML = WEB_TOOLS.filter(t => active === 'Todas' || t.cat === active).map(t => `
      <a class="wt" href="${t.url}" target="_blank" rel="noopener noreferrer">
        <span class="wt__top"><span class="wt__cat">${t.cat}</span><span class="wt__tipo">${t.tipo}</span></span>
        <strong class="wt__name"${t.novo ? ' data-novo' : ''}>${t.name}</strong>
        <span class="wt__desc">${t.desc}</span>
        <span class="wt__link">${host(t.url)} ↗</span>
      </a>`).join('');
  };
  chips.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    active = b.dataset.cat;
    chips.querySelectorAll('button').forEach(x => x.setAttribute('aria-selected', x === b));
    render();
  });
  render();
})();

// ===== Normas técnicas =====
(() => {
  const groupsEl = document.getElementById('normGroups');
  const listEl = document.getElementById('normList');
  const search = document.getElementById('normSearch');
  if (!groupsEl) return;
  let mode = 'aplicacao';
  let active = NORM_GROUPS.find(g => g.tipo === mode).id;
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const badge = { ABNT: 'ABNT NBR', NR: 'NR · grátis', NFPA: 'NFPA', ASME: 'ASME', ASTM: 'ASTM', ISO: 'ISO', API: 'API', ASHRAE: 'ASHRAE', AWWA: 'AWWA', DIN: 'DIN', EN: 'EN' };   // órgão novo sem etiqueta aqui aparece com a própria sigla

  // edição e situação das NBR (normas.js); as normas estrangeiras e as NR não levam a marca
  const edicao = code => {
    const sit = typeof NORM_SITUACAO !== 'undefined' && NORM_SITUACAO[code], ed = typeof NORM_EDICAO !== 'undefined' && NORM_EDICAO[code];
    if (sit) return `<span class="nrm__ed nrm__ed--fora">${sit}</span>`;
    return ed ? `<span class="nrm__ed" title="Edição em vigor, conferida em 07/11/2026">Vigente · ${ed}</span>` : '';
  };
  const row = n => `
    <article class="nrm__item">
      <div class="nrm__code"><b class="notranslate" translate="no">${n.code}</b><span class="nrm__org nrm__org--${n.org}">${badge[n.org] || n.org}</span>${edicao(n.code)}</div>
      <div class="nrm__text"><p class="nrm__title">${n.title}</p>${n.note ? `<p class="nrm__note">${n.note}</p>` : ''}</div>
      <div class="nrm__acao"><a class="nrm__btn" href="${normUrl(n)}" target="_blank" rel="noopener noreferrer">${NORM_SOURCES[n.org].action} ↗</a>${/abntcatalogo\.com\.br/.test(normUrl(n)) ? '<small class="nrm__aviso">O ABNT Catálogo pode mostrar "link expirado": clique em Continuar e faça a verificação.</small>' : ''}</div>
    </article>`;

  function renderGroups() {
    groupsEl.innerHTML = NORM_GROUPS.filter(g => g.tipo === mode).map(g =>
      `<button type="button" data-id="${g.id}" aria-current="${g.id === active}">${g.name}<span>${g.normas.length}</span></button>`).join('');
  }
  function renderList() {
    const terms = queryTerms(search.value);
    if (search.value.trim()) {
      const seen = new Set();
      const hits = [];
      NORM_GROUPS.forEach(g => g.normas.forEach(n => {
        const key = n.code + n.title;
        if (seen.has(key)) return;
        if (matchText([n.code, n.title, n.note || '', g.name].join(' '), terms)) { seen.add(key); hits.push(n); }
      }));
      listEl.innerHTML = `<h3 class="nrm__heading">${hits.length} norma${hits.length === 1 ? '' : 's'} para “${search.value.trim().replace(/</g, '&lt;')}”</h3>` +
        (hits.length ? hits.map(row).join('') : '<p class="nrm__empty">Nenhuma norma encontrada nesta lista. Tente o número da norma ou o nome do produto.</p>');
      groupsEl.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', 'false'));
      return;
    }
    const g = NORM_GROUPS.find(x => x.id === active);
    listEl.innerHTML = `<h3 class="nrm__heading">${g.name}</h3>` + g.normas.map(row).join('');
    groupsEl.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', b.dataset.id === active));
    // No celular os grupos viram uma faixa horizontal: mantém o grupo ativo visível
    const cur = groupsEl.querySelector('[aria-current="true"]');
    if (cur && groupsEl.scrollWidth > groupsEl.clientWidth) groupsEl.scrollLeft = cur.offsetLeft - 8;
  }
  document.querySelector('.nrm__mode').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    mode = b.dataset.mode;
    document.querySelectorAll('.nrm__mode button').forEach(x => x.setAttribute('aria-selected', x === b));
    active = NORM_GROUPS.find(g => g.tipo === mode).id;
    search.value = '';
    renderGroups(); renderList();
  });
  groupsEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    active = b.dataset.id; search.value = '';
    renderList();
    if (window.innerWidth < 860) listEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  search.addEventListener('input', () => { monta(); renderList(); });
  // A lista só é montada quando o visitante chega perto de Normas (ou usa o submenu/a busca): a página inicial abre mais rápido
  let feito = false;
  const monta = window.montaNormas = () => { if (feito) return; feito = true; renderGroups(); renderList(); };
  const sec = document.getElementById('normas');
  if (sec && 'IntersectionObserver' in window && !/normas/.test(location.pathname + location.hash)) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); monta(); } }, { rootMargin: '800px 0px' });
    io.observe(sec);
  } else monta();
  // busca vinda da página inicial (/normas?norma=NBR 5626)
  const q0 = new URLSearchParams(location.search).get('norma');
  if (q0) { search.value = q0; monta(); renderList(); }
  // modo e grupo vindos do submenu de outra página (/normas?modo=produto&grupo=...)
  const qs = new URLSearchParams(location.search), m0 = qs.get('modo'), g0 = qs.get('grupo');
  if (m0) {
    monta();
    const b = document.querySelector(`.nrm__mode button[data-mode="${m0}"]`);
    if (b && b.getAttribute('aria-selected') !== 'true') b.click();
    if (g0) groupsEl.querySelector(`button[data-id="${g0}"]`)?.click();
  }
})();

// ===== Espaços publicitários ("Seu banner aqui!") =====
const AD_FORMATS = {
  master: { plan: 'Banner Premium', size: '970 × 90 px · celular 320 × 100 px' },
  padrao: { plan: 'Banner Padrão', size: '728 × 90 px · celular 320 × 100 px' },
  vertical: { plan: 'Banner Padrão', size: '300 × 250 px' },
  basico: { plan: 'Banner Básico', size: '300 × 100 px' },
  card: { plan: 'Banner Básico', size: 'cartão 300 × 250 px' },
};
// Anúncios contratados: ficam em catalog.js (ANUNCIOS), a mesma lista usada nas páginas próprias das fichas
const ADS = ANUNCIOS;
function adHTML(kind, place, id, titulo = 'Seu banner aqui!') {
  const f = AD_FORMATS[kind], ad = ADS[place];
  if (ad) return `<a class="ad ad--${kind} ad--sponsored" ${id ? `id="${id}"` : ''} href="${ad.url}" target="_blank" rel="sponsored noopener">
    <span class="ad__label">Patrocinado</span>
    <img src="${imgUrl(ad.img)}" alt="Anúncio: ${ad.anunciante}" loading="lazy">
  </a>`;
  // espaço ainda livre: convite para anunciar
  return `<a class="ad ad--${kind}" ${id ? `id="${id}"` : ''} href="#contato" data-plan="${f.plan}" data-question="Tenho interesse no espaço publicitário: ${place} (${f.plan}, ${f.size}). ">
    <span class="ad__label">Espaço publicitário</span>
    <span class="ad__main"><b>${titulo}</b><small>${place}</small></span>
    <span class="ad__meta"><span class="ad__size">${f.plan} · ${f.size}</span><span class="ad__cta">Anuncie →</span></span>
  </a>`;
}
const AD_SPOTS = [];
document.querySelectorAll('[data-ad]').forEach((el, i) => {
  const kind = el.dataset.variant === 'vertical' ? 'vertical' : el.dataset.ad;
  const id = el.dataset.adId || `ad-${i + 1}`;   // data-ad-id: número fixo dado no build (o mesmo em todas as páginas)
  el.innerHTML = adHTML(kind, el.dataset.place, id, el.dataset.title);
  AD_SPOTS.push({ id, kind, place: el.dataset.place });
});

// Cartão patrocinado dentro do catálogo (4ª posição), refeito a cada filtro
(() => {
  const cat = document.getElementById('catalog');
  if (!cat) return;
  const place = cat.dataset.adCard;
  const insert = () => {
    if (cat.querySelector('.ad--card')) return;
    const items = cat.querySelectorAll('.item');
    if (items.length < 3) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = adHTML('card', place, 'ad-catalogo');
    items[Math.min(3, items.length) - 1].after(wrap.firstElementChild);
  };
  new MutationObserver(insert).observe(cat, { childList: true });
  insert();
  AD_SPOTS.push({ id: 'ad-catalogo', kind: 'card', place });
})();

// Patrocínio por categoria nas fichas técnicas (materiais e sistemas): logo antes da lista de fabricantes,
// onde quem compara fornecedores olha; nos sistemas, antes dos produtos usados
(() => {
  const body = document.getElementById('sheetBody');
  new MutationObserver(() => {
    if (body.querySelector('.adslot--sheet')) return;
    const eb = body.querySelector('.sheet__head .eyebrow');
    if (!eb) return;
    const m = eb.textContent.match(/Catálogo · (.+)/), sist = /Sistema hidráulico/.test(eb.textContent);
    if (!m && !sist) return;
    const h4s = [...body.querySelectorAll('h4')];
    const alvo = sist ? h4s.find(h => /^Produtos e materiais/.test(h.textContent))
      : (body.querySelector('ul.fabs')?.previousElementSibling || body.querySelector('.sheet__actions'));
    if (!alvo) return;
    const nome = body.querySelector('#sheetTitle')?.textContent.trim() || '';
    alvo.insertAdjacentHTML('beforebegin', sist ? adFichaHTML('Sistemas hidráulicos') : adFichaHTML(m[1].trim(), false, nome));
  }).observe(body, { childList: true });
  // no mapa da página Anuncie: um local por categoria
  const cats = [...new Set(CATALOG.map(x => x.cat))];
  cats.forEach(c => AD_SPOTS.push({ id: null, kind: 'basico', place: lugarFicha(c), sample: '/materiais/' + CATALOG.find(x => x.cat === c).id.replace(/^mat-/, '') }));
  const vendidas = CATALOG.filter(x => ANUNCIOS[lugarFichaUnica(x.name)]).length;
  AD_SPOTS.push({ id: null, kind: 'basico', place: `Ficha técnica de um produto ou material, à sua escolha — patrocinador da ficha (${CATALOG.length - vendidas} de ${CATALOG.length} fichas disponíveis)`, sample: '/materiais', livre: CATALOG.length - vendidas > 0 });
  if (typeof SYSTEMS !== 'undefined' && SYSTEMS.length) AD_SPOTS.push({ id: null, kind: 'basico', place: lugarFicha('Sistemas hidráulicos'), sample: '/sistemas/' + SYSTEMS[0].id.replace(/^sis-/, '') });
})();

// Mapa dos espaços na seção Anuncie
(() => {
  const map = document.getElementById('adMap');
  if (!map) return;
  // espaços das outras páginas (lista gerada no build): "Ver o local" leva à página certa
  const aqui = new Set(AD_SPOTS.map(s => s.id));
  const todos = [...AD_SPOTS, ...(window.AD_ALL || []).filter(s => !aqui.has(s.id))];
  map.innerHTML = todos.map(s => {
    const f = AD_FORMATS[s.kind];
    const href = s.sample || `${s.page && s.page !== location.pathname ? s.page : ''}#${s.id}`;
    return `<div class="admap__item">
      <span class="admap__plan admap__plan--${s.kind}">${f.plan}</span>
      ${(s.livre ?? !ADS[s.place]) ? '<span class="admap__sit admap__sit--livre">Disponível</span>' : '<span class="admap__sit">Reservado</span>'}
      <b>${s.place}</b>
      <small>${f.size}</small>
      <span class="admap__links"><a href="${href}" data-goto-ad="${s.id || ''}">Ver o local</a><a href="#contato" data-plan="${f.plan}" data-question="Tenho interesse no espaço publicitário: ${s.place} (${f.plan}, ${f.size}). ">Pedir proposta</a></span>
    </div>`;
  }).join('');
  // Destaca o espaço ao chegar nele
  map.addEventListener('click', e => {
    const a = e.target.closest('[data-goto-ad]');
    if (!a || !a.dataset.gotoAd) return;
    const el = document.getElementById(a.dataset.gotoAd);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('ad--flash'); void el.offsetWidth; el.classList.add('ad--flash');
  });
})();

// ===== Vídeo de apresentação (página inicial): troca a capa pelo player do YouTube só quando o visitante clica =====
document.addEventListener('click', e => {
  const b = e.target.closest('[data-yt]');
  if (!b || b.querySelector('iframe')) return;
  const f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0';
  f.title = 'Vídeo de apresentação do PipeSystem';
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  b.replaceChildren(f);
});

// ===== Voltar ao início (logo e "Início") e "Voltar ao topo" =====
// O menu superior é fixo, então "#top" não rolaria a página: o logo e "Início" levam à abertura do site;
// "Voltar ao topo" (data-topo) sobe ao começo do que o visitante está vendo: a página própria (ex.: /materiais)
// ou, na página inicial, a seção escolhida no menu (ex.: /normas).
document.addEventListener('click', e => {
  const a = e.target.closest('a[href="#top"]');
  if (!a) return;
  e.preventDefault();
  const sheet = document.getElementById('prodSheet');
  if (sheet && sheet.open) sheet.close();
  const suave = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  if (a.hasAttribute('data-topo')) {
    const sec = !document.body.dataset.pagina && document.getElementById(SECTION_OF_PATH[location.pathname.slice(1)] || '');
    if (sec) sec.scrollIntoView({ behavior: suave, block: 'start' }); else window.scrollTo({ top: 0, behavior: suave });
    return;
  }
  if (document.body.dataset.pagina) { location.href = '/'; return; }   // páginas próprias (ex.: /materiais): volta à página inicial
  if (location.pathname !== '/' || location.hash) history.pushState(null, '', '/');   // topo = página inicial
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

// ===== Artigos técnicos (links conferidos em 17/10 e 23/10/2026) =====
const ARTICLES = [
  // Artigos de autores convidados publicados no próprio portal (texto em scripts/artigos-convidados.mjs)
  { tema: 'Flanges e certificados', interno: true, title: 'Integridade de flanges industriais: certificados EN 10204 3.1 x 3.2 e prevenção de vazamentos',
    autores: 'Equipe de Engenharia FlangeHub', fonte: 'Publicado no PipeSystem', ano: 2026, url: '/artigos/integridade-flanges-en-10204',
    resumo: 'O que muda entre os certificados EN 10204 3.1 e 3.2, cinco sinais de alerta no certificado do material (MTC) no recebimento, PMI por XRF x OES e aperto em estrela conforme ASME PCC-1.',
    chaves: 'flange flanges junta flangeada certificado MTC ASTM A105 A350 LF2 ASME B16.5 EN 1092-1 NACE MR0175 PMI torque aperto PCC-1 RTJ' },
  { tema: 'Perda de carga', title: 'Ajuste da equação de Hazen-Williams para determinação da perda de carga contínua em tubulações de PVC',
    autores: 'Miranda, E. P. et al.', fonte: 'Revista Irriga (UNESP)', ano: 2019, url: 'https://revistas.fca.unesp.br/index.php/irriga/article/view/3907',
    resumo: 'Compara Hazen-Williams com Darcy-Weisbach em tubos de PVC e propõe um ajuste para o cálculo da perda de carga.' },
  { tema: 'Golpe de aríete', title: 'Análise do efeito do golpe de aríete numa adutora com uma junção de ramificação',
    autores: 'Sanders Neto, H.; Barbosa, J. M. G.', fonte: 'Revista DAE (Sabesp)', ano: 2020, url: 'https://doi.org/10.36659/dae.2020.058', pdf: true,
    resumo: 'Simula transientes em uma adutora com ramificação e mostra como o fechamento de registros eleva a pressão na rede.' },
  { tema: 'Instalações prediais', title: 'Avaliação das condições de operação de equipamentos hidrossanitários em edificações públicas',
    autores: 'Kalbusch, A. et al.', fonte: 'Ambiente Construído (SciELO)', ano: 2018, url: 'https://www.scielo.br/j/ac/a/PVCxhtbQ5MvZpStJ9Qcwn3t/?lang=pt',
    resumo: 'Mede vazões, vazamentos e defeitos em torneiras, bacias, mictórios e chuveiros de dez prédios públicos de Joinville (SC).' },
  { tema: 'Bombas e energia', title: 'Economia de energia em sistemas de bombeamento: aplicação de um sistema Fuzzy',
    autores: 'Bezerra, S. T. M. et al.', fonte: 'Revista Ciência & Engenharia (UFU)', ano: 2015, url: 'https://seer.ufu.br/index.php/cieng/article/view/22536',
    resumo: 'Controle de rotação de bombas com inversor de frequência e lógica Fuzzy, com redução de 35% no consumo de energia.' },
  { tema: 'Água quente', title: 'Avaliação técnica e viabilidade econômica de um sistema de aquecimento solar em um edifício residencial',
    autores: 'Medeiros, J. M. et al.', fonte: 'Revista Principia (IFPB)', ano: 2014, url: 'https://periodicos.ifpb.edu.br/index.php/principia/article/view/145',
    resumo: 'Doze meses de medição de um sistema solar com apoio a gás: fração solar, eficiência térmica e retorno do investimento.' },
  // Artigos internacionais (acesso aberto, licença Creative Commons ou "open access" da editora), conferidos em 23/10/2026
  { tema: 'Dimensionamento', idioma: 'en', title: 'Determination of Fixture-Use Probability for Peak Water Demand Design Using High-Level Water End-Use Statistics and Stochastic Simulation',
    autores: 'Josey, B. M. et al.', fonte: 'Journal of Water Resources Planning and Management (ASCE)', ano: 2023, url: 'https://doi.org/10.1061/JWRMD5.WRENG-6146',
    resumo: 'Calcula a probabilidade de uso de cada aparelho para estimar a vazão de pico em projetos prediais por simulação, alternativa aos métodos tradicionais, como o de Hunter, que tendem a superdimensionar as tubulações.' },
  { tema: 'Consumo de água', title: 'Water End-Uses in Low-Income Houses in Southern Brazil', idioma: 'en',
    autores: 'Marinoski, A. K. et al.', fonte: 'Water (MDPI)', ano: 2014, url: 'https://www.mdpi.com/2073-4441/6/7/1985',
    resumo: 'Mede os usos finais de água em casas de baixa renda no Sul do Brasil e mostra onde estão as maiores oportunidades de economia.' },
  { tema: 'Consumo de água', idioma: 'en', title: 'Variability in Consumption and End Uses of Water for Residential Users in Logan and Providence, Utah, US',
    autores: 'Bastidas Pacheco, C. J. et al.', fonte: 'Journal of Water Resources Planning and Management (ASCE)', ano: 2023, url: 'https://doi.org/10.1061/(ASCE)WR.1943-5452.0001633',
    resumo: 'Medição de alta resolução em residências: o consumo interno depende mais da frequência de uso do que das características dos aparelhos. Dados e ferramentas disponíveis gratuitamente.' },
  { tema: 'Golpe de aríete', idioma: 'en', title: 'Exploring the Sensitivity of the Transient Response following Power Failure to Air Valve and Pipeline Characteristics',
    autores: 'Tasca, E. et al.', fonte: 'Water (MDPI)', ano: 2023, url: 'https://www.mdpi.com/2073-4441/15/19/3476',
    resumo: 'Simula o transiente após a queda de energia das bombas numa linha de recalque com ventosa e mostra como a ventosa e a tubulação alteram as pressões máximas e mínimas.' },
  { tema: 'Qualidade da água', idioma: 'en', title: 'Critical Review: Propensity of Premise Plumbing Pipe Materials to Enhance or Diminish Growth of Legionella and Other Opportunistic Pathogens',
    autores: 'Cullom, A. C. et al.', fonte: 'Pathogens (MDPI)', ano: 2020, url: 'https://www.mdpi.com/2076-0817/9/11/957',
    resumo: 'Revisão sobre como cobre, ferro, PVC e PEX favorecem ou inibem a Legionella e outros patógenos nas instalações prediais, pelo efeito sobre nutrientes, cloro residual e biofilme.' },
  { tema: 'Corrosão', idioma: 'en', title: 'Copper Tube Pitting in Santa Fe Municipal Water Caused by Microbial Induced Corrosion',
    autores: 'Burleigh, T. D. et al.', fonte: 'Materials (MDPI)', ano: 2014, url: 'https://www.mdpi.com/1996-1944/7/6/4321',
    resumo: 'Investiga os furos (pinholes) em tubos de cobre de água potável em Santa Fé (EUA) e mostra que a corrosão foi causada por micro-organismos presentes nos pites.' },
  { tema: 'Tubos plásticos', idioma: 'en', title: 'Drinking water contamination from the thermal degradation of plastics: implications for wildfire and structure fire response',
    autores: 'Isaacson, K. P. et al.', fonte: 'Environmental Science: Water Research & Technology (RSC)', ano: 2021, url: 'https://pubs.rsc.org/en/content/articlehtml/2021/ew/d0ew00836b',
    resumo: 'Tubos plásticos de água potável aquecidos entre 200 e 400 °C, como num incêndio, liberaram benzeno e outros compostos na água. A inspeção visual não basta para avaliar o risco: após incêndios, a rede precisa ser testada.' },
  { tema: 'Água de chuva', idioma: 'en', title: 'Rainwater Harvesting in Buildings in Brazil: A Literature Review',
    autores: 'Teston, A. et al.', fonte: 'Water (MDPI)', ano: 2018, url: 'https://www.mdpi.com/2073-4441/10/4/471',
    resumo: 'Revisão dos estudos brasileiros sobre aproveitamento de água de chuva em edificações: economia média potencial de 53% da água potável, e pouca pesquisa sobre manutenção e desempenho real dos sistemas.' },
  { tema: 'Água de chuva', idioma: 'en', title: 'Comprehensive Environmental Assessment of Rainwater Harvesting Systems: A Literature Review',
    autores: 'Teston, A. et al.', fonte: 'Water (MDPI)', ano: 2022, url: 'https://www.mdpi.com/2073-4441/14/17/2716',
    resumo: 'Avaliação ambiental de sistemas de água de chuva: nos estudos analisados, economia de 20% a 65% de água potável e redução de 13% a 91% do escoamento pluvial.' },
  { tema: 'Reúso de água', idioma: 'en', title: 'Current Research Trends and Challenges Related to the Use of Greywater in Buildings',
    autores: 'Niewitecka, K. et al.', fonte: 'Water (MDPI)', ano: 2025, url: 'https://www.mdpi.com/2073-4441/17/23/3431',
    resumo: 'Revisão do reúso de águas cinzas em edifícios, principalmente na descarga de bacias: tecnologias de tratamento e as barreiras técnicas, normativas e de aceitação pelos usuários.' },
];
// ===== Revistas especializadas (conferidas em 24/10/2026) =====
// edicao/edicaoUrl: edição em destaque; url: página com todas as edições
// Revistas brasileiras primeiro; "assinatura" marca as edições que só assinantes leem por inteiro
const MAGAZINES = [
  { nome: 'Revista TAE', pais: 'Brasil', idioma: 'pt', url: 'https://www.revistatae.com.br/Edicoes',
    edicao: 'Edição 93, outubro/novembro de 2026', edicaoUrl: 'https://www.revistatae.com.br/Edicao/93/outubronovembro-de-2026',
    resumo: 'Revista bimestral de tratamento de água e efluentes: ETA, ETE, reúso, saneamento e tecnologias de tratamento. A edição 93 trata do saneamento rumo à eficiência energética e à adaptação climática, do custo do atraso no saneamento, dos riscos hídricos da indústria e de controle de enchentes com modelagem digital.' },
  { nome: 'Revista ABRAVA Refrigeração & Climatização', pais: 'Brasil', idioma: 'pt', url: 'https://abrava.com.br/revista',
    edicao: 'Novembro de 2026', edicaoUrl: 'https://abrava.com.br/noticia/62-revista-abrava-refrigeracao-climatizacao-edicao-de-novembro-de-2026-disponivel-para-download-acesse',
    resumo: 'Revista oficial da ABRAVA (Associação Brasileira de Refrigeração, Ar-Condicionado, Ventilação e Aquecimento), mensal, sobre sistemas de climatização, refrigeração, água gelada, aquecimento e qualidade do ar. Edições para baixar no site da entidade.' },
  { nome: 'Engenharia Sanitária e Ambiental', pais: 'Brasil', idioma: 'pt', url: 'https://www.scielo.br/j/esa/grid',
    edicao: 'Volume 31, 2026', edicaoUrl: 'https://www.scielo.br/j/esa/i/2026.v31/',
    resumo: 'Revista técnico-científica da ABES (Associação Brasileira de Engenharia Sanitária e Ambiental), com revisão por pares e acesso aberto no SciELO: abastecimento de água, esgotamento sanitário, drenagem, resíduos e tecnologias ambientais.' },
  { nome: 'Revista Emergência', pais: 'Brasil', idioma: 'pt', assinatura: true, url: 'https://revistaemergencia.com.br/',
    edicao: 'Edição 161, agosto/outubro de 2026', edicaoUrl: 'https://revistaemergencia.com.br/geral/acesse-a-edicao-digital-da-revista-emergencia/',
    resumo: 'Revista brasileira de prevenção e combate a incêndio, resgate e atendimento a emergências, com artigos sobre sprinklers, hidrantes, detecção e alarme e normas do Corpo de Bombeiros. A edição 161 traz reportagem sobre emergências com veículos pesados e entrevista sobre segurança contra incêndio.' },
  { nome: 'Hydro', pais: 'Brasil', idioma: 'pt', url: 'https://www.arandanet.com.br/revista/hydro',
    edicao: 'Edições on-line no site',
    resumo: 'Revista da Aranda Editora dedicada ao setor de água e saneamento: tratamento de água e efluentes, reúso, equipamentos e artigos técnicos, com guias de fornecedores.' },
  { nome: 'Revista DAE', pais: 'Brasil', idioma: 'pt', url: 'https://www.revistadae.com.br/site/home/',
    edicao: 'Edição atual no site',
    resumo: 'Revista técnico-científica ligada à Sabesp, com artigos sobre abastecimento de água, esgotamento sanitário e gestão de saneamento.' },
  { nome: 'RBRH: Revista Brasileira de Recursos Hídricos', pais: 'Brasil', idioma: 'pt', url: 'https://www.scielo.br/j/rbrh/grid',
    edicao: 'Volume 31, 2026', edicaoUrl: 'https://www.scielo.br/j/rbrh/i/2026.v31/',
    resumo: 'Revista científica da Associação Brasileira de Recursos Hídricos, em acesso aberto no SciELO: hidráulica, hidrologia, drenagem, irrigação e gestão da água.' },
  { nome: 'Revista do Frio', pais: 'Brasil', idioma: 'pt', url: 'https://revistadofrio.com.br/',
    edicao: 'Edição do mês no site', edicaoUrl: 'https://revistadofrio.com.br/edicao-do-mes/',
    resumo: 'Publicada desde 1990, traz notícias e tendências de refrigeração, ar-condicionado, ventilação e aquecimento no Brasil.' },
  { nome: 'Revista CIPA & Incêndio', pais: 'Brasil', idioma: 'pt', url: 'https://revistacipaeincendio.com.br/',
    edicao: 'Conteúdo atual no site',
    resumo: 'Revista de segurança e saúde no trabalho e de prevenção de incêndios, voltada a profissionais de SST e brigadas.' },
  { nome: 'Téchne', pais: 'Brasil', idioma: 'pt', url: 'https://revistatechne.com.br/',
    edicao: 'Conteúdo atual no site',
    resumo: 'A revista do engenheiro civil: tecnologia da construção, execução de obras, materiais e instalações.' },
  { nome: 'Plástico Industrial', pais: 'Brasil', idioma: 'pt', url: 'https://www.arandanet.com.br/revista/pi',
    edicao: 'Edições on-line no site',
    resumo: 'Revista da Aranda Editora sobre transformação de plásticos: matérias-primas, processos e mercado, com interesse para fabricantes de tubos e conexões.' },
  { nome: 'Revista Proteção', pais: 'Brasil', idioma: 'pt', url: 'https://protecao.com.br/',
    edicao: 'Edição 419, novembro de 2026', edicaoUrl: 'https://protecao.com.br/geral/acesse-a-edicao-digital-da-revista-protecao/',
    resumo: 'Revista brasileira de segurança e saúde no trabalho, útil para quem atua em obra e manutenção: normas regulamentadoras, trabalho em altura e espaços confinados.' },
  { nome: 'Plumbing & Mechanical', pais: 'Estados Unidos', idioma: 'en', url: 'https://www.pmmag.com/publications',
    edicao: 'Agosto de 2026', edicaoUrl: 'https://www.pmmag.com/publications/3/editions/1441',
    resumo: 'Principal revista norte-americana para instaladores de hidráulica predial, tubulações, aquecimento hidrônico e proteção contra incêndio, com o conteúdo da antiga PM Engineer para projetistas. A edição de agosto trata de hidráulica conectada (sensores e automação), aquecimento de água comercial e riscos de refluxo.' },
  { nome: 'Supply House Times', pais: 'Estados Unidos', idioma: 'en', url: 'https://www.supplyht.com/publications',
    edicao: 'Julho de 2026', edicaoUrl: 'https://www.supplyht.com/publications/3/editions/1413',
    resumo: 'Revista oficial da American Supply Association, para distribuidores e revendedores de materiais hidráulicos, aquecimento, tubos, válvulas e conexões. A edição de julho traz o Showroom do Ano, a escolha de válvulas para edifícios comerciais e os reajustes de preços dos fabricantes.' },
  { nome: 'Pumps & Systems', pais: 'Estados Unidos', idioma: 'en', url: 'https://www.pumpsandsystems.com/magazine/',
    edicao: 'Outubro de 2026', edicaoUrl: 'https://www.pumpsandsystems.com/magazine/october-2026/',
    resumo: 'Revista mensal para engenheiros e equipes de manutenção que especificam e operam bombas. A edição de outubro trata de bombas na indústria química: selos mecânicos, cavitação, juntas de expansão, monitoramento de condição com inteligência artificial e controle de Legionella em torres de resfriamento.' },
  { nome: 'VALVE Magazine', pais: 'Estados Unidos', idioma: 'en', url: 'https://valvemagazine.com/magazine/',
    edicao: 'Verão de 2026', edicaoUrl: 'https://valvemagazine.com/magazine/summer-2026/',
    resumo: 'Revista trimestral da Valve Manufacturers Association (VMA) sobre válvulas, atuadores e controles: seleção, manutenção e aplicações em água, óleo e gás, energia e indústria. A edição de verão tem como tema as paradas programadas de plantas industriais.' },
  { nome: 'PHAM News', pais: 'Reino Unido', idioma: 'en', url: 'https://phamnews.co.uk/digital-issues/',
    edicao: 'Outubro de 2026', edicaoUrl: 'https://content.yudu.com/web/69r/0A44ouj/PHAMNewsOctober2026/html/index.html?origin=reader',
    resumo: 'Revista britânica mensal, publicada desde 1963, para instaladores, distribuidores e fabricantes de hidráulica, aquecimento e climatização. Edição digital para ler on-line.' },
  { nome: 'Plumbing & HVAC', pais: 'Canadá', idioma: 'en', url: 'https://plumbingandhvac.ca/digital-issues/',
    edicao: 'Outubro de 2026', edicaoUrl: 'https://plumbingandhvac.ca/october-2026/',
    resumo: 'Revista canadense para instaladores, projetistas e distribuidores de hidráulica, aquecimento hidrônico, refrigeração e climatização. A edição de outubro traz treinamento técnico em refrigeração, tubulação com circuito primário-secundário e a água depois do hidrômetro. Edição digital para ler on-line.' },
];

// ===== Literatura: livros técnicos consagrados no Brasil (conferidos em 30/11/2026) =====
// Dados confirmados na editora (Blucher, GEN/LTC) ou em catálogo de livraria (Martins Fontes Paulista, Estante Virtual).
// Capas: imagens de divulgação, com a fonte em capaFonte. Ficaram de fora os livros sem ISBN ou capa confirmados
// (Hidráulica Básica, de Rodrigo de Melo Porto, e os livros de Milton Tsutiya).
// editora: página do livro na editora (ou o site da editora, quando ele não tem endereço próprio por livro)
// mf: página na Martins Fontes Paulista; usp: palavras para a busca no catálogo Dedalus das bibliotecas da USP
const LIVROS = [
  { id: 'manual-de-hidraulica', titulo: 'Manual de Hidráulica', autores: 'José Martiniano de Azevedo Netto e Miguel Fernández y Fernández',
    editora: 'Blucher', edicao: '9ª edição', ano: 2015, isbn: '9788521205005', paginas: 632, tema: 'Hidráulica geral',
    resumo: 'O clássico da hidráulica aplicada no Brasil: teoria e dimensionamento de tubulações, canais, bombeamento, redes de água e de esgoto, reservatórios, instalações prediais, irrigação e drenagem, com parâmetros práticos e referência às normas técnicas. A 9ª edição foi atualizada por Miguel Fernández y Fernández, escolhido pelo próprio Azevedo Netto.',
    publico: 'Engenheiros, projetistas e estudantes de engenharia civil, sanitária e ambiental; consulta diária de quem dimensiona sistemas com água.',
    capa: 'azevedo-netto-manual-hidraulica', capaFonte: ['Martins Fontes Paulista', 'https://www.martinsfontespaulista.com.br/manual-de-hidraulica-765668/p'],
    links: { editora: 'https://www.blucher.com.br/manual-de-hidraulica_9788521205005', amostra: 'https://storage.blucher.com.br/book/pdf_preview/9788521205005-amostra.pdf', mf: 'https://www.martinsfontespaulista.com.br/manual-de-hidraulica-765668/p', usp: 'manual hidraulica azevedo netto' },
    chaves: ['azevedo netto', 'hidráulica aplicada', 'condutos forçados', 'canais', 'saneamento'] },
  { id: 'macintyre-bombas', titulo: 'Bombas e Instalações de Bombeamento', autores: 'Archibald Joseph Macintyre',
    editora: 'LTC (Grupo GEN)', edicao: '2ª edição revista', ano: 1997, isbn: '9788521610861', paginas: 806, tema: 'Bombas e recalque',
    resumo: 'Referência brasileira em bombeamento: teoria, escolha, instalação e operação de bombas centrífugas, alternativas, rotativas e especiais, com capítulos sobre válvulas, golpe de aríete, instalação elétrica dos motores e ensaios de bombas, em aplicações de saneamento, indústria, incêndio, poços e navios.',
    publico: 'Projetistas de estações elevatórias e sistemas de recalque, engenheiros de manutenção e estudantes de máquinas hidráulicas.',
    capa: 'macintyre-bombas', capaFonte: ['Martins Fontes Paulista', 'https://www.martinsfontespaulista.com.br/bombas-e-instalacoes-de-bombeamento-122546/p'],
    links: { editora: 'https://www.grupogen.com.br/bombas-e-instalacoes-de-bombeamento', mf: 'https://www.martinsfontespaulista.com.br/bombas-e-instalacoes-de-bombeamento-122546/p', usp: 'bombas instalacoes bombeamento macintyre' },
    chaves: ['macintyre', 'bomba centrífuga', 'estação elevatória', 'golpe de aríete', 'NPSH', 'cavitação'] },
  { id: 'macintyre-prediais-industriais', titulo: 'Instalações Hidráulicas Prediais e Industriais', autores: 'Archibald Joseph Macintyre',
    editora: 'LTC (Grupo GEN)', edicao: '4ª edição', ano: 2010, isbn: '9788521616573', isbnEbook: '9788521618423', tema: 'Instalações prediais e industriais',
    resumo: 'Obra de referência sobre o projeto de instalações hidráulicas em edifícios e na indústria: água fria e quente, esgoto sanitário, águas pluviais, combate a incêndio, gás e as instalações de uso industrial. A editora mantém a 4ª edição em e-book.',
    publico: 'Projetistas de instalações, engenheiros civis e mecânicos, arquitetos e estudantes das disciplinas de instalações.',
    capa: 'macintyre-prediais-industriais', capaFonte: ['Estante Virtual', 'https://www.estantevirtual.com.br/livro/instalacoes-hidraulicas-prediais-e-industriais-0V4-2609-000-BK'],
    links: { editora: 'https://www.grupogen.com.br/e-book-instalacoes-hidraulicas-prediais-e-industriais', usp: 'instalacoes hidraulicas prediais industriais macintyre' },
    chaves: ['macintyre', 'instalações industriais', 'água quente', 'incêndio', 'gás'] },
  { id: 'macintyre-manual-instalacoes', titulo: 'Manual de Instalações Hidráulicas e Sanitárias', autores: 'Archibald Joseph Macintyre; atualização de Carlos Alexandre Bastos de Vasconcellos',
    editora: 'LTC (Grupo GEN)', edicao: '2ª edição', ano: 2021, isbn: '9788521637264', paginas: 312, tema: 'Instalações prediais',
    resumo: 'Manual prático, atualizado conforme as normas atuais, com exemplos e exercícios de casos reais: água fria, esgoto sanitário, águas pluviais, combate a incêndio, água quente, água gelada, gás natural e GLP, oxigênio e os materiais usados nas instalações.',
    publico: 'Estudantes de engenharia civil e arquitetura e profissionais que projetam instalações prediais.',
    capa: 'macintyre-manual-instalacoes', capaFonte: ['Martins Fontes Paulista', 'https://www.martinsfontespaulista.com.br/manual-de-instalacoes-hidraulicas-e-sanitarias-930365/p'],
    links: { editora: 'https://www.grupogen.com.br/manual-de-instalacoes-hidraulicas-e-sanitarias', mf: 'https://www.martinsfontespaulista.com.br/manual-de-instalacoes-hidraulicas-e-sanitarias-930365/p', usp: 'manual instalacoes hidraulicas sanitarias macintyre' },
    chaves: ['macintyre', 'vasconcellos', 'água fria', 'esgoto', 'águas pluviais', 'GLP', 'gás natural'] },
  { id: 'creder-instalacoes', titulo: 'Instalações Hidráulicas e Sanitárias', autores: 'Hélio Creder',
    editora: 'LTC (Grupo GEN)', edicao: '6ª edição', ano: 2006, isbn: '9788521614890', paginas: 440, tema: 'Instalações prediais',
    resumo: 'Livro-texto tradicional das instalações prediais, alinhado às normas brasileiras: água fria e quente, esgoto, águas pluviais, incêndio e materiais. Traz instalações para pessoas com deficiência, manutenção facilitada (drywall) e a pressurização de água em coberturas; nesta edição, o PVC substitui o fibrocimento no capítulo de materiais.',
    publico: 'Estudantes de engenharia e arquitetura, instaladores e projetistas de edificações.',
    capa: 'creder-instalacoes', capaFonte: ['Martins Fontes Paulista', 'https://www.martinsfontespaulista.com.br/instalacoes-hidraulicas-e-sanitarias-214826/p'],
    links: { editora: 'https://www.grupogen.com.br/instalacoes-hidraulicas-e-sanitarias', mf: 'https://www.martinsfontespaulista.com.br/instalacoes-hidraulicas-e-sanitarias-214826/p', usp: 'instalacoes hidraulicas sanitarias creder' },
    chaves: ['creder', 'hélio creder', 'água fria', 'esgoto', 'acessibilidade'] },
  { id: 'telles-tubulacoes-industriais', titulo: 'Tubulações Industriais: Materiais, Projeto, Montagem', autores: 'Pedro Carlos da Silva Telles',
    editora: 'LTC', edicao: '10ª edição', isbn: '9788521612896', tema: 'Tubulações industriais',
    resumo: 'A obra de referência sobre tubulação industrial no Brasil: materiais de tubos, conexões, válvulas e juntas, traçado e projeto de linhas, suportes, flexibilidade e montagem de tubulações em refinarias, indústrias químicas e plantas de processo.',
    publico: 'Projetistas de tubulação, engenheiros mecânicos e de processo, inspetores e montadores industriais.',
    capa: 'telles-tubulacoes-industriais', capaFonte: ['Estante Virtual', 'https://www.estantevirtual.com.br/livro/tubulacoes-industriais-materiais-projeto-montagem-140-3763-000-BK'],
    links: { usp: 'tubulacoes industriais telles' },
    chaves: ['silva telles', 'tubulação industrial', 'piping', 'válvulas', 'flexibilidade', 'suportes', 'ASME B31'] },
  { id: 'telles-tabelas-graficos', titulo: 'Tabelas e Gráficos para Projetos de Tubulações', autores: 'Pedro Carlos da Silva Telles e Darcy G. de Paula Barros',
    editora: 'Interciência', edicao: '7ª edição', ano: 2011, isbn: '9788571932494', paginas: 210, tema: 'Tubulações industriais',
    resumo: 'Companheiro de prancheta do projetista de tubulação: tabelas e gráficos tirados de normas brasileiras e estrangeiras, resumidos ao que interessa no projeto, com notas explicativas e as fontes norte-americanas convertidas para o sistema métrico.',
    publico: 'Projetistas e desenhistas de tubulação industrial que precisam de dimensões, pesos e dados de normas à mão.',
    capa: 'telles-tabelas-graficos', capaFonte: ['Martins Fontes Paulista', 'https://www.martinsfontespaulista.com.br/tabelas-e-graficos-para-projetos-de-tubulacoes-655764/p'],
    links: { editora: 'https://www.editorainterciencia.com.br/', mf: 'https://www.martinsfontespaulista.com.br/tabelas-e-graficos-para-projetos-de-tubulacoes-655764/p', usp: 'tabelas graficos projetos tubulacoes telles' },
    chaves: ['silva telles', 'darcy barros', 'schedule', 'dimensões de tubos', 'flanges', 'tabelas'] },
  { id: 'baptista-lara-fundamentos', titulo: 'Fundamentos de Engenharia Hidráulica', autores: 'Márcio Baptista e Márcia Lara',
    editora: 'Editora UFMG', edicao: '4ª edição', ano: 2016, isbn: '9788542301892', paginas: 477, tema: 'Hidráulica geral',
    resumo: 'Texto básico de hidráulica, simples e moderno, em quinze capítulos: revisão de mecânica dos fluidos, condutos forçados, máquinas hidráulicas e instalações de recalque, escoamento livre, estruturas hidráulicas e instalações prediais, com problemas resolvidos ao fim de cada capítulo.',
    publico: 'Estudantes de graduação e pós-graduação lato sensu e profissionais de recursos hídricos, saneamento, meio ambiente e infraestrutura.',
    capa: 'baptista-lara-fundamentos', capaFonte: ['Martins Fontes Paulista', 'https://www.martinsfontespaulista.com.br/fundamentos-de-engenharia-hidraulica-807883/p'],
    links: { editora: 'https://editoraufmg.com.br/', mf: 'https://www.martinsfontespaulista.com.br/fundamentos-de-engenharia-hidraulica-807883/p', usp: 'fundamentos engenharia hidraulica baptista' },
    chaves: ['baptista', 'lara', 'UFMG', 'condutos livres', 'recalque', 'estruturas hidráulicas'] },
  { id: 'botelho-instalacoes-prediais', titulo: 'Instalações Hidráulicas Prediais Utilizando Tubos Plásticos', autores: 'Manoel Henrique Campos Botelho e Geraldo de Andrade Ribeiro Júnior',
    editora: 'Blucher', edicao: '4ª edição revisada e ampliada', ano: 2014, isbn: '9788521208235', paginas: 407, tema: 'Instalações prediais',
    resumo: 'Manual conceitual e profissional para projetar, executar, usar e manter instalações hidráulicas prediais com tubos de PVC e PPR, escrito em linguagem direta e com o apoio de um fabricante de tubos.',
    publico: 'Engenheiros, arquitetos, técnicos de edificações e instaladores que trabalham com tubos plásticos.',
    capa: 'botelho-instalacoes-prediais', capaFonte: ['Estante Virtual', 'https://www.estantevirtual.com.br/livro/instalacoes-hidraulicas-prediais-FVL-7252-000-BK'],
    links: { editora: 'https://www.blucher.com.br/instalacoes-hidraulicas-prediais_9788521208235', amostra: 'https://storage.blucher.com.br/book/pdf_preview/9788521208235-amostra.pdf', mf: 'https://www.martinsfontespaulista.com.br/instalacoes-hidraulicas-prediais-736258/p', usp: 'instalacoes hidraulicas prediais botelho' },
    chaves: ['botelho', 'tubos plásticos', 'PVC', 'PPR', 'manutenção predial'] },
  { id: 'carvalho-jr-projeto-arquitetura', titulo: 'Instalações Hidráulicas e o Projeto de Arquitetura', autores: 'Roberto de Carvalho Júnior',
    editora: 'Blucher', edicao: '14ª edição', ano: 2023, isbn: '9786555064131', paginas: 418, tema: 'Instalações prediais',
    resumo: 'Faz a ponte entre as instalações e a arquitetura: água fria e quente, segurança contra incêndio, esgoto e drenagem pluvial vistos a partir do projeto arquitetônico, com a compatibilização física e funcional e as inovações recentes do setor.',
    publico: 'Arquitetos, estudantes de arquitetura e de engenharia civil e projetistas que compatibilizam instalações com o projeto.',
    capa: 'carvalho-jr-projeto-arquitetura', capaFonte: ['Martins Fontes Paulista', 'https://www.martinsfontespaulista.com.br/instalacoes-hidraulicas-e-o-projeto-de-arquitetura-1073164/p'],
    links: { editora: 'https://www.blucher.com.br/busca?q=instala%C3%A7%C3%B5es+hidr%C3%A1ulicas+e+o+projeto+de+arquitetura', mf: 'https://www.martinsfontespaulista.com.br/instalacoes-hidraulicas-e-o-projeto-de-arquitetura-1073164/p', usp: 'instalacoes hidraulicas projeto arquitetura carvalho' },
    chaves: ['carvalho júnior', 'compatibilização', 'arquitetura', 'shafts', 'drenagem pluvial'] },
  { id: 'brunetti-mecanica-fluidos', titulo: 'Mecânica dos Fluidos', autores: 'Franco Brunetti',
    editora: 'Pearson', edicao: '2ª edição revisada', ano: 2008, isbn: '9788576051824', paginas: 448, tema: 'Mecânica dos fluidos',
    resumo: 'Um dos livros mais didáticos da área no Brasil: parte de hipóteses simplificadoras para apresentar as variáveis e os efeitos principais e chega, aos poucos, às equações completas. Inclui seção com 40 exercícios.',
    publico: 'Alunos de engenharia e de cursos técnicos e profissionais que querem revisar os fundamentos.',
    capa: 'brunetti-mecanica-fluidos', capaFonte: ['Martins Fontes Paulista', 'https://www.martinsfontespaulista.com.br/mecanica-dos-fluidos-517021/p'],
    links: { mf: 'https://www.martinsfontespaulista.com.br/mecanica-dos-fluidos-517021/p', usp: 'mecanica fluidos brunetti' },
    chaves: ['brunetti', 'fenômenos de transporte', 'perda de carga', 'Bernoulli'] },
  { id: 'fox-mecanica-fluidos', titulo: 'Introdução à Mecânica dos Fluidos', autores: 'Robert W. Fox, Alan T. McDonald, Philip J. Pritchard e John W. Mitchell',
    editora: 'LTC (Grupo GEN)', edicao: '9ª edição', ano: 2018, isbn: '9788521634812', paginas: 724, tema: 'Mecânica dos fluidos',
    resumo: 'Tradução do livro-texto internacional mais adotado no ensino de mecânica dos fluidos, com ênfase nos conceitos físicos, muitos exemplos e estudos de caso e o método de solução Fox-McDonald. Material suplementar com vídeos e planilhas.',
    publico: 'Estudantes de engenharia e engenheiros que precisam de base sólida em escoamentos.',
    capa: 'fox-mecanica-fluidos', capaFonte: ['Martins Fontes Paulista', 'https://www.martinsfontespaulista.com.br/introducao-a-mecanica-dos-fluidos-833936/p'],
    links: { editora: 'https://www.grupogen.com.br/introducao-a-mecanica-dos-fluidos', mf: 'https://www.martinsfontespaulista.com.br/introducao-a-mecanica-dos-fluidos-833936/p', usp: 'introducao mecanica fluidos fox' },
    chaves: ['fox', 'mcdonald', 'fluid mechanics', 'escoamento', 'camada-limite'] },
];
// Onde encontrar cada livro (lojas, Google Livros e bibliotecas): endereços de busca pelo ISBN ou pelo título
const livroLinks = l => {
  const tit = encodeURIComponent(l.titulo.replace(/:.*/, '') + ' ' + l.autores.split(/[,;]| e /)[0].trim().split(' ').pop());
  return [
    l.links.editora && ['Editora', l.links.editora],
    l.links.amostra && ['Amostra grátis (PDF da editora)', l.links.amostra],
    ['Amazon', `https://www.amazon.com.br/s?k=${l.isbn}`],
    ['Estante Virtual', `https://www.estantevirtual.com.br/busca?q=${tit}`],
    ['Google Livros', `https://www.google.com/search?tbm=bks&q=isbn:${l.isbn}`],
    l.links.mf && ['Martins Fontes', l.links.mf],
    ['Bibliotecas da USP', `https://dedalus.usp.br/F/?func=find-b&request=${encodeURIComponent(l.links.usp)}&find_code=WRD`],
  ].filter(Boolean);
};

// contagens fixas nos menus de atalhos da seção Notícias, artigos e revistas
document.querySelectorAll('[data-nn]').forEach(el => { el.textContent = ({ artigos: ARTICLES.length, revistas: MAGAZINES.length, livros: LIVROS.length })[el.dataset.nn] || ''; });

// Números do site (faixa abaixo das estatísticas do mercado): contados direto dos dados
// (fica depois de ARTICLES e MAGAZINES; os contadores só leem o valor quando aparecem na tela)
// (só na página inicial; nas demais, alguns arquivos de dados não são carregados)
if (document.querySelector('[data-num]')) {
  const siteNums = {
    fichas: CATALOG.length,
    fabricantes: new Set(Object.values(MANUFACTURERS).flat().map(f => f[0].replace(/ \(.*/, ''))).size,
    fotos: Object.keys(MATERIAL_PHOTOS).length + CATALOG.reduce((s, m) => s + (m.fotos || []).length, 0),
    normas: typeof NORM_GROUPS !== 'undefined' ? new Set(NORM_GROUPS.flatMap(g => g.normas.map(n => n.code))).size : 0,   // a mesma norma aparece em vários grupos
    sistemas: typeof SYSTEMS !== 'undefined' ? SYSTEMS.length : 0,
    calculadoras: typeof CALCS !== 'undefined' ? CALCS.length : 0,
    guias: typeof GUIAS !== 'undefined' ? GUIAS.length : 0,
    comparativos: typeof CMPS !== 'undefined' ? CMPS.length : 0,
    glossario: typeof GLOSSARIO !== 'undefined' ? GLOSSARIO.length : 0,
    bim: typeof BIM_LIBS !== 'undefined' ? BIM_LIBS.length : 0,
    detalhes: typeof DETALHES !== 'undefined' ? DETALHES.length : 0,
    videos: typeof VIDEOS !== 'undefined' ? Object.keys(VIDEOS).length : 0,
    patologias: typeof PATS !== 'undefined' ? PATS.length : 0,
    checklists: typeof CHECKS !== 'undefined' ? CHECKS.length : 0,
    precos: typeof PRECOS !== 'undefined' ? PRECOS.itens.length : 0,
    quimica: typeof RQ_FLUIDOS !== 'undefined' ? RQ_FLUIDOS.length : 0,
    ferramentas: typeof WEB_TOOLS !== 'undefined' ? WEB_TOOLS.length : 0,
    artigos: ARTICLES.length,
    revistas: MAGAZINES.length,
    livros: LIVROS.length,
  };
  document.querySelectorAll('[data-num]').forEach(el => {
    const n = siteNums[el.dataset.num];
    if (n) { el.dataset.count = n; el.textContent = 0; }
  });
}

(() => {
  const list = document.getElementById('artList');
  if (!list) return;
  const host = u => new URL(u, location.href).hostname.replace(/^www\./, '');
  const alvo = a => a.interno ? '' : ' target="_blank" rel="noopener noreferrer"';
  list.innerHTML = ARTICLES.map((a, i) => `
    <article class="art">
      <span class="art__num">${String(i + 1).padStart(2, '0')}</span>
      <div class="art__body">
        <span class="art__tema">${a.tema}</span>
        <h3 class="art__title"><a href="${a.url}"${alvo(a)}>${a.title}</a></h3>
        <p class="art__meta"><span class="notranslate" translate="no">${a.autores}</span> · ${a.fonte} · ${a.ano}${a.idioma === 'en' ? ' · <span class="art__lang">Em inglês</span>' : ''}</p>
        <p class="art__resumo">${a.resumo}</p>
      </div>
      <a class="art__btn" href="${a.url}"${alvo(a)}>${a.pdf ? 'Ler (PDF)' : 'Ler o artigo'}${a.interno ? ' →<small>no PipeSystem</small>' : ` ↗<small>${host(a.url)}</small>`}</a>
    </article>`).join('') +
    `<a class="art art--add" href="#artigo-envio"><span class="art__plus">+</span><div class="art__body"><h3 class="art__title">Adicione seu Artigo Técnico Aqui</h3><p class="art__resumo">Anexe o arquivo ou indique o link do seu trabalho para publicarmos nesta seção.</p></div></a>`;
  const mags = document.getElementById('magList');
  if (mags) mags.innerHTML = MAGAZINES.map(m => `
    <article class="art art--mag">
      <span class="art__num" aria-hidden="true">📰</span>
      <div class="art__body">
        <span class="art__tema">Revista · ${m.pais}</span>
        <h3 class="art__title"><a href="${m.edicaoUrl || m.url}" target="_blank" rel="noopener noreferrer"><span class="notranslate" translate="no">${m.nome}</span>${m.edicao ? ` — ${m.edicao}` : ''}</a></h3>
        <p class="art__meta">Edição digital${m.assinatura ? ' para assinantes' : ''}${m.idioma === 'en' ? ' · <span class="art__lang">Em inglês</span>' : ''} · <a href="${m.url}" target="_blank" rel="noopener noreferrer">todas as edições ↗</a></p>
        <p class="art__resumo">${m.resumo}</p>
      </div>
      <a class="art__btn" href="${m.edicaoUrl || m.url}" target="_blank" rel="noopener noreferrer">Ler a edição ↗<small>${host(m.url)}</small></a>
    </article>`).join('');
  const livs = document.getElementById('livList');
  if (livs) livs.innerHTML = LIVROS.map(l => `
    <article class="livro" id="livro-${l.id}">
      <img class="livro__capa" src="/img/livros/livro-${l.capa}.webp" alt="Capa do livro ${l.titulo}" loading="lazy" decoding="async">
      <div class="livro__body">
        <span class="art__tema">${l.tema}</span>
        <h4 class="livro__titulo">${l.titulo}</h4>
        <p class="livro__autores"><span class="notranslate" translate="no">${l.autores}</span></p>
        <dl class="livro__ficha">
          <div><dt>Editora</dt><dd>${l.editora}</dd></div>
          <div><dt>Edição</dt><dd>${l.edicao}${l.ano ? ', ' + l.ano : ''}</dd></div>
          <div><dt>ISBN</dt><dd class="notranslate" translate="no">${l.isbn}${l.isbnEbook ? ` (impresso) · ${l.isbnEbook} (e-book)` : ''}</dd></div>
          ${l.paginas ? `<div><dt>Páginas</dt><dd>${l.paginas}</dd></div>` : ''}
        </dl>
        <p class="livro__resumo">${l.resumo}</p>
        <p class="livro__publico"><b>Para quem serve:</b> ${l.publico}</p>
        <p class="livro__onde"><b>Onde encontrar:</b> ${livroLinks(l).map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t} ↗</a>`).join('')}</p>
        <p class="livro__fonte">Capa: imagem de divulgação, via <a href="${l.capaFonte[1]}" target="_blank" rel="noopener noreferrer">${l.capaFonte[0]}</a></p>
      </div>
    </article>`).join('');
  // "Compartilhar link" da seção (ex.: /livros-tecnicos): menu de compartilhar do aparelho ou, no computador, copia o endereço
  document.querySelectorAll('[data-share-link]').forEach(b => b.addEventListener('click', async () => {
    const url = b.dataset.shareLink, rot = b.textContent;
    if (navigator.share) { try { await navigator.share({ title: b.dataset.shareTitle, url }); } catch {} return; }
    try { await navigator.clipboard.writeText(url); b.textContent = 'Link copiado ✓'; } catch { prompt('Copie o link:', url); }
    setTimeout(() => { b.textContent = rot; }, 2500);
  }));
  // endereço próprio de uma seção (ex.: /livros-tecnicos): rola até ela depois que capas e listas carregam
  const rolaPara = document.body.dataset.rola;
  if (rolaPara && !location.hash) {
    const rola = () => document.getElementById(rolaPara)?.scrollIntoView({ block: 'start' });
    let mexeu = false;   // o visitante rolou por conta própria: não puxa mais a página
    ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => { mexeu = true; }, { once: true, passive: true }));
    const confere = () => { const t = document.getElementById(rolaPara)?.getBoundingClientRect().top; if (!mexeu && t != null && Math.abs(t) > 150) rola(); };
    rola();
    const depois = () => { rola(); setTimeout(confere, 800); setTimeout(confere, 2000); };   // capas e listas podem mudar a altura da página
    if (document.readyState === 'complete') depois(); else addEventListener('load', depois, { once: true });
  }
})();

// Envio de artigo: arquivo ou link
(() => {
  const form = document.getElementById('artForm');
  if (!form) return;
  const file = document.getElementById('artFile'), drop = document.getElementById('artDrop');
  const box = document.getElementById('artFileBox'), nameEl = document.getElementById('artFileName');
  const link = document.getElementById('artLink'), err = document.getElementById('artError');
  const MAX = 4 * 1024 * 1024;
  const size = b => b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;
  const showErr = m => { err.textContent = m; err.hidden = !m; };
  const clear = () => { file.value = ''; box.hidden = true; drop.hidden = false; };
  const show = () => {
    const f = file.files[0];
    if (!f) return clear();
    if (f.size > MAX) { clear(); return showErr(`O arquivo tem ${size(f.size)}. O limite é 4 MB — envie um PDF menor ou um link.`); }
    showErr(''); nameEl.textContent = `${f.name} · ${size(f.size)}`; box.hidden = false; drop.hidden = true;
  };
  file.addEventListener('change', show);
  document.getElementById('artFileRemove').addEventListener('click', () => { clear(); file.focus(); });
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, () => drop.classList.remove('is-over')));
  drop.addEventListener('drop', e => { e.preventDefault(); if (!e.dataTransfer.files.length) return; const dt = new DataTransfer(); dt.items.add(e.dataTransfer.files[0]); file.files = dt.files; show(); });
  form.addEventListener('input', () => showErr(''));
  const published = !!FORM_POST_URL;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(form);
    const hasFile = !!file.files[0], hasLink = !!link.value.trim();
    if (!f.get('nome').trim() || !form.email.checkValidity() || !f.get('email').trim()) return showErr('Informe seu nome e um e-mail válido.');
    if (!f.get('titulo').trim()) return showErr('Informe o título do artigo.');
    if (!hasFile && !hasLink) return showErr('Anexe o arquivo do artigo ou informe o link onde podemos acessá-lo.');
    if (hasLink && !link.checkValidity()) return showErr('O link precisa começar com http:// ou https://');
    if (!form.autorizacao.checked) return showErr('Confirme que você é autor(a) ou tem autorização para divulgar o trabalho.');
    if (!form.privacidade.checked) return showErr('Para enviar, aceite a Política de Privacidade e os Termos de Uso.');
    if (!hasFile) f.delete('arquivo');
    if (published) {
      const btn = form.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Enviando…';
      let falhou = false;
      try {
        const res = await postForm(f);
        if (!res.ok) throw new Error(res.status);
        form.reset(); clear();
        toast('Artigo enviado! Nossa equipe vai avaliar e entrar em contato.');
      } catch { falhou = true; }
      finally { btn.disabled = false; btn.textContent = 'Enviar artigo para avaliação'; }
      if (!falhou) return;
      // se o envio pelo site falhar, abre o e-mail do visitante com o artigo pronto (como antes)
    }
    const body = (hasFile ? attachLine(file.files[0].name) : '') + `Nome: ${f.get('nome')}\nE-mail: ${f.get('email')}\nTítulo: ${f.get('titulo')}\nAutor(es): ${f.get('autores') || '-'}\nLink: ${f.get('link') || '-'}\n\nResumo:\n${f.get('resumo') || '-'}`;
    window.location.href = `mailto:info@pipesystem.com.br?subject=${encodeURIComponent('[Site] Artigo técnico: ' + f.get('titulo'))}&body=${encodeURIComponent(body)}`;
    if (hasFile) attachNote(form, file.files[0].name); else toast('Abrindo seu e-mail para enviar o artigo…');
  });
})();

// Lupa do celular (abre a faixa superior só com a busca) e atalho "/" para ir ao campo de busca do topo
function ligaBuscaTopo(input) {
  const header = input.closest('header'), btn = header.querySelector('.topbusca-btn');
  const visivel = () => input.offsetParent !== null;
  const abre = on => { header.classList.toggle('busca-aberta', on); btn?.setAttribute('aria-expanded', on); if (on) input.focus(); };
  btn?.addEventListener('click', () => abre(!header.classList.contains('busca-aberta')));
  input.addEventListener('keydown', e => { if (e.key === 'Escape' && header.classList.contains('busca-aberta')) abre(false); });
  document.addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
    e.preventDefault();
    if (visivel()) input.focus(); else abre(true);
  });
}

// ===== Busca geral do portal (caixa da página de abertura) =====
// As seis caixas de busca do site (página inicial, catálogo, normas, comparativos, glossário e BIM) procuram
// no site inteiro; as caixas das seções continuam também filtrando a própria lista.
(() => {
  const instancias = [];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const plain = s => String(s).replace(/<[^>]+>/g, '');
  const clean = s => plain(s).replace(/\s+/g, ' ').trim();

  // Marca os termos encontrados (comparando sem acentos)
  function mark(s, terms) {
    s = esc(clean(s));
    const n = [...s].map(c => norm(c)).join('');
    if (n.length !== s.length) return s;
    const hits = [];
    terms.map(t => t.replace(/^\^/, '')).forEach(t => { let i = n.indexOf(t); while (t && i > -1) { hits.push([i, i + t.length]); i = n.indexOf(t, i + t.length); } });
    if (!hits.length) return s;
    hits.sort((a, b) => a[0] - b[0]);
    let out = '', pos = 0;
    hits.forEach(([a, b]) => { if (a < pos) return; out += s.slice(pos, a) + '<mark>' + s.slice(a, b) + '</mark>'; pos = b; });
    return out + s.slice(pos);
  }
  // Trecho do texto em volta da primeira ocorrência
  function snippet(text, terms, fallback) {
    const t = clean(text), n = norm(t);
    const i = Math.min(...terms.map(w => n.indexOf(w.replace(/^\^/, ''))).filter(i => i > -1));
    if (!isFinite(i)) return fallback;
    const a = Math.max(0, i - 40);
    return (a > 0 ? '…' : '') + t.slice(a, a + 140);
  }

  // Itens da página que não vêm de listas de dados (serviços, feiras, planos…)
  const DOM_ITEMS = [
    ['#servicos .svc', 'Serviços'], ['#ferramentas .tool', 'Calculadoras on-line'], ['#feiras .fair', 'Feiras'],
    ['#publico .audience > div', 'Para quem é'], ['#anuncie .plan', 'Anuncie'], ['#assinaturas .qplan', 'Assinaturas de cotações'],
    ['#assinaturas .qtime__step', 'Assinaturas de cotações'], ['#sobre .person', 'Quem somos'],
  ];
  const DATA_SECTIONS = new Set(['sistemas', 'materiais', 'normas', 'artigos']);
  // Texto das páginas próprias (busca.json, gerado no build): carregado só quando o visitante começa a buscar
  let PAG_IDX = null, pedindoIdx = false;
  const carregaIndice = () => {
    if (PAG_IDX || pedindoIdx) return;
    pedindoIdx = true;
    fetch('/busca.json').then(r => r.json()).then(j => { PAG_IDX = j; instancias.forEach(b => { if (!b.box.hidden) b.render(); }); }).catch(() => { pedindoIdx = false; });
  };
  const titleOf = el => clean((el.querySelector('h2, h3, h4, strong, b') || el).textContent);

  function search(q) {
    const terms = queryTerms(q);
    const groups = [];
    const add = (name, items, more) => {
      if (!items.length) return;
      const g = groups.find(x => x.name === name);
      g ? g.items.push(...items) : groups.push({ name, items, more });
    };
    // ordem: termo no título, depois termo no texto como está (sem juntar palavras: "mapres" não vale por "máxima pressão")
    const literal = t => matchText(t, terms.filter(w => w[0] === '^')) && terms.every(w => w[0] === '^' || norm(t).includes(w));
    const pick = (list, textOf, make) => list.filter(x => matchText(textOf(x), terms))
      .map(x => ({ ...make(x), score: matchText(make(x).title, terms) ? 2 : literal(textOf(x)) ? 1 : 0 })).sort((a, b) => b.score - a.score);

    add('Comparativos', pick(CMPS, c => [c.titulo, c.tema, c.resumo, ...c.opcoes.map(o => o[0]), ...(c.chaves || [])].join(' '), c => ({ href: '/comparativos/' + c.id, title: c.titulo, sub: c.resumo })));
    add('Glossário técnico', pick(GLOSSARIO, x => [x.t, x.en, x.def, ...x.auto].join(' '), x => ({ href: '/glossario/' + x.id, title: x.t, sub: x.def })));
    // Guias práticos (guias.js): passo a passo (com as tabelas de cores), erros comuns e vídeos dos fabricantes
    if (typeof GUIAS !== 'undefined') {
      const guiaText = g => [g.titulo, g.tema, ...(g.tema2 || []), g.resumo, g.norma, ...(g.chaves || []), ...g.passos, ...g.atencao, ...(g.tabelas || []).flatMap(t => [t.titulo, ...t.linhas.flatMap(l => l.slice(1))]), ...(g.quadros || []).flatMap(q => [q.titulo, ...q.linhas.flat()])].join(' ');
      add('Guias práticos', pick(GUIAS, guiaText, g => ({ href: '/guias-praticos#' + g.id, title: g.titulo, sub: snippet(guiaText(g), terms, g.resumo) })));
      add('Erros comuns e patologias', pick(PATS, p => [p.t, p.tema, p.sint, p.causa, p.sol].join(' '), p => ({ href: '/guias-praticos#gp-pats', title: p.t, sub: p.sint })));
      add('Vídeos dos fabricantes', pick(Object.values(VIDEOS), v => [v.t, v.tema, v.canal, v.d, ...(v.chaves || [])].join(' '), v => ({ href: '/guias-praticos#gp-videos', title: v.t, sub: `${v.canal} · ${v.dur}` })));
    }

    if (typeof DETALHES !== 'undefined') add('Detalhes típicos para baixar', pick(DETALHES, d => [d.titulo, d.desc, d.normas, ...d.chaves].join(' '),
      d => ({ href: '/guias-praticos#detalhe-' + d.id, title: d.titulo, sub: d.desc })));

    const sysText = s => [s.name, ...(s.chaves || []), s.desc, ...s.componentes, ...s.cuidados, ...s.normas].join(' ');
    add('Áreas de aplicação', pick(SYSTEMS, sysText, s => ({ href: '/sistemas/' + s.id.slice(4), sheet: s.id, title: s.name, sub: snippet(sysText(s), terms, s.desc) })));

    const matText = m => { const p = productById[m.rel] || { tipos: m.tipos || [], escolha: m.escolha || [], normas: [], desc: '' };
      return [m.cat, m.name, m.apps, m.desc, p.desc, ...m.normas, ...p.normas, ...p.tipos, ...p.escolha, ...m.specs.flat(), ...(m.chaves || []), ...(MANUFACTURERS[m.id] || []).map(f => f[0])].join(' '); };
    add('Produtos e materiais', pick(CATALOG, matText, m => ({ href: '/materiais/' + m.id.slice(4), sheet: m.id, title: m.name, sub: snippet(matText(m), terms, m.apps) })),
      { label: 'Ver no catálogo', run: () => { searchCatalog(q); goTo('materiais'); } });

    const precoText = i => ['comparativo de preços', 'preço', i.nome, i.cat, ...i.chaves, ...i.ofertas.map(o => o[1] + ' ' + LOJAS_PRECOS[o[0]])].join(' ');
    add('Comparativo de Preços', pick(PRECOS.itens, precoText, i => ({ href: '/guias-praticos#preco-' + i.id, title: i.nome,
      sub: `${i.ofertas.length} preços em lojas on-line e a referência SINAPI` })));

    if (typeof RQ_FLUIDOS !== 'undefined') {
      const rqText = f => ['resistência química', 'compatibilidade química', 'chemical resistance', f.n, f.c, f.g, f.k].join(' ');
      // materiais da tabela pela sigla, pelo nome completo e pelos sinônimos (PVDF, polifluoreto de vinilideno, Kynar...)
      const rqMatText = m => ['resistência química', 'compatibilidade química', 'chemical resistance', RQ_MATERIAIS[m][0], RQ_MATERIAIS[m][1], RQ_NOME[m], RQ_CHAVES_MAT[m] || ''].join(' ');
      add('Resistência química', pick(Object.keys(RQ_MATERIAIS), rqMatText, m => ({ href: '/resistencia-quimica#rqm-' + m, title: `${RQ_MATERIAIS[m][0]}: ${RQ_NOME[m]}`,
        sub: `${RQ_MATERIAIS[m][1]}: todos os fluidos, do resistente ao não recomendado, de ${RQ_TEMPS[0]} a ${RQ_TEMPS[RQ_TEMPS.length - 1]} °C` })));
      add('Resistência química', pick(RQ_FLUIDOS, rqText, f => ({ href: '/guias-praticos#rq-' + f.id, title: f.n + (f.c && f.c !== '—' ? ' ' + f.c : ''),
        sub: `${f.g}: classes de ${Object.keys(RQ_MATERIAIS).length} materiais de ${RQ_TEMPS[0]} a ${RQ_TEMPS[RQ_TEMPS.length - 1]} °C` })));
    }

    const seen = new Set(), norms = [];
    NORM_GROUPS.forEach(g => g.normas.forEach(n => { if (!seen.has(n.code)) { seen.add(n.code); norms.push({ ...n, grupo: g.name }); } }));
    add('Normas técnicas', pick(norms, n => [n.code, n.title, n.note || '', n.grupo].join(' '),
      n => ({ run: () => showNorm(n.code), title: n.code, sub: n.title })),
      { label: 'Ver na seção Normas Técnicas', run: () => showNorm(q) });

    if (typeof BIM_AJUDA !== 'undefined') add('Bibliotecas BIM/CAD', pick(BIM_AJUDA, a => a.t + ' ' + a.chaves, a => ({ href: '/bim-cad#' + a.id, title: a.t, sub: 'Seção BIM/CAD: guia para projetistas' })));
    add('Ferramentas on-line grátis', pick(WEB_TOOLS, t => [t.name, t.cat, t.tipo, t.desc || ''].join(' '),
      t => ({ href: t.url, ext: true, title: t.name, sub: `${t.cat} · ${new URL(t.url).hostname.replace(/^www\./, '')}` })));

    add('Artigos técnicos', pick(ARTICLES, a => [a.tema, a.title, a.autores, a.fonte, a.resumo, a.chaves || ''].join(' '),
      a => ({ href: a.url, ext: !a.interno, title: a.title, sub: `${a.fonte} · ${a.ano}` })));
    add('Revistas especializadas', pick(MAGAZINES, m => [m.nome, m.pais, m.edicao, m.resumo, 'revista'].join(' '),
      m => ({ href: m.edicaoUrl || m.url, ext: true, title: `${m.nome} — ${m.edicao}`, sub: `Revista · ${m.pais}` })));
    add('Livros técnicos', pick(LIVROS, l => [l.titulo, l.autores, l.editora, l.tema, l.isbn, l.resumo, l.publico, ...l.chaves, 'livro', 'livros', 'literatura', 'bibliografia', 'livro técnico'].join(' '),
      l => ({ href: (document.getElementById('livList') ? '' : '/artigos') + '#livro-' + l.id, title: l.titulo, sub: `${l.autores.split(';')[0]} · ${l.editora}, ${l.edicao}` })));

    add('E-book PipeSystem', pick([{ t: 'Hidráulica Predial na Prática: e-book para encanadores e técnicos hidráulicos' }], () => 'Hidráulica Predial na Prática e-book ebook livro digital apostila curso encanador técnico hidráulico instalador formação treinamento capacitação manutenção predial urgência desentupimento vazamento NBR 5626 NBR 8160 questionário gabarito plumber plumbing course',
      e => ({ href: '/ebook?de=busca', title: e.t, sub: '53 páginas, 12 módulos e 50 questões com gabarito · de R$ 75,00 por R$ 56,25 no PIX (25% OFF)' })));

    // Demais conteúdos da página
    const found = new Set();
    DOM_ITEMS.forEach(([sel, name]) => {
      // seção em outra página: busca na lista de cartões gerada no build (SECOES_ITENS) e leva à página certa
      const chave = sel.match(/^#(\w+)/)[1];
      if (!document.getElementById(chave) && window.SECOES_ITENS?.[chave]) {
        if (found.has(chave)) return;   // a mesma seção listada duas vezes (ex.: assinaturas)
        found.add(chave);
        add(name, SECOES_ITENS[chave].filter(x => matchText(x.texto, terms))
          .map(x => ({ href: ((window.ID_PAGINA || {})[x.id] || '/') + '#' + x.id, title: x.label, sub: snippet(x.texto, terms, '') })));
        return;
      }
      const els = [...document.querySelectorAll(sel)].filter(el => matchText(el.textContent, terms));
      els.forEach(el => found.add(el.closest('section')));
      add(name, els.map(el => ({ run: () => flash(el), title: titleOf(el), sub: snippet(el.textContent, terms, '') })));
    });
    // Qualquer outra palavra: aponta a seção em que ela aparece
    const secs = [...document.querySelectorAll('section[id]')].filter(s => !DATA_SECTIONS.has(s.id) && !found.has(s) && matchText(s.textContent, terms));
    add('Outras seções do site', secs.map(s => ({ run: () => goTo(s.id), title: titleOf(s.querySelector('.section__head') || s), sub: snippet(s.textContent, terms, '') })));
    // Itens do menu e dos submenus: o resultado leva ao mesmo destino do menu (com os mesmos filtros)
    const ja = new Set(groups.flatMap(g => g.items.map(i => i.href)).filter(Boolean));
    const jaTit = new Set(groups.flatMap(g => g.items.map(i => norm(clean(i.title)))));   // o mesmo item já listado com outro endereço
    const vistosMenu = new Set();
    const menuItens = [...document.querySelectorAll('#navLinks a[href]')].map(a => {
      const t = clean(a.textContent).replace(/[↗↓]/g, '').trim();
      const topo = clean(a.closest('.dd')?.querySelector('.dd__btn')?.textContent || '').replace(/[↗↓]/g, '').trim();
      const grupo = clean(a.closest('.dd__group')?.querySelector('p')?.textContent || '').replace(/[↗↓]/g, '').trim();
      return { a, t, caminho: [topo, grupo].filter(x => x && x !== t).join(' › ') };
    }).filter(x => x.t.length > 1 && !vistosMenu.has(norm(x.t)) && vistosMenu.add(norm(x.t)));
    add('Menu do site', pick(menuItens, x => x.t, x => ({ href: x.a.getAttribute('href'), title: x.t, sub: x.caminho ? 'Menu › ' + x.caminho : 'Menu principal',
      attrs: [...x.a.attributes].filter(at => at.name.startsWith('data-')).map(at => ` ${at.name}="${esc(at.value)}"`).join('') + (x.a.target ? ' target="_blank" rel="noopener noreferrer"' : '') }))
      .filter(i => !ja.has(i.href) && !jaTit.has(norm(i.title))));
    // Palavras do texto das páginas próprias (Cotações, Dimensionamento, Feiras, Termos de uso...)
    if (PAG_IDX) {
      const ja2 = new Set(groups.flatMap(g => g.items.map(i => i.href)).filter(Boolean));
      // órgãos e entidades: grupo próprio e, quando o nome coincide, no topo dos resultados
      add('Associações e entidades', pick(PAG_IDX.filter(x => x.s === 'Associações e entidades'), x => x.t + ' ' + x.x, x => ({ href: x.p + '#' + x.id, title: x.t, sub: snippet(x.x, terms, '') })).map(it => ({ ...it, score: it.score === 2 ? 3 : it.score })));
      // Radar de Importações: quanto o Brasil importa do material buscado (vira um banner no topo dos resultados)
      add('Radar de Importações e Exportações', pick(PAG_IDX.filter(x => x.s === 'Radar de Importações e Exportações'), x => x.t + ' ' + x.x,
        x => ({ href: x.p, title: 'Importações de ' + x.t, sub: x.r, radar: true })).filter((it, i, a) => a.findIndex(o => o.sub === it.sub) === i).slice(0, 3));   // fichas com o mesmo NCM: uma só
      add('No texto das páginas', pick(PAG_IDX.filter(x => x.s !== 'Associações e entidades' && x.s !== 'Radar de Importações e Exportações'), x => x.t + ' ' + x.x, x => ({ href: x.p + (x.id ? '#' + x.id : ''), title: x.t, sub: x.s + ' · ' + snippet(x.x, terms, '') }))
        .filter(i => !ja2.has(i.href) && ja2.add(i.href)));
    }
    // Grupos com o termo no título dos itens vêm primeiro (ex.: "perda de carga" → calculadora)
    groups.forEach((g, i) => { g.i = g.name === 'Calculadoras on-line' ? -1 : i; g.items.forEach(it => { it.score ??= matchText(it.title, terms) ? 2 : 0; }); g.items.sort((a, b) => b.score - a.score); g.best = g.items[0].score; });
    groups.sort((a, b) => b.best - a.best || a.i - b.i);
    // o banner do Radar de Importações vai logo depois do primeiro grupo (o mais relevante para o termo)
    const ri = groups.findIndex(g => g.name === 'Radar de Importações e Exportações');
    if (ri > 1) groups.splice(1, 0, ...groups.splice(ri, 1));
    return { terms, groups };
  }

  const hide = () => instancias.forEach(b => { b.box.hidden = true; });   // fecha os painéis de resultado de todas as caixas
  function goTo(id) {
    hide();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function flash(el) {
    hide();
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('search-flash'); void el.offsetWidth; el.classList.add('search-flash');
  }
  function showNorm(q) {
    const s = document.getElementById('normSearch');
    if (!s) { location.href = '/normas?norma=' + encodeURIComponent(q); return; }   // Normas tem página própria
    s.value = q; s.dispatchEvent(new Event('input'));
    goTo('normas');
  }

  // Liga uma caixa de busca ao seu painel de resultados (cada caixa tem o seu)
  function liga(input, box, form) {
  input.addEventListener('focus', carregaIndice);
  let actions = [];
  function render() {
    const q = input.value.trim();
    if (q.length < 2) { hide(); return; }
    carregaIndice();
    const { terms, groups } = search(q);
    actions = [];
    const total = groups.reduce((n, g) => n + g.items.length, 0);
    const item = it => {
      const inner = `<strong>${mark(it.title, terms)}</strong>${it.sub ? `<span>${mark(it.sub, terms)}</span>` : ''}`;
      if (it.href) return `<a class="sresults__item" href="${esc(it.href)}"${it.sheet ? ` data-sheet="${it.sheet}"` : ''}${it.ext ? ' target="_blank" rel="noopener noreferrer"' : ''}${it.attrs || ''}>${inner}</a>`;
      actions.push(it.run);
      return `<button type="button" class="sresults__item" data-act="${actions.length - 1}">${inner}</button>`;
    };
    box.innerHTML = `<div class="sresults__head"><span><b>${total}</b> resultado${total === 1 ? '' : 's'} para “${esc(q)}”</span><button type="button" class="sresults__close" aria-label="Fechar resultados">Fechar ✕</button></div>` +
      (total ? groups.map(g => {
        const shown = g.items.slice(0, 8);
        if (g.name === 'Radar de Importações e Exportações') return `<div class="sresults__group sresults__radar"><p class="sresults__gtitle">Radar de Importações e Exportações <span>quanto o Brasil importa e exporta</span></p>${shown.map(it =>
          `<a class="sresults__item sresults__radaritem" href="${esc(it.href)}"><strong>${mark(it.title, terms)}</strong><span>${esc(it.sub)}</span><em>Ver países, preço por kg e custo com impostos →</em></a>`).join('')}</div>`;
        let more = '';
        if (g.more && g.items.length > shown.length) { actions.push(g.more.run); more = `<button type="button" class="sresults__item" data-act="${actions.length - 1}"><strong>${g.more.label} (${g.items.length}) →</strong></button>`; }
        return `<div class="sresults__group"><p class="sresults__gtitle">${g.name}</p>${shown.map(item).join('')}${more}</div>`;
      }).join('')
      : `<p class="sresults__empty">Nada encontrado no site. Tente outra palavra ou <a href="#contato" data-subject="Consulta técnica" data-question="Procurei por “${esc(q)}” no site e não encontrei: ">envie sua pergunta para a equipe</a>.</p>`);
    box.hidden = false;
  }
  function hide() { box.hidden = true; }

  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(render, 150); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') { input.value = ''; input.dispatchEvent(new Event('input')); hide(); }
    if (e.key === 'Enter' && !form) { e.preventDefault(); clearTimeout(timer); render(); }
  });
  form?.addEventListener('submit', e => {
    e.preventDefault();
    clearTimeout(timer); render();
    const first = box.querySelector('.sresults__item');
    if (first && window.innerWidth < 860) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  box.addEventListener('click', e => {
    if (e.target.closest('.sresults__close')) { hide(); input.focus(); return; }
    const b = e.target.closest('[data-act]');
    if (b) actions[b.dataset.act]();
  });
  instancias.push({ box, render });
  return render;
  }

  // Página inicial: a caixa principal; busca aberta pela URL (?q=válvulas), usada pelo Google e para compartilhar buscas
  const form = document.getElementById('heroSearch');
  if (form) {
    const input = document.getElementById('heroSearchInput'), render = liga(input, document.getElementById('heroResults'), form);
    const q0 = new URLSearchParams(location.search).get('q');
    if (q0) { input.value = q0; render(); }
  }
  // Busca rápida da faixa superior: resultados logo abaixo do campo, em qualquer página que carrega este script
  const topIn = document.getElementById('topBusca');
  if (topIn) {
    const wrap = topIn.closest('.topbusca-wrap');
    liga(topIn, document.getElementById('topBuscaRes'), topIn.form);
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) document.getElementById('topBuscaRes').hidden = true; });
    ligaBuscaTopo(topIn);
  }
  // Caixas das seções: continuam filtrando a lista da seção e mostram, logo abaixo, os resultados do site inteiro
  ['catSearch', 'normSearch', 'cpBusca', 'glSearch', 'bimSearch'].forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    const box = document.createElement('div');
    box.className = 'sresults sresults--secao'; box.id = id + 'Site'; box.hidden = true;
    box.setAttribute('role', 'region'); box.setAttribute('aria-live', 'polite'); box.setAttribute('aria-label', 'Resultados no site inteiro');
    input.setAttribute('aria-controls', box.id); input.setAttribute('autocomplete', 'off');
    (input.closest('.cp-search') || input).after(box);
    liga(input, box);
  });
})();
// ===== Submenus do menu superior (abrem ao passar o mouse em qualquer item) =====
(() => {
  const caret = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // Dá um id aos cartões da página para que o submenu leve direto a eles. Seção em outra página:
  // usa a lista gerada no build (SECOES_ITENS), com os mesmos ids; o clique leva à página certa.
  const tag = (sel, prefix, chave, filtro = () => true) => {
    const els = [...document.querySelectorAll(sel)];
    if (!els.length && chave && window.SECOES_ITENS?.[chave]) return SECOES_ITENS[chave].filter(filtro).map(x => ({ href: '#' + x.id, label: x.label }));
    return els.map(el => {
      const head = el.querySelector('h3, h4, strong') || el, date = head.querySelector('time');
      const title = date ? head.firstChild.textContent.trim() + ' · ' + date.textContent.trim() : head.textContent.trim();
      if (!el.id) el.id = prefix + '-' + slug(title);
      return { href: '#' + el.id, label: title };
    });
  };
  // bibliotecas BIM: montadas por bim.js só na página BIM/CAD; nas outras, saem dos dados (mesmos ids de bim.js)
  const bimItens = (sel, lista) => document.querySelector(sel) ? tag(sel, 'bim') : lista.map(b => ({ href: '#bim-' + slug(b.nome), label: b.nome }));
  const link = l => `<a href="${l.href}"${l.ext ? ' target="_blank" rel="noopener noreferrer"' : ''}${l.attrs || ''}>${l.label}${l.ext ? ' <span aria-hidden="true">↗</span>' : ''}</a>`;
  // título do grupo: texto, ou link para o começo da lista quando recebe href
  const group = (title, items, href, attrs = '') => `<div class="dd__group">${title ? `<p>${href ? `<a class="dd__head" href="${href}"${attrs}>${title}</a>` : title}</p>` : ''}${items.map(link).join('')}</div>`;

  const MENUS = {
    servicos: () => group('Serviços', tag('#servicos .svc', 'servico', 'servicos'), '#servicos') +
      group('Receber cotações', [{ href: '#assinaturas', label: 'Assinaturas para distribuidores' }, ...tag('#assinaturas .qplan', 'assinatura', 'assinaturas')], '#assinaturas'),
    sistemas: () => group('Áreas de aplicação', SYSTEMS.map(s => ({ href: '/sistemas/' + s.id.slice(4), label: s.name, attrs: ` data-sheet="${s.id}"${s.novo ? ' data-novo' : ''}` })), '#systems'),
    materiais: () => [...new Set(CATALOG.map(m => m.cat))].map(cat =>
      group(cat, CATALOG.filter(m => naCat(m, cat)).map(m => ({ href: '/materiais/' + m.id.slice(4), label: m.name, attrs: ` data-sheet="${m.id}"` })), '#catalog', ` data-cat-filtro="${cat}"`)).join(''),
    ferramentas: () => group('', [{ href: '#lmatTool', label: 'Dimensionamento Inteligente' }]) +
      group(`Calculadoras online (${CALCS.length})`, CALCS.map(([id, nome, , , , novo]) => ({ href: '#' + id, label: nome, attrs: novo ? ' data-novo' : '' })), '#calculadoras') +
      group('Na internet', [{ href: '#webtools', label: `Ferramentas on-line grátis (${WEB_TOOLS.length})`, attrs: WEB_TOOLS.some(t => t.novo) ? ' data-novo' : '' }], '#webtools'),
    bim: () => group('Fabricantes', bimItens('#bim .bimcard', BIM_LIBS), '#bimGrid') + group('Plataformas', bimItens('#bim .bimplat', BIM_PLATFORMS), '#bimPlats') + group('Como usar', [{ href: '#bimFormatos', label: 'Qual formato serve para quê', attrs: ' data-novo' }, { href: '#bimGuia', label: 'Como abrir no Revit e no AutoCAD', attrs: ' data-novo' }, { href: '#bimParametros', label: 'Parâmetros BIM por produto', attrs: ' data-novo' }, { href: '#bimChecklist', label: 'Checklist de entrega BIM', attrs: ' data-novo' }, { href: '#bimSimbolos', label: 'Símbolos para desenho', attrs: ' data-novo' }]),
    guias: () => group('Comparativos', CMPS.map(c => ({ href: '#cmp-' + c.id, label: c.titulo })), '#comparativos') +
      group('Passo a passo', GUIAS.map(g => ({ href: '#' + g.id, label: g.titulo, attrs: g.novo ? ' data-novo' : '' })), '#gp-guias') +
      group('', [{ href: '#gp-videos', label: `Vídeos dos fabricantes (${Object.keys(VIDEOS).length})` }, { href: '#gp-pats', label: 'Erros comuns e patologias' }, { href: '#gp-precos', label: 'Comparativo de preços: e-commerce x SINAPI', attrs: ' data-novo' }, ...(typeof RQ_FLUIDOS !== 'undefined' ? [{ href: '#gp-quimica', label: 'Tabela de resistência química', attrs: ' data-novo' }] : []), { href: '#gp-check', label: 'Checklist de entrega' }, ...(typeof DETALHES !== 'undefined' ? [{ href: '#gp-detalhes', label: `Detalhes típicos para baixar (${DETALHES.length})`, attrs: ' data-novo' }] : []), { href: '#gp-glossario', label: `Glossário técnico (${GLOSSARIO.length} termos)` }]),
    normas: () => ['aplicacao', 'produto'].map(tipo =>
      group(tipo === 'aplicacao' ? 'Por aplicação' : 'Por produto', NORM_GROUPS.filter(g => g.tipo === tipo)
        .map(g => ({ href: '#normas', label: g.name, attrs: ` data-norm-mode="${tipo}" data-norm-group="${g.id}"` })), '#normas', ` data-norm-mode="${tipo}"`)).join(''),
    artigos: () => group('Notícias do setor', [{ href: '/noticias', label: 'Todas as notícias (atualizadas toda semana)' }, { href: '#ultimas-noticias', label: 'Últimas notícias' },
      { href: '/noticias#cursos', label: 'Cursos, treinamentos e eventos' }, { href: '/noticias#vagas', label: 'Vagas do setor' }], '/noticias') +
      group('Artigos publicados', ARTICLES.map(a => ({ href: a.url, ext: !a.interno, label: a.tema })), '#artList') +
      group('Revistas especializadas', MAGAZINES.map(m => ({ href: m.edicaoUrl || m.url, ext: true, label: m.nome })), '#revistas') +
      group('Literatura: livros técnicos', LIVROS.map(l => ({ href: '#livro-' + l.id, label: l.titulo, attrs: ' data-novo' })), '#livros') +
      group('', [{ href: '#artigo-envio', label: 'Adicione seu artigo técnico aqui' }]),
    feiras: () => group('No Brasil', tag('#feiras .fair:not(.fair--intl)', 'feira', 'feiras', x => !x.intl), '#feiras-brasil') + group('No exterior', tag('#feiras .fair--intl', 'feira', 'feiras', x => x.intl), '#feiras-exterior') +
      group('', [{ href: '#associacoes', label: 'Associações e entidades do setor' }]),
    anuncie: () => group('Planos de banner', tag('#anuncie .plan', 'plano', 'anuncie'), '#planos-banner') +
      group('', [{ href: '#adMap', label: 'Onde os banners aparecem' }]),
    estatisticas: () => group('Estatísticas do mercado', [
      { href: '/importacoes', label: 'Radar de Importações e Exportações: o que o Brasil compra e vende' },
      { href: '/compras-publicas', label: 'Radar de Compras Públicas: o que o governo compra', attrs: ' data-novo' },
      { href: '/investimentos', label: 'Monitor de Investimentos: obras e projetos anunciados', attrs: ' data-novo' }], '/estatisticas'),
    sobre: () => group('Diretoria', tag('#sobre .person__row', 'diretor', 'sobre'), '#diretoria') +
      group('', [{ href: '#contato', label: 'Pesquisa de Mercado & Consultoria', attrs: ' data-subject="Pesquisa de Mercado & Consultoria"' },
        { href: '#contato', label: 'Fale conosco' }]),
  };
  const WIDE = { materiais: 'dd__menu--mega', normas: 'dd__menu--cols2', sistemas: 'dd__menu--cols2', ferramentas: 'dd__menu--cols2' };

  // Transforma cada link do menu em item com submenu (o clique no nome continua levando à seção)
  links.querySelectorAll(':scope > a[href^="#"]:not(.btn), :scope > a[data-dd]').forEach(a => {
    const id = a.dataset.dd || a.getAttribute('href').slice(1);
    if (!MENUS[id]) return;
    const wrap = document.createElement('div');
    wrap.className = 'dd' + (a.classList.contains('nav__sec') ? ' nav__sec' : '');
    a.replaceWith(wrap);
    a.classList.add('dd__btn', 'dd__btn--link');
    a.insertAdjacentHTML('beforeend', ' ' + caret);
    const menu = document.createElement('div');
    menu.className = 'dd__menu' + (WIDE[id] ? ' ' + WIDE[id] : '');
    menu.innerHTML = MENUS[id]();
    wrap.append(a, menu);
  });

  const dds = [...links.querySelectorAll('.dd')];
  const setDd = (dd, open) => { dd.classList.toggle('open', open); dd.querySelector('.dd__btn').setAttribute('aria-expanded', open); };
  // Mantém o submenu dentro da tela: nos lados (o de Produtos saía pela esquerda) e embaixo
  // (em telas baixas, os últimos itens ficavam abaixo da janela): primeiro ganha mais colunas, e se ainda não couber, rola.
  const fit = dd => {
    const menu = dd.querySelector('.dd__menu');
    Object.assign(menu.style, { marginLeft: '0px', width: '', columns: '', maxHeight: '', overflowY: '' });
    if (compact()) return;
    requestAnimationFrame(() => {
      let r = menu.getBoundingClientRect();
      if (!r.width) return;
      const avail = innerHeight - r.top - 12;
      if (r.height > avail) {
        let n = parseInt(getComputedStyle(menu).columnCount) || 0;
        if (n) {
          const colW = r.width / n;
          while (r.height > avail && (n + 1) * colW <= innerWidth - 24) {
            n++;
            Object.assign(menu.style, { width: n * colW + 'px', columnCount: n });
            r = menu.getBoundingClientRect();
          }
        }
        if (r.height > avail) {   // tela muito baixa: uma coluna só, com rolagem
          if (n) Object.assign(menu.style, { width: Math.min(r.width, 300) + 'px', columns: 'auto' });
          Object.assign(menu.style, { maxHeight: avail + 'px', overflowY: 'auto' });
          r = menu.getBoundingClientRect();
        }
      }
      const shift = r.left < 12 ? 12 - r.left : r.right > innerWidth - 12 ? innerWidth - 12 - r.right : 0;
      menu.style.marginLeft = shift + 'px';
    });
  };
  dds.forEach(dd => {
    dd.addEventListener('mouseenter', () => fit(dd));
    dd.addEventListener('focusin', () => fit(dd));
    // Depois de escolher um item, mantém o submenu fechado até o mouse sair dele
    dd.addEventListener('mouseleave', () => dd.classList.remove('dd--hold'));
  });
  // Menu compacto (celular ou cabeçalho sem espaço): tocar em "Produtos" abre a lista; no computador, leva à seção
  const compact = () => matchMedia('(max-width: 980px)').matches || document.documentElement.classList.contains('nav-collapse');
  document.addEventListener('click', e => dds.forEach(dd => { if (!dd.contains(e.target)) setDd(dd, false); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') dds.forEach(dd => setDd(dd, false)); });
  links.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    links.classList.remove('open'); toggle.setAttribute('aria-expanded', false);
    dds.forEach(dd => setDd(dd, false));
    const dd = a.closest('.dd');
    if (dd) dd.classList.add('dd--hold');
    a.blur();
    // Normas: abre o grupo escolhido
    if (a.dataset.normMode) {
      window.montaNormas?.();
      const mode = document.querySelector(`.nrm__mode button[data-mode="${a.dataset.normMode}"]`);
      if (mode && mode.getAttribute('aria-selected') !== 'true') mode.click();
      if (a.dataset.normGroup) document.querySelector(`#normGroups button[data-id="${a.dataset.normGroup}"]`)?.click();
    }
    if (a.dataset.catFiltro) { e.preventDefault(); filtraCategoria(a.dataset.catFiltro); }
  });
  // Destaca o cartão escolhido no submenu
  window.addEventListener('hashchange', () => {
    const el = document.getElementById(location.hash.slice(1));
    if (el && !el.matches('section, dialog') && el.closest('main')) { el.classList.remove('search-flash'); void el.offsetWidth; el.classList.add('search-flash'); }
  });
})();
// ===== Cabeçalho que sempre cabe na tela =====
// Mede o cabeçalho com o espaçamento normal; se não couber (fonte maior, zoom do navegador,
// tela estreita), aperta o espaçamento e, se ainda faltar espaço, usa o menu de três linhas.
(() => {
  const root = document.documentElement;
  const inner = document.querySelector('.nav__inner');
  const fits = () => inner.scrollWidth <= inner.clientWidth + 1 && root.scrollWidth <= window.innerWidth + 1;
  function fitHeader() {
    if (matchMedia('(max-width: 980px)').matches) { root.classList.remove('nav-tight', 'nav-tighter', 'nav-collapse'); return; }
    const wasOpen = links.classList.contains('open');
    root.classList.remove('nav-tight', 'nav-tighter', 'nav-collapse');
    if (fits()) return;
    root.classList.add('nav-tight');
    if (fits()) return;
    root.classList.add('nav-tighter');   // sem as setinhas dos submenus (eles continuam abrindo ao passar o mouse)
    if (fits()) return;
    root.classList.remove('nav-tighter');
    root.classList.add('nav-collapse');
    if (!wasOpen) links.classList.remove('open');
  }
  let t;
  window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fitHeader, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeader);
  window.addEventListener('load', fitHeader);
  fitHeader();
})();
// ===== Vinheta de abertura (vídeo do logotipo) =====
// Toca em tela cheia só na primeira vez que o visitante entra no site (fica gravado no navegador) e depois some, revelando a página.
// Quem quiser rever usa o link "Rever a vinheta"; se o navegador não guardar dados (modo anônimo restrito), vale uma vez por visita.
// Começa sem som (os navegadores só permitem tocar sozinho assim); o visitante pode ativar o som ou pular.
// Não aparece em links diretos para uma seção/ficha (ex.: /#bombas) nem se o vídeo demorar para carregar.
(() => {
  const intro = document.getElementById('intro');
  const video = document.getElementById('introVideo');
  const bar = document.getElementById('introProgress');
  const soundBtn = document.getElementById('introSound');
  if (!intro || !video) return;
  const SEEN = 'pipesystem-vinheta-vista';
  let timer, maxTimer, closing = false;

  function close() {
    if (closing || intro.hidden) return;
    closing = true;
    clearTimeout(timer); clearTimeout(maxTimer);
    try { localStorage.setItem(SEEN, '1'); } catch {}
    try { sessionStorage.setItem(SEEN, '1'); } catch {}
    intro.classList.add('intro--out');
    document.documentElement.classList.remove('intro-open');
    setTimeout(() => { intro.hidden = true; intro.classList.remove('intro--out'); video.pause(); closing = false; }, 600);
  }
  function open() {
    intro.hidden = false;
    document.documentElement.classList.add('intro-open');
    video.muted = true; soundBtn.textContent = '🔇 Ativar som'; soundBtn.setAttribute('aria-pressed', 'false');
    video.currentTime = 0;
    video.preload = 'auto';
    // Se o vídeo não começar em 4 s (internet lenta, bloqueio), a página aparece direto
    timer = setTimeout(() => { if (video.currentTime < 0.1) close(); }, 4000);
    // Segurança: a vinheta nunca fica presa na tela por mais de 15 s
    maxTimer = setTimeout(close, 15000);
    video.play().catch(close);
    document.getElementById('introSkip').focus({ preventScroll: true });
  }

  video.addEventListener('ended', close);
  // Se o visitante trocar de aba, o navegador pausa o vídeo; ao voltar, ele continua
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !intro.hidden && video.paused) video.play().catch(close); });
  video.addEventListener('error', close);
  video.addEventListener('timeupdate', () => { if (video.duration) bar.style.width = (video.currentTime / video.duration * 100) + '%'; });
  document.getElementById('introSkip').addEventListener('click', close);
  soundBtn.addEventListener('click', () => {
    video.muted = !video.muted;
    soundBtn.textContent = video.muted ? '🔇 Ativar som' : '🔊 Som ativado';
    soundBtn.setAttribute('aria-pressed', String(!video.muted));
  });
  intro.addEventListener('click', e => { if (e.target === intro || e.target === video) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !intro.hidden) close(); });
  document.getElementById('introReplay')?.addEventListener('click', e => { e.preventDefault(); open(); });

  let seen = false;
  try { seen = localStorage.getItem(SEEN) === '1'; } catch {}
  try { seen = seen || sessionStorage.getItem(SEEN) === '1'; } catch {}
  if (!seen && !location.hash && !location.search && location.pathname === '/') open();
})();

// ===== Links internos com parâmetro: nofollow também nos que o JavaScript monta (o build marca os do HTML) =====
(() => {
  const SEL = 'a[href^="/"][href*="?"]:not([rel~="nofollow"])';
  const marca = raiz => {
    if (raiz.matches && raiz.matches(SEL)) raiz.rel = ((raiz.getAttribute('rel') || '') + ' nofollow').trim();
    if (raiz.querySelectorAll) raiz.querySelectorAll(SEL).forEach(a => { a.rel = ((a.getAttribute('rel') || '') + ' nofollow').trim(); });
  };
  marca(document);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) marca(n); })))
    .observe(document.body, { childList: true, subtree: true });
})();

// ===== Ferramentas de dimensionamento sob demanda =====
// Lista de materiais, preços SINAPI, calculadoras, esquema e validador (~175 KB) só carregam quando o visitante chega
// perto de Dimensionamento ou de Guias práticos (os comparativos usam os preços SINAPI), ou vai a uma seção abaixo delas.
const TOOLS_JS = ['agua.js', 'calculadoras.js', 'fatores-conexoes.js', 'normas-materiais.js', 'sinapi-regras.js', 'sinapi-precos.js', 'bom.js', 'validador.js', 'esquema.js', 'esquema-iso.js'];
let toolsP = null;
function loadTools() {
  // fora da página de Dimensionamento só os preços SINAPI interessam (custos dos comparativos)
  const lista = document.getElementById('ferramentas') ? TOOLS_JS : ['sinapi-precos.js'];
  return toolsP || (toolsP = lista.reduce((p, src) => p.then(() => new Promise(ok => {
    const s = document.createElement('script'); s.src = '/' + src + '?v=__VERSAO__'; s.onload = s.onerror = ok; document.body.append(s);
  })), Promise.resolve()).then(() => document.dispatchEvent(new Event('ferramentas-prontas'))));
}
const toolsSection = document.getElementById('ferramentas');
// a seção (ou item) fica em Dimensionamento ou abaixo dela?
const needsTools = el => !!el && !!toolsSection && (el === toolsSection || !!(toolsSection.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING));
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); loadTools(); } }, { rootMargin: '1000px 0px' });
  ['ferramentas', 'guias'].forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
} else loadTools();

// ===== Endereços das seções =====
// Cada seção da página inicial tem um endereço próprio: clicar em "Sistemas" mostra /sistemas na barra,
// abrir /sistemas direto (link compartilhado ou F5) leva à seção, e o botão "voltar" volta à seção anterior.
// Na Vercel, esses endereços entregam a página inicial (rewrites em vercel.json); o canonical continua "/".
const SECTION_PATHS = {
  servicos: 'cotacoes', sistemas: 'sistemas', materiais: 'materiais', ferramentas: 'dimensionamento', bim: 'bim-cad', guias: 'guias-praticos',
  normas: 'normas', artigos: 'artigos', feiras: 'feiras', publico: 'para-quem-e', anuncie: 'anuncie',
  assinaturas: 'assinaturas', sobre: 'quem-somos', contato: 'contato',
};
const SECTION_OF_PATH = Object.fromEntries(Object.entries(SECTION_PATHS).map(([id, path]) => [path, id]));
(() => {
  // id pode ser a própria seção ou um item dentro dela (ex.: #lmatTool em Dimensionamento): rola até o item
  // e mostra na barra o endereço da seção (/dimensionamento), sem "#"
  const sectionOf = id => SECTION_PATHS[id] ? id : document.getElementById(id)?.closest('section[id]')?.id;
  const go = (id, how = 'push', smooth = true) => {
    const el = document.getElementById(id), sec = sectionOf(id); if (!el || !SECTION_PATHS[sec]) return;
    // calculadora guardada (Calculadoras online): abre na ficha, em vez de rolar até ela
    if (el.closest('.tools--fichas') && window.abreCalc) { window.abreCalc(id); return; }
    if (needsTools(el)) loadTools();
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    if (sec !== id && !el.matches('dialog')) { el.classList.remove('search-flash'); void el.offsetWidth; el.classList.add('search-flash'); }   // destaca o cartão escolhido no submenu
    // nas páginas próprias o endereço continua o da página (/materiais, ou /materiais#contato para o formulário)
    const url = PAGINA ? location.pathname + (sec === PAGINA ? '' : '#' + sec) : '/' + SECTION_PATHS[sec];
    if (location.pathname + location.search + location.hash !== url) history[how === 'push' ? 'pushState' : 'replaceState']({ secao: sec }, '', url);
  };
  // cliques em qualquer link para uma seção ou item de seção (menu, rodapé, botões "Fale conosco"...)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const id = a.getAttribute('href').slice(1);
    if (!id || !SECTION_PATHS[sectionOf(id)]) return;
    e.preventDefault();
    if (sheet.open) sheet.close();
    go(id);
  });
  // "voltar" / "avançar" do navegador (a rolagem é feita aqui, não pelo navegador)
  history.scrollRestoration = 'manual';
  window.addEventListener('popstate', () => {
    const id = SECTION_OF_PATH[location.pathname.slice(1)];
    const el = id && document.getElementById(id);
    if (needsTools(el)) loadTools();
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else if (location.pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  // ao abrir o site por um endereço de seção (/sistemas) ou por um link antigo com "#" (/#sistemas)
  const start = () => {
    const byPath = SECTION_OF_PATH[location.pathname.slice(1)];
    const h = location.hash.slice(1), byHash = h && SECTION_PATHS[sectionOf(h)] ? h : null;
    const id = byHash || byPath;   // /contato#lmatTool (link antigo) vai ao item e corrige para /dimensionamento
    if (!id || sheet.open || (PAGINA && !byHash)) return;   // página própria aberta sem "#": fica no topo
    const qs = new URLSearchParams(location.search);
    const onlyForm = [...qs.keys()].every(k => k === 'assunto' || k === 'msg');   // ?assunto=&msg= já preencheram o formulário
    go(id, 'replace', false);
    if (location.search && onlyForm) history.replaceState({ secao: sectionOf(id) }, '', '/' + SECTION_PATHS[sectionOf(id)]);
  };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
  window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (id && SECTION_PATHS[sectionOf(id)] && !sheet.open) go(id, 'replace'); });
})();

// Banner de leilões: leva o termo digitado para a busca de cada plataforma
(() => {
  const campo = document.getElementById('leilaoTermo');
  if (!campo) return;
  const links = document.querySelectorAll('[data-leilao]');
  const aplica = () => {
    const termo = encodeURIComponent(campo.value.trim() || 'válvulas');
    links.forEach(a => { a.href = a.dataset.leilao.replace('{t}', termo); });
  };
  campo.addEventListener('input', aplica);
  document.querySelectorAll('.leiloes__chips [data-termo]').forEach(b => b.addEventListener('click', () => { campo.value = b.dataset.termo; aplica(); }));
})();

// Destaque do PipeSystem Pro: enviar a um amigo por e-mail, WhatsApp, mensagem com imagem (para colar no e-mail) ou outros aplicativos
(() => {
  const b = document.getElementById('proEnviar'), menu = document.getElementById('proEnvMenu');
  if (!b || !menu) return;
  const url = 'https://www.pipesystem.com.br/pro';
  const img = 'https://www.pipesystem.com.br/img/divulgacao/pro-banner-4-telas.jpg';
  const assunto = 'Conheça o PipeSystem Pro: aplicativo gratuito de hidráulica';
  const itens = ['26 calculadoras de campo (vazão, perda de carga, declividade e mais)', '104 normas técnicas resumidas', '160 materiais e 331 fabricantes', 'Nível digital para conferir declividade', 'Diário de obra com fotos e relatório em PDF', 'Preços de referência SINAPI por estado'];
  const texto = ['Olá!', '', 'Quero te indicar o PipeSystem Pro, o aplicativo gratuito do portal PipeSystem para quem trabalha com hidráulica. Funciona no celular e até sem internet:', '', ...itens.map(i => '• ' + i), '', 'Acesse e instale direto pelo navegador, no iPhone ou Android, sem loja de aplicativos:', url, '', 'PipeSystem: o portal de hidráulica e condução de fluidos', 'https://www.pipesystem.com.br'].join(String.fromCharCode(10));
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#0a2240;max-width:600px">
<p>Olá!</p><p>Quero te indicar o <b>PipeSystem Pro</b>, o aplicativo gratuito do portal PipeSystem para quem trabalha com hidráulica. Funciona no celular e <b>até sem internet</b>:</p>
<p><a href="${url}"><img src="${img}" alt="Telas do aplicativo PipeSystem Pro" width="560" style="width:100%;max-width:560px;border-radius:10px;border:0"></a></p>
<ul>${itens.map(i => `<li>${i}</li>`).join('')}</ul>
<p><a href="${url}" style="display:inline-block;background:#f2a03d;color:#0a2240;font-weight:bold;padding:12px 20px;border-radius:24px;text-decoration:none">Abrir o PipeSystem Pro</a></p>
<p>Ou acesse: <a href="${url}">${url}</a><br>Instale direto pelo navegador, no iPhone ou Android, sem loja de aplicativos.</p>
<p style="color:#5c6b7d;font-size:13px">PipeSystem: o portal de hidráulica e condução de fluidos · <a href="https://www.pipesystem.com.br">www.pipesystem.com.br</a></p></div>`;
  const aviso = document.getElementById('proEnvAviso');
  document.getElementById('proEnvEmail').href = 'mailto:?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(texto);
  document.getElementById('proEnvZap').href = 'https://wa.me/?text=' + encodeURIComponent(texto);
  const abre = on => { menu.hidden = !on; b.setAttribute('aria-expanded', on); if (on) aviso.textContent = ''; };
  b.addEventListener('click', e => { e.stopPropagation(); abre(menu.hidden); });
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) abre(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { abre(false); b.focus(); } });
  document.getElementById('proEnvCopiar').addEventListener('click', async () => {
    try {
      if (window.ClipboardItem && navigator.clipboard?.write) await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([texto], { type: 'text/plain' }) })]);
      else await navigator.clipboard.writeText(texto);
      aviso.textContent = 'Mensagem copiada. Abra um e-mail novo e cole (Ctrl+V): a imagem e o link vão junto.';
    } catch { aviso.textContent = 'Não foi possível copiar. Use a opção E-mail.'; }
  });
  const mais = document.getElementById('proEnvMais');
  if (navigator.share) {
    mais.hidden = false;
    mais.addEventListener('click', () => { abre(false); navigator.share({ title: assunto, text: texto }).catch(() => {}); });
  }
})();

// Botões "Copiar link" (ex.: apresentação do portal em Quem Somos)
document.querySelectorAll('[data-copiar-link]').forEach(b => b.addEventListener('click', async () => {
  const url = b.dataset.copiarLink, txt = b.textContent;
  try { await navigator.clipboard.writeText(url); b.textContent = b.dataset.copiado || 'Link copiado ✓'; } catch { prompt(b.lang === 'en' || b.closest('[lang="en"]') ? 'Copy the link:' : 'Copie o link:', url); return; }
  setTimeout(() => { b.textContent = txt; }, 2500);
}));
