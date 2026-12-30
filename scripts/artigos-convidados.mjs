// Artigos técnicos de autores convidados, publicados no próprio portal (/artigos/<slug>).
// Cada artigo passa pela revisão da Equipe Técnica PipeSystem (Política Editorial, item 1):
// as correções feitas entram na nota do editor, e links comerciais no meio do texto são retirados.
const sec = (titulo, html) => `      <h2 class="page__h">${titulo}</h2>\n      ${html}`;
const ul = itens => `<ul class="inst__list">${itens.map(i => `<li>${i}</li>`).join('')}</ul>`;
const ol = itens => `<ol class="inst__list">${itens.map(i => `<li>${i}</li>`).join('')}</ol>`;

export const ARTIGOS_CONVIDADOS = [
  {
    slug: 'integridade-flanges-en-10204',
    tema: 'Flanges e certificados',
    titulo: 'Integridade de flanges industriais: certificados EN 10204 3.1 x 3.2 e prevenção de vazamentos',
    title: 'Flanges: certificados EN 10204 3.1 x 3.2 e vazamentos | PipeSystem',
    description: 'Diferença entre os certificados EN 10204 3.1 e 3.2, cinco sinais de alerta no certificado do material (MTC), PMI por XRF x OES e aperto controlado conforme ASME PCC-1.',
    autor: 'Equipe de Engenharia FlangeHub (Hebei Shengtian Pipe Fittings Group Co., Ltd.)',
    autorCurto: 'Equipe de Engenharia FlangeHub',
    autorUrl: 'https://flangehub.com/pt/',
    data: '2026-12-30',
    dataBR: '30 de dezembro de 2026',
    resumo: 'O que muda entre os certificados EN 10204 3.1 e 3.2, cinco sinais de alerta no certificado do material no recebimento, PMI por XRF x OES e aperto em estrela conforme ASME PCC-1.',
    palavras: ['flange', 'flanges', 'EN 10204', 'certificado 3.1', 'certificado 3.2', 'MTC', 'ASTM A105', 'ASTM A350 LF2', 'ASME B16.5', 'EN 1092-1', 'NACE MR0175', 'PMI', 'ASME PCC-1', 'torque', 'junta flangeada', 'RTJ'],
    corpo: [
      `<p class="sheet__desc page__lead">Em estações de bombeamento, plantas químicas, refinarias e plataformas offshore, a confiabilidade das juntas flangeadas determina a segurança da operação, o controle de perdas e a prevenção de emissões fugitivas.</p>`,
      `<p>Diferente de bombas e válvulas de controle, que passam por testes funcionais em bancada antes da entrega, um flange de aço forjado parece um componente simples na inspeção visual. A resistência real dele sob pressão cíclica e choque térmico, porém, depende de fatores que não se veem a olho nu: o fluxo de grãos do forjamento, o tratamento térmico e a composição química da corrida.</p>`,
      sec('1. EN 10204 tipo 3.1 x tipo 3.2: qual a diferença na prática?', `<p>A norma europeia EN 10204 classifica os documentos de inspeção de produtos metálicos em dois grupos: inspeção não específica (tipos 2.1 e 2.2) e inspeção específica (tipos 3.1 e 3.2). Só os tipos 3.1 e 3.2 trazem resultados de ensaios feitos no próprio lote fornecido. Para flanges ASME B16.5 e EN 1092-1 submetidos a pressão:</p>
      ${ul([
        '<b>Tipo 3.1:</b> emitido pelo representante de inspeção autorizado do fabricante, independente do departamento de produção, com a análise química e os ensaios mecânicos da corrida entregue (de preferência feitos em laboratório acreditado ISO/IEC 17025). É o padrão usual em linhas industriais de água, utilidades, química e refino.',
        '<b>Tipo 3.2:</b> além do inspetor do fabricante, exige a validação de um inspetor independente indicado pelo comprador ou pelas regras oficiais, como uma sociedade classificadora (DNV, ABS, BV, Lloyd\'s) ou um organismo de inspeção (TÜV), que acompanha a retirada das amostras, a rastreabilidade e os ensaios. Costuma ser exigido pela especificação do projeto em instalações offshore e FPSO, em serviço ácido (NACE MR0175 / ISO 15156, com dureza máxima de 22 HRC para aço carbono) e nas classes de pressão mais altas (900 a 2500).',
      ])}`),
      sec('2. Cinco sinais de alerta no certificado do material (MTC) no recebimento', `<p>Mesmo quando o lote chega com um PDF identificado como "EN 10204 3.1", equipes experientes de controle de qualidade conferem cinco pontos antes de liberar a montagem:</p>
      ${ol([
        '<b>Falta de tratamento térmico em ASTM A105:</b> a norma exige tratamento térmico (normalização, recozimento, ou têmpera e revenimento) em flanges acima da Classe 300. Um certificado com "as forged" (sem tratamento) num flange Classe 600 é sinal de risco de fratura frágil.',
        '<b>Número de corrida divergente:</b> o número de corrida (heat number) gravado no flange deve ser exatamente o mesmo registrado no certificado, sem rasuras.',
        '<b>Composição química idêntica em corridas diferentes:</b> corridas reais têm pequenas variações de C, Mn, Si, P e S. Valores iguais até a terceira casa decimal em corridas distintas podem indicar certificado copiado de outro lote.',
        '<b>Falta do ensaio de impacto Charpy:</b> flanges ASTM A350 LF2 Classe 1, para baixa temperatura, exigem ensaio Charpy a -46 °C, com mínimo de 20 J na média e 16 J em cada corpo de prova.',
        '<b>Acabamento errado da face de vedação:</b> pela ASME B16.5, a face com ressalto (RF) leva acabamento ranhurado de 125 a 250 µin Ra (3,2 a 6,3 µm), adequado a juntas espiraladas; a face para anel (RTJ) exige no máximo 63 µin Ra (1,6 µm) e um anel metálico mais macio que o flange. Vale também para flanges de válvulas industriais (API 6D).',
      ])}`),
      sec('3. PMI (XRF x OES) e aperto controlado (ASME PCC-1)', `<p>No recebimento de aços inoxidáveis (F304L, F316L), aços-liga e duplex (F51), a identificação positiva do material (PMI) em 100% das peças é essencial. Os analisadores portáteis por fluorescência de raios X (XRF) não medem o carbono: para diferenciar o 316L (máximo de 0,03% de C) do 316, ou conferir o aço carbono, usa-se a espectrometria de emissão óptica (OES).</p>
      <p>Na montagem, nunca use os estojos para forçar o alinhamento de tubulações desalinhadas, principalmente ao ligar flanges ASME B16.5 a flanges EN 1092-1, cujos círculos de furação não coincidem. Lubrifique roscas e faces das porcas com o lubrificante especificado e faça o aperto em estrela em passes progressivos (por exemplo, 30%, 60% e 100% do torque final), seguidos de passes circulares de confirmação até que as porcas não girem mais, conforme a ASME PCC-1.</p>`),
    ],
    notaEditor: `<p><b>Nota do editor.</b> Artigo enviado pela equipe de engenharia da FlangeHub e revisado pela Equipe Técnica PipeSystem antes da publicação, conforme a nossa <a href="/politica-editorial">Política Editorial</a>. Na revisão, corrigimos o valor individual do ensaio Charpy da ASTM A350 LF2 Classe 1 (16 J), ajustamos a definição do certificado 3.1 (o inspetor é independente da produção, não do fabricante), atribuímos à ASME B16.5 os acabamentos das faces de vedação, deixamos claro que a exigência do certificado 3.2 vem da especificação do projeto e retiramos links comerciais do meio do texto. O PipeSystem não tem vínculo comercial com o autor. O conteúdo é orientativo e não substitui a leitura das normas citadas nem o projeto feito por profissional habilitado.</p>`,
  },
];

