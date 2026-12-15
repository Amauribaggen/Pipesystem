// Opções de medida e de classe da caixa "Cotar este item" das fichas, por família de produto.
// p = peças (figuras) da linha; peça com "redução" no nome pede a segunda medida · e = extremidade (ou acionamento, com el) das válvulas · d = medidas mais comuns · c = classes de pressão (ou linha, série, schedule) · dl / cl = nome do campo, quando diferente.
// O formulário acrescenta sozinho "Outra (escrever)" em cada lista e "Não sei informar" na classe.
// Ficha sem entrada aqui (bombas, caldeiras, ferramentas...) fica com um campo livre: "Modelo / capacidade".
const mm = (...l) => l.map(x => x + ' mm');
const DN = [[6, '1/8"'], [8, '1/4"'], [10, '3/8"'], [15, '1/2"'], [20, '3/4"'], [25, '1"'], [32, '1.1/4"'], [40, '1.1/2"'], [50, '2"'], [65, '2.1/2"'], [80, '3"'], [100, '4"'], [125, '5"'], [150, '6"'],
  [200, '8"'], [250, '10"'], [300, '12"'], [350, '14"'], [400, '16"'], [450, '18"'], [500, '20"'], [600, '24"']];
const dn = (a, b) => DN.filter(([n]) => n >= a && n <= b).map(([n, p]) => `${p} (DN ${n})`);
const soDn = (...l) => l.map(x => 'DN ' + x);

const PN = ['PN 10', 'PN 16', 'PN 25', 'PN 40'];
const ASME = ['Classe 150', 'Classe 300', 'Classe 600', 'Classe 900', 'Classe 1500', 'Classe 2500'];
const SCH = ['SCH 10', 'SCH 40', 'SCH 80', 'SCH 160', 'STD', 'XS', 'XXS'];
const SCH_INOX = ['SCH 5S', 'SCH 10S', 'SCH 40S', 'SCH 80S', 'Sanitário (OD)'];
const COBRE = { d: mm(15, 22, 28, 35, 42, 54, 66, 79, 104), c: ['Classe E (leve)', 'Classe A (média)', 'Classe I (pesada)'], cl: 'Classe do tubo' };
const PPR = { d: mm(20, 25, 32, 40, 50, 63, 75, 90, 110), c: ['PN 12 (água fria)', 'PN 20 (água quente)', 'PN 25 (água quente)'] };
const CPVC = { d: [...mm(15, 22, 28, 35, 42, 54, 73, 89, 114), ...dn(20, 80)],
  c: ['Água quente predial', 'Incêndio (sprinkler)', 'Industrial SCH 40', 'Industrial SCH 80'], cl: 'Linha' };
const RANHURADO = { d: dn(25, 300), c: ['175 psi', '250 psi', '300 psi'] };
const VAPOR = { d: dn(15, 100), c: ['PN 16', 'PN 25', 'PN 40', 'Classe 150', 'Classe 300', 'Classe 600', 'Classe 800'] };
const PASSAGEM = ['Passagem plena (integral)', 'Passagem reduzida'];
const ESFERA = { d: dn(8, 100), c: ['PN 25', 'PN 40', '1000 psi', '1500 psi', '2000 psi', 'Classe 150', 'Classe 300', 'Classe 600', 'Classe 800'] };
const FLANGEADA = { d: dn(50, 600), c: [...PN, 'Classe 150', 'Classe 300', 'Classe 600'] };
const BORBOLETA = { d: dn(50, 600), c: ['PN 10', 'PN 16', 'Classe 150', 'Classe 300'] };
const BORB_ALTA = { d: dn(80, 600), c: ['Classe 150', 'Classe 300', 'Classe 600'] };
const ROSCA = { d: dn(15, 50), c: ['PN 10', 'PN 16', 'PN 25', 'PN 40'] };
const PRESS = { d: mm(15, 18, 22, 28, 35, 42, 54, 76.1, 88.9, 108).map(x => x.replace('.', ',')), c: ['Água (EPDM)', 'Gás (HNBR)', 'Solar e óleo (FKM)'], cl: 'Uso / anel de vedação' };

