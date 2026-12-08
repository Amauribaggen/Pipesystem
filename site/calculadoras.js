// Calculadoras de projeto (seção Dimensionamento): esgoto (NBR 8160), calhas e condutores (NBR 10844),
// gás (NBR 15526), bombas (altura manométrica e NPSH), comprimentos equivalentes, golpe de aríete, aquecimento,
// velocidade, Darcy-Weisbach, dilatação, reservatório (NBR 5626), vaso de expansão, água de chuva (NBR 15527),
// tanque séptico (NBR 7229), espessura de parede (ASME B31.3), água fria trecho a trecho, sprinklers, hidrante
// mais desfavorável e ponto de operação da bomba.
// Resultados indicativos: o projeto final segue as normas completas e o cálculo do projetista.
(() => {
  const $ = id => document.getElementById(id);
  if (!$('calcEsg')) return;
  const n = (x, d = 2) => Number(x).toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: d });
  const v = id => parseFloat(($(id) || {}).value) || 0;
  const set = (id, t) => { $(id).textContent = t; };
  const hint = (id, t, warn) => { const el = $(id); el.textContent = t; el.classList.toggle('warn', !!warn); };
  const on = (box, fn) => { $(box).addEventListener('input', fn); $(box).addEventListener('change', fn); fn(); };
  // listas de quantidades (aparelhos, conexões): nome + campo numérico
  const qtyList = (box, items, prefix) => {
    $(box).innerHTML = items.map(([key, label], i) =>
      `<label class="calc__row"><span>${label}</span><input type="number" min="0" step="1" value="${items[i][2] || 0}" id="${prefix}${key}" inputmode="numeric"></label>`).join('');
  };

  // ---------- 1. Esgoto sanitário por unidades Hunter (NBR 8160) ----------
  // [chave, aparelho, quantidade inicial, UHC, DN mínimo do ramal de descarga]
  const APAR = [
    ['bacia', 'Bacia sanitária', 1, 6, 100], ['lav', 'Lavatório residencial', 1, 1, 40], ['chu', 'Chuveiro residencial', 1, 2, 40],
    ['ban', 'Banheira', 0, 2, 40], ['bide', 'Bidê', 0, 1, 40], ['pia', 'Pia de cozinha residencial', 1, 3, 50],
    ['mll', 'Máquina de lavar louças', 0, 2, 50], ['tanque', 'Tanque de lavar roupas', 1, 3, 40], ['mlr', 'Máquina de lavar roupas', 1, 3, 50],
    ['micv', 'Mictório com válvula de descarga', 0, 6, 75], ['micc', 'Mictório com caixa de descarga', 0, 5, 50],
    ['lavg', 'Lavatório de uso geral', 0, 2, 40], ['chuc', 'Chuveiro coletivo', 0, 4, 40], ['beb', 'Bebedouro', 0, 0.5, 40],
  ];
  qtyList('esgAparelhos', APAR, 'esg_');
  const RAMAL = [[40, 3], [50, 6], [75, 20], [100, 160]];                       // ramais de esgoto: DN, UHC máximo
  const QUEDA = [[40, 4, 2, 8], [50, 10, 6, 24], [75, 30, 16, 70], [100, 240, 90, 500], [150, 960, 350, 1900],
    [200, 2200, 600, 3600], [250, 3800, 1000, 5600], [300, 6000, 1500, 8400]];   // DN, até 3 pav., >3 pav. por pavimento, >3 pav. no tubo todo
  const COLETOR = [[100, [null, 180, 216, 250]], [150, [null, 700, 840, 1000]], [200, [1400, 1600, 1920, 2300]], [250, [2500, 2900, 3500, 4200]],
    [300, [3900, 4600, 5600, 6700]], [400, [7000, 8300, 10000, 12000]]];          // DN, UHC máx. a 0,5 / 1 / 2 / 4 %
  function calcEsg() {
    let uhc = 0, dnMin = 40, temBacia = false;
    for (const [k, , , u, dn] of APAR) { const q = Math.max(0, Math.round(v('esg_' + k))); if (q) { uhc += q * u; dnMin = Math.max(dnMin, dn); if (k === 'bacia') temBacia = true; } }
    const pav = Math.max(1, Math.round(v('esgPav'))), decl = +$('esgDecl').value, tot = uhc * pav;
    set('esgUhc', `${n(uhc, 1)} UHC`);
    if (!uhc) { set('esgRamal', '—'); set('esgQueda', '—'); set('esgCol', '—'); return hint('esgHint', 'Informe os aparelhos de um pavimento (ou do conjunto).'); }
    const ramal = (RAMAL.find(([d, m]) => uhc <= m && d >= dnMin) || [null])[0];
    set('esgRamal', ramal ? `DN ${ramal}` : 'acima de DN 100: divida em mais ramais');
    const queda = QUEDA.find(([d, a, b, c]) => d >= (temBacia ? 100 : 40) && (pav <= 3 ? tot <= a : uhc <= b && tot <= c));
    set('esgQueda', queda ? `DN ${queda[0]}` : 'acima de DN 300');
    const col = COLETOR.find(([d, cap]) => cap[decl] && tot <= cap[decl]);
    set('esgCol', col ? `DN ${col[0]} (${n(tot, 0)} UHC)` : 'acima de DN 400');
    hint('esgHint', `Total no tubo de queda: ${n(tot, 1)} UHC em ${pav} pavimento${pav > 1 ? 's' : ''}. ` +
      (temBacia ? 'Com bacia sanitária, ramal e tubo de queda têm no mínimo DN 100. ' : '') +
      'Coletor predial com DN mínimo 100. Dimensione também a ventilação pela NBR 8160.');
  }
  on('calcEsg', calcEsg);

  // ---------- 2. Calhas e condutores (NBR 10844) ----------
  const COND_V = [[75, 5.8], [100, 12.1], [125, 22.7], [150, 35.5], [200, 76.2]];  // condutor vertical: DN, L/s (capacidade de referência)
  const COND_H = [[50, [32, 45, 64, 90]], [75, [95, 133, 188, 267]], [100, [204, 287, 405, 575]], [125, [370, 521, 735, 1040]], [150, [602, 847, 1190, 1690]],
    [200, [1300, 1820, 2570, 3650]], [250, [2350, 3310, 4660, 6620]], [300, [3820, 5380, 7590, 10800]]];  // L/min, n = 0,011, a 0,5 / 1 / 2 / 4 %
  const manning = (S, P, nn, i) => 60000 * S / nn * Math.pow(S / P, 2 / 3) * Math.sqrt(i);   // L/min (NBR 10844)
  function calcCalha() {
    const a = v('calA'), b = v('calB'), h = v('calH'), I = v('calI'), nn = +$('calN').value, i = Math.max(0.005, v('calDecl') / 100);
    const nd = Math.max(1, Math.round(v('calNd'))), tipo = $('calTipo').value, dH = +$('calDeclH').value;
    $('calRet').hidden = tipo !== 'ret';
    const A = (a + h / 2) * b, Q = I * A / 60;   // área de contribuição (superfície inclinada) e vazão de projeto em L/min
    set('calArea', `${n(A, 1)} m²`); set('calQ', `${n(Q, 0)} L/min (${n(Q / 60, 1)} L/s)`);
    if (!(A > 0 && I > 0)) { set('calCalha', '—'); set('calCv', '—'); set('calCh', '—'); return; }
    if (tipo === 'semi') {
      const D = [100, 125, 150, 200, 250, 300].find(d => { const r = d / 2000; return manning(Math.PI * r * r / 2, Math.PI * r, nn, i) >= Q; });
      set('calCalha', D ? `Semicircular Ø ${D} mm` : 'acima de Ø 300 mm: mais descidas');
    } else {
      const L = v('calLarg') / 1000, Hc = v('calAlt') / 1000, y = Hc / 2;   // lâmina na metade da altura (borda livre)
      const cap = L > 0 && Hc > 0 ? manning(L * y, L + 2 * y, nn, i) : 0;
      set('calCalha', cap ? `${n(cap, 0)} L/min — ${cap >= Q ? 'atende' : 'NÃO atende'}` : '—');
    }
    const qd = Q / 60 / nd, cv = COND_V.find(([, c]) => c >= qd);
    set('calCv', cv ? `${nd} × DN ${cv[0]}` : 'aumente o nº de descidas');
    const ch = COND_H.find(([, cap]) => cap[dH] >= Q / nd);
    set('calCh', ch ? `DN ${ch[0]} por descida` : 'acima de DN 300');
    hint('calHint', `Vazão por descida: ${n(qd, 2)} L/s. Condutor vertical com diâmetro interno mínimo de 70 mm; confirme pelos ábacos da NBR 10844, que dependem da altura da lâmina na calha e do comprimento do condutor.`, !cv);
  }
  on('calcCalha', calcCalha);

  // ---------- 3. Dimensionamento de gás (NBR 15526) ----------
  const GAS_AP = [['fogao4', 'Fogão 4 bocas com forno (kW)', 1, 9], ['fogao6', 'Fogão 6 bocas com forno (kW)', 0, 12], ['cook', 'Cooktop 4 bocas (kW)', 0, 7],
    ['aq15', 'Aquecedor de passagem 15 L/min (kW)', 0, 26], ['aq20', 'Aquecedor de passagem 20 L/min (kW)', 1, 35], ['sec', 'Secadora de roupas (kW)', 0, 6], ['chur', 'Churrasqueira a gás (kW)', 0, 10]];
  $('gasAparelhos').innerHTML = GAS_AP.map(([k, label, q, kw]) =>
    `<div class="calc__row calc__row--2"><span>${label.replace(' (kW)', '')}</span><input type="number" min="0" step="1" value="${q}" id="gq_${k}" aria-label="Quantidade: ${label}"><input type="number" min="0" step="0.5" value="${kw}" id="gk_${k}" aria-label="Potência em kW: ${label}"></div>`).join('');
  const TUBOS_GAS = { cobre: [['15 mm', 13.6], ['22 mm', 20.2], ['28 mm', 26.2], ['35 mm', 32.8], ['42 mm', 39.8], ['54 mm', 51.6]],
    aco: [['1/2"', 15.8], ['3/4"', 21.0], ['1"', 26.6], ['1 1/4"', 35.1], ['1 1/2"', 40.9], ['2"', 52.5]] };
  const GASES = { gn: { pci: 8600, s: 0.6, p: 2.2 }, glp: { pci: 24000, s: 1.8, p: 2.8 } };   // PCI kcal/m³, densidade relativa, pressão de operação kPa
  const fator = C => C < 350 ? 100 : C < 9612 ? 100 / (1 + 0.001 * Math.pow(C - 349, 0.8712)) : C < 20000 ? 100 / (1 + 0.4705 * Math.pow(C - 1055, 0.19931)) : 23;
  function calcGas() {
    const g = GASES[$('gasTipo').value];
    let kw = 0;
    for (const [k] of GAS_AP) kw += Math.max(0, Math.round(v('gq_' + k))) * v('gk_' + k);
    const C = kw * 860 / 60, F = fator(C), Cad = C * F / 100, Q = Cad * 60 / g.pci;   // kcal/min, %, kcal/min, m³/h
    const L = v('gasL') * (1 + v('gasConex') / 100), dPmax = g.p * 1000 * v('gasPerda') / 100;   // m, Pa
    set('gasPot', `${n(kw, 1)} kW`); set('gasF', `${n(F, 0)} %`); set('gasQ', `${n(Q, 2)} m³/h`);
    if (!(Q > 0 && L > 0)) { set('gasD', '—'); set('gasDp', '—'); return hint('gasHint', 'Informe os aparelhos e o comprimento do trecho.'); }
    const res = TUBOS_GAS[$('gasMat').value].map(([nome, D]) => {
      const dp = 23200 * g.s * L * Math.pow(Q, 1.82) * Math.pow(D, -4.82) * 100;   // Renouard (baixa pressão): Pa
      const vel = Q / 3600 / (Math.PI * Math.pow(D / 1000, 2) / 4);
      return { nome, dp, vel };
    });
    const ok = res.find(r => r.dp <= dPmax && r.vel <= 20);
    set('gasD', ok ? ok.nome : 'acima do maior diâmetro');
    set('gasDp', ok ? `${n(ok.dp, 0)} Pa · ${n(ok.vel, 1)} m/s` : '—');
    hint('gasHint', `Potência adotada ${n(Cad * 60 / 860, 1)} kW (fator de simultaneidade da NBR 15526). Perda máxima admitida: ${n(dPmax, 0)} Pa (${n(v('gasPerda'), 0)}% de ${n(g.p, 1)} kPa). Confira a potência na placa de cada aparelho. Perda de carga pela fórmula de Renouard para baixa pressão (até 7,5 kPa), com velocidade máxima de 20 m/s; conferida pela PipeSystem contra Darcy-Weisbach (diferença de 5% a 12%, sempre a favor da segurança).`, !ok);
  }
  on('calcGas', calcGas);

  // ---------- 4. Bombas: altura manométrica, potência e NPSH ----------
  // pressão de vapor em mca na temperatura da água (site/agua.js: IAPWS-IF97 e NIST)
  const pv = t => typeof aguaEm === 'function' ? aguaEm(t, 3) * 1000 / (aguaEm(t, 1) * 9.80665) : 0.24;
  const hwJ = (q, d, C) => 10.67 * Math.pow(q, 1.852) / (Math.pow(C, 1.852) * Math.pow(d, 4.87));   // m/m, q em m³/s, d em m
  const MOTORES = [0.25, 0.33, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5, 6, 7.5, 10, 12.5, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 200];
  function calcBomba() {
    const q = v('bbQ') / 3600, C = +$('bbC').value, ds = v('bbDs') / 1000, dr = v('bbDr') / 1000;
    const Hs = parseFloat($('bbHs').value) || 0, Hr = v('bbHr'), Ls = v('bbLs'), Lr = v('bbLr'), Pres = v('bbPres'), eta = Math.max(0.1, v('bbEta') / 100);
    if (!(q > 0 && ds > 0 && dr > 0)) { ['bbHman', 'bbPot', 'bbNpsh'].forEach(id => set(id, '—')); return; }
    const hfs = hwJ(q, ds, C) * Ls, hfr = hwJ(q, dr, C) * Lr, H = Hs + Hr + hfs + hfr + Pres;
    const cv = 1000 * q * H / (75 * eta), motor = MOTORES.find(m => m >= cv * 1.15);
    const patm = 10.33 * Math.pow(1 - 2.2558e-5 * v('bbAlt'), 5.2559), npshd = patm - Hs - hfs - pv(v('bbT')), npshr = v('bbNpshr');
    const vs = q / (Math.PI * ds * ds / 4), vr = q / (Math.PI * dr * dr / 4);
    set('bbHman', `${n(H, 1)} mca`);
    set('bbPot', `${n(cv, 2)} cv → motor ${motor ? n(motor, motor < 1 ? 2 : 1) + ' cv' : '> 200 cv'}`);
    set('bbNpsh', `${n(npshd, 1)} m disponível`);
    const avisos = [`Perdas: sucção ${n(hfs, 2)} m, recalque ${n(hfr, 2)} m. Velocidades: sucção ${n(vs, 2)} m/s, recalque ${n(vr, 2)} m/s.`];
    let warn = false;
    if (npshr && npshd < npshr + 0.5) { avisos.push(`Risco de cavitação: o NPSH disponível deve superar o requerido (${n(npshr, 1)} m) com folga de pelo menos 0,5 m.`); warn = true; }
    if (vs > 1.5) { avisos.push('Velocidade na sucção acima de 1,5 m/s: aumente o diâmetro da sucção.'); warn = true; }
    if (vr > 3) { avisos.push('Velocidade no recalque acima de 3 m/s.'); warn = true; }
    avisos.push('Motor com 15% de folga sobre a potência calculada.');
    hint('bbHint', avisos.join(' '), warn);
  }
  on('calcBomba', calcBomba);

  // ---------- Canais e galerias: Manning (escoamento uniforme) ----------
  const G = 9.80665;
  // geometria da seção: área, perímetro molhado e largura na superfície para a lâmina y
  const secao = (forma, y, b, z, D) => {
    if (forma === 'ret') return { A: b * y, P: b + 2 * y, T: b };
    if (forma === 'trap') return { A: (b + z * y) * y, P: b + 2 * y * Math.sqrt(1 + z * z), T: b + 2 * z * y };
    const yy = Math.min(Math.max(y, 0), D), th = 2 * Math.acos(1 - 2 * yy / D);
    return { A: D * D / 8 * (th - Math.sin(th)), P: D * th / 2, T: D * Math.sin(th / 2) };
  };
  const manningQ = (sec, nm, S) => sec.P > 0 ? sec.A / nm * Math.pow(sec.A / sec.P, 2 / 3) * Math.sqrt(S) : 0;
  // lâmina normal por bisseção (no tubo, até 93,8% de D, onde a vazão é máxima)
  const laminaNormal = (Q, forma, b, z, D, nm, S) => {
    let lo = 0, hi = forma === 'circ' ? 0.938 * D : 1;
    if (forma !== 'circ') while (manningQ(secao(forma, hi, b, z, D), nm, S) < Q && hi < 100) hi *= 2;
    if (manningQ(secao(forma, hi, b, z, D), nm, S) < Q) return null;
    for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (manningQ(secao(forma, m, b, z, D), nm, S) < Q) lo = m; else hi = m; }
    return (lo + hi) / 2;
  };
  function calcCanal() {
    const forma = $('canForma').value, modo = $('canModo').value, b = v('canB'), z = v('canZ'), D = v('canD'), nm = +$('canN').value, S = v('canS') / 100;
    $('canBBox').hidden = forma === 'circ'; $('canZBox').hidden = forma !== 'trap'; $('canDBox').hidden = forma !== 'circ';
    $('canYBox').hidden = modo !== 'q'; $('canQBox').hidden = modo !== 'y';
    $('canRes1L').textContent = modo === 'q' ? 'Vazão' : 'Lâmina d’água normal';
    const limpa = () => ['canRes1', 'canV', 'canA', 'canRh', 'canFr', 'canOc'].forEach(id => set(id, '—'));
    if (!(S > 0 && nm > 0) || (forma === 'circ' ? !(D > 0) : !(b > 0))) { limpa(); hint('canHint', 'Informe as dimensões da seção e a declividade.', true); return; }
    let y = v('canY'), Q;
    if (modo === 'y') {
      Q = v('canQ'); y = Q > 0 ? laminaNormal(Q, forma, b, z, D, nm, S) : 0;
      if (y === null) { limpa(); hint('canHint', `A seção não escoa ${n(Q, 3)} m³/s com essa declividade${forma === 'circ' ? ' (o tubo cheio escoa no máximo ' + n(manningQ(secao('circ', 0.938 * D, 0, 0, D), +$('canN').value, S), 3) + ' m³/s)' : ''}. Aumente a seção ou a declividade.`, true); return; }
    }
    if (forma === 'circ') y = Math.min(y, D);
    const sec = secao(forma, y, b, z, D);
    if (modo === 'q') Q = manningQ(sec, nm, S);
    if (!(sec.A > 0)) { limpa(); return; }
    const V = Q / sec.A, Rh = sec.A / sec.P, Fr = sec.T > 0 ? V / Math.sqrt(G * sec.A / sec.T) : 0;
    set('canRes1', modo === 'q' ? `${n(Q, 3)} m³/s = ${n(Q * 1000, 0)} L/s` : `${n(y, 3)} m`);
    set('canV', `${n(V, 2)} m/s`);
    set('canA', `${n(sec.A, 3)} m²`);
    set('canRh', `${n(Rh, 3)} m`);
    set('canFr', `${n(Fr, 2)} (${Fr < 0.95 ? 'subcrítico' : Fr > 1.05 ? 'supercrítico' : 'próximo do crítico'})`);
    set('canOc', forma === 'circ' ? `${n(y / D * 100, 0)} %` : '—');
    const av = []; let warn = false;
    if (V < 0.6) { av.push('Velocidade abaixo de 0,6 m/s: risco de depósito de areia e sedimentos.'); warn = true; }
    if (V > 5) { av.push('Velocidade acima de 5 m/s: risco de erosão do revestimento; confira o limite do material.'); warn = true; }
    if (Fr > 0.8 && Fr < 1.2) { av.push('Froude perto de 1: a superfície fica instável, com ondas. Prefira declividade que afaste o regime do crítico.'); warn = true; }
    if (forma === 'circ' && y / D > 0.85) { av.push('Lâmina acima de 85% do diâmetro: pouca folga para a ventilação e para vazões maiores.'); warn = true; }
    av.push('Escoamento uniforme. Em esgoto, a NBR 9649 limita a lâmina a 75% do diâmetro e pede tensão trativa mínima; em canais, deixe borda livre acima da lâmina.');
    hint('canHint', av.join(' '), warn);
  }
  if ($('calcCanal')) on('calcCanal', calcCanal);

  // ---------- Drenagem pluvial: método racional ----------
  const SUP = [['tel', 'Telhados', 0.9], ['pav', 'Asfalto, concreto e calçadas', 0.85], ['blo', 'Blocos intertravados e paralelepípedos', 0.6], ['bri', 'Brita, cascalho e terra compactada', 0.4], ['gra', 'Gramados e jardins', 0.2], ['mat', 'Matas e áreas verdes', 0.15]];
  if ($('calcRac')) {
    $('racSup').innerHTML = SUP.map(([k, nome, c]) => `<label>${nome} <span>C ${n(c, 2)} · m²</span><input type="number" id="rac_${k}" value="${k === 'tel' ? 300 : k === 'pav' ? 150 : k === 'gra' ? 100 : 0}" min="0" step="10"></label>`).join('');
    const DN = [0.3, 0.4, 0.5, 0.6, 0.8, 1.0, 1.2, 1.5, 2.0];
    function calcRac() {
      const idf = $('racModo').value === 'idf';
      $('racIBox').hidden = idf; $('racIdf').hidden = !idf; $('racTrBox').hidden = !idf;
      let A = 0, CA = 0;
      SUP.forEach(([k, , c]) => { const a = Math.max(0, v('rac_' + k)); A += a; CA += a * c; });
      const C = A > 0 ? CA / A : 0, L = v('racL'), H = v('racH');
      const tc = L > 0 && H > 0 ? 57 * Math.pow(Math.pow(L / 1000, 3) / H, 0.385) : Math.max(1, v('racTc'));
      const tcUso = Math.max(tc, 5);
      const i = idf ? v('racK') * Math.pow(Math.max(1, v('racTr')), v('racA')) / Math.pow(tcUso + v('racB'), v('racC')) : v('racI');
      if (!(A > 0 && i > 0)) { ['racCm', 'racIr', 'racQ', 'racDn'].forEach(id => set(id, '—')); hint('racHint', 'Informe as áreas e a chuva.', true); return; }
      const Q = C * i * A / 3600;   // L/s
      set('racCm', `${n(A, 0)} m² · C ${n(C, 2)}`);
      set('racIr', `${n(i, 1)} mm/h${idf ? ` (t = ${n(tcUso, 1)} min)` : ''}`);
      set('racQ', `${n(Q, 1)} L/s = ${n(Q / 1000, 3)} m³/s`);
      const S = v('racS') / 100, q = Q / 1000;
      const d = S > 0 ? DN.find(D => manningQ(secao('circ', 0.85 * D, 0, 0, D), 0.013, S) >= q) : null;
      if (d) {
        const y = laminaNormal(q, 'circ', 0, 0, d, 0.013, S), sec = secao('circ', y, 0, 0, d);
        set('racDn', `DN ${n(d * 1000, 0)} mm · ${n(q / sec.A, 2)} m/s · lâmina ${n(y / d * 100, 0)} %`);
      } else set('racDn', S > 0 ? 'acima de DN 2000: use galeria celular' : '—');
      const av = []; let warn = false;
      if (L > 0 && H > 0) av.push(`Tempo de concentração por Kirpich: ${n(tc, 1)} min${tc < 5 ? ' (adotado o mínimo de 5 min)' : ''}.`);
      if (A > 2e6) { av.push('Área acima de 2 km²: o método racional deixa de ser indicado; use hidrograma unitário ou modelo hidrológico.'); warn = true; }
      av.push('O período de retorno, a equação de chuvas e os coeficientes C vêm do plano ou manual de drenagem do município; em lotes, confira também a lei de retenção (piscininha) local.');
      hint('racHint', av.join(' '), warn);
    }
    on('calcRac', calcRac);
  }

  // ---------- Medição de vazão em campo ----------
  if ($('calcMed')) {
    const PE = 0.3048, CFS = 0.0283168466;
    // Parshall, equações do USBR em pés e pés³/s: garganta W em polegadas
    const parshall = (Win, Ha) => { const h = Ha / PE; const q = Win === 3 ? 0.992 * Math.pow(h, 1.547) : Win === 6 ? 2.06 * Math.pow(h, 1.58) : Win === 9 ? 3.07 * Math.pow(h, 1.53) : 4 * (Win / 12) * Math.pow(h, 1.522 * Math.pow(Win / 12, 0.026)); return q * CFS; };
    function calcMed() {
      const met = $('medMet').value;
      ['vol', 'tri', 'ret', 'par', 'flu'].forEach(k => { $('med' + k[0].toUpperCase() + k.slice(1) + 'Box').hidden = k !== met; });
      let q = 0; const av = []; let warn = false;
      if (met === 'vol') {
        const t = v('medT'); q = t > 0 ? v('medVol') / 1000 / t : 0;
        if (t > 0 && t < 10) { av.push('Tempo menor que 10 s: o erro de cronometragem pesa. Use um recipiente maior.'); warn = true; }
        av.push('Repita 3 vezes e use a média.');
      } else if (met === 'tri') {
        const H = v('medHt') / 100; q = 8 / 15 * 0.59 * Math.sqrt(2 * 9.80665) * Math.pow(H, 2.5);
        if (H > 0 && (H < 0.06 || H > 0.38)) { av.push('Carga fora da faixa usual do vertedor de 90° (cerca de 6 a 38 cm): a precisão cai.'); warn = true; }
        av.push('Meça a carga a montante, a uma distância de pelo menos 4 vezes a carga, com régua ou poço tranquilizador. Lâmina livre, com ar por baixo da água que cai.');
      } else if (met === 'ret') {
        const L = v('medL'), H = v('medHr') / 100, nc = +$('medCont').value, Le = L - 0.1 * nc * H;
        q = Le > 0 ? 1.838 * Le * Math.pow(H, 1.5) : 0;
        if (H > 0 && H < 0.03) { av.push('Carga menor que 3 cm: a tensão superficial distorce o resultado.'); warn = true; }
        if (L > 0 && H > L / 3) { av.push('Carga maior que um terço da largura: fora da faixa da fórmula de Francis.'); warn = true; }
        av.push('Soleira em chapa fina e reta, nível, com a lâmina descolada da placa.');
      } else if (met === 'par') {
        const W = +$('medW').value, Ha = v('medHa') / 100, Hb = v('medHb') / 100;
        q = Ha > 0 ? parshall(W, Ha) : 0;
        const lim = W <= 3 ? 0.5 : W <= 9 ? 0.6 : 0.7;
        if (Hb > 0 && Ha > 0) {
          const sub = Hb / Ha;
          if (sub > lim) { av.push(`Submergência de ${n(sub * 100, 0)}%, acima do limite de ${n(lim * 100, 0)}% para essa garganta: o escoamento não é livre e a vazão real é menor que a calculada.`); warn = true; }
          else av.push(`Submergência de ${n(sub * 100, 0)}%: escoamento livre.`);
        } else av.push(`Escoamento livre suposto (submergência até ${n(lim * 100, 0)}%). Informe Hb para conferir.`);
        av.push('A calha precisa seguir as dimensões padronizadas de Parshall, com o piso da seção convergente em nível.');
      } else {
        const t = v('medTf'), A = v('medLarg') * v('medProf'), Vs = t > 0 ? v('medDist') / t : 0;
        q = +$('medK').value * Vs * A;
        av.push(`Velocidade na superfície ${n(Vs, 2)} m/s. Escolha um trecho reto e uniforme, solte o flutuador antes do início e meça a profundidade em vários pontos da largura. Estimativa: erro de 10 a 20%.`);
      }
      if (!(q > 0)) { ['medQ', 'medQh', 'medQd'].forEach(id => set(id, '—')); hint('medHint', av.join(' '), warn); return; }
      set('medQ', `${n(q * 1000, 2)} L/s`);
      set('medQh', `${n(q * 3600, 2)} m³/h`);
      set('medQd', `${n(q * 86400, 0)} m³/dia`);
      hint('medHint', av.join(' '), warn);
    }
    on('calcMed', calcMed);
  }

  // ---------- Água e esgoto urbanos: vazões de projeto ----------
  function calcUrb() {
    const P0 = v('urbP'), r = v('urbR') / 100, N = v('urbN'), q = v('urbQ'), K1 = v('urbK1'), K2 = v('urbK2'), K3 = v('urbK3'), C = v('urbC');
    const L = v('urbL'), Ti = v('urbTi'), h = Math.min(24, Math.max(1, v('urbH')));
    const ids = ['urbPf', 'urbQm', 'urbQk1', 'urbQk12', 'urbRes', 'urbEmax', 'urbEmin', 'urbTx'];
    if (!(P0 > 0 && q > 0)) { ids.forEach(id => set(id, '—')); hint('urbHint', 'Informe a população e o consumo por habitante.', true); return; }
    const Pf = P0 * Math.pow(1 + r, N), qm = Pf * q / 86400, Qinf = L * Ti;
    const Qk1 = K1 * qm * 24 / h, Qk12 = K1 * K2 * qm, Vres = K1 * Pf * q / 1000 / 3;
    const Emax = K1 * K2 * C * qm + Qinf, Emin = K3 * C * P0 * q / 86400 + Qinf;
    set('urbPf', `${n(Pf, 0)} hab`);
    set('urbQm', `${n(qm, 2)} L/s`);
    set('urbQk1', `${n(Qk1, 2)} L/s${h < 24 ? ` (em ${n(h, 0)} h/dia)` : ''}`);
    set('urbQk12', `${n(Qk12, 2)} L/s`);
    set('urbRes', `${n(Vres, 0)} m³`);
    set('urbEmax', `${n(Emax, 2)} L/s`);
    set('urbEmin', `${n(Emin, 2)} L/s`);
    set('urbTx', L > 0 ? `${n((Emax - Qinf) / L, 3)} L/s·km + ${n(Ti, 2)} de infiltração` : '—');
    const av = [`Infiltração na rede: ${n(Qinf, 2)} L/s.`]; let warn = false;
    if (q < 100 || q > 300) { av.push('Consumo por habitante fora da faixa usual (a média brasileira fica perto de 150 L/hab·dia, segundo o SNIS): confira com a concessionária.'); warn = true; }
    av.push('Na rede de esgoto, cada trecho é calculado com no mínimo 1,5 L/s (NBR 9649). A reservação de 1/3 do dia de maior consumo é o critério usual; confira com a NBR 12217 e com a operação prevista.');
    hint('urbHint', av.join(' '), warn);
  }
  if ($('calcUrb')) on('calcUrb', calcUrb);

  // ---------- Irrigação: lâmina, turno de rega e vazão (FAO-56) ----------
  function calcIrr() {
    const op = $('irrCult').selectedOptions[0], outra = $('irrCult').value === 'outra';
    $('irrKcBox').hidden = !outra;
    if (!calcIrr.cult || calcIrr.cult !== $('irrCult').value) { calcIrr.cult = $('irrCult').value; $('irrZ').value = op.dataset.z; }
    const Kc = outra ? v('irrKc') : +op.dataset.kc, p = +op.dataset.p;
    const mo = $('irrMet').selectedOptions[0], loc = !!mo.dataset.loc, Ea = +mo.value;
    $('irrLocBox').hidden = !loc; $('irrTempoBox').hidden = !loc;
    const Kr = loc ? Math.min(1, v('irrPc') / 100 / 0.85) : 1;
    const etc = Kc * v('irrEto') * Kr, AD = +$('irrSolo').value, z = v('irrZ'), A = v('irrA'), h = Math.min(24, Math.max(1, v('irrH')));
    const ids = ['irrEtc', 'irrLrn', 'irrTr', 'irrLb', 'irrVol', 'irrQ', 'irrTempo'];
    if (!(etc > 0 && z > 0 && A > 0)) { ids.forEach(id => set(id, '—')); hint('irrHint', 'Informe a ETo, a profundidade das raízes e a área.', true); return; }
    const lrn = AD * z * p, TR = Math.max(1, Math.floor(lrn / etc)), lr = etc * TR, lb = lr / Ea;
    const vol = lb * 10 * A, Q = vol / (TR * h);
    set('irrEtc', `${n(etc, 2)} mm/dia${loc ? ` (Kr ${n(Kr, 2)})` : ''}`);
    set('irrLrn', `${n(lrn, 1)} mm`);
    set('irrTr', `${TR} ${TR === 1 ? 'dia' : 'dias'}`);
    set('irrLb', `${n(lb, 1)} mm`);
    set('irrVol', `${n(vol, 1)} m³`);
    set('irrQ', `${n(Q, 2)} m³/h = ${n(Q / 3.6, 2)} L/s`);
    const av = []; let warn = false;
    if (loc) {
      const Ia = v('irrSe') > 0 && v('irrSl') > 0 ? v('irrQe') / (v('irrSe') * v('irrSl')) : 0;
      if (Ia > 0) {
        const t = lb / Ia;
        set('irrTempo', `${n(t, 1)} h (${n(Ia, 2)} mm/h)`);
        if (t > h) { av.push(`A rega leva ${n(t, 1)} h, mais que as ${n(h, 0)} h do dia: divida a área em setores que irrigam em horários diferentes, ou use emissores de vazão maior.`); warn = true; }
        else if (h / t >= 2) av.push(`Cabem ${Math.floor(h / t)} setores por dia com essas horas de operação.`);
      } else set('irrTempo', '—');
      av.push('No gotejamento, o turno de rega costuma ser de 1 a 2 dias, mesmo quando o solo permite mais.');
    }
    if (lrn < etc) { av.push('O solo guarda menos água que o consumo de um dia: irrigue mais de uma vez por dia.'); warn = true; }
    av.push('A vazão calculada é a da área inteira; com setores, a bomba atende a vazão do maior setor. Some as perdas de carga e o desnível para escolher a bomba.');
    hint('irrHint', av.join(' '), warn);
  }
  if ($('calcIrr')) on('calcIrr', calcIrr);

  // ---------- Tubulações em série e em paralelo (Hazen-Williams) ----------
  function calcSerPar() {
    const par = $('spModo').value === 'p', Q = v('spQ') / 1000;
    $('spEqL').textContent = par ? 'Diâmetro único equivalente' : 'Tubo equivalente (C do trecho 1)';
    const tr = [1, 2, 3].map(i => ({ i, D: v('spD' + i) / 1000, L: v('spL' + i), C: +$('spC' + i).value })).filter(t => t.D > 0 && t.L > 0);
    if (!(Q > 0) || tr.length < (par ? 2 : 1)) { set('spHf', '—'); set('spEq', '—'); $('spTab').innerHTML = ''; hint('spHint', par ? 'Informe a vazão e pelo menos dois ramais.' : 'Informe a vazão e pelo menos um trecho.', true); return; }
    const k = t => Math.pow(t.C, 1.852) * Math.pow(t.D, 4.87) / (10.67 * t.L);   // Q^1,852 = k · hf
    const area = t => Math.PI * t.D * t.D / 4;
    let hf, linhas;
    if (!par) {
      linhas = tr.map(t => ({ t, q: Q, h: Math.pow(Q, 1.852) / k(t) }));
      hf = linhas.reduce((s, x) => s + x.h, 0);
      const Lt = tr.reduce((s, t) => s + t.L, 0), C0 = tr[0].C, soma = tr.reduce((s, t) => s + t.L / (Math.pow(t.C, 1.852) * Math.pow(t.D, 4.87)), 0);
      const Deq = Math.pow(Lt / (Math.pow(C0, 1.852) * soma), 1 / 4.87);
      set('spEq', `DN interno ${n(Deq * 1000, 1)} mm × ${n(Lt, 0)} m`);
    } else {
      const S = tr.reduce((s, t) => s + Math.pow(k(t), 0.54), 0);
      hf = Math.pow(Q / S, 1.852);
      linhas = tr.map(t => ({ t, q: Math.pow(k(t) * hf, 0.54), h: hf }));
      // diâmetro único que leva a vazão total com a mesma perda, no comprimento e C do ramal 1
      const t0 = tr[0], Deq = Math.pow(Math.pow(Q, 1.852) * 10.67 * t0.L / (Math.pow(t0.C, 1.852) * hf), 1 / 4.87);
      set('spEq', `${n(Deq * 1000, 1)} mm (com ${n(t0.L, 0)} m e C ${t0.C})`);
    }
    set('spHf', `${n(hf, 2)} m`);
    $('spTab').innerHTML = linhas.map(x => `<tr><td>${x.t.i} · ${n(x.t.D * 1000, 0)} mm</td><td>${n(x.q * 1000, 2)}${par ? ` (${n(x.q / Q * 100, 0)}%)` : ''}</td><td>${n(x.q / area(x.t), 2)}</td><td>${n(x.h, 2)}</td></tr>`).join('');
    const av = []; let warn = false;
    linhas.forEach(x => { const vel = x.q / area(x.t); if (vel > 3) { av.push(`Trecho ${x.t.i} com ${n(vel, 2)} m/s, acima de 3 m/s.`); warn = true; } });
    av.push(par ? 'Em paralelo, o ramal de maior diâmetro e menor comprimento leva a maior parte da vazão.' : 'Em série, o trecho de menor diâmetro costuma concentrar a perda.');
    av.push('Para redes com malhas, use o EPANET (em Ferramentas on-line).');
    hint('spHint', av.join(' '), warn);
  }
  if ($('calcSerPar')) on('calcSerPar', calcSerPar);

  // ---------- Propriedades da água (site/agua.js) ----------
  function calcAgua() {
    if (typeof AGUA === 'undefined') return;
    const t = Math.min(100, Math.max(0, v('agT'))), rho = aguaEm(t, 1), mu = aguaEm(t, 2), pvk = aguaEm(t, 3);
    set('agRho', `${n(rho, 1)} kg/m³`);
    set('agGama', `${n(rho * 9.80665 / 1000, 3)} kN/m³`);
    set('agMu', `${n(mu, 3)} mPa·s`);
    set('agNu', `${n(mu / rho * 1000, 3)} mm²/s`);
    set('agPv', `${n(pvk, 2)} kPa = ${n(pvk * 1000 / (rho * 9.80665), 2)} mca`);
    set('agSigma', `${n(aguaEm(t, 4), 1)} mN/m`);
    set('agK', `${n(aguaEm(t, 5), 2)} GPa`);
    hint('agHint', `A ${n(t, 1)} °C. Viscosidade cinemática em mm²/s = 10⁻⁶ m²/s. A pressão de vapor entra no NPSH disponível (calculadora de bombas) e o módulo de elasticidade na celeridade do golpe de aríete. Valores para água pura; água com sais, glicol ou sólidos muda as propriedades.`);
  }
  if ($('calcAgua')) {
    const f = (x, d) => n(x, d);
    $('agTabela').innerHTML = AGUA.filter(r => r[0] % 5 === 0 || r[0] === 4).map(r => `<tr><td>${r[0]}</td><td>${f(r[1], 2)}</td><td>${f(r[2], 4)}</td><td>${f(r[2] / r[1] * 1000, 4)}</td><td>${f(r[3], 3)}</td><td>${f(r[3] * 1000 / (r[1] * 9.80665), 3)}</td><td>${f(r[4], 2)}</td><td>${f(r[5], 3)}</td></tr>`).join('');
    on('calcAgua', calcAgua);
  }

  // ---------- 4b. Captação em rio: mangueira de sucção com válvula de pé, motobomba e linha longa até a caixa ----------
  // Perdas por Hazen-Williams; localizadas como comprimento equivalente: válvula de pé com crivo ≈ 250 D na sucção;
  // na linha, 5% do comprimento (curvas, emendas) mais retenção e registro ≈ 110 D. Diâmetro "sugerido": o menor com
  // velocidade até 1,5 m/s e perda de até 3 m a cada 100 m (linha longa: economia de energia).
  const RIO_D = [19, 25, 32, 38, 50, 63, 75, 100], RIO_POL = { 19: '3/4"', 25: '1"', 32: '1 1/4"', 38: '1 1/2"', 50: '2"', 63: '2 1/2"', 75: '3"', 100: '4"' };
  function calcRio() {
    const vol = v('rioVol'), t = v('rioT'), q = t > 0 ? vol / 1000 / (t * 3600) : 0;   // m³/s
    const ds = +$('rioDs').value / 1000, C = +$('rioMat').value, Hs = parseFloat($('rioHs').value) || 0, Hr = parseFloat($('rioHr').value) || 0;
    const Ls = v('rioLs'), Lr = v('rioLr'), eta = Math.max(0.1, v('rioEta') / 100), alt = v('rioAlt'), mot = $('rioMotor').value;
    if (!(q > 0)) { ['rioQ', 'rioHman', 'rioPot', 'rioNpsh'].forEach(id => set(id, '—')); return; }
    let dr = +$('rioDr').value / 1000, sug = false;
    if (!dr) { sug = true; dr = (RIO_D.find(d => { const m = d / 1000; return q / (Math.PI * m * m / 4) <= 1.5 && hwJ(q, m, C) <= 0.03; }) || 100) / 1000; }
    const hfs = hwJ(q, ds, 140) * (Ls + 250 * ds), hfr = hwJ(q, dr, C) * (Lr * 1.05 + 110 * dr), H = Hs + Hr + hfs + hfr;
    const cv = 1000 * q * H / (75 * eta);
    // motor a combustão: 25% de folga sobre a potência da bomba e perda de 3,5% a cada 300 m de altitude
    const comb = mot !== 'ele', need = cv * (comb ? 1.25 / Math.max(0.5, 1 - 0.035 * alt / 300) : 1.15), motor = MOTORES.find(m => m >= need);
    const patm = 10.33 * Math.pow(1 - 2.2558e-5 * alt, 5.2559), npshd = patm - Hs - hfs - pv(v('rioTemp')), npshr = v('rioNpshr');
    const vs = q / (Math.PI * ds * ds / 4), vr = q / (Math.PI * dr * dr / 4), pSaida = Hr + hfr;
    set('rioQ', `${n(q * 3600, 2)} m³/h · ${n(q * 60000, 0)} L/min`);
    set('rioHman', `${n(H, 1)} mca`);
    set('rioPot', `${n(cv, 2)} cv → motor ${comb ? (mot === 'gas' ? 'a gasolina' : 'a diesel') + ' de ' : ''}${motor ? n(motor, motor < 1 ? 2 : 1) + ' cv' : '> 200 cv'}`);
    set('rioNpsh', `${n(npshd, 1)} m disponível`);
    const av = [`${sug ? 'Linha sugerida' : 'Linha'}: ${RIO_POL[Math.round(dr * 1000)]} (${n(dr * 1000, 0)} mm internos), ${n(vr, 2)} m/s, perda de ${n(hfr, 1)} m em ${n(Lr, 0)} m. Sucção: ${n(vs, 2)} m/s e perda de ${n(hfs, 2)} m com a válvula de pé.`,
      `Pressão na saída da bomba: cerca de ${n(pSaida, 0)} mca (${n(pSaida / 10, 1)} kgf/cm²).`];
    let warn = false;
    if (Hs > 7) { av.push('Altura de sucção acima de 7 m: na prática a bomba não puxa a água. Leve a bomba para perto do rio ou use bomba submersa ou flutuante.'); warn = true; }
    if (npshr && npshd < npshr + 0.5) { av.push(`Risco de cavitação: o NPSH disponível deve superar o requerido (${n(npshr, 1)} m) com folga de 0,5 m. Diminua a altura de sucção ou aumente o diâmetro da sucção.`); warn = true; }
    if (vs > 1.5) { av.push('Velocidade alta na sucção: use mangueira de sucção maior, em geral uma bitola acima da boca de sucção da bomba.'); warn = true; }
    if (vr > 2) { av.push('Velocidade alta na linha: aumente o diâmetro para reduzir a perda e o consumo do motor.'); warn = true; }
    if (pSaida > 40) { av.push('Pressão acima de 40 mca no início da linha: confira a pressão de serviço da mangueira com o fabricante e use mangueira ou tubo de classe maior (PEAD PN 6 ou superior) no trecho junto à bomba.'); warn = true; }
    av.push(`Motor ${comb ? 'a combustão com 25% de folga e correção pela altitude' : 'elétrico com 15% de folga'}. A sucção pede mangueira espiralada própria (não amassa com o vácuo) e válvula de pé com crivo a pelo menos 30 cm do fundo, abaixo do nível mais baixo do rio. Na saída da bomba, válvula de retenção e registro; na caixa, torneira de boia. A captação em rio pode exigir outorga do órgão ambiental do estado.`);
    hint('rioHint', av.join(' '), warn);
  }
  on('calcRio', calcRio);


  // ---------- 5. Comprimentos equivalentes (perdas localizadas) ----------
  // Tubos lisos (PVC e cobre), metros de tubulação equivalente; valores de referência de catálogo
  const DNS = [['20 mm (1/2")', 17.0], ['25 mm (3/4")', 21.6], ['32 mm (1")', 27.8], ['40 mm (1 1/4")', 35.2], ['50 mm (1 1/2")', 44.0], ['60 mm (2")', 53.4],
    ['75 mm (2 1/2")', 66.6], ['85 mm (3")', 75.6], ['110 mm (4")', 97.8]];
  const PECAS = [
    ['j90', 'Joelho 90°', [1.1, 1.2, 1.5, 2.0, 3.2, 3.4, 3.7, 3.9, 4.3]], ['j45', 'Joelho 45°', [0.4, 0.5, 0.7, 1.0, 1.3, 1.5, 1.7, 1.8, 1.9]],
    ['c90', 'Curva 90°', [0.4, 0.5, 0.6, 0.7, 1.2, 1.3, 1.4, 1.5, 1.6]], ['c45', 'Curva 45°', [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]],
    ['tpd', 'Tê — passagem direta', [0.7, 0.8, 0.9, 1.5, 2.2, 2.3, 2.4, 2.5, 2.6]], ['tsl', 'Tê — saída lateral', [2.3, 2.4, 3.1, 4.6, 7.3, 7.6, 7.8, 8.0, 8.3]],
    ['ent', 'Entrada normal', [0.3, 0.4, 0.5, 0.6, 1.0, 1.5, 1.6, 2.0, 2.2]], ['entb', 'Entrada de borda', [0.9, 1.0, 1.2, 1.8, 2.3, 2.8, 3.3, 3.7, 4.0]],
    ['sai', 'Saída de canalização', [0.8, 0.9, 1.3, 1.4, 3.2, 3.3, 3.5, 3.7, 3.9]], ['vpe', 'Válvula de pé com crivo', [8.1, 9.5, 13.3, 15.5, 18.3, 23.7, 25.0, 26.8, 28.6]],
    ['vrl', 'Válvula de retenção leve', [2.5, 2.7, 3.8, 4.9, 6.8, 7.1, 8.2, 9.3, 10.4]], ['vrp', 'Válvula de retenção pesada', [3.6, 4.1, 5.8, 7.4, 9.1, 10.8, 12.5, 14.2, 16.0]],
    ['rgl', 'Registro de globo aberto', [11.1, 11.4, 15.0, 22.0, 35.8, 37.9, 38.0, 40.0, 42.3]], ['rga', 'Registro de gaveta aberto', [0.1, 0.2, 0.3, 0.4, 0.7, 0.8, 0.9, 0.9, 1.0]],
    ['ran', 'Registro de ângulo aberto', [5.9, 6.1, 8.4, 10.5, 17.0, 18.5, 19.0, 20.0, 22.1]],
  ];
  $('eqDn').innerHTML = DNS.map(([nome], i) => `<option value="${i}"${i === 1 ? ' selected' : ''}>${nome}</option>`).join('');
  qtyList('eqPecas', PECAS.map(([k, nome]) => [k, nome, 0]), 'eq_');
  function calcEq() {
    const i = +$('eqDn').value, Lr = v('eqL'), Qls = v('eqQ');
    let Le = 0;
    for (const [k, , vals] of PECAS) Le += Math.max(0, Math.round(v('eq_' + k))) * vals[i];
    set('eqLe', `${n(Le, 1)} m`); set('eqLt', `${n(Le + Lr, 1)} m`);
    if (Qls > 0) {
      const d = DNS[i][1] / 1000, J = hwJ(Qls / 1000, d, 150), vel = Qls / 1000 / (Math.PI * d * d / 4);
      set('eqHf', `${n(J * (Le + Lr), 2)} mca`);
      hint('eqHint', `Hazen-Williams com C = 150 e diâmetro interno do PVC soldável (${n(DNS[i][1], 1)} mm). Velocidade: ${n(vel, 2)} m/s.`, vel > 3);
    } else { set('eqHf', '—'); hint('eqHint', 'Valores para tubos lisos (PVC e cobre). Para aço e ferro, os comprimentos equivalentes são maiores. Informe a vazão para calcular a perda de carga.'); }
  }
  on('calcEq', calcEq);

  // ---------- 6. Golpe de aríete (Joukowsky / Michaud) ----------
  const E = { aco: 2.07e11, dutil: 1.7e11, cobre: 1.1e11, concreto: 3.0e10, pvc: 3.0e9, pead: 0.95e9, ppr: 0.8e9 };   // módulo de elasticidade, Pa
  function calcGolpe() {
    const D = v('gaD') / 1000, e = v('gaE') / 1000, L = v('gaL'), Q = v('gaQ') / 1000, T = v('gaT'), Hest = v('gaH'), PN = v('gaPN');
    if (!(D > 0 && e > 0 && L > 0 && Q > 0)) { ['gaA', 'gaDh', 'gaPmax'].forEach(id => set(id, '—')); return; }
    const K = 2.2e9, a = Math.sqrt(K / 1000) / Math.sqrt(1 + K * D / (E[$('gaMat').value] * e));
    const V = Q / (Math.PI * D * D / 4), Tc = 2 * L / a, rapida = T <= Tc;
    const dH = rapida ? a * V / 9.81 : 2 * L * V / (9.81 * T);
    set('gaA', `${n(a, 0)} m/s`);
    set('gaDh', `${n(dH, 1)} mca (${rapida ? 'manobra rápida' : 'manobra lenta'})`);
    set('gaPmax', `${n(Hest + dH, 1)} mca`);
    const avisos = [`Velocidade ${n(V, 2)} m/s. Período crítico 2L/a = ${n(Tc, 2)} s: fechamentos mais rápidos que isso produzem a sobrepressão máxima.`];
    let warn = rapida;
    if (Hest - dH < -8) { avisos.push(`Pressão mínima de ${n(Hest - dH, 1)} mca: risco de vácuo e separação da coluna. Preveja ventosas e proteção antigolpe.`); warn = true; }
    if (PN && Hest + dH > PN) { avisos.push(`A pressão máxima passa da classe da tubulação (${n(PN, 0)} mca).`); warn = true; }
    avisos.push('Em adutoras e recalques, confirme com análise de transientes (NBR 12215).');
    hint('gaHint', avisos.join(' '), warn);
  }
  on('calcGolpe', calcGolpe);

  // ---------- 7. Aquecedor de água: vazão simultânea, potência, aquecedor a gás e reservatório ----------
  // potência: Q (L/min) × 4,186 kJ/kg·°C × ΔT / 60 = kW. Aquecedor a gás: vazão de etiqueta com ΔT de 20 °C (como na Rinnai).
  const COMERCIAL = [100, 150, 200, 300, 400, 500, 600, 800, 1000, 1500, 2000];
  function calcAq() {
    const Q = v('aqDuchas') * v('aqVd') + v('aqTorn') * v('aqVt'), dT = v('aqTq') - v('aqTf');
    if (!(Q > 0 && dT > 0)) { ['aqQ', 'aqP', 'aqGas', 'aqV'].forEach(id => set(id, '—')); hint('aqHint', 'Informe ao menos um ponto e uma temperatura do banho maior que a da água fria.', true); return; }
    const kW = Q * 4.186 * dT / 60, etiq = Q * dT / 20;
    set('aqQ', `${n(Q, 1)} L/min`);
    set('aqP', `${n(kW, 1)} kW (${n(Q * 60 * dT, 0)} kcal/h)`);
    set('aqGas', `no mínimo ${n(Math.ceil(etiq), 0)} L/min`);
    const dia = v('aqPes') * v('aqCons'), res = COMERCIAL.find(x => x >= dia) || dia;
    set('aqV', `${n(dia, 0)} L/dia → ${n(res, 0)} L`);
    const kwDucha = v('aqVd') * 4.186 * dT / 60, qMax = 7.5 * 60 / (4.186 * dT);
    const avisos = [`A vazão de etiqueta dos aquecedores a gás vale para um aumento de 20 °C; com a água a ${n(v('aqTf'), 0)} °C e banho a ${n(v('aqTq'), 0)} °C o aumento é de ${n(dT, 0)} °C.`];
    avisos.push(kwDucha > 7.5 ? `Um chuveiro elétrico de 7,5 kW não aquece ${n(v('aqVd'), 1)} L/min a essa temperatura: a vazão cai para cerca de ${n(qMax, 1)} L/min.` : `Cada ducha pede ${n(kwDucha, 1)} kW: um chuveiro elétrico de 7,5 kW dá conta.`);
    avisos.push(`Solar: área de coletores estimada entre ${n(dia / 100, 1)} e ${n(dia / 80, 1)} m², conforme a região; o projeto segue a NBR 15569. Confira também nas calculadoras dos fabricantes, em Ferramentas gratuitas.`);
    hint('aqHint', avisos.join(' '), kwDucha > 7.5);
  }
  on('calcAq', calcAq);

  // ---------- 8. Aquecimento de ambiente: estimativa pela regra prática por volume ----------
  // 30, 40 ou 50 kcal/h por m³ (isolamento bom, médio ou ruim), ajustado pelo clima. 1 kcal/h = 1,163 W; 1 W = 3,412 BTU/h.
  function calcAmb() {
    const vol = v('amA') * v('amH'), kcal = vol * v('amIso') * v('amClima'), W = kcal * 1.163;
    if (!(vol > 0)) { ['amP', 'amBtu', 'amPort', 'amCons'].forEach(id => set(id, '—')); return; }
    set('amP', `${n(W / 1000, 1)} kW (${n(kcal, 0)} kcal/h)`);
    set('amBtu', `${n(W * 3.412, 0)} BTU/h`);
    set('amPort', `${n(Math.ceil(W / 2000), 0)} aparelho(s)`);
    set('amCons', `${n(W / 1000, 1)} kW × cerca de ${n(W / 3000, 1)} kW`);
    hint('amHint', `Volume de ${n(vol, 1)} m³. Estimativa pela regra prática de potência por volume: serve para comparar opções, não substitui o cálculo de carga térmica. No ar-condicionado, escolha o modelo pela capacidade de aquecimento informada na etiqueta, que costuma ser diferente da de resfriamento. Lareiras e aquecedores a gás exigem chaminé e entrada de ar (NBR 13103).`, false);
  }
  on('calcAmb', calcAmb);

  // ---------- 9. Velocidade e diâmetro: Q = v × A ----------
  function calcVel() {
    const Q = v('velQ') * parseFloat($('velU').value) / 1000, D = v('velD') / 1000, vmax = v('velVmax');   // m³/s, m
    if (!(Q > 0 && D > 0 && vmax > 0)) { ['velV', 'velDmin', 'velQmax'].forEach(id => set(id, '—')); return; }
    const A = Math.PI * D * D / 4, vel = Q / A, Dmin = Math.sqrt(4 * Q / (Math.PI * vmax)) * 1000, Qmax = vmax * A * 1000;
    set('velV', `${n(vel, 2)} m/s`);
    set('velDmin', `${n(Dmin, 1)} mm`);
    set('velQmax', `${n(Qmax, 2)} L/s (${n(Qmax * 3.6, 1)} m³/h)`);
    hint('velHint', vel > vmax ? `A ${n(vel, 2)} m/s a velocidade passa do limite escolhido: aumente o diâmetro para pelo menos ${n(Dmin, 1)} mm internos. Velocidade alta causa ruído, golpe de aríete e desgaste.`
      : `Velocidade dentro do limite escolhido. Na água predial a NBR 5626 limita a 3 m/s; em recalque e sucção, velocidades menores reduzem a perda de carga e protegem a bomba.`, vel > vmax);
  }
  on('calcVel', calcVel);
  $('velApp').addEventListener('change', () => { $('velVmax').value = $('velApp').value; calcVel(); });

  // ---------- 10. Darcy-Weisbach com fator de atrito de Swamee-Jain (turbulento) ou 64/Re (laminar) ----------
  function calcDarcy() {
    const [nu, rho] = $('dwFl').value.split('|').map(Number), eps = parseFloat($('dwEps').value) / 1000;
    const Q = v('dwQ') / 1000, D = v('dwD') / 1000, L = v('dwL'), K = v('dwK');
    if (!(Q > 0 && D > 0)) { ['dwV', 'dwRe', 'dwF', 'dwH'].forEach(id => set(id, '—')); return; }
    const vel = Q / (Math.PI * D * D / 4), Re = vel * D / nu;
    const f = Re < 2300 ? 64 / Re : 0.25 / Math.pow(Math.log10(eps / (3.7 * D) + 5.74 / Math.pow(Re, 0.9)), 2);
    const hd = f * (L / D) * vel * vel / 19.62, hl = K * vel * vel / 19.62, h = hd + hl;
    set('dwV', `${n(vel, 2)} m/s`);
    set('dwRe', `${n(Re, 0)} (${Re < 2300 ? 'laminar' : Re < 4000 ? 'transição' : 'turbulento'})`);
    set('dwF', n(f, 4));
    set('dwH', `${n(h, 2)} m (${n(h * rho * 9.81 / 1000, 1)} kPa)`);
    hint('dwHint', `Na tubulação: ${n(hd, 2)} m (${n(L > 0 ? hd / L * 100 : 0, 2)} m por 100 m); nas peças: ${n(hl, 2)} m. ` +
      (Re >= 2300 && Re < 4000 ? 'Regime de transição: o resultado é incerto. ' : '') + 'Fator de atrito pela equação de Swamee-Jain (aproximação da de Colebrook). Rugosidades de tubos novos; tubos velhos e incrustados perdem mais.', Re >= 2300 && Re < 4000);
  }
  on('calcDarcy', calcDarcy);

  // ---------- 11. Dilatação térmica: ΔL = α × L × ΔT ----------
  function calcDil() {
    const a = parseFloat($('dlMat').value), L = v('dlL'), dT = v('dlTo') - v('dlTi');
    if (!(L > 0)) { ['dlDT', 'dlDL', 'dl10'].forEach(id => set(id, '—')); return; }
    const dL = a * L * Math.abs(dT);
    set('dlDT', `${n(dT, 0)} °C`);
    set('dlDL', `${n(dL, 1)} mm`);
    set('dl10', `${n(a * 10 * Math.abs(dT), 1)} mm`);
    hint('dlHint', dL > 10 ? `Dilatação de ${n(dL, 0)} mm: preveja liras, braços de dilatação ou juntas, com pontos fixos e guias. O comprimento do braço sai da tabela ou fórmula do fabricante do tubo.`
      : 'Dilatação pequena: costuma ser absorvida pelas mudanças de direção do traçado, desde que o tubo não fique preso entre dois pontos fixos.', dL > 10);
  }
  on('calcDil', calcDil);

  // ---------- 12. Reservatório: consumo diário × dias de reservação (NBR 5626) ----------
  const CAIXAS = [500, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000];
  const caixas = L => { if (L <= 0) return '—'; const c = CAIXAS.find(x => x >= L); return c ? `1 de ${n(c, 0)} L` : `${Math.ceil(L / 20000)} de 20.000 L`; };
  function calcRes() {
    const dia = v('rsN') * v('rsC'), tot = dia * v('rsDias'), inf = tot * v('rsInf') / 100, sup = tot - inf, rti = v('rsRti');
    if (!(dia > 0)) { ['rsDia', 'rsTot', 'rsVinf', 'rsVsup'].forEach(id => set(id, '—')); return; }
    set('rsDia', `${n(dia, 0)} L`);
    set('rsTot', `${n(tot, 0)} L`);
    set('rsVinf', `${n(inf, 0)} L · ${caixas(inf)}`);
    set('rsVsup', `${n(sup + rti, 0)} L${rti ? ' (com a reserva de incêndio)' : ''} · ${caixas(sup + rti)}`);
    hint('rsHint', 'Consumos por pessoa são valores usuais de referência da literatura técnica; use dados reais quando houver. A NBR 5626 pede reservação de pelo menos um dia de consumo; na prática usa-se de 1 a 2 dias, com cerca de 60% no inferior e 40% no superior. A reserva de incêndio segue a instrução técnica do Corpo de Bombeiros do estado.');
  }
  on('calcRes', calcRes);
  $('rsTipo').addEventListener('change', () => { $('rsC').value = $('rsTipo').value; calcRes(); });

  // ---------- 13. Vaso de expansão: Vn = e × V / (1 − Pi/Pf), pressões absolutas ----------
  // massa específica da água (kg/m³) por temperatura (°C), para o coeficiente de expansão
  const RHO = [[4, 1000], [10, 999.7], [20, 998.2], [30, 995.7], [40, 992.2], [50, 988.0], [60, 983.2], [70, 977.8], [80, 971.8], [90, 965.3], [95, 961.9]];
  const rho = t => { for (let i = 1; i < RHO.length; i++) if (t <= RHO[i][0]) { const [t0, r0] = RHO[i - 1], [t1, r1] = RHO[i]; return r0 + (r1 - r0) * (t - t0) / (t1 - t0); } return RHO[RHO.length - 1][1]; };
  const VASOS = [2, 5, 8, 12, 18, 24, 35, 50, 60, 80, 100, 150, 200, 300, 500];
  function calcVexp() {
    const V = v('veV'), tf = v('veTf'), tq = v('veTq'), Pi = v('vePi') + 1, Pf = v('vePs') - 0.5 + 1;
    if (!(V > 0 && tq > tf)) { ['veE', 'veVe', 'veVn', 'veCom'].forEach(id => set(id, '—')); hint('veHint', 'Informe o volume e uma temperatura quente maior que a fria.', true); return; }
    if (Pf <= Pi) { ['veVn', 'veCom'].forEach(id => set(id, '—')); hint('veHint', 'A válvula de segurança precisa abrir acima da pressão da rede (com folga de 0,5 bar). Se a rede tem pressão alta, use válvula redutora de pressão antes do aquecedor.', true); return; }
    const e = rho(tf) / rho(tq) - 1, Ve = e * V, Vn = Ve / (1 - Pi / Pf);
    set('veE', `${n(e * 100, 2)}%`);
    set('veVe', `${n(Ve, 1)} L`);
    set('veVn', `${n(Vn, 1)} L`);
    set('veCom', `${n(VASOS.find(x => x >= Vn) || Math.ceil(Vn), 0)} L`);
    hint('veHint', `Pré-carga do vaso igual à pressão da rede (${n(Pi - 1, 1)} bar), ajustada com o vaso vazio. Pressões em valor absoluto (+1 bar) e pressão final 0,5 bar abaixo do ajuste da válvula de segurança, como recomendam os fabricantes. Use vaso próprio para água potável (membrana atóxica).`);
  }
  on('calcVexp', calcVexp);

  // ---------- 14. Água de chuva: V = P × A × C × η; reservatório pelo método prático alemão (6% do menor) ----------
  function calcChuva() {
    const A = v('chA'), P = v('chP'), C = parseFloat($('chC').value), eta = v('chEta'), dem = v('chDem');
    if (!(A > 0 && P > 0)) { ['chVano', 'chVmes', 'chAtend', 'chRes'].forEach(id => set(id, '—')); return; }
    const ano = P * A * C * eta / 1000, consAno = dem * 365 / 1000, res = 0.06 * Math.min(ano, consAno || ano);
    set('chVano', `${n(ano, 1)} m³ (${n(ano * 1000, 0)} L)`);
    set('chVmes', `${n(ano / 12, 1)} m³`);
    set('chAtend', consAno > 0 ? `${n(Math.min(100, ano / consAno * 100), 0)}% do consumo anual` : '—');
    set('chRes', `${n(res, 1)} m³ (${n(res * 1000, 0)} L)`);
    hint('chHint', 'Volume aproveitável = chuva × área × coeficiente de escoamento × eficiência. O reservatório pelo método prático alemão da NBR 15527 é 6% do menor valor entre a água aproveitável e o consumo do ano. Água de chuva só para usos não potáveis, com rede separada e identificada. A NBR 15527 também traz métodos com dados de chuva mensais (Rippl e simulação), mais precisos.');
  }
  on('calcChuva', calcChuva);

  // ---------- 15. Tanque séptico: V = 1000 + N × (C × T + K × Lf) (método da NBR 7229, cancelada em 2024 e substituída pela NBR 17076) ----------
  const DETENCAO = [[1500, 1.00, 24], [3000, 0.92, 22], [4500, 0.83, 20], [6000, 0.75, 18], [7500, 0.67, 16], [9000, 0.58, 14], [Infinity, 0.50, 12]];
  const KLODO = [[94, 65, 57], [134, 105, 97], [174, 145, 137], [214, 185, 177], [254, 225, 217]];   // intervalo 1 a 5 anos × temperatura
  function calcFossa() {
    const [C, Lf] = $('fsTipo').value.split('|').map(Number), N = v('fsN');
    if (!(N > 0)) { ['fsCd', 'fsTd', 'fsV', 'fsH'].forEach(id => set(id, '—')); return; }
    const cd = N * C, [, T, horas] = DETENCAO.find(x => cd <= x[0]), K = KLODO[+$('fsInt').value][+$('fsT').value];
    const V = 1000 + N * (C * T + K * Lf), m3 = V / 1000;
    const [hmin, hmax] = m3 <= 6 ? [1.2, 2.2] : m3 <= 10 ? [1.5, 2.5] : [1.8, 2.8];
    set('fsCd', `${n(cd, 0)} L/dia`);
    set('fsTd', `${n(T, 2)} dia (${horas} h)`);
    set('fsV', `${n(V, 0)} L (${n(m3, 2)} m³)`);
    set('fsH', `${n(hmin, 2)} a ${n(hmax, 2)} m`);
    const larg = Math.max(0.8, Math.sqrt(m3 / hmin / 2)), comp = m3 / hmin / larg;
    hint('fsHint', `Taxa de acumulação de lodo K = ${K} dias. Tanque retangular com profundidade útil de ${n(hmin, 2)} m: cerca de ${n(larg, 2)} m de largura por ${n(comp, 2)} m de comprimento (relação comprimento/largura entre 2 e 4, largura mínima de 0,80 m). Distâncias mínimas: 1,5 m de construções e divisas, 3 m de árvores e da rede de água e 15 m de poços e cursos d'água. O efluente segue para filtro anaeróbio, sumidouro ou vala de infiltração (NBR 17076).`);
  }
  on('calcFossa', calcFossa);

  // ---------- 16. Espessura de parede: t = P·D / 2(S·E·W + P·Y) (ASME B31.3, Y = 0,4, W = 1) ----------
  // espessuras de parede Sch 40 e Sch 80 (ASME B36.10) por diâmetro externo
  const SCH = { 21.3: [2.77, 3.73], 26.7: [2.87, 3.91], 33.4: [3.38, 4.55], 42.2: [3.56, 4.85], 48.3: [3.68, 5.08], 60.3: [3.91, 5.54], 73: [5.16, 7.01],
    88.9: [5.49, 7.62], 114.3: [6.02, 8.56], 168.3: [7.11, 10.97], 219.1: [8.18, 12.70], 273: [9.27, 15.09], 323.8: [10.31, 17.48] };
  // espessuras das classes leve e média da NBR 5580 (tubo com costura), pelo mesmo diâmetro nominal; 0 = não há na classe
  const N5580 = { 21.3: [2.25, 2.65], 26.7: [2.25, 2.65], 33.4: [2.65, 3.35], 42.2: [2.65, 3.35], 48.3: [3, 3.35], 60.3: [3, 3.75], 73: [3.35, 3.75],
    88.9: [3.35, 4], 114.3: [3.75, 4.5], 168.3: [0, 5] };
  function calcEsp() {
    const D = parseFloat($('epNps').value), P = v('epP') / 10, S = v('epS'), E = parseFloat($('epE').value), c = v('epC'), tol = v('epTol') / 100;
    if (!(P > 0 && S > 0)) { ['epT', 'epTm', 'epTn', 'epSch', 'epNbr'].forEach(id => set(id, '—')); return; }
    const t = P * D / (2 * (S * E + P * 0.4)), tm = t + c, tn = tm / (1 - tol), [s40, s80] = SCH[D];
    set('epT', `${n(t, 2)} mm`);
    set('epTm', `${n(tm, 2)} mm`);
    set('epTn', `${n(tn, 2)} mm`);
    set('epSch', tn <= s40 ? `Sch 40 (${n(s40, 2)} mm)` : tn <= s80 ? `Sch 80 (${n(s80, 2)} mm)` : `acima do Sch 80 (${n(s80, 2)} mm)`);
    const [cl, cm] = N5580[D] || [0, 0];
    set('epNbr', !cm ? 'não há neste diâmetro' : cl && tn <= cl ? `classe leve (${n(cl, 2)} mm)` : tn <= cm ? `classe média (${n(cm, 2)} mm)` : `acima da classe média (${n(cm, 2)} mm)`);
    hint('epHint', 'A tensão admissível S depende do material e da temperatura de projeto: confira na Tabela A-1 da ASME B31.3 (aço-carbono A106 Gr. B e A53 Gr. B ficam em torno de 138 MPa até cerca de 200 °C). Fórmula para t < D/6; acima disso, ou com cargas externas, vácuo e flexão, o cálculo é mais completo. Verificação de apoio, não substitui o projeto.', tn > s80);
  }
  on('calcEsp', calcEsp);

  // ---------- 17. Água fria trecho a trecho: pressão em cada trecho até o ponto mais desfavorável ----------
  // Q = 0,3 √ΣP e perda por Fair-Whipple-Hsiao (dimPipes e dimJ do script.js, as mesmas da calculadora de água fria)
  if ($('calcTrechos') && typeof dimPipes !== 'undefined') {
    const TR_INI = [['Barrilete', 20, 3, 8, 4, 0], ['Coluna', 12, 2, 9, 3, 6], ['Ramal', 2.4, 1, 6, 4, 0], ['Sub-ramal do chuveiro', 0.4, 0, 2, 2, -1.8]];
    const trBody = $('trRows');
    const opcoes = (mat, sel) => dimPipes[mat].map(([nome], i) => `<option value="${i}"${i === sel ? ' selected' : ''}>${nome}</option>`).join('');
    const linha = ([nome, sp, d, L, Le, h], mat) => `<tr>
        <td><input type="text" value="${nome}" aria-label="Nome do trecho"></td>
        <td><input type="number" value="${sp}" min="0" step="0.1" aria-label="Soma dos pesos"></td>
        <td><select aria-label="Diâmetro">${opcoes(mat, d)}</select></td>
        <td><input type="number" value="${L}" min="0" step="0.1" aria-label="Comprimento real (m)"></td>
        <td><input type="number" value="${Le}" min="0" step="0.1" aria-label="Comprimento equivalente das conexões (m)"></td>
        <td><input type="number" value="${h}" step="0.1" aria-label="Desnível (m), positivo quando desce"></td>
        <td class="tr__q">—</td><td class="tr__v">—</td><td class="tr__hf">—</td><td class="tr__p">—</td></tr>`;
    // a quantidade de trechos fica num campo (trN), para o link com os valores reconstruir a tabela antes de preencher
    const monta = qtd => {
      const mat = $('trMat').value, atuais = [...trBody.rows].map(r => [...r.querySelectorAll('input, select')].map(el => el.value));
      const dados = Array.from({ length: qtd }, (_, i) => atuais[i] ? [atuais[i][0], atuais[i][1], Math.min(+atuais[i][2], dimPipes[mat].length - 1), atuais[i][3], atuais[i][4], atuais[i][5]] : (TR_INI[i] || [`Trecho ${i + 1}`, 1, 1, 5, 2, 0]));
      trBody.innerHTML = dados.map(d => linha(d, mat)).join('');
    };
    function calcTrechos() {
      const mat = $('trMat').value, qtd = Math.max(1, Math.min(15, Math.round(v('trN')) || 1));
      if (trBody.rows.length !== qtd) monta(qtd);
      let p = v('trP0'), estatica = v('trP0'), perda = 0, vmax = 0, pior = null;
      [...trBody.rows].forEach(r => {
        const [nomeEl, spEl, dEl, lEl, leEl, hEl] = r.querySelectorAll('input, select');
        const sp = parseFloat(spEl.value) || 0, [, D] = dimPipes[mat][+dEl.value] || dimPipes[mat][0];
        const L = (parseFloat(lEl.value) || 0) + (parseFloat(leEl.value) || 0), h = parseFloat(hEl.value) || 0;
        const Q = 0.3 * Math.sqrt(sp), vel = 4 * Q / 1000 / (Math.PI * Math.pow(D / 1000, 2));
        const hf = sp > 0 ? dimJ(mat, Q, D) / 9.80665 * L : 0;
        p += h - hf; estatica += h; perda += hf;
        if (vel > vmax) vmax = vel;
        if (!pior || p < pior[1]) pior = [nomeEl.value, p];
        r.querySelector('.tr__q').textContent = n(Q, 2);
        r.querySelector('.tr__v').textContent = n(vel, 2);
        r.querySelector('.tr__v').classList.toggle('warn', vel > 3);
        r.querySelector('.tr__hf').textContent = n(hf, 2);
        r.querySelector('.tr__p').textContent = n(p, 2);
        r.querySelector('.tr__p').classList.toggle('warn', p < v('trPmin'));
      });
      set('trPfim', `${n(p, 2)} mca (${n(p * 9.80665, 1)} kPa)`);
      set('trPerda', `${n(perda, 2)} mca`);
      set('trVmax', `${n(vmax, 2)} m/s`);
      const avisos = [];
      if (pior[1] < v('trPmin')) avisos.push(`A pressão fica abaixo do mínimo de ${n(v('trPmin'), 1)} mca no trecho "${pior[0]}": aumente o diâmetro dos trechos com mais perda, eleve o reservatório ou preveja pressurização.`);
      if (vmax > 3) avisos.push('Há trecho com velocidade acima de 3 m/s, o limite da NBR 5626: aumente o diâmetro.');
      if (estatica > 40) avisos.push(`A pressão estática chega a ${n(estatica, 1)} mca, acima de 40 mca (400 kPa): preveja válvula redutora de pressão.`);
      hint('trHint', avisos.length ? avisos.join(' ') : 'Pressão acima do mínimo em todos os trechos, velocidade dentro de 3 m/s e pressão estática abaixo de 40 mca.', avisos.length > 0);
    }
    $('trMat').addEventListener('change', () => { monta(trBody.rows.length); calcTrechos(); });
    $('trMais').addEventListener('click', () => { $('trN').value = Math.min(15, v('trN') + 1); calcTrechos(); });
    $('trMenos').addEventListener('click', () => { $('trN').value = Math.max(1, v('trN') - 1); calcTrechos(); });
    monta(v('trN'));
    on('calcTrechos', calcTrechos);
  }

  // perda de carga por Hazen-Williams em metros: Q em L/s, D em mm, L em m
  const hwPerda = (Q, D, C, L) => Q > 0 && D > 0 && C > 0 ? 10.67 * Math.pow(Q / 1000, 1.852) / (Math.pow(C, 1.852) * Math.pow(D / 1000, 4.87)) * L : 0;

  // ---------- 18. Sprinklers: bicos na área de operação, Q = K √P no bico e vazão total ----------
  if ($('calcSpk')) {
    function calcSpk() {
      const dens = v('spDens'), area = v('spArea'), abico = v('spAbico'), K = v('spK'), Pmin = v('spPmin'), reserva = v('spRes');
      if (!(dens > 0 && area > 0 && abico > 0 && K > 0)) { ['spN', 'spQb', 'spPb', 'spQt'].forEach(id => set(id, '—')); return; }
      const nb = Math.ceil(area / abico);                       // bicos que abrem na área de operação
      const qDens = dens * abico;                               // L/min por bico para atender a densidade
      const pDens = Math.pow(qDens / K, 2);                     // bar, de Q = K √P
      const pb = Math.max(pDens, Pmin), qb = K * Math.sqrt(pb);
      const qt = nb * qb + reserva;
      set('spN', `${nb} bicos`);
      set('spQb', `${n(qb, 1)} L/min`);
      set('spPb', `${n(pb, 2)} bar (${n(pb * 10.197, 1)} mca)`);
      set('spQt', `${n(qt, 0)} L/min (${n(qt * 0.06, 1)} m³/h)`);
      hint('spHint', `${pDens < Pmin ? `A densidade pediria só ${n(pDens, 2)} bar: vale a pressão mínima informada. ` : ''}A vazão total supõe todos os bicos da área na vazão do bico mais desfavorável e soma ${n(reserva, 0)} L/min de hidrantes e mangotinhos. Os bicos mais próximos da bomba recebem mais pressão e mais vazão: o cálculo hidráulico completo, bico a bico, é que define a vazão e a pressão da bomba. Densidade, área de operação e área máxima por bico vêm da classe de risco da NBR 10897 ou da Instrução Técnica do estado.`, pDens < Pmin);
    }
    on('calcSpk', calcSpk);
  }

  // ---------- 19. Hidrante mais desfavorável: esguicho + mangueira + tubulação até a bomba ----------
  if ($('calcHid')) {
    function calcHid() {
      const qe = v('hiQ') / 60, pe = v('hiP'), nh = Math.max(1, Math.round(v('hiN')));     // L/s por hidrante, mca no esguicho
      const hm = hwPerda(qe, v('hiDm'), v('hiCm'), v('hiLm'));                                  // mangueira (um hidrante)
      const qt = qe * nh, ht = hwPerda(qt, v('hiDt'), v('hiCt'), v('hiLt') + v('hiLe'));       // tubulação com a vazão somada
      const H = pe + hm + ht + v('hiZ');
      if (!(qe > 0)) { ['hiHm', 'hiHt', 'hiH', 'hiQt'].forEach(id => set(id, '—')); return; }
      const vt = 4 * qt / 1000 / (Math.PI * Math.pow(v('hiDt') / 1000, 2));
      set('hiHm', `${n(hm, 2)} mca`);
      set('hiHt', `${n(ht, 2)} mca (v = ${n(vt, 2)} m/s)`);
      set('hiH', `${n(H, 1)} mca (${n(H * 9.80665, 0)} kPa)`);
      set('hiQt', `${n(qt * 60, 0)} L/min (${n(qt * 3.6, 1)} m³/h)`);
      hint('hiHint', `${vt > 5 ? 'Velocidade alta na tubulação: aumente o diâmetro. ' : ''}A bomba precisa entregar pelo menos ${n(qt * 3.6, 1)} m³/h com ${n(H, 1)} mca, somando a pressão no esguicho, a perda na mangueira e na tubulação e o desnível. Vazão e pressão no esguicho, quantidade de hidrantes simultâneos e tipo de mangueira vêm da NBR 13714 e da Instrução Técnica do Corpo de Bombeiros do estado.`, vt > 5);
    }
    on('calcHid', calcHid);
  }

  // ---------- 20. Curva da bomba × curva do sistema: ponto de operação ----------
  if ($('calcPto')) {
    function calcPto() {
      // curva da bomba por três pontos (Q em m³/h, H em mca): H = a + b Q + c Q²
      const P = [[0, v('ptH0')], [v('ptQ1'), v('ptH1')], [v('ptQ2'), v('ptH2')]];
      const [[x0, y0], [x1, y1], [x2, y2]] = P;
      const den = (x0 - x1) * (x0 - x2) * (x1 - x2);
      const svg = $('ptSvg');
      if (!(x1 > 0 && x2 > x1 && y0 > 0) || !den) { ['ptQ', 'ptH', 'ptHs'].forEach(id => set(id, '—')); svg.innerHTML = ''; hint('ptHint', 'Informe a altura com vazão zero e dois pontos da curva do fabricante, com Q2 maior que Q1.', true); return; }
      const c = (x2 * (y1 - y0) + x1 * (y0 - y2) + x0 * (y2 - y1)) / den;
      const b = (x2 * x2 * (y0 - y1) + x1 * x1 * (y2 - y0) + x0 * x0 * (y1 - y2)) / den;
      const a = (x1 * x2 * (x1 - x2) * y0 + x2 * x0 * (x2 - x0) * y1 + x0 * x1 * (x0 - x1) * y2) / den;
      const bomba = q => a + b * q + c * q * q;
      // curva do sistema: desnível + perda por Hazen-Williams no comprimento total
      const Hg = v('ptHg'), sistema = q => Hg + hwPerda(q / 3.6, v('ptD'), v('ptC'), v('ptL'));
      // ponto de operação: bisseção onde bomba(q) = sistema(q)
      let lo = 0, hi = x2 * 2, ok = bomba(lo) > sistema(lo);
      for (let i = 0; i < 80 && ok; i++) { const m = (lo + hi) / 2; if (bomba(m) > sistema(m)) lo = m; else hi = m; }
      const qop = (lo + hi) / 2, hop = sistema(qop);
      const cruza = ok && bomba(hi) <= sistema(hi) + 0.01;
      set('ptQ', cruza ? `${n(qop, 1)} m³/h (${n(qop / 3.6, 2)} L/s)` : '—');
      set('ptH', cruza ? `${n(hop, 1)} mca` : '—');
      set('ptHs', `${n(Hg, 1)} mca`);
      // gráfico simples em SVG
      const W = 320, H = 180, qmax = x2 * 1.4, hmax = Math.max(y0, sistema(qmax)) * 1.1;
      const X = q => 34 + q / qmax * (W - 44), Y = h => H - 24 - Math.max(0, h) / hmax * (H - 34);
      const curva = f => Array.from({ length: 41 }, (_, i) => { const q = qmax * i / 40; return `${X(q).toFixed(1)},${Y(f(q)).toFixed(1)}`; }).join(' ');
      svg.innerHTML = `<line x1="34" y1="${H - 24}" x2="${W - 6}" y2="${H - 24}" class="pt__eixo"/><line x1="34" y1="8" x2="34" y2="${H - 24}" class="pt__eixo"/>
        <text x="${W - 6}" y="${H - 8}" text-anchor="end" class="pt__txt">Q (m³/h)</text><text x="38" y="16" class="pt__txt">H (mca)</text>
        <polyline points="${curva(bomba)}" class="pt__bomba"/><polyline points="${curva(sistema)}" class="pt__sist"/>
        ${cruza ? `<circle cx="${X(qop).toFixed(1)}" cy="${Y(hop).toFixed(1)}" r="5" class="pt__op"/><text x="${(X(qop) + 8).toFixed(1)}" y="${(Y(hop) - 8).toFixed(1)}" class="pt__txt">${n(qop, 1)} m³/h · ${n(hop, 1)} mca</text>` : ''}`;
      hint('ptHint', cruza ? `A bomba trabalha onde as curvas se cruzam. Confira no catálogo se esse ponto fica perto do melhor rendimento e se o NPSH disponível supera o requerido. Curva da bomba ajustada por uma parábola pelos três pontos informados; perda do sistema por Hazen-Williams no comprimento total (real + equivalente).`
        : 'As curvas não se cruzam na faixa da bomba: o sistema pede mais altura do que a bomba entrega. Escolha outra bomba ou reduza a perda (diâmetro maior).', !cruza);
    }
    on('calcPto', calcPto);
  }
})();