export function artigosConvidadosPages() {
  return ARTIGOS_CONVIDADOS.map(a => {
    const url = `/artigos/${a.slug}`;
    const body = `      <div class="sheet__head"><div><p class="eyebrow">Artigo técnico · ${a.tema}</p><h1 id="sheetTitle" class="page__title">${a.titulo}</h1>
      <p class="art__meta">Por <span class="notranslate" translate="no">${a.autor}</span> · publicado em ${a.dataBR}</p></div></div>
${a.corpo.join('\n')}
      <h2 class="page__h">Sobre o autor</h2>
      <p>${a.autor}, fabricante de flanges forjados, conexões para solda e válvulas industriais. Site: <a href="${a.autorUrl}" target="_blank" rel="noopener nofollow">${a.autorUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a>.</p>
      <div class="inst__date">${a.notaEditor}</div>
      <p><a href="/artigos#artList">← Todos os artigos técnicos</a> · <a href="/artigos#artigo-envio">Envie o seu artigo</a></p>`;
    const ld = [{ '@type': 'TechArticle', '@id': `https://www.pipesystem.com.br${url}#artigo`, headline: a.titulo, description: a.description,
      inLanguage: 'pt-BR', datePublished: a.data, keywords: a.palavras.join(', '),
      author: { '@type': 'Organization', name: a.autor, url: a.autorUrl },
      publisher: { '@id': 'https://www.pipesystem.com.br/#organizacao' },
      mainEntityOfPage: `https://www.pipesystem.com.br${url}` }];
    return { url, title: a.title, description: a.description, body, ld, keywords: a.palavras.join(', '), h1: a.titulo };
  });
}
