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
  const linha = x => `- ${x.qtd || '?'} ${x.un || ''} · ${x.item}${x.diam ? ' · ' + x.diam : ''}${x.classe ? ' · ' + x.classe : ''}${x.spec ? ' · ' + x.spec : ''}`.replace(/ {2,}/g, ' ');
  const API = {
    itens: () => lista.slice(),
    adiciona(x) { sincroniza(); lista.push({ item: String(x.item || 'Item').slice(0, 160), diam: String(x.diam || '').slice(0, 60), classe: String(x.classe || '').slice(0, 60), qtd: String(x.qtd || '').slice(0, 20), un: String(x.un || 'pç').slice(0, 10), spec: String(x.spec || '').slice(0, 200), slug: x.slug || '' }); grava(); },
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
      <ul class="cotgav__itens" id="cotgavItens"></ul>
      <p class="cotgav__mais"><a href="/cotar?de=lista#cotarAnexo">+ Anexar planilha / lista do Revit</a> · <button type="button" id="cotgavLivre">+ Item livre</button></p>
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
  function fecha() { gav.hidden = true; document.documentElement.classList.remove('cotgav-aberta'); if (voltaFoco && voltaFoco.focus) voltaFoco.focus(); }
  gav.addEventListener('click', e => { if (e.target.closest('[data-fecha]')) fecha(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !gav.hidden) fecha(); });
  const UNS = ['m', 'br', 'pç', 'un', 'cj', 'kg', 'rolo'];
  function desenha() {
    $i.innerHTML = lista.length ? lista.map((x, i) => `<li data-i="${i}">
        <div class="cotgav__nome">${x.livre ? `<input class="cotgav__livre" data-campo="item" value="${esc(x.item)}" placeholder="Descreva o item" aria-label="Descrição do item">` : `<b>${esc(x.item)}${x.diam ? ' ' + esc(x.diam) : ''}</b>`}${x.classe || x.spec ? `<small>${esc([x.classe, x.spec].filter(Boolean).join(' · '))}</small>` : ''}</div>
        <span class="cotgav__qtd"><input data-campo="qtd" inputmode="decimal" value="${esc(x.qtd)}" aria-label="Quantidade de ${esc(x.item)}"><select data-campo="un" aria-label="Unidade">${UNS.map(u => `<option${u === x.un ? ' selected' : ''}>${u}</option>`).join('')}</select></span>
        <button type="button" class="cotgav__rem" data-rem aria-label="Remover ${esc(x.item)}">×</button></li>`).join('')
      : '<li class="cotgav__vazia">Sua lista está vazia. Nas fichas de produto, use <b>Cotar este item</b> para ir montando a lista, ou adicione um item livre.</li>';
    gav.querySelector('#cotgavEnviar').classList.toggle('btn--off', !lista.length);
  }
  $i.addEventListener('input', e => { const li = e.target.closest('[data-i]'), c = e.target.dataset.campo; if (!li || !c) return; lista[+li.dataset.i][c] = e.target.value; grava(); });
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
  document.querySelectorAll('form.cotbox').forEach(f => {
    const item = f.dataset.item, ja = f.querySelector('.cotbox__ja');
    const mostraJa = () => { if (!ja) return; const l = lista.filter(x => x.item === item); ja.hidden = !l.length; ja.innerHTML = l.length ? `✓ Já na sua lista: ${l.map(x => `<b>${esc([x.diam, x.classe, x.qtd && x.qtd + ' ' + x.un].filter(Boolean).join(' — '))}</b>`).join(', ')}` : ''; };
    // listas de medida e classe: "Outra (escrever)" mostra o campo livre ao lado
    const ops = [...f.querySelectorAll('select[data-op]')];
    ops.forEach(s => s.addEventListener('change', () => { const o = f.elements[s.dataset.op], outra = s.value === 'outra'; o.hidden = !outra; if (outra) o.focus(); else o.value = ''; }));
    const valor = nome => { const s = f.elements[nome + '_op'], o = f.elements[nome]; return s && s.value !== 'outra' ? (s.value === 'Não sei informar' ? 'classe a definir' : s.value) : o ? o.value.trim() : ''; };
    const dados = () => ({ item, slug: f.dataset.slug, diam: valor('diam'), classe: valor('classe'), qtd: f.qtd.value.trim(), un: f.un.value, spec: f.spec.value.trim() });
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (!f.qtd.value.trim()) { f.qtd.focus(); f.qtd.setAttribute('aria-invalid', 'true'); return; }
      f.qtd.removeAttribute('aria-invalid');
      const d = dados(); API.adiciona(d); avisa(`${item}${d.diam ? ' ' + d.diam : ''}`);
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
  });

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
})();