// Peças (figuras) por linha de conexão
const P_PVC = ['Joelho 90°', 'Joelho 45°', 'Tê', 'Tê de redução', 'Luva', 'Luva de redução', 'Bucha de redução', 'Curva 90°', 'Curva 45°', 'Adaptador soldável curto', 'União', 'Cap (tampão)',
  'Joelho 90° com anel (esgoto)', 'Junção simples (esgoto)', 'Junção de redução (esgoto)', 'Tê sanitário (esgoto)'];
const P_ROSCA = ['Cotovelo 90°', 'Cotovelo 45°', 'Tê', 'Tê de redução', 'Luva', 'Luva de redução', 'Bucha de redução', 'Niple', 'Niple de redução', 'União', 'Cruzeta', 'Curva 90°', 'Cap (tampão)', 'Bujão (plug)'];
const P_TERMO = ['Joelho 90°', 'Joelho 45°', 'Tê', 'Tê de redução', 'Luva', 'Luva de redução', 'Curva de transposição', 'Conector com rosca macho', 'Conector com rosca fêmea', 'Joelho com rosca fêmea', 'União', 'Cap (tampão)'];
const P_COBRE = ['Cotovelo 90°', 'Cotovelo 45°', 'Curva 90°', 'Curva 45°', 'Tê', 'Tê de redução', 'Luva', 'Luva de redução', 'Curva de transposição', 'Conector com rosca macho', 'Conector com rosca fêmea', 'União', 'Cap (tampão)'];
const P_FORJ = ['Cotovelo 90°', 'Cotovelo 45°', 'Tê', 'Tê de redução', 'Cruzeta', 'Luva', 'Meia-luva', 'Luva de redução', 'Bucha de redução', 'Niple', 'União', 'Cap (tampão)', 'Bujão (plug)', 'Weldolet', 'Sockolet', 'Threadolet'];
const P_SOLDA = ['Curva 90° raio longo', 'Curva 90° raio curto', 'Curva 45°', 'Curva 180°', 'Tê', 'Tê de redução', 'Redução concêntrica', 'Redução excêntrica', 'Cap (tampão)', 'Stub end (colarinho)'];
const P_INOX = ['Cotovelo 90°', 'Cotovelo 45°', 'Tê', 'Tê de redução', 'Redução concêntrica', 'Redução excêntrica', 'Luva', 'Niple', 'União', 'Cap (tampão)', 'Férula clamp', 'Abraçadeira clamp'];
const P_RANH = ['Acoplamento rígido', 'Acoplamento flexível', 'Cotovelo 90°', 'Cotovelo 45°', 'Tê', 'Tê de redução', 'Cruzeta', 'Redução concêntrica', 'Tê mecânico (saída roscada)', 'Adaptador flange-ranhura', 'Cap (tampão)'];
const P_PE = ['Cotovelo 90°', 'Cotovelo 45°', 'Tê', 'Tê de redução', 'Luva de eletrofusão', 'Redução', 'Colar de tomada', 'Adaptador com rosca', 'Ponta para flange (stub end)', 'Conexão de compressão', 'Cap (tampão)'];
const P_FLANGE = ['Pescoço (weld neck)', 'Sobreposto (slip-on)', 'Encaixe para solda (socket weld)', 'Roscado', 'Cego', 'Solto (lap joint)', 'Flange de redução'];

// Extremidades e acionamentos das válvulas
const RF = ['Rosca BSP (fêmea x fêmea)', 'Rosca NPT (fêmea x fêmea)'];
const E_IND = [...RF, 'Flangeada', 'Encaixe para solda (SW)', 'Solda de topo (BW)'];
const E_ROSCA_FL = [...RF, 'Flangeada'];
const E_VAPOR = [...RF, 'Encaixe para solda (SW)', 'Flangeada'];
const E_BORB = ['Wafer', 'Lug', 'Flangeada (dupla flange)', 'Ranhurada'];
const E_BORB_ALTA = ['Wafer', 'Lug', 'Flangeada (dupla flange)', 'Solda de topo (BW)'];
const A_BORB = { e: ['Alavanca', 'Redutor com volante', 'Atuador pneumático', 'Atuador elétrico'], el: 'Acionamento' };

