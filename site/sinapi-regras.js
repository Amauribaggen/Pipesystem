// Dimensionamento Inteligente: de qual insumo SINAPI sai o preço de cada material da lista.
// Cada regra: [expressão regular sobre o nome do material, especificação]. Vale a primeira que casar.
// Especificação:
//   '9868'                          um insumo
//   { c: ['3529', '7139'] }         média de insumos      { s: [...] } soma de insumos
//   { c: '20083', f: 0.2 }          insumo × fator (ex.: frasco de 1 L → 200 mL)
//   { by: {...}, g: 1 }             insumo conforme o trecho capturado (diâmetro, volume...)
//   { v: 52.12, fonte, url }        preço fixo pesquisado na internet (igual em todos os estados)
//   { zero: 'motivo' }              sem custo de material (fornecido pela concessionária, linha informativa...)
//   { fb: { v, fonte, url } }       junto de c/by: preço usado quando o insumo não tem preço em nenhum estado
// Material sem regra aparece como "sem referência — cotar".
// Os preços por estado ficam em sinapi-precos.js, gerado por scripts/sinapi.mjs a partir do arquivo da Caixa.
const SINAPI_REGRAS = (() => {
  const INCH = s => s.trim().replace(/\s+/g, ' ');
  const pvcTubo = { 20: '9867', 25: '9868', 32: '9869', 40: '9874', 50: '9875', 60: '9873', 75: '9871', 85: '9872', 110: '9870' };
  const pvcJoelho = { 20: '3542', 25: '3529', 32: '3536', 40: '3535', 50: '3540', 60: '3539', 75: '3511', 85: '3513', 110: '3530' };
  const pvcTe = { 20: '7138', 25: '7139', 32: '7140', 40: '7141', 50: '7130', 60: '7143', 75: '7144', 85: '7145', 110: '7146' };
  const pvcLuva = { 20: '3861', 25: '3904', 32: '3903', 40: '3862', 50: '3863', 60: '3864', 75: '3865', 85: '3866', 110: '3867' };
  const gaveta = { '1/2': '6020', '3/4': '6016', '1': '6019', '1 1/4': '6017', '1 1/2': '6010', '2': '6028', '2 1/2': '6011', '3': '6012', '4': '6027' };
  const galv = { '1/2': '7691', '3/4': '7700', '1': '40626', '1 1/4': '7698', '1 1/2': '7697', '2': '7696', '2 1/2': '7701', '3': '7694', '4': '7693', '6': '7695' };
  const galvCx = { // média de cotovelo 90°, tê e união
    '1/2': ['3455', '6294', '9883'], '3/4': ['3456', '6295', '9885'], '1': ['3472', '6323', '9886'], '1 1/4': ['3457', '6296', '9888'],
    '1 1/2': ['3458', '6297', '9884'], '2': ['3471', '6298', '9887'], '2 1/2': ['3470', '6299', '9889'], '3': ['3459', '6322', '9890'], '4': ['3469', '6300', '9891'],
    '6': ['3461', '6301', '3917'] };   // 6": o SINAPI não tem união; entra a luva
  const retencao = { // válvula de retenção vertical de bronze; sem preço estadual nas edições 09 a 11/2026 (17 estados) → média nacional de 05/2026
    '1/2': '21092', '3/4': '10413', '1': '10418', '1 1/4': '10419', '1 1/2': '10416', '2': '10417', '2 1/2': '12657', '3': '10414', '4': '10415' };
  const retencaoNac = { '1 1/4': 182.54, '2': 306.42, '2 1/2': 491.01, '1': 121.68, '1 1/2': 210.30 };
  const esgoto = { 40: '9835', 50: '9838', 75: '9837', 100: '9836', 150: '20065', 200: '41930' };
  const pluvial = { 75: '9839', 100: '9841', 150: '9840' };
  const caixaPE = { '500': '34637', '1.000': '34636', '1.500': '34639', '2.000': '34640', '3.000': '43977', '5.000': '37105', '10.000': '37106' };
  const orc = 'https://orcamentor.com/insumo/';
  // Aço preto (sem galvanização): o SINAPI só tem tubo preto NBR 5580 em poucas bitolas e nenhuma conexão preta de ferro maleável.
  // Preço = insumo galvanizado × PRETO, a mediana da razão preto/galvanizado dos 7 pares de tubos NBR 5580 (classes leve e média)
  // com preço nos mesmos estados no SINAPI 11/2026 (insumos 20999, 21001, 21003, 21006, 21019, 21021, 21024). Recalcular a cada SINAPI novo.
  const PRETO = 0.666, NOTA_PRETO = 'aço preto ≈ 66,6% do galvanizado (mediana da razão preto/galvanizado dos tubos NBR 5580 no SINAPI 11/2026; o SINAPI não tem conexões pretas)';
  const leve = { '1': '21010', '1 1/4': '21011', '1 1/2': '21012', '2': '21013', '2 1/2': '21014', '3': '21015', '4': '21016' };
  const xPreto = tab => Object.fromEntries(Object.entries(tab).map(([k, v]) => [INCH(k), { c: v, f: PRETO }]));
  const map = (tab, conv = INCH) => ({ by: Object.fromEntries(Object.entries(tab).map(([k, v]) => [conv(k), Array.isArray(v) ? { c: v } : v])), key: conv });
  const ret = { ...map(retencao), fbBy: Object.fromEntries(Object.entries(retencaoNac).map(([k, v]) => [k, { v, fonte: 'SINAPI 05/2026, média nacional (sem preço estadual em 11/2026)', url: orc + retencao[k] + '/' }])) };
  const web = (v, fonte, url) => ({ v, fonte, url });
  // Importados sem preço no Brasil: US$ × PTAX venda × 2,5 (internação, impostos, logística e venda interna). Ao atualizar, troque a cotação e as datas.
  const USD = 5.5013, USD_DATA = '06/11/2026', COLETA = '08/11/2026';
  const imp = (usd, item, loja, url) => web(Math.round(usd * USD * 2.5 * 100) / 100, `${item}: US$ ${usd.toFixed(2)} em ${loja} (coleta ${COLETA}) × R$ ${USD.toFixed(4).replace('.', ',')} (PTAX venda de ${USD_DATA}) × 2,5 para internação, impostos e logística`, url);
  const QR = 'https://www.qrfs.com';
  const br = (v, item, asin) => web(v, `${item}: Amazon Brasil (coleta ${COLETA})`, 'https://www.amazon.com.br/dp/' + asin);
  return [
    // SINAPI completo
    [/^Hidrômetro da água de processo 2"/, '12768'], [/^Joelho 90° 150 mm/, '37950'],
    [/^Tampão de teste PVC esgoto 100/, '1200'], [/^Tampão de teste PVC esgoto 50/, '12909'], [/^Tampão de teste PVC esgoto 40/, { c: '12909', nota: 'cap de 50 mm como referência; sem 40 mm na tabela' }],
    [/^Kit sanitário acessível/, { s: ['10422', '20269', '13415', '36207'], nota: 'bacia, lavatório, torneira e barra de apoio' }],
    // Lojas brasileiras
    [/^Bebedouro de pressão/, br(493.05, 'Bebedouro industrial de pressão, inox 304', 'B0H7YVSKJV')],
    [/^Clorador \/ dosador automático/, br(284.05, 'Dosador clorador automático em pastilhas Netuno', 'B0C6J8FYJ2')],
    [/^Clorador de pastilhas/, br(21.83, 'Clorador flutuante', 'B0DKPCV5M9')],
    [/^Skimmer/, br(397.14, 'Skimmer boca pequena Sodramar', 'B079Z619J6')],
    [/^Dispositivo de aspiração/, br(41.80, 'Dispositivo de aspiração em ABS 1 1/2"', 'B0793Q7VN9')],
    [/^Dispositivo de retorno/, br(46.55, 'Dispositivo de retorno ABS 1 1/2" Sodramar', 'B07BY6WR6X')],
    [/^Ralo de fundo antiaprisionamento/, br(187.90, 'Par de ralos de fundo anti-turbilhão em inox (2 × R$ 93,95)', 'B0FYR8HHYY')],
    [/^Ralo linear com grelha/, br(408.40, 'Ralo linear com grelha 70 cm inox', 'B0BHN26QHL')],
    [/^Purgador automático de condensado/, br(142.40, 'Purgador eletrônico para compressor', 'B0H5G1VQ5C')],
    [/^Lavatório de mãos com acionamento sem contato/, { c: '20269', nota: 'cuba de louça', mais: br(238.45, 'torneira automática com sensor', 'B0CRL9FMR1') }],
    [/^Filtro autolimpante de água de chuva/, br(71.15, 'Filtro para captação de água de chuva 100 mm', 'B0CMYKZG4Q')],
    [/^Filtro de areia para piscina/, br(656.45, 'Filtro FM-50 Sodramar, até 78 mil litros, sem a areia', 'B07BY6YHTQ')],
    [/^Motobomba de piscina/, br(791.77, 'Bomba Sodramar BMC-100 monofásica', 'B0771VWZGL')],
    // Exterior: US$ × PTAX × 2,5
    [/^Filtro Y 2"/, imp(161.99, 'Filtro Y 2" bronze, Zoro Select 6NPX4', 'Zoro (EUA)', 'https://www.zoro.com/k/2-in-wye-strainer/')],
    [/^Filtro Y DN 200/, imp(1081.99, 'Filtro Y 8" flangeado Titan FCI YS-58', 'ValveMan (EUA)', 'https://valveman.com/products/Titan-FCI-YS-58-CI-Series-8-Y-Strainer-125-Flanged-Cast-Iron-Body')],
    [/^Válvula borboleta DN 200/, imp(628.99, 'Válvula borboleta 8" Bonomi GN501S', 'ValveMan (EUA)', 'https://valveman.com/products/8-bonomi-gn501s/')],
    [/^Chuveiro de emergência com lava-olhos/, imp(993.62, 'Haws 8300-8309', 'Zoro (EUA)', 'https://www.zoro.com/haws-shower-and-eyewash-station-8300-8309/i/G7494663/')],
    [/^Filtros coalescentes/, imp(666.99, 'Filtro coalescente 1" Wilkerson M30-08-FM0', 'Zoro (EUA)', 'https://www.zoro.com/wilkerson-coalescing-filter-1in-m30-08-fm0/i/G2482387')],
    [/^Secador de ar/, imp(5391, 'Secador Nano DXR 230 scfm', 'Compressed Air Advisors (EUA)', 'https://www.compressedairadvisors.com/products/nano-dxr-230-direct-expansion-refrigerated-air-dryer-230-scfm-230v-1ph-60hz')],
    [/^Válvula de governo e alarme \(VGA\) 4"/, imp(1745.12, 'Tyco AV-1-300 4" ranhurada, sem trim', 'QRFS (EUA)', QR + '/valves/tyco-av-1-300-alarm-check-valve-4-in-groove-x-groove-ductile-iron-300-psi-52-203-1-113')],
    [/^Válvula de governo e alarme \(VGA\) 6"/, imp(2182, 'Tyco AV-1-300 6" ranhurada, sem trim', 'FireAlarm.com (EUA)', 'https://firealarm.com/product/tyco-522033115-av-1-300-alarm-check-valve-6-groove-x-groove/')],
    [/^Válvula de controle seccional|^Válvula de bloqueio 4"/, imp(281.35, 'Válvula borboleta ranhurada 4" com chave supervisora', 'QRFS (EUA)', QR + '/valves/butterfly-valve-with-tamper-switch-grooved-4-in')],
    [/^Válvula de bloqueio 3"/, { c: '6012', nota: 'registro de gaveta bruto 3" (bloqueio do anel de hidrantes)' }],
    [/^Válvula de bloqueio 6"/, imp(437.04, 'Válvula borboleta ranhurada 6" com chave supervisora', 'QRFS (EUA)', QR + '/valves/butterfly-valve-with-tamper-switch-grooved-6-in')],
    [/^Chave detectora de fluxo/, imp(162.68, 'Chave de fluxo System Sensor 4"', 'APFS (EUA)', 'https://apfs.com/product/4-flow-switch')],
    [/^Conjunto de teste e dreno/, imp(188.99, 'AGF TESTanDRAIN 1000, 1"', 'FireAlarm.com (EUA)', 'https://firealarm.com/product/agf-manufacturing-10001000500/')],
    [/^Bico ESFR K-25/, imp(50.49, 'Reliable P25 ESFR K25 pendente 74 °C', 'FireAlarm.com (EUA)', 'https://firealarm.com/?p=209473')],
    [/^Acoplamento rígido ranhurado 1 1\/2"/, imp(9.67, 'Acoplamento GemLock Style 5 1 1/2"', 'QRFS (EUA)', QR + '/gemlock-grooved-rigid-coupling-style-5-1-1-2-in')],
    [/^Acoplamento rígido ranhurado 4"/, imp(16.21, 'Acoplamento GemLock Style 5 4"', 'QRFS (EUA)', QR + '/gemlock-grooved-rigid-coupling-style-5-4-in')],
    [/^Acoplamento rígido ranhurado 6"/, imp(25.83, 'Acoplamento GemLock Style 5 6"', 'QRFS (EUA)', QR + '/gemlock-grooved-rigid-coupling-style-5-6-in')],
    [/^Curva 90° ranhurada 1 1\/2"/, imp(8.52, 'Curva 90° GemLock Style 100 1 1/2"', 'QRFS (EUA)', QR + '/gemlock-grooved-90-degree-elbow-standard-1-1-2-in-style-100')],
    [/^Curva 90° ranhurada 4"/, imp(36.35, 'Curva 90° GemLock Style 100 4"', 'QRFS (EUA)', QR + '/gemlock-grooved-90-degree-elbow-standard-4-in-style-100')],
    [/^Curva 90° ranhurada 6"/, imp(98.95, 'Curva 90° GemLock Style 100 6"', 'QRFS (EUA)', QR + '/gemlock-grooved-90-degree-elbow-standard-6-in-style-100')],
    // tês mecânicos coletados em 30/11/2026 (mesma PTAX das demais importações)
    [/^Tê mecânico ranhurado 6" x 2"/, web(Math.round(55.96 * USD * 2.5 * 100) / 100, `Tê mecânico GemLock Style 15 6" x 2": US$ 55.96 em QRFS (EUA) (coleta 30/11/2026) × R$ ${USD.toFixed(4).replace('.', ',')} (PTAX venda de ${USD_DATA}) × 2,5 para internação, impostos e logística`, QR + '/gemlock-grooved-mechanical-tee-style-15-6-x-2-in')],
    [/^Tê mecânico ranhurado 6" x 1 1\/2"/, web(Math.round(43.13 * USD * 2.5 * 100) / 100, `Tê mecânico roscado GemLock Style 16 6" x 1 1/2": US$ 43.13 em QRFS (EUA) (coleta 30/11/2026) × R$ ${USD.toFixed(4).replace('.', ',')} (PTAX venda de ${USD_DATA}) × 2,5 para internação, impostos e logística`, QR + '/gemlock-grooved-threaded-mechanical-tee-style-16-6-x-1-1-2-in')],
    [/^Tê ranhurado 6"/, imp(137.99, 'Tê GemLock Style 110 6"', 'QRFS (EUA)', QR + '/gemlock-grooved-tee-standard-style-110-6-in')],
    [/^Tê ranhurado 4"/, imp(70.60, 'Tê GemLock Style 110 4"', 'QRFS (EUA)', QR + '/gemlock-grooved-tee-standard-style-110-4-in')],
    // Itens sem regra achados no SINAPI completo em 08/11/2026 (no início: a primeira regra que casa é a que vale)
    [/^Tê de redução com saída 1\/2" para bico/, { c: '6320', nota: 'tê galvanizado 1" x 1/2"' }],
    [/^Tê de redução com saída para bico \(3\/4"\)/, { c: '6304', nota: 'tê galvanizado 1 1/2" x 3/4"' }],
    [/^Tê de redução com saída para bico \(1"\)/, { c: '6305', nota: 'tê galvanizado 2" x 1"' }],
    [/^Tê de redução preto com saída 1\/2" para bico/, { c: '6320', f: PRETO, nota: 'tê galvanizado 1" x 1/2"; ' + NOTA_PRETO }],
    [/^Tê de redução preto com saída para bico \(3\/4"\)/, { c: '6304', f: PRETO, nota: 'tê galvanizado 1 1/2" x 3/4"; ' + NOTA_PRETO }],
    [/^Tê de redução preto com saída para bico \(1"\)/, { c: '6305', f: PRETO, nota: 'tê galvanizado 2" x 1"; ' + NOTA_PRETO }],
    [/^Suporte de tubulação \(tirante/, { c: '390', nota: 'suporte para tubo 2" com rosca mecânica; tirante e chumbador à parte' }],
    [/^Bujão de ferro galvanizado 1" para/, '4890'], [/^Bujão de ferro galvanizado 3\/4" para saída de sprinkler/, '4889'],
    [/^Conexão PEX de crimpar: joelhos/, { c: ['39300', '39302', '39308', '39310'], nota: 'média de joelhos e luvas de 16 e 25 mm' }],
    [/^Conexão PEX de crimpar: terminal/, '39304'],
    [/^Tubo PEX 25 mm/, '38826'], [/^Tubo PEX 16 mm/, '38787'],
    // Água fria em PEX (crimpagem): tubos monocamada e conexões plásticas de 16 a 32 mm
    [/^Tubo PEX (\d+) mm/, { by: { 16: '38787', 20: '38825', 25: '38826', 32: '38827' }, g: 1 }],
    [/^Joelho PEX de crimpar com rosca fêmea 20 mm x 1\/2"/, '39305'],
    [/^Joelho PEX de crimpar (\d+) mm/, { by: { 16: '39300', 20: '39301', 25: '39302', 32: { c: '38916', nota: 'joelho metálico 32 mm (o SINAPI não tem o de crimpar nesta bitola)' } }, g: 1 }],
    [/^Tê PEX de crimpar (\d+) mm/, { by: { 16: '39322', 20: '39289', 25: '39290', 32: '39291' }, g: 1 }],
    [/^Luva PEX de crimpar (\d+) mm/, { by: { 16: '39308', 20: '39309', 25: '39310', 32: '39311' }, g: 1 }],
    [/^Tubo PE-RT 20 mm/, { c: '38825', nota: 'aproximação: tubo PEX monocamada 20 mm (o SINAPI não tem PE-RT)' }],
    [/^Cuba de copa/, '1744'], [/^Lavatório ou bancada/, { c: '20269', nota: 'só a cuba; bancada à parte' }],
    [/^Tanque de limpeza/, '20271'],
    [/^Mictório com válvula/, { s: ['10432', '21112'], nota: 'mictório de louça e válvula de fechamento automático' }],
    [/^Isolamento térmico tubular/, { c: '39715', nota: 'espuma de polietileno 3/4", e = 10 mm; a espuma elastomérica costuma custar mais' }],
    [/^Isolamento térmico dos drenos/, { c: '39714', nota: 'espuma de polietileno 1", e = 10 mm; a espuma elastomérica costuma custar mais' }],
    [/^Bocal de calha \/ saída 100/, '12614'],
    [/^Registro de esfera 2"/, '11747'], [/^Válvula de esfera 1\/2"/, '11748'],
    [/^Válvula de nível \/ torneira de boia 1 1\/2"/, '11763'],
    [/^Tubo PEAD corrugado 250/, '41779'], [/^Tubo PEAD corrugado 300/, '41780'], [/^Tubo PEAD corrugado 400/, '41781'], [/^Tubo PEAD corrugado 500/, '44812'], [/^Tubo PEAD corrugado 600/, '41782'], [/^Tubo PEAD corrugado 800/, '41783'], [/^Tubo PEAD corrugado 1000/, '41785'],
    [/^Tubo PVC corrugado 200/, { c: '38033', nota: 'tubo de PVC corrugado de parede dupla DN 200 (o SINAPI não tem o de PEAD neste diâmetro)' }],
    [/^Tubo de cobre 28 mm — drenos/, '12744'],
    [/^Tubo de aço carbono DN (\d+)/, { by: { 50: '21148', 65: '21147', 80: '42576', 100: '21151', 150: '7672', 200: '7661' }, g: 1, nota: 'tubo sem costura schedule 40' }],
    [/^Tubo de aço SCH 10 galvanizado ranhurado 6"/, { c: '7695', nota: 'referência aproximada: tubo galvanizado 6" classe média; o SINAPI não tem insumo de tubo SCH 10' }],
    [/^Tubo de aço SCH 10 preto ranhurado 6"/, { c: '7695', f: PRETO, nota: 'referência aproximada: tubo galvanizado 6" classe média; o SINAPI não tem insumo de tubo SCH 10; ' + NOTA_PRETO }],
    [/^Tubo de aço galvanizado leve ranhurado 6"/, { c: '7695', nota: 'tubo galvanizado 6" classe média; sem classe leve nesta bitola' }],
    [/^Tubo de aço preto leve ranhurado 6"/, { c: '7695', f: PRETO, nota: 'tubo galvanizado 6" classe média, sem classe leve nesta bitola; ' + NOTA_PRETO }],
    // Reservação e recalque
    [/^Pressurizador com 2 bombas/, web(10778, '2 bombas pressurizadoras com inversor Komeco Smartpress 5/7 (3 cv), R$ 5.389,00 cada (Extra)', 'https://www.extra.com.br/bomba-inversora-pressurizadora-de-agua-smartpress-57-3cv-komeco/p/1576679499')],
    [/^Reservatório (inferior|superior)|^Cisterna de água de chuva/, { c: '43982', f: 1 / 20, nota: 'reservatório em fibra de vidro 20.000 L ÷ 20 m³' }],
    [/^Caixa d'água de polietileno ([\d.]+) L/, { ...map(caixaPE, k => k), g: 1 }],
    [/^Tubo de aço galvanizado ([\d /]+)"/, { ...map(galv), g: 1 }],
    [/^Conexões galvanizadas ([\d /]+)"/, { ...map(galvCx), g: 1, nota: 'média de cotovelo, tê e união' }],
    [/^Tubo de aço preto ([\d /]+)"/, { by: xPreto(galv), key: INCH, g: 1, nota: 'tubo galvanizado classe média NBR 5580; ' + NOTA_PRETO }],
    [/^Conexões de ferro maleável pretas ([\d /]+)"/, { by: xPreto(galvCx), key: INCH, g: 1, nota: 'média de cotovelo, tê e união galvanizados; ' + NOTA_PRETO }],
    [/^Válvula de retenção (?:vertical )?([\d /]+)"/, { ...ret, g: 1 }],
    [/^Registro de gaveta \d+ mm \(([\d /]+)"\)/, { ...map(gaveta), g: 1 }],
    [/^Registro de gaveta (3\/4" com acabamento|água quente)/, '6005'],
    [/^Registro de gaveta ([\d /]+)"/, { ...map(gaveta), g: 1 }],
    [/^Conjunto motobomba de recalque/, { c: '735', nota: 'bomba centrífuga 1,48 HP, 4 estágios' }],
    [/^Conjunto motobomba (para água não potável|da cisterna)/, '731'],
    [/^Chave-boia/, '7588'],
    [/^Torneira de boia \(alimentação/, '11763'],
    [/^Torneira de boia 3\/4"/, '11830'],
    [/^Hidrômetro geral/, { c: '12772', nota: 'hidrômetro 1 1/2"' }],
    [/^Padrão de entrada de água/, { s: ['12774', '3729'], nota: 'hidrômetro 3/4" + kit cavalete' }],
    [/^Adaptador soldável com flange/, { c: '44256', nota: 'adaptador com flanges 28 mm (aproximação)' }],
    // Água fria em PPR (PN 20 até 25 mm, PN 12 a partir de 32 mm)
    [/^Tubo PPR (\d+) mm/, { by: { 20: '36274', 25: '36278', 32: '38971', 40: '38972', 50: '38973', 63: '38974', 75: '38975', 90: '38976', 110: '38977' }, g: 1 }],
    [/^Joelho 90° PPR (\d+) mm/, { by: { 20: '36359', 25: '36360', 32: '38434', 40: '38435', 50: '38436', 63: '38437', 75: '38438', 90: '38439', 110: '38440' }, g: 1 }],
    [/^Tê PPR (\d+) mm/, { by: { 20: '36362', 25: '36298', 32: '38456', 40: '38457', 50: '38458', 63: '38459', 75: '38460', 90: '38461', 110: '38462' }, g: 1 }],
    [/^Luva PPR (\d+) mm/, { by: { 20: '36320', 25: '36324', 32: '38441', 40: '38442', 50: '38443', 63: '38444', 75: '38445', 90: '38446', 110: '38447' }, g: 1 }],
    [/^Conector PPR com inserto metálico/, '38996'],
    [/^Conexões PPR 25 e 32/, { c: ['36360', '36298', '38434', '38456'] }],
    [/^Conexões PPR 25 mm/, { c: ['36360', '36298'] }],
    // Incêndio em aço ranhurado (Grooved): tubo de aço carbono schedule 40 ranhurado; peças de ferro fundido
    [/^Tubo de aço SCH 10 galvanizado ranhurado ([\d /]+)"/, { by: leve, g: 1, nota: 'referência aproximada: tubo galvanizado classe leve NBR 5580; o SINAPI não tem insumo de tubo SCH 10' }],
    [/^Tubo de aço SCH 10 preto ranhurado ([\d /]+)"/, { by: xPreto(leve), key: INCH, g: 1, nota: 'referência aproximada: tubo galvanizado classe leve NBR 5580, o SINAPI não tem insumo de tubo SCH 10; ' + NOTA_PRETO }],
    [/^Tubo de aço galvanizado leve ranhurado ([\d /]+)"/, { by: leve, g: 1, nota: 'tubo galvanizado classe leve NBR 5580' }],
    [/^Tubo de aço preto leve ranhurado ([\d /]+)"/, { by: xPreto(leve), key: INCH, g: 1, nota: 'tubo galvanizado classe leve NBR 5580; ' + NOTA_PRETO }],
    [/^Tê ranhurado ([\d /]+)"/, { by: { '2': '40419', '2 1/2': '40420', '3': '40421' }, g: 1 }],
    [/^Curva 90° ranhurada ([\d /]+)"/, { by: { '2': '40413', '2 1/2': '40415', '3': '40417' }, g: 1 }],
    [/^Acoplamento rígido ranhurado ([\d /]+)"/, { by: { '2': '40410', '2 1/2': '40411', '3': '40412' }, g: 1 }],
    // Água fria
    [/^Tubo PVC soldável (\d+) mm/, { ...map(pvcTubo, k => String(k)), g: 1 }],
    [/^Joelho 90° soldável com bucha de latão/, '20147'],
    [/^Joelho 90° soldável (\d+) mm/, { ...map(pvcJoelho, k => String(k)), g: 1 }],
    [/^Tê soldável (\d+) mm/, { ...map(pvcTe, k => String(k)), g: 1 }],
    [/^Luva soldável (\d+) mm/, { ...map(pvcLuva, k => String(k)), g: 1 }],
    [/^Registro de pressão/, '6024'],
    [/^Hidrômetro individual/, '12774'],
    // Aquecimento solar (sem instalação): módulo coletivo de 1.000 L com 5 placas e kit compacto de 200 L por casa
    [/^Aquecedor solar coletivo: módulo/, '34469'],
    [/^Aquecedor solar compacto 200 L/, '34472'],
    [/^Kit cavalete/, '3729'],
    [/^Conexões soldáveis (25 e 32|32 e 25)/, { c: ['3529', '7139', '3536', '7140'] }],
    [/^Conexões soldáveis 25 mm/, { c: ['3529', '7139'] }],
    [/^Conexões soldáveis 50 e 60/, { c: ['3540', '7130', '3539', '7143'] }],
    [/^Registro de esfera 3\/4"/, '6032'],
    [/^Registro de esfera 1"/, '11746'],
    [/^Registro de esfera 50 mm/, '11677'],
    // Água quente
    // Água quente em PPR PN 20 (termofusão): distribuição 32 mm e sub-ramais 25 mm
    [/^Tubo PPR PN 20 32 mm/, '44176'], [/^Tubo PPR PN 20 25 mm/, '36278'],
    [/^Conexão PPR: joelhos/, { c: ['36360', '36298', '36324', '38434', '38456', '38441'], nota: 'média de joelho 90°, tê e luva de 25 e 32 mm' }],
    [/^Conexão PPR: terminal/, { c: '38996', nota: 'conector F/M com inserto metálico 25 mm x 1/2"' }],
    [/^Tubo CPVC 28/, '21125'], [/^Tubo CPVC 22/, '21124'],
    [/^Tubo de cobre classe E 22/, '12743'], [/^Tubo de cobre classe E 15/, '12713'],
    [/^Conexão CPVC: terminal/, '38006'], [/^Conexão CPVC: joelhos/, { c: ['37956', '38010'] }],
    [/^Conexão de cobre: terminal/, '39862'], [/^Conexão de cobre: joelhos/, { c: ['12714', '12733'] }],
    // Gás
    [/^Tubo de cobre classe A 15/, '39747'], [/^Tubo de cobre classe A 22/, '39748'],
    [/^Conexões de cobre 15 mm/, { c: ['12714', '12733'] }],
    [/^Conector terminal de cobre/, '39862'],
    [/^(Registro de esfera para gás 1\/2"|Válvula de bloqueio da prumada 1")/, { by: { 'Registro de esfera para gás 1/2"': '11748', 'Válvula de bloqueio da prumada 1"': '11746' }, g: 1, key: k => k }],
    [/^Flexível metálico para gás/, web(63, 'média de ORSE 05/2026 (R$ 51,00) e Buscapé (R$ 75,00)', 'https://orcamentor.com/orse/composicoes/ORSE-10883/')],
    [/^Regulador de pressão (de 2º estágio|para botijão)/, { c: '11756', nota: 'regulador de gás 2 kg/h' }],
    [/^Abrigo de medidores de gás/, web(427.5, 'Mercado Livre: abrigo para medidor de gás 50 × 50 × 30', 'https://lista.mercadolivre.com.br/abrigo-de-gas-com-portao')],
    [/^Abrigo de entrada e regulador geral/, { zero: 'fornecido pela concessionária' }],
    [/^Central de GLP/, { zero: 'dimensionada e fornecida pela distribuidora de GLP' }],
    // Águas pluviais de pátio e docas (insumos SINAPI combinados; conferir a classe de carga das grelhas e tampões no projeto)
    [/^Reservatório de detenção/, { c: '43982', f: 1 / 20, nota: 'reservatório em fibra de vidro 20.000 L ÷ 20 m³ (em concreto, cotar)' }],
    [/^Canaleta de drenagem com grelha/, { s: ['10541', '11245'], nota: 'meia-cana de concreto Ø 30 cm + grelha de ferro fundido 300 × 1000 mm, 12,5 t, por metro; para caminhões, grelha classe D400' }],
    [/^Boca de lobo/, { s: ['43436', '11245'], nota: 'caixa de concreto pré-moldada 60 × 60 × 50 cm + grelha de ferro fundido 12,5 t' }],
    [/^Caixa de passagem pluvial 80/, { s: ['43437', '11301'], nota: 'caixa de concreto pré-moldada 80 × 80 × 50 cm + tampão de ferro fundido 600 mm classe B125' }],
    [/^Poço de visita/, { s: ['43438', '43438', '43438', '21090'], nota: '3 módulos de caixa de concreto pré-moldada 1,00 × 1,00 × 0,50 m (1,5 m de altura) + tampão de ferro fundido 600 mm classe D400' }],
    [/^Ralo com grelha no poço da doca/, { s: ['43435', '11236'], nota: 'caixa de concreto pré-moldada 40 × 40 × 40 cm + grelha de ferro fundido 200 × 1000 mm' }],
    [/^Bocal de calha/, { c: '12614', nota: 'aproximação: bocal de PVC com saída de 75 a 120 mm (o SINAPI não tem o de 150 mm)' }],
    // Esgoto e pluviais
    [/^Tubo PVC para águas pluviais (\d+) mm/, { ...map(pluvial, k => String(k)), g: 1 }],
    [/^Tubo PVC esgoto (?:série normal )?(\d+) mm/, { ...map(esgoto, k => String(k)), g: 1 }],
    [/^Caixa sifonada/, '11712'], [/^Ralo seco/, '11711'], [/^Ralo sifonado/, '11741'],
    [/^Joelho 90° esgoto 100/, '3520'], [/^Joelho 45° esgoto 100/, '3528'], [/^Joelho 45° esgoto 75/, '3519'],
    [/^Joelho 90° esgoto 50/, '3526'], [/^Joelho 90° esgoto 40/, '3517'],
    [/^Junção simples 100 x 50/, '3659'], [/^Junção 100 x 100/, '3670'], [/^Junção 75 x 50/, '3669'],
    [/^Luva de correr 100/, '3893'], [/^Luva de correr 75/, '3895'],
    [/^Anel de vedação/, '6138'],
    [/^Coletor predial/, { zero: 'linha informativa; o tubo já está orçado' }],
    [/^Caixa de gordura \(coletiva/, web(588.24, 'SINAPI 05/2026, composição 98108 (caixa dupla 126 L em blocos, com instalação), média nacional', 'https://orcamentor.com/composicao/98108/')],
    [/^Caixa de gordura/, '35277'],
    [/^Caixa de (inspeção|areia) 60 x 60/, { c: '41629', fb: web(488.26, 'SINAPI 05/2026, média nacional', orc + '41629/') }],
    [/^Ralo hemisférico/, web(52.12, 'média de Casa do Ralo (R$ 44,90) e Zoom (R$ 59,33)', 'https://www.mercadolivre.com.br/loja/casa-do-ralo')],
    [/^Calha/, '1118'],
    // Incêndio e sprinklers: equipamentos de maior valor (preço de mercado pesquisado em 26/11/2026)
    [/^Casa de bombas de incêndio/, web(294046.67, 'Ebara (loja oficial): conjunto de incêndio a diesel GS-150/500 257 cv, NBR 16704, R$ 210.000,00 + bomba normalizada GSD-65/250 75 cv motor WEG, R$ 80.657,60; bomba jóquei 1/2 cv, ORSE 13777, R$ 3.389,07. Sem painéis, tanque de diesel, acessórios e start-up: confirme a potência com o cálculo', 'https://loja.ebara.com.br/products/conj-bomba-gs-150-500-mancal-4p-rt-447-selo-acopl-mt-perkins')],
    [/^Válvula de alívio e medidor de vazão/, web(18210, 'Distribuidora Fadef: válvula de alívio de pressão ranhurada 3" (UL/FM), R$ 4.980,00 + medidor de vazão venturi ranhurado 6" FM 250 a 1.000 gpm, R$ 13.230,00', 'https://distribuidorafadef.com.br/produtos/valvula-de-alivio-de-pressao/')],
    [/^Bomba principal e bomba jóquei de sprinklers/, web(84046.67, 'Ebara (loja oficial): bomba normalizada GSD-65/250 75 cv motor WEG, R$ 80.657,60 + bomba jóquei 1/2 cv, ORSE 13777, R$ 3.389,07; sem painel: confirme a potência com o cálculo', 'https://loja.ebara.com.br/products/bomba-centrifuga-normalizada-gsd-65-250-75-0-cv-orotor-218mm-motor-trifasico-weg-ip55-ir3-2p-4v-60hz-selo-mec-1-1-2-t01-nbr-carbono-inox-304')],
    [/^Reserva técnica de incêndio/, { c: '43982', f: 1 / 20, nota: 'reservatório em fibra de vidro 20.000 L ÷ 20 m³ (em aço ou concreto, cotar)' }],
    // Incêndio e sprinklers
    [/^Válvula angular 2 1\/2"/, '10904'], [/^Abrigo para mangueira/, '10521'], [/^Mangueira de incêndio/, '21029'],
    [/^Esguicho regulável/, '37554'], [/^Chave de mangueira storz/, '20971'],
    [/^Registro de recalque/, web(1127.27, 'SINAPI 05/2026, composição 106677 (registro de recalque 2 1/2" com instalação), média nacional', 'https://orcamentor.com/composicao/106677/')],
    [/^Bomba de reforço de incêndio/, web(9019.29, 'MF Rural (Florianópolis/SC): média de 2 anúncios de motobomba de incêndio 7,5 cv', 'https://www.mfrural.com.br/busca/bomba-fni')],
    [/^Bicos? de (sprinkler|reserva)/, { c: '21044', nota: 'sprinkler pendente 68 °C' }],
    [/^Tubo de aço carbono 1" /, '42574'], [/^Tubo de aço carbono 1 1\/4"/, '42575'], [/^Tubo de aço carbono 2"/, '21148'], [/^Tubo de aço carbono 4"/, '21151'],
    [/^Conexões 1" e 1 1\/4"/, { c: ['3472', '3457', '6323', '6296'], nota: 'conexões galvanizadas (aproximação)' }],
    [/^Manômetro/, '12899'],
    // Garagem
    [/^Ralo com grelha 150 x 150/, { c: '11712', mais: web(50.17, 'grelha de ferro fundido 15 × 15 (Casas Bahia via Zoom)', 'https://www.zoom.com.br/tubos-conexoes?page=32'), nota: 'caixa sifonada + grelha de ferro fundido' }],
    [/^Torneira (de lavagem|de jardim|para máquina|de uso restrito)/, '7603'],
    [/^Caixa separadora de água e óleo/, web(750, 'MadeiraMadeira: caixa separadora 800 L/h', 'https://www.madeiramadeira.com.br/caixa-separadora-de-agua-e-oleo-800-l-h-completa-649725192.html?seller=298')],
    [/^Poço de drenagem com 2 bombas/, { c: '10592', f: 2, nota: '2 bombas submersíveis 0,99 HP' }],
    // Louças e metais
    [/^Bacia sanitária com caixa acoplada/, '10422'], [/^Assento sanitário/, '377'],
    [/^Lavatório com torneira/, { s: ['20269', '13415'] }], [/^Lavatório ou cuba/, '20269'],
    [/^Bacia e lavatório acessíveis/, { s: ['10422', '20269', '13415', '36207'], nota: 'bacia, lavatório, torneira e barra de apoio' }],
    [/^Misturador de lavatório/, '44045'], [/^Torneira de lavatório/, '13415'],
    [/^Chuveiro \/ ducha \(água quente\)/, '38189'], [/^Chuveiro elétrico/, '1368'], [/^Chuveiro \/ ducha de piscina/, '38189'],
    [/^Ducha higiênica/, '1370'], [/^Cuba de cozinha/, '1744'],
    [/^Misturador de cozinha/, '11771'], [/^Torneira de cozinha/, '11772'],
    [/^Cuba e torneira/, { s: ['1744', '11772'] }],
    [/^Tanque com torneira/, { s: ['10423', '7603'] }],
    [/^Sifão/, '44945'], [/^Válvula de escoamento/, '6158'], [/^Engate flexível/, '11683'],
    // Consumíveis
    [/^Bujão de ferro galvanizado 1\/2"/, '4888'],
    [/^Adesivo para PVC/, '20080'],
    [/^Solução limpadora/, { c: '20083', f: 0.2, nota: 'frasco de 1 L proporcional a 200 mL' }],
    [/^Fita veda-rosca/, '3143'],
    [/^Abraçadeira tipo D/, '39130'],
    [/^Vareta de solda/, web(31.32, 'Zoom (Amazon): lote de 20 varetas prata 15% ÷ 20', 'https://www.zoom.com.br/equipamentos-de-solda?page=17')],
    [/^Churrasqueira a carvão/, { zero: 'fora da hidráulica' }],
  ];
})();
