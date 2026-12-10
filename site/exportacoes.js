// Radar de Importações e Exportações, visão Exportações (/importacoes#exportacoes): exportações brasileiras dos materiais do catálogo, com dados do Comex Stat (MDIC),
// e o saldo comercial contra as importações dos mesmos NCMs.
// Dados: /exportacoes-dados.json e /importacoes-dados.json (gerados por scripts/comex.mjs). Fichas: window.IMP_MAT (injetado pela página).
// A troca entre as visões Importações e Exportações fica em site/importacoes.js.
(() => {
  const raiz = document.getElementById('exp');
  if (!raiz) return;
  const MAT = window.IMP_MAT || [];
  const CFG = window.RADAR_CFG || {}, DIR = CFG.dados || '', FIXO = CFG.fixo || '';   // radar de uma NCM só (página privada)
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nf = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const usd = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; return a >= 1e9 ? `${s}US$ ${nf(a / 1e9, 1)} bi` : a >= 1e6 ? `${s}US$ ${nf(a / 1e6, 1)} mi` : a >= 1e3 ? `${s}US$ ${nf(a / 1e3, 0)} mil` : `${s}US$ ${nf(a, 0)}`; };
  const ton = kg => kg >= 1e6 ? `${nf(kg / 1e6, 1)} mil t` : kg >= 1e3 ? `${nf(kg / 1e3, 0)} t` : `${nf(kg, 0)} kg`;
  const pkg = v => `US$ ${nf(v, v < 10 ? 2 : 1)}/kg`;
  const pct = (v, sinal = true) => `${sinal && v > 0 ? '+' : ''}${nf(v * 100, Math.abs(v) < .1 ? 1 : 0)}%`;
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const mesTxt = ym => `${MESES[+ym.slice(5) - 1]}/${ym.slice(2, 4)}`;
  const mesLongo = ym => `${MESES[+ym.slice(5) - 1]}/${ym.slice(0, 4)}`;
  const fmtN = n => n.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3');

  let D, I, ANOS = null, porId = {}, atual = '', relista = () => {};
  const RADAR = window.RADAR || { k: '12m', janela: u => ({ meses: meses(u, 12), ant: meses(meses(u, 13)[0], 12), curto: '12 meses', rot: 'nos últimos 12 meses', antRot: 'os 12 meses anteriores', txt: '', antTxt: '' }), anos: () => Promise.resolve(null) };
  const fonte = () => (RADAR.k !== '12m' && ANOS && ANOS.anos[RADAR.k]) || D;   // países, estados e portos do período
  const meses = (fim, n) => { const out = []; let [a, m] = fim.split('-').map(Number); for (let i = 0; i < n; i++) { out.unshift(`${a}-${String(m).padStart(2, '0')}`); if (--m === 0) { m = 12; a--; } } return out; };
  const mesesEntre = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5) - +a.slice(5)) + 1;

  // ---------- agregação: soma os NCMs de uma ficha (exportação) e, ao lado, a importação dos mesmos NCMs ----------
  function agrega(ncms) {
    const s = {};
    for (const n of ncms) for (const [ym, f, kg] of D.serie[n] || []) { const x = (s[ym] ||= [0, 0]); x[0] += f; x[1] += kg; }
    const Q = fonte(), soma = campo => { const acc = {}; for (const n of ncms) for (const [nome, f, kg] of (Q[campo][n] || [])) { const x = (acc[nome] ||= [0, 0]); x[0] += f; x[1] += kg; } return Object.entries(acc).map(([nome, [f, kg]]) => ({ nome, f, kg })).sort((a, b) => b.f - a.f); };
    const todos = Object.keys(s).sort();
    const J = RADAR.janela(D.ultimoMes), ult = J.meses, ant = J.ant;
    const tot = lista => lista.reduce((t, ym) => { const x = s[ym]; if (x) { t.f += x[0]; t.kg += x[1]; } return t; }, { f: 0, kg: 0 });
    const a12 = tot(ult), p12 = tot(ant);
    // importação dos mesmos NCMs (Radar de Importações), mesma janela
    const si = {};
    if (I) for (const n of ncms) for (const [ym, f, kg] of I.serie[n] || []) { const x = (si[ym] ||= [0, 0]); x[0] += f; x[1] += kg; }
    const ti = lista => lista.reduce((t, ym) => { const x = si[ym]; if (x) { t.f += x[0]; t.kg += x[1]; } return t; }, { f: 0, kg: 0 });
    const i12 = ti(ult);
    return { J, s, si, todos, a12, p12, i12, saldo: a12.f - i12.f, var: p12.f ? a12.f / p12.f - 1 : null, pais: soma('pais'), uf: soma('uf'), urf: soma('urf'), via: soma('via') };
  }

  // ---------- gráfico de colunas ou de linha (uma ou duas séries) com dica ao passar o mouse ----------
  const dica = document.createElement('div'); dica.className = 'imp__dica'; dica.hidden = true; document.body.appendChild(dica);
  function grafico(alvo, pontos, { tipo = 'colunas', fmt = usd, rotulo = p => p.x, marcaX = () => false, titulo, nomes }) {
    const W = 720, H = 230, m = { t: 12, r: 8, b: 26, l: 62 };
    const w = W - m.l - m.r, h = H - m.t - m.b, n = pontos.length;
    const valores = pontos.flatMap(p => [p.v, p.v2]).filter(v => v != null);
    const max = Math.max(...valores, 0) || 1;
    const passo = 10 ** Math.floor(Math.log10(max / 4)); const tick = [1, 2, 2.5, 5, 10].map(k => k * passo).find(t => max / t <= 4.5);
    const topo = Math.ceil(max / tick) * tick;
    const y = v => m.t + h - (v / topo) * h, bw = w / n;
    let g = '';
    for (let t = 0; t <= topo + 1e-9; t += tick) g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}" class="imp__grade"/><text x="${m.l - 8}" y="${y(t) + 4}" class="imp__eixo" text-anchor="end">${fmt(t).replace('US$ ', '')}</text>`;
    pontos.forEach((p, i) => { if (marcaX(p, i)) g += `<text x="${m.l + bw * i + bw / 2}" y="${H - 6}" class="imp__eixo" text-anchor="middle">${esc(rotulo(p))}</text>`; });
    if (tipo === 'colunas') {
      const lb = Math.max(2, Math.min(18, bw - 2));
      pontos.forEach((p, i) => { if (!p.v) return; const x = m.l + bw * i + (bw - lb) / 2, yy = y(p.v), r = Math.min(3, lb / 2, (m.t + h - yy));
        g += `<path class="imp__col${p.destaque ? ' imp__col--hoje' : ''}" d="M${x},${m.t + h}V${yy + r}q0,-${r} ${r},-${r}h${lb - 2 * r}q${r},0 ${r},${r}V${m.t + h}Z"/>`; });
    } else {
      const linha = (k, cls) => { const d = pontos.map((p, i) => p[k] == null ? null : `${m.l + bw * i + bw / 2},${y(p[k])}`).filter(Boolean); return d.length ? `<polyline class="${cls}" points="${d.join(' ')}"/>` : ''; };
      g += linha('v2', 'imp__linha exp__linha2') + linha('v', 'imp__linha');
    }
    g += `<line class="imp__mira" y1="${m.t}" y2="${m.t + h}" x1="0" x2="0" hidden/><circle class="imp__ponto" r="5" cx="0" cy="0" hidden/>`;
    alvo.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}">${g}<rect class="imp__alvo" x="${m.l}" y="${m.t}" width="${w}" height="${h}"/></svg>`
      + (nomes ? `<p class="exp__legenda"><span class="exp__leg1">${esc(nomes[0])}</span><span class="exp__leg2">${esc(nomes[1])}</span></p>` : '');
    const svg = alvo.firstChild, mira = svg.querySelector('.imp__mira'), ponto = svg.querySelector('.imp__ponto');
    const mostra = e => {
      const r = svg.getBoundingClientRect(), xs = (e.clientX - r.left) * W / r.width;
      const i = Math.max(0, Math.min(n - 1, Math.floor((xs - m.l) / bw))), p = pontos[i];
      const cx = m.l + bw * i + bw / 2; mira.setAttribute('x1', cx); mira.setAttribute('x2', cx); mira.hidden = false;
      if (tipo === 'linha' && p.v != null) { ponto.setAttribute('cx', cx); ponto.setAttribute('cy', y(p.v)); ponto.hidden = false; } else ponto.hidden = true;
      dica.innerHTML = `<b>${esc(p.dica || rotulo(p))}</b>${nomes ? `${esc(nomes[0])}: ${p.v == null ? '—' : fmt(p.v)}<small>${esc(nomes[1])}: ${p.v2 == null ? '—' : fmt(p.v2)}</small>` : `${p.v == null ? 'sem exportação' : fmt(p.v)}${p.extra ? `<small>${p.extra}</small>` : ''}`}`;
      dica.hidden = false;
      const dx = r.left + cx * r.width / W; dica.style.left = Math.min(innerWidth - dica.offsetWidth - 8, Math.max(8, dx - dica.offsetWidth / 2)) + 'px';
      dica.style.top = (r.top + scrollY - dica.offsetHeight - 6) + 'px';
    };
    const some = () => { dica.hidden = true; mira.hidden = true; ponto.hidden = true; };
    svg.addEventListener('pointermove', mostra); svg.addEventListener('pointerdown', mostra); svg.addEventListener('pointerleave', some);
  }

  const barras = (itens, total, extra = () => '') => `<ol class="imp__barras">${itens.map(it => `<li><span class="imp__bn">${esc(it.nome)}</span>
      <span class="imp__bt"><span style="width:${Math.max(1, it.f / itens[0].f * 100)}%"></span></span><span class="imp__bv">${usd(it.f)} <small>${pct(it.f / total, false)}</small>${extra(it)}</span></li>`).join('')}</ol>`;
  // cobertura: quanto da importação a exportação "paga" (exportação ÷ importação)
  const cobertura = A => A.i12.f ? A.a12.f / A.i12.f : null;
  const saldoTxt = A => `<b class="exp__saldo exp__saldo--${A.saldo >= 0 ? 'pos' : 'neg'}">${A.saldo >= 0 ? '+' : ''}${usd(A.saldo)}</b>`;

  // ---------- destaques (página de abertura) ----------
  function grupos() {
    const g = {};
    for (const m of MAT) { const c = D.materiais[m.id]; if (!c) continue; const k = c.ncm.join(','); (g[k] ||= { ncm: c.ncm, fichas: [] }).fichas.push(m); }
    return Object.values(g).map(x => ({ ...x, a: agrega(x.ncm) })).filter(x => x.a.a12.f > 0);
  }
  function destaques() {
    const G = grupos();
    const nomeG = x => x.fichas[0].name + (x.fichas.length > 1 ? ` <small>e mais ${x.fichas.length - 1}</small>` : '');
    const cartao = (x, val = x => usd(x.a.a12.f), sub) => `<li><a href="${'/importacoes/' + x.fichas[0].slug + '#exportacoes'}" data-m="${x.fichas[0].id}"><span class="imp__cn">${nomeG(x)}</span><span class="imp__cv">${val(x)}</span>
        ${sub ? sub(x) : x.a.var != null ? `<span class="imp__var imp__var--${x.a.var >= 0 ? 'sobe' : 'desce'}">${x.a.var >= 0 ? '▲' : '▼'} ${pct(x.a.var)}</span>` : ''}</a></li>`;
    const comVar = G.filter(x => x.a.a12.f >= 1e6 && x.a.var != null);
    const altos = [...comVar].sort((a, b) => b.a.var - a.a.var).slice(0, 6);
    const quedas = [...comVar].sort((a, b) => a.a.var - b.a.var).slice(0, 6);
    const maiores = [...G].sort((a, b) => b.a.a12.f - a.a.a12.f).slice(0, 8);
    const superavit = G.filter(x => x.a.saldo > 0 && x.a.a12.f >= 1e6).sort((a, b) => b.a.saldo - a.a.saldo).slice(0, 8);
    const covTxt = x => { const c = cobertura(x.a); return `<span class="imp__var imp__var--sobe">exporta ${c == null ? 'sem importar' : `${nf(c, c < 10 ? 1 : 0)} × o que importa`}</span>`; };
    const unicos = [...new Set(G.flatMap(x => x.ncm))], tot = agrega(unicos), cov = cobertura(tot), J = tot.J;
    $('expResumo').innerHTML = `<div class="imp__kpis">
        <div><small>Soma dos ${unicos.length} NCMs acompanhados</small><b>${usd(tot.a12.f)}</b><span>FOB exportado de ${J.txt}</span></div>
        <div><small>Contra ${J.antRot}</small><b class="imp__var--${(tot.var || 0) >= 0 ? 'sobe' : 'desce'}">${tot.var == null ? '—' : pct(tot.var)}</b><span>${tot.var == null ? 'sem dados do período anterior' : `${usd(tot.p12.f)} de ${J.antTxt}`}</span></div>
        <div><small>Importado nos mesmos NCMs</small><b>${usd(tot.i12.f)}</b><span>saldo comercial ${saldoTxt(tot)}</span></div>
        <div><small>Cobertura das importações</small><b>${cov == null ? '—' : pct(cov, false)}</b><span>para cada US$ 1 importado, US$ ${cov == null ? '—' : nf(cov, 2)} exportado</span></div>
        <div><small>Principal destino</small><b>${esc(tot.pais[0]?.nome || '—')}</b><span>${tot.pais[0] ? `${pct(tot.pais[0].f / tot.a12.f, false)} do valor exportado` : ''}</span></div>
      </div>
      <p class="imp__nota">Esta soma <b>não é o tamanho da indústria brasileira de hidráulica</b>. Muitos NCMs abrangem também produtos de outros setores, como juntas automotivas, tubos para petróleo e gás e equipamentos industriais. Use o total como tendência; para cada material, veja o quadro próprio e o aviso sobre o NCM.</p>
      <section class="imp__bloco"><h3>Para onde o Brasil mais exporta</h3><p class="imp__mini">Países de destino ${J.rot}, somando todos os NCMs acompanhados.</p>${barras(tot.pais.slice(0, 10), tot.a12.f)}</section>`;
    $('expDestaques').innerHTML = `<div class="imp__ranks">
        <section><h3>Mais exportados</h3><ol class="imp__cards">${maiores.map(x => cartao(x)).join('')}</ol></section>
        <section><h3>Onde o Brasil é superavitário</h3><p class="imp__mini">Exporta mais do que importa (saldo ${J.rot}, acima de US$ 1 milhão exportado)</p><ol class="imp__cards">${superavit.map(x => cartao(x, x => saldoTxt(x.a).replace(/<\/?b[^>]*>/g, ''), covTxt)).join('') || '<li class="imp__vazio">Nenhum material com saldo positivo.</li>'}</ol></section>
        <section><h3>Em alta</h3><p class="imp__mini">Maior crescimento contra ${J.antRot} (acima de US$ 1 milhão)</p><ol class="imp__cards">${altos.map(x => cartao(x)).join('')}</ol></section>
        <section><h3>Em queda</h3><p class="imp__mini">Maior queda contra ${J.antRot} (acima de US$ 1 milhão)</p><ol class="imp__cards">${quedas.map(x => cartao(x)).join('')}</ol></section>
      </div>`;
  }

  // ---------- busca e categorias ----------
  function busca() {
    const cats = [...new Set(MAT.filter(m => D.materiais[m.id]).map(m => m.cat))];
    $('expCats').innerHTML = `<button type="button" class="nt__chip" aria-pressed="true" data-c="">Todas</button>` + cats.map(c => `<button type="button" class="nt__chip" aria-pressed="false" data-c="${esc(c)}">${esc(c)}</button>`).join('');
    let cat = '';
    let cache = {}; const valor = id => (cache[id] ??= agrega(D.materiais[id].ncm).a12.f);
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const lista = () => {
      const q = norm($('expBusca').value.trim());
      const it = MAT.filter(m => D.materiais[m.id] && (!cat || m.cat === cat) && (!q || norm(m.name + ' ' + D.materiais[m.id].ncm.join(' ') + ' ' + m.chaves).includes(q)));
      $('expLista').innerHTML = it.length ? it.map(m => `<li><a href="${'/importacoes/' + m.slug + '#exportacoes'}" data-m="${m.id}">${esc(m.name)}<small>${usd(valor(m.id))}</small></a></li>`).join('') : '<li class="imp__vazio">Nenhuma ficha encontrada. Tente outro nome ou o código NCM.</li>';
    };
    $('expCats').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; $('expCats').querySelectorAll('.nt__chip').forEach(x => x.setAttribute('aria-pressed', x === b)); lista(); });
    $('expBusca').addEventListener('input', lista);
    relista = () => { cache = {}; lista(); };
    lista();
  }

  // ---------- painel de um material ----------
  function detalhe(id, rolar) {
    const m = porId[id], c = D.materiais[id];
    if (!m || !c) { $('expDetalhe').hidden = true; $('expInicio').hidden = false; atual = ''; return; }
    const A = agrega(c.ncm), cov = cobertura(A), J = A.J; atual = id;
    $('expInicio').hidden = true; const box = $('expDetalhe'); box.hidden = false;
    const preco = A.a12.kg ? A.a12.f / A.a12.kg : 0, precoI = A.i12.kg ? A.i12.f / A.i12.kg : 0;
    const top = A.pais.filter(p => p.kg > 0 && p.f / A.a12.f >= .01).slice(0, 10);
    const ufs = A.uf.slice(0, 10), urfs = A.urf.slice(0, 8);
    box.innerHTML = `
      ${FIXO ? '' : '<p class="imp__voltar"><a href="/importacoes#exportacoes" data-m="">← Todos os materiais</a></p>'}
      <p class="eyebrow">${esc(m.cat)} · NCM ${c.ncm.map(fmtN).join(', ')}</p>
      <h2 class="imp__h2">${esc(m.name)}</h2>
      ${c.nota ? `<p class="imp__nota">${esc(c.nota)}</p>` : ''}
      ${A.a12.f ? `<div class="imp__kpis">
        <div><small>Exportado em ${J.curto}</small><b>${usd(A.a12.f)}</b><span>FOB, ${J.txt}</span></div>
        <div><small>Contra ${J.antRot}</small><b class="imp__var--${(A.var || 0) >= 0 ? 'sobe' : 'desce'}">${A.var == null ? '—' : pct(A.var)}</b><span>${A.var == null ? 'sem dados do período anterior' : `${usd(A.p12.f)} de ${J.antTxt}`}</span></div>
        <div><small>Peso</small><b>${ton(A.a12.kg)}</b><span>preço médio ${pkg(preco)}</span></div>
        <div><small>Saldo comercial</small>${saldoTxt(A)}<span>importado ${usd(A.i12.f)}${cov != null ? ` · cobertura ${pct(cov, false)}` : ''}</span></div>
      </div>` : `<p class="imp__nota">Sem exportação registrada ${J.rot}.</p>`}
      <section class="imp__bloco"><h3>Exportações por mês</h3><p class="imp__mini">Valor FOB em dólares, desde ${A.todos[0] ? mesLongo(A.todos[0]) : '—'}. O mês mais recente fica em laranja.</p><div id="expG1" class="imp__graf"></div></section>
      <section class="imp__bloco"><h3>Exportação contra importação</h3><p class="imp__mini">Valor FOB por mês dos mesmos NCMs. Quando a linha das exportações passa por cima, o Brasil vendeu mais do que comprou naquele mês.</p><div id="expG4" class="imp__graf"></div></section>
      <div class="imp__duas">
        <section class="imp__bloco"><h3>Preço médio por kg</h3><p class="imp__mini">Exportado contra importado, mês a mês. Mostra se o Brasil vende produtos de maior ou menor valor agregado do que compra.</p><div id="expG2" class="imp__graf"></div></section>
        <section class="imp__bloco"><h3>Sazonalidade</h3><p class="imp__mini">Média de cada mês do ano, em percentual do total anual exportado.</p><div id="expG3" class="imp__graf"></div></section>
      </div>
      <section class="imp__bloco"><h3>Para onde vai</h3><p class="imp__mini">Países de destino ${J.rot}, com o preço médio de cada um (acima de 1% do total).</p>
        ${top.length ? barras(top, A.a12.f, p => ` <em class="imp__pk${p.f / p.kg < preco * .8 ? ' imp__pk--baixo' : p.f / p.kg > preco * 1.25 ? ' imp__pk--alto' : ''}">${pkg(p.f / p.kg)}</em>`) : '<p class="imp__mini">Sem destinos no período.</p>'}
        <p class="imp__mini">Preço em verde: pelo menos 20% abaixo da média. Em laranja: pelo menos 25% acima. O preço por kg varia com o mix de diâmetros, ligas e acabamentos vendidos a cada país.</p></section>
      <div class="imp__duas">
        <section class="imp__bloco"><h3>De onde sai</h3><p class="imp__mini">Estado da empresa exportadora, ${J.rot}</p>${ufs.length ? barras(ufs, A.a12.f) : ''}</section>
        <section class="imp__bloco"><h3>Por onde sai</h3><p class="imp__mini">Porto, aeroporto ou fronteira de despacho, ${J.rot}</p>${urfs.length ? barras(urfs, A.a12.f) : ''}
          <p class="imp__vias">${A.via.slice(0, 4).map(v => `<span><b>${esc(v.nome)}</b> ${pct(v.f / A.a12.f, false)}</span>`).join('')}</p></section>
      </div>
      <section class="imp__bloco"><h3>Balança comercial: ${J.txt}</h3>
        <div class="ptable__wrap" tabindex="0" role="region" aria-label="Exportação contra importação"><table class="imp__simt"><thead><tr><th scope="col"></th><th scope="col">Exportação</th><th scope="col">Importação</th><th scope="col">Saldo</th></tr></thead><tbody>
          <tr><th scope="row">Valor FOB</th><td>${usd(A.a12.f)}</td><td>${usd(A.i12.f)}</td><td>${saldoTxt(A)}</td></tr>
          <tr><th scope="row">Peso</th><td>${ton(A.a12.kg)}</td><td>${ton(A.i12.kg)}</td><td>${A.a12.kg >= A.i12.kg ? '+' : '−'}${ton(Math.abs(A.a12.kg - A.i12.kg))}</td></tr>
          <tr><th scope="row">Preço médio</th><td>${preco ? pkg(preco) : '—'}</td><td>${precoI ? pkg(precoI) : '—'}</td><td>${preco && precoI ? `${pct(preco / precoI - 1)} no exportado` : '—'}</td></tr>
        </tbody></table></div>
        <p class="imp__mini">${A.i12.f ? `Veja de onde vem o que o Brasil compra na <a href="#importacoes" data-modo="imp">visão Importações deste material</a>.` : ''}</p></section>
      <details class="imp__ncms"><summary>NCMs incluídos e tabela de dados</summary>
        <ul>${c.ncm.map(n => `<li><b>${fmtN(n)}</b> ${esc(D.ncm[n] || 'sem exportação no período')}</li>`).join('')}</ul>
        <div class="ptable__wrap" tabindex="0" role="region" aria-label="Exportações por mês"><table><thead><tr><th scope="col">Mês</th><th scope="col">Exportado FOB (US$)</th><th scope="col">Peso (kg)</th><th scope="col">US$/kg</th><th scope="col">Importado FOB (US$)</th></tr></thead>
        <tbody>${[...A.todos].reverse().map(ym => { const [f, kg] = A.s[ym]; return `<tr><th scope="row">${mesLongo(ym)}</th><td>${nf(f)}</td><td>${nf(kg)}</td><td>${kg ? nf(f / kg, 2) : '—'}</td><td>${A.si[ym] ? nf(A.si[ym][0]) : '—'}</td></tr>`; }).join('')}</tbody></table></div>
        <p><button type="button" class="btn btn--sm btn--ghost" id="expCsv">Baixar planilha (CSV)</button></p>
      </details>
      <div class="sheet__actions">
        ${FIXO ? '' : `<a class="btn" href="${'/materiais/' + m.slug}">Ficha técnica</a>`}
        <a class="btn btn--ghost" href="#importacoes" data-modo="imp">Ver as importações</a>
        <button type="button" class="btn btn--ghost" id="expShare">Compartilhar</button>
      </div>`;

    const serie = meses(D.ultimoMes, A.todos.length ? Math.max(12, mesesEntre(A.todos[0], D.ultimoMes)) : 12);
    const marca = p => p.x.endsWith('-01'), rot = p => p.x.endsWith('-01') ? p.x.slice(0, 4) : mesTxt(p.x);
    grafico($('expG1'), serie.map(ym => { const x = A.s[ym]; return { x: ym, v: x ? x[0] : 0, dica: mesLongo(ym), destaque: ym === D.ultimoMes, extra: x ? `${ton(x[1])} · ${x[1] ? pkg(x[0] / x[1]) : ''}` : '' }; }),
      { titulo: `Exportações mensais de ${m.name}`, marcaX: marca, rotulo: rot });
    grafico($('expG4'), serie.map(ym => ({ x: ym, v: A.s[ym] ? A.s[ym][0] : 0, v2: A.si[ym] ? A.si[ym][0] : 0, dica: mesLongo(ym) })),
      { tipo: 'linha', titulo: `Exportação e importação mensais de ${m.name}`, marcaX: marca, rotulo: rot, nomes: ['Exportação', 'Importação'] });
    grafico($('expG2'), serie.map(ym => { const x = A.s[ym], y = A.si[ym]; return { x: ym, v: x && x[1] ? x[0] / x[1] : null, v2: y && y[1] ? y[0] / y[1] : null, dica: mesLongo(ym) }; }),
      { tipo: 'linha', fmt: v => pkg(v), titulo: `Preço médio por kg de ${m.name}`, marcaX: marca, rotulo: rot, nomes: ['Exportado', 'Importado'] });
    const anos = [...new Set(A.todos.map(ym => ym.slice(0, 4)))].filter(a => A.todos.filter(ym => ym.startsWith(a)).length === 12);
    const saz = MESES.map((nome, i) => { const v = anos.length ? anos.reduce((t, a) => { const totA = A.todos.filter(ym => ym.startsWith(a)).reduce((s, ym) => s + A.s[ym][0], 0); const x = A.s[`${a}-${String(i + 1).padStart(2, '0')}`]; return t + (x && totA ? x[0] / totA : 0); }, 0) / anos.length : 0; return { x: nome, v, dica: nome }; });
    grafico($('expG3'), saz, { fmt: v => `${nf(v * 100, 1)}%`, titulo: `Sazonalidade das exportações de ${m.name}`, marcaX: () => true, rotulo: p => p.x });

    $('expCsv').addEventListener('click', () => {
      const linhas = [['mes', 'ncm', 'exportado_fob_usd', 'exportado_peso_kg', 'importado_fob_usd', 'importado_peso_kg'].join(';')];
      for (const n of c.ncm) { const imp = Object.fromEntries((I?.serie[n] || []).map(([ym, f, kg]) => [ym, [f, kg]])); for (const [ym, f, kg] of D.serie[n] || []) linhas.push([ym, n, f, kg, imp[ym]?.[0] ?? '', imp[ym]?.[1] ?? ''].join(';')); }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + linhas.join('\n')], { type: 'text/csv' })); a.download = `exportacoes-${m.slug}.csv`; a.click();
      if (window.va) window.va('event', { name: 'exp_csv', data: { material: m.slug } });
    });
    $('expShare').addEventListener('click', async () => {
      const url = (FIXO ? location.origin + location.pathname : location.origin + '/importacoes/' + m.slug) + '#exportacoes', texto = `Exportações brasileiras de ${m.name}: ${usd(A.a12.f)} em ${J.curto} (${A.var == null ? '' : pct(A.var)}). Radar de Importações e Exportações PipeSystem`;
      try { if (navigator.share) await navigator.share({ title: document.title, text: texto, url }); else { await navigator.clipboard.writeText(`${texto} ${url}`); $('expShare').textContent = 'Link copiado'; } } catch (e) { /* compartilhamento cancelado */ }
    });
    if (!raiz.hidden) document.title = `Exportação de ${/^[A-ZÀ-Ú][a-zà-ú]/.test(m.name) ? m.name[0].toLowerCase() + m.name.slice(1) : m.name} do Brasil | PipeSystem`;
    if (window.va) window.va('event', { name: 'exp_material', data: { material: m.slug } });
    if (rolar) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  addEventListener('radar:periodo', async () => {
    if (!D) return;
    if (RADAR.k !== '12m' && !ANOS) { raiz.classList.add('imp--carregando'); ANOS = await RADAR.anos(DIR + '/exportacoes-anos.json'); raiz.classList.remove('imp--carregando'); }
    destaques(); relista(); if (atual) detalhe(atual, false);
  });

  // ---------- navegação (/importacoes/<slug>#exportacoes), sem recarregar a página; a mesma URL do Radar de Importações ----------
  const slugUrl = () => FIXO ? (porId[FIXO] || {}).slug || '' : (location.pathname.match(/^\/importacoes\/([^/?#]+)/) || [])[1] || new URLSearchParams(location.search).get('m') || '';
  const tituloOriginal = document.title;
  const vai = (slug, rolar) => { const m = MAT.find(x => x.slug === slug); if (m) detalhe(m.id, rolar); else { $('expDetalhe').hidden = true; $('expInicio').hidden = false; document.title = tituloOriginal; } };
  raiz.addEventListener('click', e => {
    const a = e.target.closest('a[data-m]'); if (!a || FIXO || e.ctrlKey || e.metaKey || /^\/importacoes\/./.test(location.pathname)) return;
    e.preventDefault(); const m = porId[a.dataset.m];
    history.pushState(null, '', (m ? '/importacoes/' + m.slug : '/importacoes') + '#exportacoes'); vai(m ? m.slug : '', true); dispatchEvent(new CustomEvent('radar:slug', { detail: 'exp' }));
  });
  addEventListener('popstate', () => vai(slugUrl()));
  addEventListener('radar:slug', e => { if (e.detail !== 'exp') vai(slugUrl()); });

  Promise.all([fetch(DIR + '/exportacoes-dados.json').then(r => r.json()), fetch(DIR + '/importacoes-dados.json').then(r => r.ok ? r.json() : null).catch(() => null)]).then(([j, i]) => {
    D = j; I = i; porId = Object.fromEntries(MAT.map(m => [m.id, m]));
    $('expData').textContent = `Dados até ${mesLongo(D.ultimoMes)} · atualizado pelo MDIC em ${D.atualizado.split('-').reverse().join('/')}`;
    destaques(); busca();
    vai(slugUrl());
    raiz.classList.add('imp--pronto');
  }).catch(() => { $('expData').textContent = 'Não foi possível carregar os dados agora. Tente recarregar a página.'; });
})();