export const MEDIDAS = {
  // tubos
  pvc: { d: mm(20, 25, 32, 40, 50, 60, 75, 85, 100, 110, 150), c: ['Água fria soldável (75 mca)', 'Esgoto série normal', 'Esgoto série reforçada'], cl: 'Linha / classe' },
  'pvc-esgoto': { d: soDn(40, 50, 75, 100, 150), c: ['Série normal', 'Série reforçada'], cl: 'Série' },
  'pvc-agua': { d: soDn(50, 75, 100, 150, 200, 250, 300, 400, 500), c: ['PBA classe 12', 'PBA classe 15', 'PBA classe 20', 'DEFoFo 1 MPa', 'PVC-O'] },
  'pvc-roscavel': { d: dn(15, 80), c: ['75 mca (750 kPa)'] },
  cpvc: CPVC, pex: { d: mm(16, 20, 25, 32), c: ['6 bar', '8 bar', '10 bar'] },
  cobre: COBRE, ppr: PPR, 'ar-comprimido': { d: [...mm(20, 25, 32, 40, 50, 63), ...dn(15, 100)], c: ['10 bar', '13 bar', '16 bar'] },
  aco: { d: dn(8, 300), c: ['NBR 5580 leve', 'NBR 5580 média', 'NBR 5580 pesada', 'NBR 5590 SCH 40', 'NBR 5590 SCH 80'], cl: 'Classe / schedule' },
  'aco-sem-costura': { d: dn(15, 600), c: SCH, cl: 'Schedule' },
  pe: { d: mm(20, 32, 63, 90, 110, 160, 200, 250, 315, 400, 500, 630), c: ['PN 8', 'PN 10', 'PN 12,5', 'PN 16', 'Gás (PE 80)', 'Gás (PE 100)'] },
  'industriais-termoplasticos': { d: dn(15, 200), c: ['PVC SCH 40', 'PVC SCH 80', 'CPVC SCH 40', 'CPVC SCH 80'], cl: 'Material / schedule' },
  multicamada: { d: mm(16, 20, 26, 32, 40, 50, 63), c: ['Água (10 bar)', 'Gás'], cl: 'Uso / classe' },
  ferro: { d: soDn(80, 100, 150, 200, 250, 300, 350, 400, 500, 600, 800, 1000, 1200), c: ['K7', 'K9', 'Flangeado PN 10', 'Flangeado PN 16'], cl: 'Classe' },
  smu: { d: soDn(50, 75, 100, 125, 150, 200, 250, 300) },
  inox: { d: dn(8, 300), c: SCH_INOX, cl: 'Schedule' },
  corrugados: { d: soDn(100, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1500), c: ['SN 4', 'SN 8'], cl: 'Classe de rigidez' },
  prfv: { d: soDn(300, 400, 500, 600, 800, 1000, 1200, 1500, 2000), c: ['PN 6', 'PN 10', 'PN 16'] },
  'press-inox': PRESS, 'press-aco': PRESS, 'press-cobre': { ...PRESS, p: P_COBRE },
  // conexões
  'conexoes-pvc': { p: P_PVC,  d: mm(20, 25, 32, 40, 50, 60, 75, 85, 100, 110, 150), c: ['Água fria soldável (75 mca)', 'Esgoto série normal', 'Esgoto série reforçada'], cl: 'Linha / classe' },
  'conexoes-pvc-roscavel': { p: P_ROSCA,  d: dn(15, 80), c: ['75 mca (750 kPa)'] },
  'pvc-bucha-latao': { p: ['Joelho 90°', 'Tê', 'Luva'],  d: ['20 mm x 1/2"', '25 mm x 1/2"', '25 mm x 3/4"', '32 mm x 3/4"', '32 mm x 1"'], c: ['75 mca (750 kPa)'] },
  'conexoes-ppr': { ...PPR, p: P_TERMO }, 'conexoes-cpvc': { ...CPVC, p: [...P_TERMO, 'Conector de transição'] }, 'conexoes-cobre': { ...COBRE, p: P_COBRE }, 'latao-soldaveis': { ...COBRE, p: P_COBRE },
  'conexoes-pe': { p: P_PE,  d: mm(20, 25, 32, 40, 50, 63, 90, 110, 160, 200, 250, 315), c: ['PN 10', 'PN 12,5', 'PN 16', 'Gás'] },
  latao: { ...ROSCA, p: P_ROSCA }, 'latao-rosca': { ...ROSCA, p: P_ROSCA, c: ['Rosca BSP', 'Rosca NPT'], cl: 'Tipo de rosca' },
  galv: { p: P_ROSCA,  d: dn(8, 150), c: ['Classe 10 (1,0 MPa)', 'Classe 150', 'Classe 300'] },
  'conexoes-inox': { p: P_INOX,  d: dn(8, 300), c: ['Rosca classe 150', ...SCH_INOX], cl: 'Classe / schedule' },
  'conexoes-forjadas': { p: P_FORJ,  d: dn(6, 100), c: ['Classe 2000', 'Classe 3000', 'Classe 6000', 'Classe 9000'] },
  'conexoes-solda': { p: P_SOLDA,  d: dn(15, 600), c: SCH, cl: 'Schedule' },
  flanges: { p: P_FLANGE,  d: dn(15, 600), c: [...ASME, 'PN 10', 'PN 16'] },
  grooved: { ...RANHURADO, p: P_RANH }, ranhurado: { ...RANHURADO, p: P_RANH },
  'uniao-dresser': { d: dn(15, 300), c: ['PN 10', 'PN 16'] }, 'abracadeiras-reparo': { d: dn(15, 600), c: ['PN 10', 'PN 16'] },
  'colar-tomada': { p: ['PVC com travas', 'Ferro fundido com cinta inox', 'PEAD (eletrofusão ou parafusos)'], pl: 'Tipo',  d: soDn(50, 75, 100, 150, 200, 250, 300), c: ['Saída 1/2"', 'Saída 3/4"', 'Saída 1"', 'Saída 2"'], dl: 'Diâmetro da rede', cl: 'Saída' },
  'adaptadores-caixa-dagua': { p: ['Soldável com flange e anel', 'Soldável com flanges livres', 'Roscável com flanges'], pl: 'Tipo',  d: ['20 mm x 1/2"', '25 mm x 3/4"', '32 mm x 1"', '40 mm x 1.1/4"', '50 mm x 1.1/2"', '60 mm x 2"', '75 mm x 2.1/2"', '85 mm x 3"', '110 mm x 4"'] },
  coletores: { d: ['2 saídas', '3 saídas', '4 saídas', '5 saídas', '6 saídas', '8 saídas', '10 saídas', '12 saídas'], dl: 'Número de saídas', c: ['Entrada 3/4"', 'Entrada 1"', 'Entrada 1.1/4"'], cl: 'Entrada' },
  'juntas-expansao': FLANGEADA, 'juntas-expansao-tipos': FLANGEADA,
  // válvulas
  valvulas: { p: ['Gaveta', 'Globo', 'Esfera', 'Borboleta', 'Retenção', 'Macho', 'Agulha', 'Controle', 'Segurança e alívio'], pl: 'Tipo de válvula', e: [...E_IND, 'Wafer'],  d: dn(15, 300), c: [...PN, 'Classe 150', 'Classe 300', 'Classe 600', 'Classe 800'] },
  'esfera-monobloco': { ...ESFERA, p: PASSAGEM, pl: 'Passagem', e: ['Fêmea x fêmea (rosca BSP)', 'Macho x fêmea (rosca BSP)', 'Fêmea x fêmea (rosca NPT)', 'Macho x fêmea (rosca NPT)', 'Flangeada'] }, 'esfera-tripartida': { ...ESFERA, p: PASSAGEM, pl: 'Passagem', e: ['Fêmea x fêmea (rosca BSP)', 'Fêmea x fêmea (rosca NPT)', 'Flangeada', 'Encaixe para solda (SW)', 'Solda de topo (BW)', 'Clamp sanitário'] },
  'valvulas-gas': { e: ['Rosca fêmea x fêmea', 'Rosca macho x fêmea', 'Com porca para flexível'],  d: dn(15, 50), c: ['Rosca BSP', 'Rosca NPT'], cl: 'Tipo de rosca' },
  registros: { ...ROSCA, p: ['Registro de gaveta', 'Registro de pressão', 'Registro de esfera', 'Registro para gás'], pl: 'Tipo', e: ['Rosca BSP (fêmea x fêmea)', 'Rosca BSP (macho x fêmea)', 'Soldável para PVC', 'Soldável para cobre'] }, gaveta: { e: E_IND,  d: dn(15, 600), c: [...PN, ...ASME, 'Classe 800'] }, globo: { e: E_IND,  d: dn(15, 300), c: ['PN 16', 'PN 25', 'PN 40', ...ASME, 'Classe 800'] },
  borboleta: { ...BORBOLETA, e: E_BORB, el: 'Corpo / extremidade' }, 'borboleta-wafer': { ...BORBOLETA, ...A_BORB }, 'borboleta-lug': { ...BORBOLETA, ...A_BORB }, 'borboleta-assento-resiliente': { ...BORBOLETA, e: E_BORB, el: 'Corpo / extremidade' },
  'borboleta-flangeada': { ...A_BORB,  d: dn(80, 600), c: ['PN 10', 'PN 16', 'PN 25', 'Classe 150', 'Classe 300', 'Classe 600'] },
  'borboleta-dupla-excentrica': { ...BORB_ALTA, e: E_BORB_ALTA, el: 'Corpo / extremidade' }, 'borboleta-tripla-excentrica': { ...BORB_ALTA, e: E_BORB_ALTA, el: 'Corpo / extremidade' }, 'borboleta-alto-desempenho': { ...BORB_ALTA, e: E_BORB_ALTA.slice(0, 3), el: 'Corpo / extremidade' }, 'borboleta-criogenica': { ...BORB_ALTA, e: E_BORB_ALTA, el: 'Corpo / extremidade' },
  'valvula-hidrante': { p: ['Angular 45° (predial)', 'Angular 90° (industrial)'], pl: 'Modelo', e: ['Rosca fêmea x engate storz', 'Rosca fêmea x rosca macho'],  d: ['1.1/2" (DN 40)', '2.1/2" (DN 65)'], c: ['Classe 150'] },
  controle: { e: ['Flangeada', 'Wafer', 'Encaixe para solda (SW)', 'Solda de topo (BW)'],  d: dn(15, 300), c: ['Classe 150', 'Classe 300', 'Classe 600', 'Classe 900', 'Classe 1500'] }, 'duplo-bloqueio': { e: ['Flangeada', 'Solda de topo (BW)', 'Rosca NPT', 'Flange x rosca (instrumentação)'],  d: dn(15, 600), c: ASME },
  mangote: { ...FLANGEADA, e: ['Volante', 'Redutor com volante', 'Atuador pneumático', 'Atuador elétrico', 'Pneumática de corpo fechado'], el: 'Acionamento' }, guilhotina: { ...BORBOLETA, e: ['Wafer', 'Lug'], el: 'Corpo' }, retencao: { p: ['Portinhola', 'Disco (vertical)', 'Pé com crivo', 'Dupla portinhola (wafer)'], pl: 'Tipo', e: [...RF, 'Rosca BSP (macho x fêmea)', ...E_IND.slice(2), 'Wafer'],  d: dn(15, 600), c: [...PN, 'Classe 150', 'Classe 300', 'Classe 600', 'Classe 800'] },
  redutora: { p: ['Ação direta', 'Pilotada'], pl: 'Tipo', e: E_ROSCA_FL,  d: dn(15, 300), c: PN }, ventosas: { p: ['Ventosa simples', 'Ventosa de tríplice função', 'Ventosa anti-golpe', 'Válvula de alívio', 'Antecipadora de golpe'], pl: 'Tipo', e: E_ROSCA_FL,  d: dn(15, 200), c: ['PN 10', 'PN 16', 'PN 25'] }, reguladores: { e: E_ROSCA_FL,  d: dn(15, 100), c: ['Baixa pressão', 'Média pressão', 'Alta pressão'], cl: 'Faixa de pressão' },
  purgadores: { ...VAPOR, d: dn(15, 50), p: ['Boia', 'Balde invertido', 'Termodinâmico', 'Termostático'], pl: 'Tipo', e: E_VAPOR }, 'eliminadores-ar': { ...VAPOR, d: dn(15, 50), e: ['Rosca BSP (macho)', 'Rosca BSP (fêmea)', 'Rosca NPT (macho)', 'Rosca NPT (fêmea)'] }, 'controlador-temperatura': { ...VAPOR, e: E_VAPOR }, 'separadores-vapor': { ...VAPOR, e: E_VAPOR }, visores: { ...VAPOR, e: E_VAPOR }, 'descarga-fundo': { ...VAPOR, e: E_VAPOR },
  macho: { p: ['Passagem regular', 'Passagem plena (integral)', 'Passagem reduzida'], pl: 'Passagem', e: E_ROSCA_FL,  d: dn(8, 300), c: [...PN, 'Classe 150', 'Classe 300', 'Classe 600'] }, agulha: { e: ['Rosca NPT', 'Anilha (compressão)', 'Encaixe para solda (SW)'],  d: dn(6, 25), c: ['3000 psi', '6000 psi', '10000 psi'] },
  solenoides: { ...ROSCA, e: E_ROSCA_FL, p: ['Normalmente fechada (NF)', 'Normalmente aberta (NA)'], pl: 'Tipo', c: ['24 V', '127 V', '220 V'], cl: 'Tensão da bobina' }, seguranca: { p: ['Segurança (vapor e gases)', 'Alívio (líquidos)'], pl: 'Tipo', e: E_ROSCA_FL,  d: dn(15, 100), c: ['Classe 150', 'Classe 300', 'PN 16', 'PN 40'] },
  boia: { p: ['Torneira de boia (caixa d’água)', 'Válvula de boia industrial', 'Válvula de controle de nível'], pl: 'Tipo', e: ['Rosca macho', 'Rosca fêmea', 'Flangeada'],  d: dn(15, 100), c: ['Baixa pressão', 'Alta pressão'], cl: 'Pressão' }, termostaticas: { e: ['Rosca macho x fêmea', 'Rosca fêmea x fêmea', 'Compressão (anilha)'],  d: dn(15, 50) },
  // acessórios
  filtros: { d: dn(15, 300), c: [...PN, 'Classe 150', 'Classe 300', 'Classe 800'] }, juntas: { d: dn(15, 600), c: ['PN 10', 'PN 16', ...ASME], dl: 'Diâmetro do flange' },
  isolamento: { d: [...mm(15, 22, 28, 35, 42, 54), ...dn(15, 150)], dl: 'Diâmetro do tubo', c: ['9 mm', '13 mm', '19 mm', '25 mm', '32 mm'], cl: 'Espessura' },
  suportes: { d: dn(15, 300), dl: 'Diâmetro do tubo' }, mangueiras: { d: ['1.1/2" (38 mm)', '2.1/2" (63 mm)'], c: ['Tipo 1', 'Tipo 2', 'Tipo 3', 'Tipo 4', 'Tipo 5'], cl: 'Tipo (incêndio)' },
  flexiveis: { d: ['1/2"', '3/4"'] }, medidores: { d: ['50 mm', '63 mm', '100 mm', '150 mm'], dl: 'Mostrador do manômetro', c: ['0 a 4 bar', '0 a 6 bar', '0 a 10 bar', '0 a 16 bar', '0 a 25 bar'], cl: 'Escala' },
  hidrometros: { d: dn(15, 150) }, cavaletes: { d: dn(15, 50) }, rotametros: { d: dn(15, 100) },
  sprinklers: { d: ['1/2" (DN 15)', '3/4" (DN 20)'], dl: 'Rosca', c: ['K 5,6 (80)', 'K 8,0 (115)', 'K 11,2 (160)', 'K 14 (200)', 'K 25 (360)'], cl: 'Fator K' },
  'corta-fogo': { d: soDn(40, 50, 75, 100, 150), dl: 'Diâmetro do tubo' },
};
