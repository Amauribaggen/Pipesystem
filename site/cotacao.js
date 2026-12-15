// Lista de cotação (carrinho) da cotação-desafio: o comprador monta a lista ficha a ficha e envia tudo pelo /cotar.
// Fica salva só neste navegador (localStorage), sem cadastro. Carregado em todas as páginas.
// - selo "Cotação (n)" na barra do topo e, no celular, botão flutuante
// - gaveta lateral com os itens (quantidade editável, remover, item livre) e o botão "Enviar para cotação"
// - caixas "Cotar este item" das fichas: <form class="cotbox" data-item="Nome" data-un="m">
// - window.CotacaoLista: itens(), adiciona(), texto(), limpa(), abre() — usada pela página /cotar
(() => {
  if (window.CotacaoLista) return;
  const CHAVE = 'pipesystemCotacao';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ler = () => { try { const l = JSON.parse(localStorage.getItem(CHAVE)); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
  let lista = ler();
  const grava = () => { try { localStorage.setItem(CHAVE, JSON.stringify(lista)); } catch (e) { /* navegador sem armazenamento */ } atualiza(); };
  const evento = (nome, data) => { if (window.va) window.va('event', { name: nome, data }); };
  const linha = x => `- ${x.qtd || '?'} ${x.un || ''} · ${x.item}${x.peca ? ' · ' + x.peca : ''}${x.diam ? ' · ' + x.diam : ''}${x.ext ? ' · ' + x.ext : ''}${x.classe ? ' · ' + x.classe : ''}${x.spec ? ' · ' + x.spec : ''}`.replace(/ {2,}/g, ' ');
  // item com os campos conhecidos e tamanho limitado (vale para o formulário e para a lista que chega por link)
  const limpo = x => { const t = (v, n) => String(v ?? '').slice(0, n); return { item: t(x.item, 160) || (x.livre ? '' : 'Item'), peca: t(x.peca, 80), diam: t(x.diam, 90), classe: t(x.classe, 60), ext: t(x.ext, 60), qtd: t(x.qtd, 20), un: t(x.un, 10) || 'pç', spec: t(x.spec, 200), slug: t(x.slug, 80), ...(x.livre ? { livre: true } : {}) }; };
  // "Guardar minha lista": a lista vai inteira dentro do link, depois do # (não passa pelo servidor). O "x" no fim acusa link cortado.
  const CAMPOS = ['item', 'diam', 'classe', 'qtd', 'un', 'spec', 'slug'], EXTRA = ['peca', 'ext'];   // campos novos entram depois do sinal de item livre, para os links antigos continuarem valendo
  const paraLink = l => { const b = new TextEncoder().encode(JSON.stringify(l.map(x => [...CAMPOS.map(c => x[c] || ''), x.livre ? 1 : 0, ...EXTRA.map(c => x[c] || '')]))); let t = ''; b.forEach(n => { t += String.fromCharCode(n); });
    return location.origin + '/cotar#lista=' + btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + 'x'; };
  const doLink = h => { const m = h.match(/^#lista=([\w-]+)x$/); if (!m) return null;
    try { const t = atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), l = JSON.parse(new TextDecoder().decode(Uint8Array.from(t, c => c.charCodeAt(0))));
      return Array.isArray(l) && l.length ? l.slice(0, 300).filter(Array.isArray).map(a => limpo({ ...Object.fromEntries(CAMPOS.map((c, i) => [c, a[i]])), livre: !!a[7], ...Object.fromEntries(EXTRA.map((c, i) => [c, a[8 + i]])) })) : null; } catch (e) { return null; } };
  const API = {
    itens: () => lista.slice(),
    adiciona(x) { sincroniza(); lista.push(limpo(x)); grava(); },
    texto: () => lista.map(linha).join('\n'),
    linha,
    limpa() { lista = []; grava(); },
    abre: () => abre(),
  };
  window.CotacaoLista = API;

  // ---------- selo na barra do topo e botão flutuante ----------
  const barra = document.querySelector('.pg-barra__in, .nav__barra-in');
  let selo = null;
  if (barra) {
    selo = document.createElement('a');
    selo.href = '/cotar'; selo.className = 'cotselo'; selo.title = 'Sua lista de cotação';
    const cta = barra.querySelector('.pg-barra__cta, .nav__barra-cta, a[href$="#contato"]:last-of-type');
    barra.insertBefore(selo, cta && cta.parentNode === barra ? cta : null);
    selo.addEventListener('click', e => { e.preventDefault(); abre(); });
  }
  const flut = document.createElement('button');
  flut.type = 'button'; flut.className = 'cotflut'; flut.hidden = true;
  flut.addEventListener('click', () => abre());
  document.body.appendChild(flut);

  // ---------- gaveta lateral ----------
  const gav = document.createElement('div');
  gav.className = 'cotgav'; gav.hidden = true;
  gav.innerHTML = `<div class="cotgav__fundo" data-fecha></div>
    <aside class="cotgav__painel" role="dialog" aria-modal="true" aria-labelledby="cotgavT">
      <div class="cotgav__topo"><h2 id="cotgavT">Minha lista de cotação</h2><button type="button" class="cotgav__x" data-fecha aria-label="Fechar">×</button></div>
      <div class="cotgav__link" id="cotgavLink" role="status" hidden></div>
      <ul class="cotgav__itens" id="cotgavItens"></ul>
      <p class="cotgav__mais"><a href="/cotar?de=lista#cotarAnexo">+ Anexar planilha / lista do Revit</a> · <button type="button" id="cotgavLivre">+ Item livre</button></p>
      <div class="cotgav__guarda" id="cotgavGuarda">
        <button type="button" class="cotgav__guardabt" id="cotgavGuardaBt" aria-expanded="false" aria-controls="cotgavGuardaOp">Guardar minha lista</button>
        <div id="cotgavGuardaOp" hidden>
          <p>Este link abre a lista em qualquer celular ou computador. Guarde-o ou mande a um colega.</p>
          <div class="cotgav__guardaop"><button type="button" data-g="copiar">Copiar link</button><a data-g="zap" target="_blank" rel="noopener noreferrer">WhatsApp</a><a data-g="email">E-mail</a></div>
          <input class="cotgav__url" readonly aria-label="Link da lista" hidden>
          <p class="cotgav__nota">O link guarda a lista como está agora: se mudar algum item, gere outro. Quem tiver o link vê os itens.</p>
        </div>
      </div>
      <div class="cotgav__pe">
        <p class="cotgav__sinapi">No mapa comparativo vem também o <b>preço de referência do SINAPI do seu estado</b>, item a item, para mostrar quanto as propostas economizam.</p>
        <a class="btn cotgav__enviar" href="/cotar?de=lista" id="cotgavEnviar">Enviar para cotação →</a>
        <p class="cotgav__nota">A lista fica salva neste navegador. Não precisa de cadastro. Grátis para quem compra.</p>
      </div>
    </aside>`;
  document.body.appendChild(gav);
  const $i = gav.querySelector('#cotgavItens');
  let voltaFoco = null;
  function abre() { voltaFoco = document.activeElement; desenha(); gav.hidden = false; document.documentElement.classList.add('cotgav-aberta'); gav.querySelector('.cotgav__x').focus(); evento('cot_lista_aberta', { itens: lista.length }); }
  function fecha() { gav.hidden = true; gav.querySelector('#cotgavLink').hidden = true; document.documentElement.classList.remove('cotgav-aberta'); if (voltaFoco && voltaFoco.focus) voltaFoco.focus(); }
  gav.addEventListener('click', e => { if (e.target.closest('[data-fecha]')) fecha(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !gav.hidden) fecha(); });
  const UNS = ['m', 'br', 'pç', 'un', 'cj', 'kg', 'rolo'];
  function desenha() {
    $i.innerHTML = lista.length ? lista.map((x, i) => `<li data-i="${i}">
        <div class="cotgav__nome">${x.livre ? `<input class="cotgav__livre" data-campo="item" value="${esc(x.item)}" placeholder="Descreva o item" aria-label="Descrição do item">` : `<b>${esc(x.item)}${x.peca ? ' · ' + esc(x.peca) : ''}${x.diam ? ' ' + esc(x.diam) : ''}</b>`}${x.ext || x.classe || x.spec ? `<small>${esc([x.ext, x.classe, x.spec].filter(Boolean).join(' · '))}</small>` : ''}</div>
        <span class="cotgav__qtd"><input data-campo="qtd" inputmode="decimal" value="${esc(x.qtd)}" aria-label="Quantidade de ${esc(x.item)}"><select data-campo="un" aria-label="Unidade">${UNS.map(u => `<option${u === x.un ? ' selected' : ''}>${u}</option>`).join('')}</select></span>
        <button type="button" class="cotgav__rem" data-rem aria-label="Remover ${esc(x.item)}">×</button></li>`).join('')
      : '<li class="cotgav__vazia">Sua lista está vazia. Nas fichas de produto, use <b>Cotar este item</b> para ir montando a lista, ou adicione um item livre.</li>';
    gav.querySelector('#cotgavEnviar').classList.toggle('btn--off', !lista.length);
    preparaLink();
  }
  // ---------- guardar a lista num link ----------
  const $g = s => gav.querySelector('#cotgavGuardaOp ' + s), gbt = gav.querySelector('#cotgavGuardaBt');
  function preparaLink() {
    gav.querySelector('#cotgavGuarda').hidden = !lista.length;
    if (!lista.length) return;
    const url = paraLink(lista), txt = `Minha lista de cotação na PipeSystem (${lista.length} ${lista.length > 1 ? 'itens' : 'item'}):`;
    $g('.cotgav__url').value = url;
    $g('[data-g="zap"]').href = 'https://wa.me/?text=' + encodeURIComponent(txt + '\n' + url);
    $g('[data-g="email"]').href = 'mailto:?subject=' + encodeURIComponent('Minha lista de cotação - PipeSystem') + '&body=' + encodeURIComponent(txt + '\n' + API.texto() + '\n\nAbrir a lista:\n' + url);
    $g('[data-g="copiar"]').textContent = 'Copiar link';
  }
  gbt.addEventListener('click', () => { const op = gav.querySelector('#cotgavGuardaOp'); op.hidden = !op.hidden; gbt.setAttribute('aria-expanded', String(!op.hidden)); if (!op.hidden) { preparaLink(); op.scrollIntoView({ block: 'nearest' }); evento('cot_guardar', { itens: lista.length }); } });
  $g('[data-g="copiar"]').addEventListener('click', async e => {
    const b = e.currentTarget, campo = $g('.cotgav__url');
    try { await navigator.clipboard.writeText(campo.value); b.textContent = 'Link copiado ✓'; }
    catch (err) { campo.hidden = false; campo.select(); b.textContent = 'Copie o link abaixo'; }
  });
  // ---------- abrir uma lista que chegou por link ----------
  function abreLink() {
    if (!location.hash.startsWith('#lista=')) return;
    const nova = doLink(location.hash), box = gav.querySelector('#cotgavLink');
    history.replaceState(history.state, '', location.pathname + location.search);
    sincroniza();
    const fim = t => { box.hidden = !t; box.textContent = t; };
    const usa = l => { lista = l; grava(); desenha(); fim('Lista aberta. Ela já está salva neste navegador.'); };
    if (!nova) { abre(); fim('Não consegui abrir essa lista: o link parece incompleto. Peça o link de novo e copie inteiro.'); return; }
    if (!lista.length) { usa(nova); abre(); evento('cot_link_aberto', { itens: nova.length }); return; }
    if (JSON.stringify(lista.map(limpo)) === JSON.stringify(nova)) { abre(); fim('Esta lista já está aberta neste navegador.'); return; }
    abre(); box.hidden = false;
    box.innerHTML = `<p>O link traz uma lista com <b>${nova.length} ${nova.length > 1 ? 'itens' : 'item'}</b>, e você já tem outra aqui, com <b>${lista.length}</b>.</p><div class="cotgav__guardaop"><button type="button" data-l="somar">Somar as duas</button><button type="button" data-l="trocar">Usar só a do link</button><button type="button" data-l="manter">Manter a minha</button></div>`;
    box.onclick = e => { const a = e.target.closest('[data-l]'); if (!a) return; box.onclick = null; sincroniza(); if (a.dataset.l === 'manter') fim(''); else usa(a.dataset.l === 'somar' ? [...lista, ...nova] : nova); };
  }
  $i.addEventListener('input', e => { const li = e.target.closest('[data-i]'), c = e.target.dataset.campo; if (!li || !c) return; lista[+li.dataset.i][c] = e.target.value; grava(); preparaLink(); });
  $i.addEventListener('click', e => { const b = e.target.closest('[data-rem]'); if (!b) return; lista.splice(+b.closest('[data-i]').dataset.i, 1); grava(); desenha(); });
  gav.querySelector('#cotgavLivre').addEventListener('click', () => { sincroniza(); lista.push({ item: '', diam: '', qtd: '', un: 'pç', spec: '', livre: true }); grava(); desenha(); const ins = $i.querySelectorAll('.cotgav__livre'); if (ins.length) ins[ins.length - 1].focus(); });
  gav.querySelector('#cotgavEnviar').addEventListener('click', e => { if (!lista.length) { e.preventDefault(); return; } evento('cot_lista_enviar', { itens: lista.length }); });

  // ---------- aviso "item adicionado" ----------
  const aviso = document.createElement('div');
  aviso.className = 'cotaviso'; aviso.hidden = true; aviso.setAttribute('role', 'status');
  document.body.appendChild(aviso);
  let tAviso;
  function avisa(txt) {
    aviso.innerHTML = `<span>✓ ${esc(txt)}: na sua lista</span><button type="button">Ver lista (${lista.length}) →</button>`;
    aviso.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => { aviso.hidden = true; }, 6000);
  }
  aviso.addEventListener('click', e => { if (e.target.closest('button')) { aviso.hidden = true; abre(); } });

  // ---------- caixas "Cotar este item" das fichas ----------
  function liga(f) {
    if (f.dataset.ligada) return; f.dataset.ligada = '1';
    const item = f.dataset.item, ja = f.querySelector('.cotbox__ja');
    const mostraJa = () => { if (!ja) return; const l = lista.filter(x => x.item === item); ja.hidden = !l.length; ja.innerHTML = l.length ? `✓ Já na sua lista: ${l.map(x => `<b>${esc([x.peca, x.diam, x.ext, x.classe, x.qtd && x.qtd + ' ' + x.un].filter(Boolean).join(' — '))}</b>`).join(', ')}` : ''; };
    // listas de medida e classe: "Outra (escrever)" mostra o campo livre ao lado
    const ops = [...f.querySelectorAll('select[data-op]')];
    const red = f.querySelector('.cotbox__red');   // segunda medida: só para peças de redução (tê de redução, bucha, niple de redução...)
    const mostraRed = () => { if (!red) return; const p = f.elements.peca_op, txt = p ? (p.value === 'outra' ? f.elements.peca.value : p.value) : ''; const on = /redu[çc][ãa]o/i.test(txt); red.hidden = !on; if (!on) { f.elements.diam2_op.value = ''; f.elements.diam2.value = ''; f.elements.diam2.hidden = true; } };
    ops.forEach(s => s.addEventListener('change', () => { const o = f.elements[s.dataset.op], outra = s.value === 'outra'; o.hidden = !outra; if (outra) o.focus(); else o.value = ''; mostraRed(); }));
    if (f.elements.peca) f.elements.peca.addEventListener('input', mostraRed);
    const valor = nome => { const s = f.elements[nome + '_op'], o = f.elements[nome]; return s && s.value !== 'outra' ? (s.value === 'Não sei informar' ? 'classe a definir' : s.value) : o ? o.value.trim() : ''; };
    const dados = () => ({ item, slug: f.dataset.slug, peca: valor('peca'), diam: [valor('diam'), red && !red.hidden ? valor('diam2') : ''].filter(Boolean).join(' x '), ext: valor('ext'), classe: valor('classe'), qtd: f.qtd.value.trim(), un: f.un.value, spec: f.spec.value.trim() });
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (!f.qtd.value.trim()) { f.qtd.focus(); f.qtd.setAttribute('aria-invalid', 'true'); return; }
      f.qtd.removeAttribute('aria-invalid');
      const d = dados(); API.adiciona(d); avisa(`${d.peca || item}${d.diam ? ' ' + d.diam : ''}`);
      f.diam.value = ''; f.qtd.value = ''; f.spec.value = ''; ops.forEach(s => { s.value = ''; s.dispatchEvent(new Event('change')); }); mostraJa();
      evento('cot_item_adicionado', { item });
    });
    f.querySelector('[data-so]').addEventListener('click', () => {
      const d = dados();
      try { sessionStorage.setItem('cotarLista', 'Cotação de materiais:\n' + linha({ ...d, qtd: d.qtd || '?' })); } catch (e) { /* sem armazenamento */ }
      evento('cot_item_direto', { item });
      location.href = '/cotar?de=' + encodeURIComponent('Ficha: ' + item);
    });
    addEventListener('cotacao:mudou', mostraJa); mostraJa();
  }
  document.querySelectorAll('form.cotbox').forEach(liga);
  API.liga = liga;   // ficha aberta por cima do catálogo (script.js) põe a caixa depois de montar

  // ---------- contador ----------
  function atualiza() {
    const n = lista.length;
    if (selo) { selo.textContent = `Cotação (${n})`; selo.classList.toggle('cotselo--cheio', n > 0); }
    flut.textContent = `Cotação (${n})`; flut.hidden = !n;
    dispatchEvent(new CustomEvent('cotacao:mudou', { detail: n }));
  }
  // outra aba mudou a lista
  function sincroniza() {
    const salva = ler();
    if (JSON.stringify(salva) === JSON.stringify(lista)) return;
    lista = salva; atualiza(); if (!gav.hidden) desenha();
  }
  addEventListener('storage', e => { if (e.key === CHAVE || e.key === null) sincroniza(); });
  // página reaberta pelo botão "voltar" ou aba que ficou parada: relê a lista salva, para não gravar por cima uma versão antiga
  addEventListener('pageshow', sincroniza);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sincroniza(); });
  atualiza();
  abreLink();
  addEventListener('hashchange', abreLink);
})();
