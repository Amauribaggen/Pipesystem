// Baixa da API pública do Comex Stat (MDIC) as importações e as exportações dos NCMs das fichas (scripts/comex-ncm.mjs)
// e grava site/importacoes-dados.json e site/exportacoes-dados.json (Radar de Importações e Exportações, /importacoes,
// também usados pelas fichas e pelo Pro), mais site/importacoes-anos.json e site/exportacoes-anos.json (países, estados,
// portos e vias de cada ano, para o seletor de período do radar).
// Atualizar todo mês (o MDIC publica no início do mês seguinte):  node scripts/comex.mjs
// Só um dos fluxos:  node scripts/comex.mjs import   |   node scripts/comex.mjs export
import { writeFileSync } from 'node:fs';
import { COMEX_NCM as NCM_FICHAS } from './comex-ncm.mjs';

// Radar de uma NCM só (página privada em site/docs/i-…): RADAR_NCM=72072000 RADAR_SAIDA=site/docs/i-xxxx node scripts/comex.mjs
const NCM_UNICO = process.env.RADAR_NCM, SAIDA = process.env.RADAR_SAIDA || 'site';
const COMEX_NCM = NCM_UNICO ? { ['mat-ncm-' + NCM_UNICO]: { ncm: [NCM_UNICO] } } : NCM_FICHAS;

const API = 'https://api-comexstat.mdic.gov.br';
const ANO_INICIAL = 2022;
const espera = ms => new Promise(r => setTimeout(r, ms));

async function consulta(corpo, tentativa = 1) {
  const r = await fetch(`${API}/general?language=pt`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  if (!r.ok) {
    if (tentativa < 5) { await espera(3000 * tentativa); return consulta(corpo, tentativa + 1); }
    throw new Error(`Comex Stat respondeu ${r.status}`);
  }
  const j = await r.json();
  await espera(800);   // educação com a API pública
  return j.data.list;
}

const ncms = [...new Set(Object.values(COMEX_NCM).flatMap(m => m.ncm))].sort();
const lotes = []; for (let i = 0; i < ncms.length; i += 30) lotes.push(ncms.slice(i, i + 30));
const filtro = lote => [{ filter: 'ncm', values: lote }];
const ym = (a, m) => `${a}-${String(m).padStart(2, '0')}`;

const att = (await (await fetch(`${API}/general/dates/updated`)).json()).data;
const anoF = +att.year, mesF = +att.monthNumber;
console.log(`Comex Stat atualizado em ${att.updated}, dados até ${ym(anoF, mesF)}. ${ncms.length} NCMs.`);

// Nome do local de despacho sem o código: "0817800 - PORTO DE SANTOS" -> "Porto de Santos"
const titulo = s => s.toLowerCase().replace(/(^|[\s(/-])([a-zà-ú])/g, (m, p, c) => p + c.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E)\b/g, w => w.toLowerCase());
const limpaUrf = n => titulo(n.replace(/^\d+\s*-\s*/, '').replace(/^(IRF|ALF|DRF)\s*-\s*/, '$1 ')).replace(/^(Irf|Alf|Drf)\b/, s => s.toUpperCase());
const VIAS = { MARITIMA: 'Marítima', AEREA: 'Aérea', RODOVIARIA: 'Rodoviária', FERROVIARIA: 'Ferroviária', FLUVIAL: 'Fluvial', LACUSTRE: 'Lacustre', POSTAL: 'Postal' };

async function baixa(flow) {
  const IMP = flow === 'import', arquivo = IMP ? `${SAIDA}/importacoes-dados.json` : `${SAIDA}/exportacoes-dados.json`;
  const metricas = IMP ? ['metricFOB', 'metricKG', 'metricCIF'] : ['metricFOB', 'metricKG'];
  console.log(`== ${IMP ? 'Importações' : 'Exportações'}`);

  // Série mensal (FOB, kg e, na importação, CIF) de cada NCM desde ANO_INICIAL
  const desc = {}, serie = {};
  for (let ano = ANO_INICIAL; ano <= anoF; ano++) {
    for (const lote of lotes) {
      const l = await consulta({ flow, monthDetail: true, period: { from: ym(ano, 1), to: ym(ano, ano === anoF ? mesF : 12) },
        filters: filtro(lote), details: ['ncm'], metrics: metricas });
      for (const x of l) { desc[x.coNcm] = x.ncm; (serie[x.coNcm] ||= []).push(IMP ? [ym(x.year, +x.monthNumber), +x.metricFOB, +x.metricKG, +x.metricCIF] : [ym(x.year, +x.monthNumber), +x.metricFOB, +x.metricKG]); }
    }
    console.log(`  série ${ano} ok`);
  }
  for (const k in serie) serie[k].sort((a, b) => a[0].localeCompare(b[0]));

  // Quebras por país (origem ou destino), estado da empresa, local de despacho (URF) e via de transporte, num período.
  // A API só agrega dentro de um mesmo ano: com a janela atravessando o ano, soma as partes.
  const quebrasDe = async (periodos, rotulo) => {
    const q = {};
    for (const [campo, chave] of [['country', 'pais'], ['state', 'uf'], ['urf', 'urf'], ['via', 'via']]) {
      const acc = {};
      for (const [from, to] of periodos) for (const lote of lotes) {
        const l = await consulta({ flow, monthDetail: false, period: { from, to }, filters: filtro(lote), details: ['ncm', campo], metrics: ['metricFOB', 'metricKG'] });
        for (const x of l) { const n = x[campo]; const a = ((acc[x.coNcm] ||= {})[n] ||= [0, 0]); a[0] += +x.metricFOB; a[1] += +x.metricKG; }
      }
      q[chave] = Object.fromEntries(Object.entries(acc).map(([k, v]) => [k, Object.entries(v).map(([n, [f, kg]]) => [n, f, kg]).filter(r => r[1] > 0).sort((a, b) => b[1] - a[1])]));
    }
    for (const k in q.urf) q.urf[k] = q.urf[k].map(([n, f, kg]) => [limpaUrf(n), f, kg]);
    for (const k in q.via) q.via[k] = q.via[k].filter(([n]) => !/FICTA/i.test(n)).map(([n, f, kg]) => [VIAS[n] || titulo(n), f, kg]);
    console.log(`  quebras ${rotulo} ok`);
    return q;
  };

  // Últimos 12 meses: o padrão do radar, das fichas e do Pro
  const ini = mesF === 12 ? [anoF, 1] : [anoF - 1, mesF + 1];
  const periodos = ini[0] === anoF ? [[ym(anoF, 1), ym(anoF, 12)]] : [[ym(ini[0], ini[1]), ym(ini[0], 12)], [ym(anoF, 1), ym(anoF, mesF)]];
  const quebras = await quebrasDe(periodos, '12 meses');

  const dados = {
    fonte: 'Comex Stat (MDIC), API pública',
    atualizado: att.updated, ultimoMes: ym(anoF, mesF), janela: periodos.map(p => p.join('/')),
    materiais: COMEX_NCM, ncm: desc, serie, ...quebras,
  };
  writeFileSync(arquivo, JSON.stringify(dados));
  const sem = ncms.filter(n => !serie[n]);
  console.log(`Gravado ${arquivo}${sem.length ? ` · sem ${IMP ? 'importação' : 'exportação'} no período: ${sem.join(', ')}` : ''}`);

  // Cada ano desde ANO_INICIAL (o corrente, de janeiro até o último mês publicado): o seletor de período do radar
  // carrega este arquivo só quando o usuário escolhe um ano, para a página abrir leve.
  const anos = {};
  for (let ano = ANO_INICIAL; ano <= anoF; ano++) anos[ano] = await quebrasDe([[ym(ano, 1), ym(ano, ano === anoF ? mesF : 12)]], String(ano));
  const arqAnos = arquivo.replace('-dados.json', '-anos.json');
  writeFileSync(arqAnos, JSON.stringify({ ultimoMes: ym(anoF, mesF), anos }));
  console.log(`Gravado ${arqAnos}`);
}

const so = process.argv[2];
for (const flow of ['import', 'export']) if (!so || so === flow) await baixa(flow);
