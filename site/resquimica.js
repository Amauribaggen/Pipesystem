// ===== Tabela de Resistência Química (primeira versão e ampliação, 30/11/2026) =====
// Compilação própria da PipeSystem, para orientação. Cruza as classificações publicadas na ISO/TR 10358 (tubos e conexões
// plásticos), DIN 8061 Suppl. 1 (PVC-U), DIN 8075 Suppl. 1 (PE), DIN 8078 Suppl. 1 (PP), ISO 4433 (PE, PP, PVDF) e
// fichas públicas de resistência química de fabricantes de tubos, válvulas e vedações. Não copia a tabela de nenhum deles.
// Classes por temperatura, na ordem de RQ_TEMPS: A resistente, B resistência limitada, C não recomendado, - sem dado.
// Se a classe some antes do fim da série, a temperatura fica "sem dado"; um C se mantém nas temperaturas acima
// (se não resiste no frio, não resiste no quente). Acima da temperatura máxima do material a célula fica "fora do limite".
const RQ_TEMPS = [20, 40, 60, 80, 100];
// id: [nome, família, temperatura máxima de serviço (°C), observação]
const RQ_MATERIAIS = {
  pvc: ['PVC-U', 'Plásticos', 60, 'PVC rígido (água fria, esgoto, irrigação, processo). Acima de 45 °C a pressão admissível cai bastante.'],
  cpvc: ['CPVC', 'Plásticos', 90, 'PVC clorado (água quente, sprinklers, processo).'],
  pp: ['PP (PP-H / PP-R)', 'Plásticos', 100, 'Polipropileno homopolímero (processo) e copolímero random (água quente). PP-R em água quente até 70 °C contínuo e 95 °C de pico.'],
  pead: ['PEAD (PE 80 / PE 100)', 'Plásticos', 60, 'Polietileno de alta densidade. Com pressão, 40 °C (ISO 13761); sem pressão, até 60 °C.'],
  pvdf: ['PVDF', 'Plásticos', 140, 'Fluoropolímero para químicos agressivos e água ultrapura. Não gosta de bases fortes quentes, cetonas e ésteres.'],
  pex: ['PEX', 'Plásticos', 95, 'Polietileno reticulado (água quente e fria, aquecimento). Poucos dados de químicos agressivos publicados.'],
  abs: ['ABS', 'Plásticos', 60, 'Usado em ar comprimido, drenagem e processo leve. Sensível a solventes e a fissura sob tensão.'],
  prfv: ['PRFV (éster-vinílica)', 'Plásticos', 100, 'Plástico reforçado com fibra de vidro, resina éster-vinílica e barreira química. Com flúor, ácido fluorídrico e bases fortes, a barreira deve ser de véu sintético (não de vidro). A classe muda com a resina: poliéster ortoftálico resiste bem menos.'],
  pb: ['PB (polibutileno)', 'Plásticos', 95, 'Água quente e fria e aquecimento. Poucos dados publicados com químicos; sensível a cloro e oxidantes.'],
  aco: ['Aço carbono', 'Metais', 400, 'Sem revestimento. Com galvanização, epóxi ou cimento a resistência muda: consulte a ficha do revestimento.'],
  inox304: ['Aço inox 304', 'Metais', 400, 'Sujeito a pite e corrosão sob tensão com cloretos, principalmente acima de 50 °C.'],
  inox316: ['Aço inox 316', 'Metais', 400, 'Com molibdênio: resiste melhor a cloretos e ácidos fracos que o 304.'],
  duplex: ['Aço inox duplex 2205', 'Metais', 300, 'Austenítico-ferrítico, com mais cromo e molibdênio: bem mais resistente a cloretos e à corrosão sob tensão que o 316.'],
  cobre: ['Cobre', 'Metais', 200, 'Atacado por amônia, ácidos oxidantes e cloro úmido.'],
  latao: ['Latão / bronze', 'Metais', 200, 'Latão sofre dezincificação em água agressiva e corrosão sob tensão com amônia; bronze resiste um pouco melhor.'],
  ferro: ['Ferro fundido', 'Metais', 300, 'Cinzento, dúctil ou maleável, sem revestimento interno: os três têm o mesmo comportamento químico; muda só o mecânico. O maleável das conexões roscadas quase sempre é galvanizado: nesse caso, veja Aço e ferro galvanizados.'],
  galv: ['Aço e ferro galvanizados', 'Metais', 200, 'Aço (tubo NBR 5580) ou ferro maleável (conexões roscadas) com camada de zinco por imersão a quente. Vale a classe do zinco enquanto a camada existe: atacado por ácidos e bases (pH abaixo de 6 ou acima de 12), por água mole ou com muito CO₂ e pela água quente acima de cerca de 60 °C. Depois que o zinco se consome, vale a classe do aço carbono.'],
  alu: ['Alumínio', 'Metais', 200, 'Ligas comuns (6xxx e 5xxx). Atacado por bases (pH acima de 9), ácidos minerais, cloretos com íons de cobre e mercúrio.'],
  epdm: ['EPDM', 'Vedações', 120, 'Borracha para água, vapor leve, ácidos e bases diluídos. Não serve para óleos, combustíveis e solventes de petróleo.'],
  nbr: ['NBR (nitrílica)', 'Vedações', 100, 'Borracha para óleos, combustíveis e gás. Fraca com ozônio, oxidantes e cetonas.'],
  fkm: ['FKM (Viton®)', 'Vedações', 200, 'Fluorelastômero para combustíveis, solventes aromáticos e ácidos. Fraco com cetonas, ésteres, aminas e água quente.'],
  ptfe: ['PTFE (Teflon®)', 'Vedações', 260, 'Inerte a quase todos os químicos. Exceções: metais alcalinos fundidos e flúor elementar.'],
};
const RQ_FAMILIAS = ['Plásticos', 'Metais', 'Vedações'];
// palavras-chave de cada material para as buscas do site e do Pro (sinônimos, nomes comerciais e inglês)
const RQ_CHAVES_MAT = {
  pvc: 'PVC rígido PVC-U uPVC policloreto de vinila tubo soldável marrom rigid PVC', cpvc: 'CPVC PVC clorado policloreto de vinila clorado água quente Aquatherm chlorinated PVC',
  pp: 'polipropileno PPR PP-R PP-H PP-RCT termofusão polypropylene', pead: 'PEAD PE PE100 PE80 polietileno alta densidade HDPE polyethylene',
  pvdf: 'PVDF polifluoreto de vinilideno Kynar fluoropolímero polyvinylidene fluoride', pex: 'PEX PE-X polietileno reticulado cross-linked polyethylene',
  abs: 'ABS acrilonitrila butadieno estireno', prfv: 'PRFV fibra de vidro FRP GRP resina éster-vinílica vinyl ester fiberglass',
  pb: 'PB polibutileno polibuteno polybutylene', aco: 'aço carbono aço preto galvanizado A106 A53 NBR 5580 carbon steel',
  inox304: 'inox 304 aço inoxidável AISI 304 304L stainless steel', inox316: 'inox 316 aço inoxidável AISI 316 316L molibdênio stainless steel',
  duplex: 'duplex 2205 S32205 S31803 aço inoxidável duplex stainless', cobre: 'cobre tubo de cobre NBR 13206 copper', latao: 'latão bronze liga de cobre brass bronze',
  ferro: 'ferro fundido dúctil cinzento maleável nodular FoFo cast iron ductile iron malleable iron', galv: 'galvanizado aço galvanizado ferro maleável galvanizado zincado zinco conexão galvanizada NBR 5580 NBR 6943 galvanized steel malleable iron', alu: 'alumínio aluminum aluminium',
  epdm: 'EPDM borracha etileno propileno dieno vedação anel junta rubber', nbr: 'NBR borracha nitrílica Buna-N nitrile vedação anel O-ring',
  fkm: 'FKM Viton fluorelastômero FPM vedação O-ring fluoroelastomer', ptfe: 'PTFE Teflon politetrafluoretileno fita veda-rosca vedação',
};
// nome completo por trás de cada sigla
const RQ_NOME = {
  pvc: 'Policloreto de vinila não plastificado (PVC rígido)', cpvc: 'Policloreto de vinila clorado', pp: 'Polipropileno: homopolímero (PP-H) e copolímero random (PP-R)',
  pead: 'Polietileno de alta densidade (PE 80 e PE 100)', pvdf: 'Polifluoreto de vinilideno', pex: 'Polietileno reticulado', abs: 'Acrilonitrila-butadieno-estireno',
  prfv: 'Plástico reforçado com fibra de vidro, com resina éster-vinílica', pb: 'Polibutileno (polibuteno-1)',
  aco: 'Aço carbono sem revestimento', inox304: 'Aço inoxidável austenítico AISI 304', inox316: 'Aço inoxidável austenítico AISI 316, com molibdênio',
  duplex: 'Aço inoxidável duplex (austenítico-ferrítico) UNS S32205', cobre: 'Cobre', latao: 'Latão (cobre e zinco) e bronze (cobre e estanho)',
  ferro: 'Ferro fundido cinzento, dúctil ou maleável (sem revestimento)', galv: 'Aço ou ferro maleável com revestimento de zinco por imersão a quente', alu: 'Alumínio e suas ligas', epdm: 'Borracha de etileno-propileno-dieno', nbr: 'Borracha nitrílica (acrilonitrila-butadieno)',
  fkm: 'Fluorelastômero (Viton® é marca da Chemours)', ptfe: 'Politetrafluoretileno (Teflon® é marca da Chemours)',
};
const RQ_CLASSES = { A: 'Resistente', B: 'Resistência limitada', C: 'Não recomendado', '-': 'Sem dado', X: 'Fora do limite de temperatura do material' };

// Fluidos: id, n nome, c concentração, g grupo, k palavras-chave (sinônimos, inglês, fórmula), r classes por material, obs
const RQ_FLUIDOS = [
  // ---- Água e saneamento ----
  { id: 'agua-potavel', n: 'Água potável', c: '—', g: 'Água e saneamento', k: 'água fria água quente drinking water H2O abastecimento',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAAA', pead: 'AAA', pvdf: 'AAAAA', pex: 'AAAA', abs: 'AAA', aco: 'BBBBB', inox304: 'AAAAA', inox316: 'AAAAA', cobre: 'AAAAA', latao: 'AAAAA', ferro: 'BBBBB', epdm: 'AAAAA', nbr: 'AAAAB', fkm: 'AAABC', ptfe: 'AAAAA', prfv: 'AAAAA', pb: 'AAAA', duplex: 'AAAAA', alu: 'BB', galv: 'AABCC' },
    obs: 'Aço carbono e ferro fundido sem revestimento corroem (ferrugem, água vermelha): use galvanizado, cimento ou epóxi. FKM comum não serve para água quente contínua.' },
  { id: 'agua-desmineralizada', n: 'Água deionizada / desmineralizada', c: '—', g: 'Água e saneamento', k: 'água DI osmose reversa ultrapura demineralized deionized water',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAAA', pead: 'AAA', pvdf: 'AAAAA', pex: 'AAAA', abs: 'AAA', aco: 'C', inox304: 'AAAAA', inox316: 'AAAAA', cobre: 'BB', latao: 'BB', ferro: 'C', epdm: 'AAAA', nbr: 'AAA', fkm: 'AAB', ptfe: 'AAAAA', prfv: 'AAAAA', pb: 'AAAA', duplex: 'AAAAA', alu: 'AB', galv: 'C' },
    obs: 'Água agressiva: dissolve metais e contamina o processo. Para água ultrapura, prefira PVDF ou PP natural sem pigmento.' },
  { id: 'agua-mar', n: 'Água do mar / salmoura', c: '3,5% de sais', g: 'Água e saneamento', k: 'água salgada seawater brine cloreto',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAAA', pex: 'AAA', abs: 'AAA', aco: 'C', inox304: 'BC', inox316: 'BBC', cobre: 'BB', latao: 'C', ferro: 'C', epdm: 'AAAA', nbr: 'AAAA', fkm: 'AAAA', ptfe: 'AAAAA', prfv: 'AAAAA', pb: 'AAA', duplex: 'AAAB', alu: 'BC', galv: 'BBC' },
    obs: 'Inox sofre pite e corrosão em frestas com cloretos; para água do mar quente use duplex, superaustenítico ou plástico. Cobre-níquel (90/10) é a liga de cobre indicada.' },
  { id: 'agua-piscina', n: 'Água clorada de piscina', c: 'até 5 ppm de cloro livre', g: 'Água e saneamento', k: 'piscina cloro livre swimming pool chlorinated water',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAB', pead: 'AAB', pvdf: 'AAAAA', pex: 'AAB', abs: 'AA', aco: 'C', inox304: 'B', inox316: 'AB', cobre: 'AB', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'B', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAAA', pb: 'AB', duplex: 'AAA', alu: 'C', galv: 'BC' },
    obs: 'O cloro dosado puro (hipoclorito concentrado) é muito mais agressivo: veja Hipoclorito de sódio.' },
  { id: 'esgoto', n: 'Esgoto doméstico', c: '—', g: 'Água e saneamento', k: 'esgoto sanitário sewage wastewater efluente',
    r: { pvc: 'AAA', cpvc: 'AAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AAA', abs: 'AA', aco: 'C', inox304: 'AAA', inox316: 'AAA', cobre: 'B', latao: 'B', ferro: 'BB', epdm: 'AAA', nbr: 'AAA', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAAA', pb: 'AA', duplex: 'AAA', alu: 'B', galv: 'B' },
    obs: 'O gás sulfídrico das redes vira ácido sulfúrico na parte de cima de tubos e poços de concreto e metal (corrosão por H₂S).' },
  { id: 'chorume', n: 'Chorume (lixiviado de aterro)', c: '—', g: 'Água e saneamento', k: 'lixiviado aterro sanitário leachate',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'AA', pead: 'AA', pvdf: 'AA', pex: 'A', abs: 'A', aco: 'C', inox304: 'B', inox316: 'B', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'A', nbr: 'A', fkm: 'A', ptfe: 'AA', prfv: 'AA', pb: 'A', duplex: 'AA', alu: 'C', galv: 'C' },
    obs: 'Composição muito variável (ácidos orgânicos, amônia, cloretos e solventes): confirme com a análise do efluente.' },
  { id: 'h2s', n: 'Gás sulfídrico (H₂S) úmido', c: 'traços, biogás e esgoto', g: 'Água e saneamento', k: 'sulfeto de hidrogênio hydrogen sulfide biogás H2S',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'AA', pead: 'AA', pvdf: 'AA', pex: 'A', abs: 'A', aco: 'C', inox304: 'B', inox316: 'A', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'A', nbr: 'B', fkm: 'A', ptfe: 'AA', prfv: 'AA', pb: 'A', duplex: 'AA', alu: 'AA', galv: 'B' } },

  // ---- Tratamento de água ----
  { id: 'hipoclorito-12', n: 'Hipoclorito de sódio', c: '12,5% (cloro ativo)', g: 'Tratamento de água', k: 'cloro líquido sodium hypochlorite NaOCl alvejante',
    r: { pvc: 'AAB', cpvc: 'AAB', pp: 'BC', pead: 'AB', pvdf: 'AAAB', pex: 'BC', abs: 'C', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AB', nbr: 'C', fkm: 'AAB', ptfe: 'AAAAA', prfv: 'AAB', pb: 'C', duplex: 'C', alu: 'C', galv: 'C' },
    obs: 'Libera gás com o tempo: prefira válvulas com dreno de alívio. Guarde longe do sol. Nenhum metal comum resiste.' },
  { id: 'hipoclorito-1', n: 'Hipoclorito de sódio diluído', c: 'até 1% (água sanitária diluída)', g: 'Tratamento de água', k: 'água sanitária desinfecção cloro diluído bleach',
    r: { pvc: 'AAA', cpvc: 'AAA', pp: 'AB', pead: 'AA', pvdf: 'AAAA', pex: 'AB', abs: 'B', aco: 'C', inox304: 'B', inox316: 'B', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AA', nbr: 'B', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAA', pb: 'B', duplex: 'AB', alu: 'C', galv: 'C' } },
  { id: 'cloro-gas', n: 'Cloro gás seco', c: '100%', g: 'Tratamento de água', k: 'cloro gasoso chlorine gas Cl2 clorador',
    r: { pvc: 'B', cpvc: 'B', pp: 'C', pead: 'C', pvdf: 'AAA', pex: 'C', abs: 'C', aco: 'A', inox304: 'B', inox316: 'B', cobre: 'A', latao: 'A', ferro: 'B', epdm: 'C', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA', prfv: 'AA', pb: 'C', duplex: 'B', alu: 'C', galv: 'C' },
    obs: 'Seco, o cloro corrói pouco o aço; com umidade fica muito agressivo a todos os metais. Use materiais e válvulas próprios para cloro.' },
  { id: 'dioxido-cloro', n: 'Dióxido de cloro em água', c: 'até 0,5%', g: 'Tratamento de água', k: 'dióxido de cloro chlorine dioxide ClO2',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'B', pead: 'B', pvdf: 'AAA', pex: 'C', abs: 'C', aco: 'C', inox304: 'B', inox316: 'B', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'B', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA', prfv: 'AA', pb: 'C', duplex: 'B', alu: 'C', galv: 'C' },
    obs: 'Ataca polietileno e PEX mesmo em doses de água potável ao longo dos anos.' },
  { id: 'ozonio', n: 'Água ozonizada', c: 'ozônio dissolvido', g: 'Tratamento de água', k: 'ozônio ozone O3 ozonização',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'B', pead: 'B', pvdf: 'AAA', pex: 'B', abs: 'C', aco: 'C', inox304: 'AA', inox316: 'AA', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'B', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA', prfv: 'AB', pb: 'C', duplex: 'AA', alu: 'A', galv: 'C' } },
  { id: 'sulfato-aluminio', n: 'Sulfato de alumínio', c: 'solução', g: 'Tratamento de água', k: 'coagulante aluminum sulfate alúmen',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'B', inox316: 'AB', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAAA', pb: 'AA', duplex: 'AAA', alu: 'B', galv: 'C' } },
  { id: 'cloreto-ferrico', n: 'Cloreto férrico', c: '40%', g: 'Tratamento de água', k: 'coagulante ferric chloride FeCl3 percloreto',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'A', abs: 'AA', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AAA', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAAA', pb: 'A', duplex: 'C', alu: 'C', galv: 'C' },
    obs: 'Ataca todos os metais comuns, inclusive inox: use só plástico, PTFE ou revestimento.' },
  { id: 'pac', n: 'Policloreto de alumínio (PAC)', c: 'solução comercial', g: 'Tratamento de água', k: 'PAC coagulante polyaluminium chloride',
    r: { pvc: 'AAA', cpvc: 'AAA', pp: 'AAA', pead: 'AAA', pvdf: 'AAA', pex: 'A', abs: 'A', aco: 'C', inox304: 'C', inox316: 'B', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AA', nbr: 'AA', fkm: 'AA', ptfe: 'AAAAA', prfv: 'AAA', pb: 'A', duplex: 'B', alu: 'C', galv: 'C' } },
  { id: 'acido-fluossilicico', n: 'Ácido fluossilícico', c: '20%', g: 'Tratamento de água', k: 'fluoretação flúor fluosilicic acid H2SiF6',
    r: { pvc: 'AAA', cpvc: 'AA', pp: 'AAA', pead: 'AAA', pvdf: 'AAA', pex: 'A', abs: 'B', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AA', nbr: 'B', fkm: 'AA', ptfe: 'AAAAA', prfv: 'AA', pb: 'A', duplex: 'C', alu: 'C', galv: 'C' } },
  { id: 'cal', n: 'Hidróxido de cálcio (leite de cal)', c: 'saturado', g: 'Tratamento de água', k: 'cal hidratada lime calcium hydroxide correção de pH',
    r: { pvc: 'AAA', cpvc: 'AAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAA', pex: 'AA', abs: 'AA', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'A', latao: 'B', ferro: 'AA', epdm: 'AAA', nbr: 'AA', fkm: 'AB', ptfe: 'AAAAA', prfv: 'AAA', pb: 'AA', duplex: 'AAA', alu: 'C', galv: 'C' },
    obs: 'Forma incrustação: prefira traçados com limpeza fácil e velocidade suficiente.' },
  { id: 'permanganato', n: 'Permanganato de potássio', c: '10%', g: 'Tratamento de água', k: 'permanganato potassium permanganate KMnO4 oxidante',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'AB', pead: 'AB', pvdf: 'AAA', pex: 'B', abs: 'B', aco: 'B', inox304: 'AA', inox316: 'AA', cobre: 'B', latao: 'B', ferro: 'B', epdm: 'A', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA', prfv: 'AA', pb: 'B', duplex: 'AA', alu: 'B', galv: 'B' } },

  // ---- Ácidos ----
  { id: 'hcl-10', n: 'Ácido clorídrico', c: '10%', g: 'Ácidos', k: 'ácido muriático diluído hydrochloric acid HCl',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAB', pead: 'AAA', pvdf: 'AAAAA', pex: 'AA', abs: 'AB', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AAB', nbr: 'BC', fkm: 'AAAA', ptfe: 'AAAAA', prfv: 'AAAA', pb: 'AA', duplex: 'C', alu: 'C', galv: 'C' } },
  { id: 'hcl-36', n: 'Ácido clorídrico concentrado', c: '30 a 36% (muriático)', g: 'Ácidos', k: 'ácido muriático hydrochloric acid HCl concentrado',
    r: { pvc: 'AAB', cpvc: 'AAAB', pp: 'AAB', pead: 'AAB', pvdf: 'AAAAB', pex: 'B', abs: 'BC', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'BC', nbr: 'C', fkm: 'AAAB', ptfe: 'AAAAA', prfv: 'AAB', pb: 'B', duplex: 'C', alu: 'C', galv: 'C' },
    obs: 'Desprende vapores que passam por difusão em PP e PE e corroem o que estiver por perto: ventile e afaste metais.' },
  { id: 'h2so4-10', n: 'Ácido sulfúrico', c: '10%', g: 'Ácidos', k: 'sulfuric acid H2SO4 diluído',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAAB', pead: 'AAA', pvdf: 'AAAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'C', inox316: 'BC', cobre: 'BC', latao: 'C', ferro: 'C', epdm: 'AAAB', nbr: 'B', fkm: 'AAAA', ptfe: 'AAAAA', prfv: 'AAAA', pb: 'AA', duplex: 'AB', alu: 'C', galv: 'C' } },
  { id: 'h2so4-50', n: 'Ácido sulfúrico', c: '50%', g: 'Ácidos', k: 'sulfuric acid H2SO4',
    r: { pvc: 'AAB', cpvc: 'AAAB', pp: 'AAB', pead: 'AAB', pvdf: 'AAAAB', pex: 'B', abs: 'BC', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AB', nbr: 'C', fkm: 'AAAB', ptfe: 'AAAAA', prfv: 'AAB', pb: 'B', duplex: 'C', alu: 'C', galv: 'C' } },
  { id: 'h2so4-98', n: 'Ácido sulfúrico concentrado', c: '96 a 98%', g: 'Ácidos', k: 'sulfuric acid H2SO4 concentrado',
    r: { pvc: 'BC', cpvc: 'BC', pp: 'BC', pead: 'BC', pvdf: 'AAB', pex: 'C', abs: 'C', aco: 'AC', inox304: 'B', inox316: 'B', cobre: 'C', latao: 'C', ferro: 'BC', epdm: 'C', nbr: 'C', fkm: 'AB', ptfe: 'AAAAA', prfv: 'C', pb: 'C', duplex: 'B', alu: 'C', galv: 'C' },
    obs: 'Concentrado e frio, é guardado em aço carbono (forma camada protetora); diluído ou com velocidade alta, corrói rápido. Ao diluir, sempre ácido na água: a reação esquenta muito.' },
  { id: 'hno3-10', n: 'Ácido nítrico', c: '10%', g: 'Ácidos', k: 'nitric acid HNO3',
    r: { pvc: 'AAB', cpvc: 'AAAB', pp: 'AAB', pead: 'AAB', pvdf: 'AAAA', pex: 'B', abs: 'B', aco: 'C', inox304: 'AAAA', inox316: 'AAAA', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'B', nbr: 'C', fkm: 'AAAB', ptfe: 'AAAAA', prfv: 'AAB', pb: 'B', duplex: 'AAA', alu: 'C', galv: 'C' } },
  { id: 'hno3-65', n: 'Ácido nítrico concentrado', c: '65%', g: 'Ácidos', k: 'nitric acid HNO3 concentrado',
    r: { pvc: 'BC', cpvc: 'BC', pp: 'C', pead: 'C', pvdf: 'AAB', pex: 'C', abs: 'C', aco: 'C', inox304: 'AAB', inox316: 'AAB', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'C', nbr: 'C', fkm: 'BC', ptfe: 'AAAAA', prfv: 'C', pb: 'C', duplex: 'AAB', alu: 'C', galv: 'C' },
    obs: 'Oxidante forte: ataca as poliolefinas e quase todas as borrachas.' },
  { id: 'h3po4-50', n: 'Ácido fosfórico', c: '50%', g: 'Ácidos', k: 'phosphoric acid H3PO4',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAAA', pex: 'A', abs: 'AB', aco: 'C', inox304: 'B', inox316: 'AAB', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AAA', nbr: 'B', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAAA', pb: 'AA', duplex: 'AAB', alu: 'C', galv: 'C' } },
  { id: 'acetico-10', n: 'Ácido acético (vinagre)', c: '10%', g: 'Ácidos', k: 'vinagre acetic acid CH3COOH',
    r: { pvc: 'AAB', cpvc: 'AAB', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AB', aco: 'C', inox304: 'AAA', inox316: 'AAAA', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'B', fkm: 'B', ptfe: 'AAAAA', prfv: 'AAA', pb: 'AA', duplex: 'AAAA', alu: 'B', galv: 'C' } },
  { id: 'acetico-glacial', n: 'Ácido acético glacial', c: '100%', g: 'Ácidos', k: 'acetic acid glacial',
    r: { pvc: 'BC', cpvc: 'C', pp: 'AAB', pead: 'AAB', pvdf: 'AB', pex: 'B', abs: 'C', aco: 'C', inox304: 'AB', inox316: 'AAB', cobre: 'B', latao: 'C', ferro: 'C', epdm: 'AB', nbr: 'C', fkm: 'C', ptfe: 'AAAAA', prfv: 'BC', pb: 'B', duplex: 'AAB', alu: 'AA', galv: 'C' } },
  { id: 'citrico', n: 'Ácido cítrico', c: '10%', g: 'Ácidos', k: 'citric acid limpeza',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'AAA', inox316: 'AAAA', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAAA', pb: 'AA', duplex: 'AAAA', alu: 'B', galv: 'C' } },
  { id: 'hf-40', n: 'Ácido fluorídrico', c: '40%', g: 'Ácidos', k: 'hydrofluoric acid HF',
    r: { pvc: 'BC', cpvc: 'B', pp: 'AAB', pead: 'AAB', pvdf: 'AAAA', abs: 'C', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'B', nbr: 'C', fkm: 'AB', ptfe: 'AAAAA', prfv: 'C', pb: '', duplex: 'C', alu: 'C', galv: 'C' },
    obs: 'Muito tóxico, atravessa a pele. Ataca vidro e cerâmica. Projeto só com especialista.' },
  { id: 'borico', n: 'Ácido bórico', c: 'saturado', g: 'Ácidos', k: 'boric acid H3BO3',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'B', inox304: 'AAA', inox316: 'AAA', cobre: 'B', latao: 'B', ferro: 'B', epdm: 'AAA', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAAA', pb: 'AA', duplex: 'AAA', alu: 'B', galv: 'B' } },

  // ---- Bases ----
  { id: 'naoh-10', n: 'Hidróxido de sódio (soda cáustica)', c: '10%', g: 'Bases', k: 'soda cáustica sodium hydroxide NaOH caustic',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAAA', pead: 'AAA', pvdf: 'ABC', pex: 'AAA', abs: 'AA', aco: 'AAB', inox304: 'AAAB', inox316: 'AAAB', cobre: 'B', latao: 'B', ferro: 'AAB', epdm: 'AAAA', nbr: 'AB', fkm: 'BC', ptfe: 'AAAAA', prfv: 'AAB', pb: 'AA', duplex: 'AAAB', alu: 'C', galv: 'C' } },
  { id: 'naoh-50', n: 'Hidróxido de sódio (soda cáustica)', c: '50%', g: 'Bases', k: 'soda cáustica sodium hydroxide NaOH caustic concentrada',
    r: { pvc: 'AAB', cpvc: 'AAB', pp: 'AAAA', pead: 'AAA', pvdf: 'BC', pex: 'AA', abs: 'B', aco: 'AB', inox304: 'AAB', inox316: 'AAB', cobre: 'B', latao: 'C', ferro: 'AB', epdm: 'AAA', nbr: 'B', fkm: 'C', ptfe: 'AAAAA', prfv: 'AB', pb: 'A', duplex: 'AAB', alu: 'C', galv: 'C' },
    obs: 'Aço carbono quente com soda concentrada sofre fragilização cáustica: acima de 60 °C, alivie as tensões das soldas ou use inox/níquel.' },
  { id: 'koh', n: 'Hidróxido de potássio', c: '30%', g: 'Bases', k: 'potassa cáustica potassium hydroxide KOH',
    r: { pvc: 'AAB', cpvc: 'AAB', pp: 'AAAA', pead: 'AAA', pvdf: 'BC', pex: 'AA', abs: 'B', aco: 'AB', inox304: 'AAB', inox316: 'AAB', cobre: 'B', latao: 'C', ferro: 'AB', epdm: 'AAA', nbr: 'B', fkm: 'C', ptfe: 'AAAAA', prfv: 'AB', pb: 'A', duplex: 'AAB', alu: 'C', galv: 'C' } },
  { id: 'amonia', n: 'Amônia em solução (hidróxido de amônio)', c: '25%', g: 'Bases', k: 'amoníaco ammonium hydroxide NH4OH ammonia',
    r: { pvc: 'AAB', cpvc: 'AB', pp: 'AAA', pead: 'AAA', pvdf: 'AAB', pex: 'A', abs: 'B', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'C', latao: 'C', ferro: 'AB', epdm: 'AAA', nbr: 'B', fkm: 'C', ptfe: 'AAAAA', prfv: 'AB', pb: 'A', duplex: 'AAA', alu: 'AB', galv: 'C' },
    obs: 'Cobre, latão e bronze sofrem corrosão sob tensão com amônia (trincas): não use em sistemas de amônia.' },
  { id: 'barrilha', n: 'Carbonato de sódio (barrilha)', c: 'solução', g: 'Bases', k: 'barrilha soda ash sodium carbonate Na2CO3 correção de pH',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAA', pex: 'AA', abs: 'AA', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'B', latao: 'B', ferro: 'AA', epdm: 'AAA', nbr: 'AA', fkm: 'B', ptfe: 'AAAAA', prfv: 'AAB', pb: 'AA', duplex: 'AAA', alu: 'C', galv: 'B' } },

  // ---- Sais e oxidantes ----
  { id: 'nacl', n: 'Cloreto de sódio', c: 'saturado', g: 'Sais e oxidantes', k: 'sal salmoura brine sodium chloride NaCl',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'BC', inox316: 'AB', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAAA', pb: 'AA', duplex: 'AAAB', alu: 'B', galv: 'C' } },
  { id: 'sulfato-cobre', n: 'Sulfato de cobre', c: 'solução', g: 'Sais e oxidantes', k: 'copper sulfate CuSO4 algicida',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'AA', inox316: 'AA', cobre: 'A', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAAA', pb: 'AA', duplex: 'AAA', alu: 'C', galv: 'C' } },
  { id: 'peroxido-30', n: 'Peróxido de hidrogênio (água oxigenada)', c: '30%', g: 'Sais e oxidantes', k: 'água oxigenada hydrogen peroxide H2O2',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'AB', pead: 'AB', pvdf: 'AAA', pex: 'B', abs: 'B', aco: 'C', inox304: 'AB', inox316: 'AAB', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AB', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA', prfv: 'AB', pb: 'B', duplex: 'AAB', alu: 'AA', galv: 'C' },
    obs: 'Metais e sujeira catalisam a decomposição (gás e calor): sistema limpo, passivado e com alívio de pressão.' },

  // ---- Solventes ----
  { id: 'acetona', n: 'Acetona', c: '100%', g: 'Solventes', k: 'cetona acetone propanona',
    r: { pvc: 'C', cpvc: 'C', pp: 'AAB', pead: 'AAB', pvdf: 'C', pex: 'AB', abs: 'C', aco: 'AAA', inox304: 'AAA', inox316: 'AAA', cobre: 'AAA', latao: 'AAA', ferro: 'AAA', epdm: 'AA', nbr: 'C', fkm: 'C', ptfe: 'AAAAA', prfv: 'C', pb: 'B', duplex: 'AAA', alu: 'AAA', galv: 'AA' },
    obs: 'Dissolve PVC, CPVC e ABS (é base de solda química). Um dos poucos fluidos em que PVDF e FKM falham.' },
  { id: 'etanol', n: 'Álcool etílico (etanol)', c: '96%', g: 'Solventes', k: 'álcool etanol ethanol ethyl alcohol combustível',
    r: { pvc: 'AAB', cpvc: 'AB', pp: 'AAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'B', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'AA', nbr: 'AB', fkm: 'AB', ptfe: 'AAAAA', prfv: 'AB', pb: 'AA', duplex: 'AAA', alu: 'AA', galv: 'AA' } },
  { id: 'metanol', n: 'Álcool metílico (metanol)', c: '100%', g: 'Solventes', k: 'metanol methanol methyl alcohol',
    r: { pvc: 'AA', cpvc: 'B', pp: 'AAA', pead: 'AAA', pvdf: 'AAA', pex: 'A', abs: 'B', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'AA', nbr: 'A', fkm: 'C', ptfe: 'AAAAA', prfv: 'AB', pb: 'AA', duplex: 'AAA', alu: 'B', galv: 'B' },
    obs: 'O FKM comum incha com metanol; existem graus especiais de FKM para metanol.' },
  { id: 'isopropanol', n: 'Álcool isopropílico', c: '100%', g: 'Solventes', k: 'isopropanol IPA isopropyl alcohol',
    r: { pvc: 'AA', cpvc: 'AB', pp: 'AAA', pead: 'AAA', pvdf: 'AAA', pex: 'A', abs: 'B', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'AA', nbr: 'AB', fkm: 'AA', ptfe: 'AAAAA', prfv: 'AB', pb: 'AA', duplex: 'AAA', alu: 'AA', galv: 'AA' } },
  { id: 'tolueno', n: 'Tolueno / xileno', c: '100%', g: 'Solventes', k: 'toluol xilol aromático toluene xylene thinner',
    r: { pvc: 'C', cpvc: 'C', pp: 'BC', pead: 'BC', pvdf: 'AAA', pex: 'C', abs: 'C', aco: 'AAA', inox304: 'AAA', inox316: 'AAA', cobre: 'AAA', latao: 'AAA', ferro: 'AAA', epdm: 'C', nbr: 'C', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'B', pb: 'C', duplex: 'AAA', alu: 'AAA', galv: 'AA' } },
  { id: 'clorados', n: 'Solventes clorados (tricloroetileno, percloroetileno)', c: '100%', g: 'Solventes', k: 'tricloroetileno percloroetileno desengraxante chlorinated solvents TCE PCE',
    r: { pvc: 'C', cpvc: 'C', pp: 'C', pead: 'C', pvdf: 'AA', pex: 'C', abs: 'C', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'C', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA', prfv: 'C', pb: 'C', duplex: 'AAA', alu: 'B', galv: 'B' },
    obs: 'Com umidade formam ácido clorídrico e passam a corroer o aço.' },
  { id: 'acetato-etila', n: 'Acetato de etila', c: '100%', g: 'Solventes', k: 'éster ethyl acetate',
    r: { pvc: 'C', cpvc: 'C', pp: 'AB', pead: 'AB', pvdf: 'BC', pex: 'B', abs: 'C', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'AB', nbr: 'C', fkm: 'C', ptfe: 'AAAAA', prfv: 'C', pb: 'B', duplex: 'AAA', alu: 'AA', galv: 'AA' } },
  { id: 'glicol', n: 'Etilenoglicol / propilenoglicol', c: 'até 50% em água', g: 'Solventes', k: 'glicol anticongelante fluido térmico glycol antifreeze chiller',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAAA', pead: 'AAA', pvdf: 'AAAAA', pex: 'AAAA', abs: 'AA', aco: 'AAAA', inox304: 'AAAAA', inox316: 'AAAAA', cobre: 'AAAA', latao: 'AAAA', ferro: 'AAAA', epdm: 'AAAAA', nbr: 'AAA', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAAAA', pb: 'AAAA', duplex: 'AAAAA', alu: 'AAA', galv: 'C' },
    obs: 'Em circuitos metálicos use glicol com inibidor de corrosão e controle o pH: glicol degradado fica ácido.' },
  { id: 'formol', n: 'Formaldeído (formol)', c: '37%', g: 'Solventes', k: 'formol formalina formaldehyde',
    r: { pvc: 'AA', cpvc: 'AB', pp: 'AAA', pead: 'AAA', pvdf: 'AAA', pex: 'A', abs: 'B', aco: 'B', inox304: 'AAA', inox316: 'AAA', cobre: 'B', latao: 'B', ferro: 'B', epdm: 'AA', nbr: 'B', fkm: 'B', ptfe: 'AAAAA', prfv: 'AA', pb: 'A', duplex: 'AAA', alu: 'A', galv: 'B' } },
  { id: 'fenol', n: 'Fenol', c: 'solução', g: 'Solventes', k: 'ácido fênico phenol',
    r: { pvc: 'C', cpvc: 'C', pp: 'AB', pead: 'AB', pvdf: 'AAA', pex: 'B', abs: 'C', aco: 'B', inox304: 'AA', inox316: 'AA', cobre: 'B', latao: 'B', ferro: 'B', epdm: 'B', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA', prfv: 'B', pb: 'B', duplex: 'AAA', alu: 'B', galv: 'B' } },

  // ---- Combustíveis, óleos e gases ----
  { id: 'gasolina', n: 'Gasolina', c: 'comercial (com etanol)', g: 'Combustíveis, óleos e gases', k: 'gasoline petrol combustível posto',
    r: { pvc: 'B', cpvc: 'C', pp: 'BC', pead: 'BC', pvdf: 'AAA', pex: 'C', abs: 'C', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'C', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AA', pb: 'C', duplex: 'AAA', alu: 'AA', galv: 'B' },
    obs: 'Tubulação enterrada de posto usa sistemas próprios (PEAD com barreira, PRFV), certificados pelo INMETRO: não improvise.' },
  { id: 'diesel', n: 'Óleo diesel', c: 'S10 / S500', g: 'Combustíveis, óleos e gases', k: 'diesel fuel oil combustível gerador',
    r: { pvc: 'AB', cpvc: 'B', pp: 'AB', pead: 'AB', pvdf: 'AAA', pex: 'B', abs: 'B', aco: 'AAA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AAA', epdm: 'C', nbr: 'AAA', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAA', pb: 'B', duplex: 'AAA', alu: 'AAA', galv: 'C' } },
  { id: 'biodiesel', n: 'Biodiesel (B100)', c: '100%', g: 'Combustíveis, óleos e gases', k: 'biodiesel FAME',
    r: { pvc: 'B', cpvc: 'B', pp: 'AB', pead: 'AB', pvdf: 'AA', pex: 'B', abs: 'C', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'B', latao: 'B', ferro: 'AA', epdm: 'C', nbr: 'B', fkm: 'AA', ptfe: 'AAAAA', prfv: 'AA', pb: 'B', duplex: 'AAA', alu: 'AA', galv: 'C' },
    obs: 'Cobre e latão aceleram a oxidação do biodiesel (borra): evite-os no tanque e na linha.' },
  { id: 'oleo-mineral', n: 'Óleo mineral / hidráulico', c: '100%', g: 'Combustíveis, óleos e gases', k: 'óleo lubrificante hidráulico mineral oil',
    r: { pvc: 'AA', cpvc: 'A', pp: 'AB', pead: 'AB', pvdf: 'AAAA', pex: 'B', abs: 'AB', aco: 'AAAA', inox304: 'AAAA', inox316: 'AAAA', cobre: 'AAA', latao: 'AAA', ferro: 'AAAA', epdm: 'C', nbr: 'AAA', fkm: 'AAAA', ptfe: 'AAAAA', prfv: 'AAA', pb: 'B', duplex: 'AAAA', alu: 'AAAA', galv: 'AA' } },
  { id: 'oleo-vegetal', n: 'Óleos vegetais e gorduras', c: '100%', g: 'Combustíveis, óleos e gases', k: 'gordura óleo de cozinha caixa de gordura vegetal oil grease',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'AAB', pead: 'AAB', pvdf: 'AAAA', pex: 'A', abs: 'AB', aco: 'AA', inox304: 'AAAA', inox316: 'AAAA', cobre: 'B', latao: 'B', ferro: 'AA', epdm: 'B', nbr: 'AAA', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAA', pb: 'AB', duplex: 'AAAA', alu: 'AA', galv: 'B' } },
  { id: 'gas-natural', n: 'Gás natural', c: 'seco', g: 'Combustíveis, óleos e gases', k: 'GN metano natural gas',
    r: { pvc: 'A', cpvc: 'A', pp: 'A', pead: 'AA', pvdf: 'AA', pex: 'AA', abs: 'B', aco: 'AA', inox304: 'AA', inox316: 'AA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'B', nbr: 'AA', fkm: 'AA', ptfe: 'AA', prfv: 'AA', pb: 'A', duplex: 'AA', alu: 'AA', galv: 'AA' },
    obs: 'A classe é só química. Rede de gás segue a ABNT NBR 15526 e a concessionária, que definem os materiais permitidos (PEAD, PEX-Al-PEX multicamada, cobre, aço).' },
  { id: 'glp', n: 'GLP (fase vapor)', c: 'propano / butano', g: 'Combustíveis, óleos e gases', k: 'gás de cozinha botijão propano butano LPG',
    r: { pvc: 'B', cpvc: 'B', pp: 'B', pead: 'A', pvdf: 'AA', pex: 'A', abs: 'C', aco: 'AA', inox304: 'AA', inox316: 'AA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'C', nbr: 'AA', fkm: 'AA', ptfe: 'AA', prfv: 'AA', pb: 'B', duplex: 'AA', alu: 'AA', galv: 'AA' },
    obs: 'GLP líquido é bem mais agressivo aos plásticos. Materiais permitidos: ABNT NBR 15526 e NBR 13523.' },
  { id: 'ar-comprimido', n: 'Ar comprimido (com névoa de óleo)', c: '—', g: 'Combustíveis, óleos e gases', k: 'ar comprimido compressed air pneumática',
    r: { pvc: 'C', cpvc: 'C', pp: 'AA', pead: 'AA', pvdf: 'AA', pex: 'AA', abs: 'AA', aco: 'AA', inox304: 'AA', inox316: 'AA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'B', nbr: 'AA', fkm: 'AA', ptfe: 'AA', prfv: 'AA', pb: 'AA', duplex: 'AA', alu: 'AA', galv: 'AA' },
    obs: 'PVC e CPVC marcados como C por segurança, não por ataque químico: com gás sob pressão, a ruptura frágil lança estilhaços. Use sistemas próprios para ar (alumínio, PEAD, PP-R, ABS de ar comprimido, aço). Aço carbono sem tratamento solta ferrugem com a umidade do ar.' },

  // ---- Alimentos e limpeza ----
  { id: 'leite', n: 'Leite e derivados', c: '—', g: 'Alimentos e limpeza', k: 'laticínio leite soro milk dairy',
    r: { pvc: 'AAA', cpvc: 'AAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'AAAAA', inox316: 'AAAAA', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AAAA', nbr: 'AAA', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AA', pb: 'AA', duplex: 'AAAAA', alu: 'B', galv: 'C' },
    obs: 'A classe é química: em contato com alimento o material precisa de grau alimentício (ANVISA, FDA ou EU 10/2011).' },
  { id: 'bebidas', n: 'Cerveja, vinho e sucos', c: '—', g: 'Alimentos e limpeza', k: 'cervejaria vinícola suco refrigerante beer wine juice',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'AAA', pead: 'AA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'AAA', inox316: 'AAAA', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'AA', fkm: 'AA', ptfe: 'AAAAA', prfv: 'AA', pb: 'AA', duplex: 'AAAA', alu: 'B', galv: 'C' },
    obs: 'Grau alimentício obrigatório. Sucos ácidos e com sal pedem inox 316.' },
  { id: 'acucar', n: 'Açúcar / xarope', c: 'solução', g: 'Alimentos e limpeza', k: 'açúcar melaço caldo de cana xarope sugar syrup',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'B', inox304: 'AAAAA', inox316: 'AAAAA', cobre: 'A', latao: 'A', ferro: 'B', epdm: 'AAAA', nbr: 'AAA', fkm: 'AAA', ptfe: 'AAAAA', prfv: 'AAAA', pb: 'AA', duplex: 'AAAAA', alu: 'A', galv: 'B' } },
  { id: 'detergente', n: 'Detergentes e tensoativos', c: 'até 10%', g: 'Alimentos e limpeza', k: 'detergente sabão tensoativo surfactante limpeza detergent soap',
    r: { pvc: 'AAA', cpvc: 'AAA', pp: 'AAA', pead: 'AB', pvdf: 'AAA', pex: 'AA', abs: 'AB', aco: 'B', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'B', epdm: 'AAA', nbr: 'AA', fkm: 'AA', ptfe: 'AAAAA', prfv: 'AAA', pb: 'AA', duplex: 'AAA', alu: 'B', galv: 'B' },
    obs: 'PEAD e ABS sob tensão (dobras, roscas, interferência) podem trincar em contato com tensoativos (fissura sob tensão ambiental).' },

  // ===== Ampliação de 30/11/2026: forma compacta, classes na ordem de RQ_ORDEM ('-' = sem dado) =====
  // ---- Água e saneamento ----
  { id: 'agua-chuva', n: 'Água de chuva (aproveitamento)', c: '—', g: 'Água e saneamento', k: 'água pluvial cisterna rainwater reúso', rr: 'AAA AAAA AAAAA AAA AAAAA AAAA AAA AAAA AAAA B AAA AAA AAA AA AA B AA AAAA AAA AAA AAAAA BB',
    obs: 'Água mole e levemente ácida: corrói aço e ferro sem revestimento e pode tirar zinco do galvanizado.' },
  { id: 'lodo-ete', n: 'Lodo de esgoto (ETE)', c: '—', g: 'Água e saneamento', k: 'lodo biossólido sludge estação de tratamento', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA C AA AA AA B B BB B AAA AA AA AAAAA C',
    obs: 'Abrasivo: a escolha também depende do desgaste (velocidade, curvas de raio longo, espessura).' },
  { id: 'biogas', n: 'Biogás', c: 'úmido, com H₂S e CO₂', g: 'Água e saneamento', k: 'biogás biodigestor metano biogas', rr: 'AA AA AA AA AA A A AA A C B A A C C C A A B A AA C',
    obs: 'Condensado ácido e H₂S: drene os pontos baixos. Cobre e latão escurecem e perdem espessura.' },
  { id: 'co2-umido', n: 'Água carbonatada / CO₂ úmido', c: '—', g: 'Água e saneamento', k: 'gás carbônico dióxido de carbono carbonic acid refrigerante chopp', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA C AA AA AA B B C A AA AA AA AAAAA C' },
  // ---- Tratamento de água ----
  { id: 'hipoclorito-calcio', n: 'Hipoclorito de cálcio em solução', c: 'até 10%', g: 'Tratamento de água', k: 'cloro granulado cloro em pó HTH calcium hypochlorite', rr: 'AAB AAB AB AB AAA B C AAB C C C C B C C C C AB C AA AAAAA C',
    obs: 'Forma incrustação de cálcio nos dosadores e válvulas de retenção.' },
  { id: 'tcca', n: 'Ácido tricloroisocianúrico / dicloro', c: 'solução de pastilhas', g: 'Tratamento de água', k: 'TCCA dicloro pastilha de cloro piscina clorador de pastilhas', rr: 'AA AA B B AA B C AA C C C C B C C C C B C AA AAAAA C',
    obs: 'Nunca misture com hipoclorito de cálcio: reação violenta.' },
  { id: 'sulfato-ferroso', n: 'Sulfato ferroso', c: 'solução', g: 'Tratamento de água', k: 'coagulante ferrous sulfate FeSO4', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA C B A A B B C C AA AA AA AAAAA C' },
  { id: 'polimero', n: 'Polímero floculante (poliacrilamida)', c: 'solução até 0,5%', g: 'Tratamento de água', k: 'polieletrólito floculante polyacrylamide polímero aniônico catiônico', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA B AAA AAA AAA A A B B AA AA AA AAAAA AA' },
  { id: 'bissulfito', n: 'Bissulfito / metabissulfito de sódio', c: 'até 38%', g: 'Tratamento de água', k: 'desclorador redutor sodium bisulfite metabisulfite SMBS', rr: 'AAA AAA AAA AAA AAA A A AAA A C B A A B B C C AA AA AA AAAAA C' },
  { id: 'peracetico', n: 'Ácido peracético', c: '5 a 15%', g: 'Tratamento de água', k: 'peracético desinfetante peracetic acid PAA sanitizante', rr: 'AA A B B AA B C A B C AB AA AA C C C B A C A AAAAA C' },
  { id: 'fluoreto-sodio', n: 'Fluoreto de sódio', c: 'solução', g: 'Tratamento de água', k: 'fluoretação flúor sodium fluoride NaF', rr: 'AAA AAA AAA AAA AAA AA AA A AA B AA AA AA B B B C AA AA AA AAAAA B' },
  { id: 'fosfatos', n: 'Orto e polifosfatos (inibidor)', c: 'solução diluída', g: 'Tratamento de água', k: 'polifosfato ortofosfato inibidor de corrosão sequestrante', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA A AAA AAA AAA A A A B AA AA AA AAAAA AA' },
  { id: 'cloreto-calcio', n: 'Cloreto de cálcio', c: 'até 30% (salmoura)', g: 'Tratamento de água', k: 'salmoura de refrigeração calcium chloride CaCl2 degelo', rr: 'AAA AAAA AAAA AAA AAAA AA AA AAAA AA C B B AA B B C B AAA AA AAA AAAAA C',
    obs: 'Cloretos: pite em inox 304 e 316, principalmente quente e com oxigênio.' },
  { id: 'cloreto-magnesio', n: 'Cloreto de magnésio', c: 'solução', g: 'Sais e oxidantes', k: 'magnesium chloride MgCl2', rr: 'AAA AAAA AAAA AAA AAAA AA AA AAAA AA C B B AA B B C B AAA AA AAA AAAAA C' },
  // ---- Ácidos ----
  { id: 'acetico-50', n: 'Ácido acético', c: '50%', g: 'Ácidos', k: 'acetic acid', rr: 'AB AB AAA AAA AAA A B AA A C AA AAA AAA B B C B AA C C AAAAA C' },
  { id: 'hno3-30', n: 'Ácido nítrico', c: '30%', g: 'Ácidos', k: 'nitric acid HNO3 passivação', rr: 'AB AAB B B AAA C C B C C AAA AAA AAA C C C C C C AAB AAAAA C' },
  { id: 'h2so4-70', n: 'Ácido sulfúrico', c: '70%', g: 'Ácidos', k: 'sulfuric acid H2SO4', rr: 'AB AAB AB AB AAAB C C AB C C C C C C C C C B C AAB AAAAA C' },
  { id: 'h3po4-85', n: 'Ácido fosfórico', c: '85%', g: 'Ácidos', k: 'phosphoric acid H3PO4 concentrado', rr: 'AAB AAAB AAAB AAB AAAA B B AAB B C B AB AB C C C C AA C AA AAAAA C' },
  { id: 'cromico', n: 'Ácido crômico', c: '10%', g: 'Ácidos', k: 'cromagem galvanoplastia chromic acid', rr: 'AAB AAB B B AAA C C B C C B B B C C C B C C AA AAAAA C' },
  { id: 'oxalico', n: 'Ácido oxálico', c: '10%', g: 'Ácidos', k: 'oxalic acid tira-ferrugem', rr: 'AAA AA AAA AAA AAA A A AA A C B B A B B C C A B A AAAAA C' },
  { id: 'formico', n: 'Ácido fórmico', c: '85%', g: 'Ácidos', k: 'formic acid', rr: 'AB B AAB AAB AAA B C B B C B AB AB B C C B AA C C AAAAA C' },
  { id: 'latico', n: 'Ácido lático', c: '10%', g: 'Ácidos', k: 'lactic acid soro', rr: 'AA AA AAA AAA AAA A A AA A C AA AAA AAA B B C B AA A A AAAAA C' },
  { id: 'tartarico', n: 'Ácido tartárico', c: 'solução', g: 'Ácidos', k: 'tartaric acid vinho', rr: 'AAA AAAA AAAA AAA AAAA AA AA AAA AA C AAA AAA AAA B B C B AAA AA AAA AAAAA C' },
  { id: 'sulfamico', n: 'Ácido sulfâmico', c: '10%', g: 'Ácidos', k: 'desincrustante limpeza de caldeira sulfamic acid', rr: 'AA AA AA AA AA A A AA A C B A A B B C C A A A AAAAA C' },
  { id: 'agua-regia', n: 'Água-régia', c: 'HCl + HNO₃', g: 'Ácidos', k: 'aqua regia', rr: 'B B C C AB C C C C C C C C C C C C C C B AAAAA C' },
  // ---- Bases ----
  { id: 'bicarbonato', n: 'Bicarbonato de sódio', c: 'solução', g: 'Bases', k: 'sodium bicarbonate alcalinizante', rr: 'AAA AAAA AAAA AAA AAAA AA AA AAA AA A AAA AAA AAA A A A B AAA AA AA AAAAA AA' },
  { id: 'carbonato-potassio', n: 'Carbonato de potássio', c: 'solução', g: 'Bases', k: 'potassium carbonate potassa', rr: 'AAA AAAA AAAA AAA AAA AA AA AAB AA AA AAA AAA AAA B B AA C AAA AA B AAAAA B' },
  { id: 'silicato-sodio', n: 'Silicato de sódio', c: 'solução', g: 'Bases', k: 'vidro líquido sodium silicate', rr: 'AAA AAA AAA AAA AAA AA AA B AA A AAA AAA AAA B B A C AAA AA AA AAAAA B' },
  { id: 'mea', n: 'Monoetanolamina (MEA) e aminas', c: 'até 30%', g: 'Bases', k: 'amina etanolamina MEA DEA amine', rr: 'B B AA AA C A C B A A AA AA AA C C A B AA B C AAAAA B',
    obs: 'Aminas atacam PVDF e FKM e corroem cobre e latão.' },
  { id: 'amonia-anidra', n: 'Amônia anidra (refrigeração)', c: '100%', g: 'Bases', k: 'R-717 amônia frigorífico refrigeração industrial anhydrous ammonia NH3', rr: 'C C A A B B C C B AA AA AA AA C C A A A B C AAAAA B',
    obs: 'Sistemas de amônia usam aço carbono ou inox (ABNT NBR 16069 e NR 13). Cobre e ligas de cobre são proibidos.' },
  // ---- Sais e oxidantes ----
  { id: 'peroxido-50', n: 'Peróxido de hidrogênio', c: '50%', g: 'Sais e oxidantes', k: 'água oxigenada hydrogen peroxide H2O2 concentrado', rr: 'A A B B AA C C B C C AB AB AB C C C AA B C AA AAAAA C',
    obs: 'Alumínio de alta pureza e inox passivado são os metais usados em tanques. Nunca feche um trecho cheio entre duas válvulas: a decomposição gera pressão.' },
  { id: 'persulfato', n: 'Persulfato de sódio', c: '10%', g: 'Sais e oxidantes', k: 'sodium persulfate oxidante', rr: 'AA AA AB AB AA B B A B C B A A C C C C A C A AAAAA C' },
  { id: 'dicromato', n: 'Dicromato de potássio', c: 'solução', g: 'Sais e oxidantes', k: 'potassium dichromate', rr: 'AA AA AA AA AA A B A A B AA AA AA B B B A A B A AAAAA AA' },
  { id: 'nitrato-amonio', n: 'Nitrato de amônio', c: 'solução', g: 'Sais e oxidantes', k: 'fertilizante ammonium nitrate', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA B AAA AAA AAA C C B A AA AA AA AAAAA C' },
  { id: 'sulfato-amonio', n: 'Sulfato de amônio', c: 'solução', g: 'Sais e oxidantes', k: 'fertilizante ammonium sulfate', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA B AA AA AA B C B B AA AA AA AAAAA C' },
  { id: 'cloreto-amonio', n: 'Cloreto de amônio', c: 'solução', g: 'Sais e oxidantes', k: 'sal amoníaco ammonium chloride', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA C B B A C C C C AA AA AA AAAAA C' },
  { id: 'nitrato-potassio', n: 'Nitrato de potássio / de sódio', c: 'solução', g: 'Sais e oxidantes', k: 'salitre potassium nitrate sodium nitrate', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA B AAA AAA AAA B B B A AA AA AA AAAAA B' },
  { id: 'sulfato-sodio', n: 'Sulfato de sódio', c: 'solução', g: 'Sais e oxidantes', k: 'sodium sulfate', rr: 'AAA AAAA AAAA AAA AAAA AA AA AAAA AA B AAA AAA AAA A A B B AAA AA AA AAAAA B' },
  { id: 'sulfato-magnesio', n: 'Sulfato de magnésio', c: 'solução', g: 'Sais e oxidantes', k: 'sal amargo epsom magnesium sulfate', rr: 'AAA AAAA AAAA AAA AAAA AA AA AAAA AA B AAA AAA AAA A A B A AAA AA AA AAAAA B' },
  { id: 'sulfato-zinco', n: 'Sulfato de zinco', c: 'solução', g: 'Sais e oxidantes', k: 'zinc sulfate galvanoplastia', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA C AA AA AA B B C B AA AA AA AAAAA B' },
  { id: 'cloreto-zinco', n: 'Cloreto de zinco', c: 'solução', g: 'Sais e oxidantes', k: 'zinc chloride fluxo de solda', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA C C B B C C C C AA AA AA AAAAA C' },
  { id: 'sulfeto-sodio', n: 'Sulfeto de sódio', c: 'solução', g: 'Sais e oxidantes', k: 'sodium sulfide curtume', rr: 'AAA AAA AAA AAA AAA AA AA AA AA B AA AA AA C C B C AA AA AA AAAAA B' },
  { id: 'tiossulfato', n: 'Tiossulfato de sódio', c: 'solução', g: 'Sais e oxidantes', k: 'hipossulfito desclorador sodium thiosulfate', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA B AAA AAA AAA B B B B AA AA AA AAAAA B' },
  { id: 'fosfato-trissodico', n: 'Fosfato trissódico', c: 'solução', g: 'Sais e oxidantes', k: 'TSP trisodium phosphate desengraxante', rr: 'AAA AAA AAA AAA AAA AA AA AAB AA A AAA AAA AAA B B A C AAA AA B AAAAA C' },
  { id: 'so2-umido', n: 'Dióxido de enxofre úmido', c: 'gás com umidade', g: 'Sais e oxidantes', k: 'anidrido sulfuroso sulfur dioxide SO2 gases de combustão', rr: 'AA AA A A AA B B A B C B A A C C C B A B A AAAAA C' },
  { id: 'bromo', n: 'Bromo', c: 'líquido', g: 'Sais e oxidantes', k: 'bromine Br2', rr: 'C C C C AA C C C C C C C C C C C C C C AA AAAAA C',
    obs: 'Só fluoropolímeros e alguns materiais especiais resistem. Projeto com especialista.' },
  // ---- Solventes ----
  { id: 'benzeno', n: 'Benzeno', c: '100%', g: 'Solventes', k: 'benzol benzene aromático', rr: 'C C BC BC AAA C C B C AAA AAA AAA AAA AAA AAA AAA AAA C C AA AAAAA AA' },
  { id: 'hexano', n: 'Hexano / heptano', c: '100%', g: 'Solventes', k: 'hexane heptane alifático extração de óleo', rr: 'AA A BC BC AAA C B AA C AAA AAA AAA AAA AAA AAA AAA AAA C AA AAA AAAAA AA' },
  { id: 'aguarras', n: 'Aguarrás / solvente alifático', c: '100%', g: 'Solventes', k: 'aguarrás white spirit nafta solvente de tinta mineral spirits', rr: 'AB B B B AAA C C AA C AAA AAA AAA AAA AAA AAA AAA AAA C AA AAA AAAAA AA' },
  { id: 'mek', n: 'Metiletilcetona (MEK)', c: '100%', g: 'Solventes', k: 'butanona cetona methyl ethyl ketone MEK', rr: 'C C AB AB C B C C B AAA AAA AAA AAA AAA AAA AAA AAA AA C C AAAAA AA' },
  { id: 'ciclohexanona', n: 'Ciclo-hexanona', c: '100%', g: 'Solventes', k: 'cyclohexanone cetona solda de PVC', rr: 'C C B B C C C C C AA AAA AAA AAA AA AA AA AA B C C AAAAA AA',
    obs: 'É um dos solventes do adesivo de PVC: dissolve PVC, CPVC e ABS.' },
  { id: 'thf', n: 'Tetra-hidrofurano (THF)', c: '100%', g: 'Solventes', k: 'tetrahydrofuran THF solda de PVC', rr: 'C C B B C C C C C AA AAA AAA AAA AA AA AA AA B C C AAAAA AA' },
  { id: 'acetato-butila', n: 'Acetato de butila', c: '100%', g: 'Solventes', k: 'éster butyl acetate thinner', rr: 'C C AB AB B B C C B AA AAA AAA AAA AA AA AA AA B C C AAAAA AA' },
  { id: 'diclorometano', n: 'Diclorometano', c: '100%', g: 'Solventes', k: 'cloreto de metileno removedor de tinta dichloromethane DCM', rr: 'C C C C B C C C C AA AA AA AA AA AA AA B C C B AAAAA B' },
  { id: 'tetracloreto', n: 'Tetracloreto de carbono', c: '100%', g: 'Solventes', k: 'carbon tetrachloride', rr: 'C C C C AA C C B C AA AA AA AA AA AA AA B C C AA AAAAA B' },
  { id: 'cloroformio', n: 'Clorofórmio', c: '100%', g: 'Solventes', k: 'triclorometano chloroform', rr: 'C C C C AA C C C C AA AA AA AA AA AA AA B C C AA AAAAA B' },
  { id: 'eter', n: 'Éter etílico', c: '100%', g: 'Solventes', k: 'éter dietílico diethyl ether', rr: 'C C B B AA C C B C AA AAA AAA AAA AA AA AA AA C B C AAAAA AA' },
  { id: 'estireno', n: 'Estireno', c: '100%', g: 'Solventes', k: 'styrene monômero resina poliéster', rr: 'C C B B AA C C B C AA AAA AAA AAA AA AA AA AA C C AA AAAAA AA' },
  { id: 'dmf', n: 'Dimetilformamida (DMF)', c: '100%', g: 'Solventes', k: 'dimethylformamide DMF', rr: 'C C AA AA C A C C A AA AAA AAA AAA AA AA AA AA AA B C AAAAA AA' },
  { id: 'anilina', n: 'Anilina', c: '100%', g: 'Solventes', k: 'aniline aminobenzeno', rr: 'C C AB AB AB B C C B A AA AA AA C C A A B C B AAAAA B' },
  { id: 'butanol', n: 'Butanol', c: '100%', g: 'Solventes', k: 'álcool butílico butanol', rr: 'AA B AAA AAA AAA A B AA A AA AAA AAA AAA AA AA AA AA AA AA AA AAAAA AA' },
  { id: 'glicerina', n: 'Glicerina', c: '100%', g: 'Solventes', k: 'glicerol glycerin', rr: 'AAA AAAA AAAA AAA AAAA AA AA AAA AA AA AAA AAA AAA AA AA AA AA AAA AAA AAA AAAAA AA' },
  // ---- Combustíveis, óleos e gases ----
  { id: 'querosene', n: 'Querosene / QAV', c: '100%', g: 'Combustíveis, óleos e gases', k: 'querosene de aviação jet fuel kerosene', rr: 'AB B AB AB AAA B B AAA B AAA AAA AAA AAA AA AA AAA AAA C AAA AAA AAAAA B' },
  { id: 'oleo-combustivel', n: 'Óleo combustível (BPF)', c: 'aquecido', g: 'Combustíveis, óleos e gases', k: 'óleo pesado bunker fuel oil caldeira', rr: 'B B B B AAA C C AAA C AAAAA AAAAA AAAAA AAAAA AAA AAA AAAAA AAA C AAA AAAA AAAAA B' },
  { id: 'oleo-termico', n: 'Óleo térmico mineral', c: '100%', g: 'Combustíveis, óleos e gases', k: 'fluido térmico aquecimento indireto thermal oil', rr: '- - - - - - - - - AAAAA AAAAA AAAAA AAAAA AA AA AAAAA AAA C B AAAA AAAAA C',
    obs: 'Trabalha de 150 a 320 °C: só metais, com juntas de grafite ou metálicas. Cobre e latão aceleram a degradação do óleo.' },
  { id: 'fluido-freio', n: 'Fluido de freio (glicólico)', c: 'DOT 3 / DOT 4', g: 'Combustíveis, óleos e gases', k: 'brake fluid DOT', rr: 'A A AA AA AA A B A A AA AAA AAA AAA AA AA AA AA AA C C AAAAA B',
    obs: 'Destrói NBR e FKM: use EPDM.' },
  { id: 'fluido-fosfato', n: 'Fluido hidráulico de éster de fosfato', c: '100%', g: 'Combustíveis, óleos e gases', k: 'Skydrol Fyrquel fluido resistente ao fogo phosphate ester', rr: 'C C B B AA C C B C AA AAA AAA AAA AA AA AA AA AA C B AAAAA B',
    obs: 'Ao contrário do óleo mineral, pede EPDM ou FKM e destrói NBR.' },
  { id: 'vapor', n: 'Vapor d’água', c: 'saturado, até ~3 bar', g: 'Combustíveis, óleos e gases', k: 'vapor steam condensado caldeira', rr: '- - ----C - ----A ----C - ----B ----C AAAAA AAAAA AAAAA AAAAA AAAAA AAAAA AAAAA ----B ----A ----C ----C AAAAA ----C',
    obs: 'Vapor só existe acima de 100 °C na pressão atmosférica: veja a coluna de 100 °C. O condensado com CO₂ corrói aço carbono (retorno de condensado).' },
  { id: 'hidrogenio', n: 'Hidrogênio', c: 'gás seco', g: 'Combustíveis, óleos e gases', k: 'hydrogen H2 gás', rr: 'A A A A A A A A A B AA AA B AA AA B AA A A A AA A',
    obs: 'Em pressão alta fragiliza aços carbono e duplex. Molécula pequena: vaza por juntas roscadas e permeia plásticos.' },
  { id: 'oxigenio', n: 'Oxigênio', c: 'gás', g: 'Combustíveis, óleos e gases', k: 'oxygen O2 gás medicinal oxigênio hospitalar', rr: 'B B B B B B B B B B AA AA AA AA AA B B B C A AA B',
    obs: 'O risco é incêndio, não ataque químico: rede limpa e desengraxada para oxigênio, com velocidade baixa. Gases medicinais seguem a ABNT NBR 12188 (cobre e latão).' },
  { id: 'nitrogenio', n: 'Nitrogênio', c: 'gás', g: 'Combustíveis, óleos e gases', k: 'nitrogen N2 gás inerte', rr: 'A A A A A A A A A AA AA AA AA AA AA AA AA AA AA AA AA AA' },
  { id: 'co2-gas', n: 'Dióxido de carbono seco', c: 'gás', g: 'Combustíveis, óleos e gases', k: 'gás carbônico CO2 combate a incêndio', rr: 'A A A A A A A A A AA AA AA AA AA AA AA AA A A B AA AA' },
  { id: 'acetileno', n: 'Acetileno', c: 'gás', g: 'Combustíveis, óleos e gases', k: 'acetylene oxiacetileno solda', rr: 'A A A A A A A A A AA AA AA AA C C AA AA A A A AA AA',
    obs: 'Cobre e latão com mais de 65% de cobre formam acetiletos explosivos: proibidos.' },
  { id: 'refrigerante-hfc', n: 'Fluidos refrigerantes HFC / HFO', c: 'R-410A, R-134a, R-32', g: 'Combustíveis, óleos e gases', k: 'gás refrigerante ar condicionado R410A R134a R32 R1234yf HVAC', rr: '- - - - - - - - - AA AA AA AA AA AA AA AA B A C AA -',
    obs: 'Rede de cobre (ABNT NBR 16655 e fabricante). O óleo do compressor (POE, PAG) também conta na escolha da vedação.' },
  // ---- Alimentos e limpeza ----
  { id: 'cip-alcalino', n: 'Limpeza CIP alcalina', c: 'soda até 2%, quente', g: 'Alimentos e limpeza', k: 'CIP clean in place limpeza de tanques laticínio cervejaria', rr: 'AAB AAAB AAAA AAA AAB AAA AB AAB AA AAA AAAA AAAA AAAA B B AA C AAAA AB BC AAAAA C' },
  { id: 'quaternario', n: 'Quaternário de amônio', c: 'diluído', g: 'Alimentos e limpeza', k: 'desinfetante quaternário quat benzalcônio', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA B AAA AAA AAA A A B B AA AA AA AAAAA B' },
  // ---- Agro e indústria ----
  { id: 'vinhaca', n: 'Vinhaça (vinhoto)', c: '—', g: 'Agro e indústria', k: 'vinhoto usina sucroalcooleira fertirrigação', rr: 'AA AA AAA AAA AAA A A AAA A C B A A B B C C AA AA AA AAAAA C',
    obs: 'Quente e ácida na saída da destilaria.' },
  { id: 'fertilizantes', n: 'Fertilizantes líquidos (NPK)', c: 'solução', g: 'Agro e indústria', k: 'fertirrigação adubo NPK fertilizer', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA C AA AA AA B B C C AA AA AA AAAAA C' },
  { id: 'glifosato', n: 'Glifosato e defensivos em solução', c: 'calda', g: 'Agro e indústria', k: 'herbicida defensivo agrotóxico pulverização glyphosate', rr: 'AAA AAA AAA AAA AAA AA AA AAA AA C AA AA AA B B C C AA AA AA AAAAA C',
    obs: 'Glifosato corrói aço e galvanizado. Solventes de algumas formulações atacam PVC: veja a ficha do produto.' },
  { id: 'arla', n: 'ARLA 32 (ureia)', c: '32,5%', g: 'Agro e indústria', k: 'ureia AdBlue DEF urea SCR', rr: 'AA AA AAA AAA AAA AA A AA AA C AAA AAA AAA C C C C AA B AA AAAAA C',
    obs: 'A ISO 22241 só admite inox e plásticos limpos: metais contaminam o ARLA e danificam o catalisador.' },
  { id: 'oleo-corte', n: 'Fluido de corte (emulsão)', c: 'até 10%', g: 'Agro e indústria', k: 'óleo solúvel usinagem coolant', rr: 'AA AA AA AB AAA A AB AA A AA AAA AAA AAA AA AA AA AA B AA AA AAAAA B' },
  { id: 'mercurio', n: 'Mercúrio', c: '100%', g: 'Agro e indústria', k: 'mercury Hg', rr: 'AA AA AA AA AA A A AA A AA AA AA AA C C AA C AA AA AA AAAAA C',
    obs: 'Forma amálgama com cobre, latão e alumínio.' },
];
// ===== Fontes por linha =====
// Documentos de base de cada família de material (valem para todas as linhas daquela família) e normas específicas de cada fluido.
// RQ_CONF guarda as conferências feitas linha a linha (engenheiro, laboratório ou fabricante), com data e fonte; vazio = ainda não conferida.
const RQ_FONTES = {
  isotr10358: { n: 'ISO/TR 10358 — classificação combinada de resistência química de tubos e conexões plásticos', url: 'https://www.iso.org/search.html?q=10358' },
  iso4433: { n: 'ISO 4433 (partes 1 a 4) — resistência de tubos termoplásticos a produtos químicos líquidos (PE, PP, PVC-U, PVDF)', url: 'https://www.iso.org/search.html?q=4433' },
  dinbbl: { n: 'DIN 8061 Bbl 1 (PVC-U), DIN 8075 Bbl 1 (PE) e DIN 8078 Bbl 1 (PP) — suplementos de resistência química', url: 'https://www.dinmedia.de/' },
  fabplast: { n: 'Listas públicas de resistência química de fabricantes de tubos e válvulas plásticas (ex.: GF Piping Systems, Fundamentos de projeto)', url: 'https://www.gfps.com/br/pt-br/downloads-tools/planning-fundamentals/planning-fundamentals-is_gc.html' },
  corrosao: { n: 'Literatura de corrosão de metais em meios químicos (tabelas de compatibilidade de fabricantes de válvulas, bombas e aços inoxidáveis)', url: '' },
  fabveda: { n: 'Guias públicos de compatibilidade de elastômeros e PTFE de fabricantes de vedações e anéis O-ring', url: '' },
  nbr15526: { n: 'ABNT NBR 15526 — redes de distribuição interna para gases combustíveis', url: '' },
  nbr13523: { n: 'ABNT NBR 13523 — central de gás liquefeito de petróleo (GLP)', url: '' },
  nbr16069: { n: 'ABNT NBR 16069 — segurança em sistemas frigoríficos (amônia)', url: '' },
  nbr12188: { n: 'ABNT NBR 12188 — sistemas centralizados de gases medicinais', url: '' },
  nbr16655: { n: 'ABNT NBR 16655 — instalação de sistemas residenciais de ar-condicionado (split)', url: '' },
  iso22241: { n: 'ISO 22241 — agente redutor de NOx (ARLA 32 / AdBlue)', url: 'https://www.iso.org/search.html?q=22241' },
};
const RQ_FONTES_FAMILIA = { 'Plásticos': ['isotr10358', 'iso4433', 'dinbbl', 'fabplast'], 'Metais': ['corrosao'], 'Vedações': ['fabveda'] };
const RQ_NORMAS_FLUIDO = { 'gas-natural': ['nbr15526'], glp: ['nbr15526', 'nbr13523'], 'amonia-anidra': ['nbr16069'], oxigenio: ['nbr12188'], 'refrigerante-hfc': ['nbr16655'], arla: ['iso22241'] };
const RQ_COMPILACAO = '30/11/2026';
// conferências linha a linha: { 'id-do-fluido': [{ data: 'dd/mm/aaaa', fonte: 'quem conferiu ou documento', mats: ['pvc', ...] (vazio = todos), nota: '' }] }
const RQ_CONF = {};
// revisão técnica da tabela inteira (vale para todas as linhas e materiais)
const RQ_REVISAO_GERAL = { data: '30/11/2026', fonte: 'Revisão técnica da Equipe Técnica PipeSystem', nota: 'Tabela aprovada sem correções',
  mats: ['pvc', 'cpvc', 'pp', 'pead', 'pvdf', 'pex', 'abs', 'prfv', 'pb', 'aco', 'inox304', 'inox316', 'duplex', 'cobre', 'latao', 'ferro', 'alu', 'epdm', 'nbr', 'fkm', 'ptfe', 'galv'] };   // galv conferido em 30/11/2026, depois de incluído
// materiais incluídos depois da revisão, ainda sem conferência
const rqPendentes = () => Object.keys(RQ_MATERIAIS).filter(m => !RQ_REVISAO_GERAL.mats.includes(m) && !Object.values(RQ_CONF).flat().some(c => (c.mats || []).includes(m)));
const rqConfs = f => [...(RQ_REVISAO_GERAL ? [RQ_REVISAO_GERAL] : []), ...(RQ_CONF[f.id] || [])];
// Situação de uma linha: compilada ou conferida (total ou em parte)
function rqSituacao(f) {
  const c = rqConfs(f);
  if (!c.length) return { k: 'compilada', t: `Compilação PipeSystem (${RQ_COMPILACAO}), ainda não conferida linha a linha` };
  const cobertos = new Set(c.flatMap(x => !x.mats || !x.mats.length ? Object.keys(RQ_MATERIAIS) : x.mats));
  const faltam = Object.keys(f.r).filter(m => !cobertos.has(m));
  if (!faltam.length) return { k: 'conferida', t: `Conferida em ${c[c.length - 1].data}` };
  return { k: 'parcial', t: `Conferida em ${c[0].data}, exceto ${faltam.map(m => RQ_MATERIAIS[m][0]).join(', ')} (incluído depois, aguardando revisão)` };
}

// Ordem das classes na forma compacta (rr) dos fluidos
const RQ_ORDEM = ['pvc', 'cpvc', 'pp', 'pead', 'pvdf', 'pex', 'abs', 'prfv', 'pb', 'aco', 'inox304', 'inox316', 'duplex', 'cobre', 'latao', 'ferro', 'alu', 'epdm', 'nbr', 'fkm', 'ptfe', 'galv'];
// fluidos agrupados na ordem em que cada grupo aparece (a ampliação entra junto do seu grupo)
{ const G = [...new Set(RQ_FLUIDOS.map(f => f.g))]; RQ_FLUIDOS.sort((a, b) => G.indexOf(a.g) - G.indexOf(b.g)); }
RQ_FLUIDOS.forEach(f => { if (!f.rr) return; f.r = {}; f.rr.split(' ').forEach((c, i) => { if (c !== '-') f.r[RQ_ORDEM[i]] = c; }); delete f.rr; });

// Fator de temperatura da pressão, interpolado entre os pontos [°C, fator] e aplicado à pressão nominal (PN) do material.
// Fatores indicativos, para pré-seleção; cada fabricante publica a própria tabela (vida útil, SDR e coeficiente de segurança).
// PVC-U: ISO 1452-2 (Anexo A); CPVC: ASTM F441/F442 (classe a 23 °C); PP-R: DIN 8077 / ISO 15874; PE 100: ISO 13761 (até 40 °C);
// PEX: ISO 15875; PB: ISO 15876; PVDF e ABS: tabelas de fabricantes de sistemas industriais; PRFV: tabelas de fabricantes (resina éster-vinílica).
const RQ_PRESSAO = {
  pvc: { n: 'PVC-U', unid: 'PN', base: 20, vida: 50, pts: [[20, 1], [25, 1], [30, 0.88], [35, 0.8], [40, 0.7], [45, 0.63], [50, 0.5], [55, 0.38], [60, 0.25]], pns: [6, 7.5, 10, 12.5, 15, 16, 20], ref: 'ISO 1452-2 (Anexo A) e tabelas de fabricantes' },
  cpvc: { n: 'CPVC', unid: 'classe a 23 °C', base: 23, vida: 50, pts: [[23, 1], [27, 1], [32, 0.91], [38, 0.82], [43, 0.72], [49, 0.65], [54, 0.57], [60, 0.5], [66, 0.45], [71, 0.4], [77, 0.32], [82, 0.25], [90, 0.2]], pns: [6, 10, 16, 20, 25], ref: 'ASTM F441/F442 e tabelas de fabricantes' },
  pp: { n: 'PP-R', unid: 'PN a 20 °C', base: 20, vida: 50, pts: [[20, 1], [30, 0.85], [40, 0.72], [50, 0.61], [60, 0.51], [70, 0.42], [80, 0.3], [95, 0.18]], pns: [10, 12.5, 16, 20, 25], ref: 'DIN 8077 / ISO 15874 e tabelas de fabricantes', nota: 'Acima de 70 °C as tabelas dos fabricantes trazem vida útil menor que 50 anos.' },
  pead: { n: 'PEAD PE 100', unid: 'PN', base: 20, vida: 50, pts: [[20, 1], [30, 0.87], [40, 0.74]], pns: [4, 6, 8, 10, 12.5, 16, 20, 25], ref: 'ISO 13761' },
  pex: { n: 'PEX', unid: 'PN a 20 °C', base: 20, vida: 50, pts: [[20, 1], [30, 0.9], [40, 0.8], [50, 0.71], [60, 0.62], [70, 0.53], [80, 0.45], [90, 0.39], [95, 0.36]], pns: [10, 12.5, 16, 20], ref: 'ISO 15875 e tabelas de fabricantes', nota: 'Em água quente sanitária vale a classe de aplicação da ISO 15875 (1, 2, 4 ou 5) informada pelo fabricante.' },
  pb: { n: 'PB (polibutileno)', unid: 'PN a 20 °C', base: 20, vida: 50, pts: [[20, 1], [30, 0.91], [40, 0.83], [50, 0.75], [60, 0.68], [70, 0.61], [80, 0.55], [90, 0.48], [95, 0.45]], pns: [10, 12.5, 16, 20], ref: 'ISO 15876 e tabelas de fabricantes' },
  pvdf: { n: 'PVDF', unid: 'PN a 20 °C', base: 20, vida: 25, pts: [[20, 1], [30, 0.92], [40, 0.84], [50, 0.76], [60, 0.68], [70, 0.6], [80, 0.52], [90, 0.44], [100, 0.36], [120, 0.22], [140, 0.12]], pns: [10, 16], ref: 'tabelas de fabricantes de sistemas industriais (25 anos)' },
  abs: { n: 'ABS', unid: 'PN a 20 °C', base: 20, vida: 25, pts: [[20, 1], [30, 0.85], [40, 0.7], [50, 0.52], [60, 0.35]], pns: [6, 10, 12.5, 16], ref: 'tabelas de fabricantes de sistemas industriais (25 anos)' },
  prfv: { n: 'PRFV éster-vinílica', unid: 'PN de projeto', base: 20, vida: 50, pts: [[20, 1], [50, 1], [60, 0.95], [70, 0.9], [80, 0.82], [90, 0.72], [100, 0.6]], pns: [6, 10, 16, 20, 25], ref: 'tabelas de fabricantes de tubos de PRFV', nota: 'No PRFV o fabricante dimensiona o laminado para a pressão e a temperatura de projeto: use o fator só para comparar e peça o cálculo do laminado.' },
};
// Metais: tensão admissível S (MPa) pela temperatura, ASME B31.3 Tabela A-1 (valores convertidos de ksi e arredondados);
// pressão pela fórmula de parede fina da B31.3 (eq. 3a), com Y = 0,4 e W = 1. tol = espessura mínima da norma do tubo / nominal.
const RQ_METAIS = {
  aco: { n: 'Aço carbono', series: ['nbr5580', 'asme'], c: 1.5, S: [[38, 138], [204, 138], [260, 130], [316, 119], [343, 117], [371, 114], [400, 101]] },
  galv: { n: 'Aço galvanizado', series: ['nbr5580', 'asme'], c: 0.5, S: [[38, 138], [204, 138]], nota: 'Galvanizado: mesma tensão do aço carbono e classe química do zinco. A sobre-espessura padrão de 0,5 mm considera a proteção do zinco; quando a camada acabar, vale a classe do aço carbono. Galvanização por imersão a quente até cerca de 200 °C.' },
  inox304: { n: 'Inox 304 (ASTM A312 TP304)', series: ['asmeInox'], c: 0, S: [[38, 138], [149, 138], [204, 128], [260, 121], [316, 114], [371, 112], [400, 110]], nota: 'Para 304L use cerca de 85% destes valores (tensão admissível menor).' },
  inox316: { n: 'Inox 316 (ASTM A312 TP316)', series: ['asmeInox'], c: 0, S: [[38, 138], [149, 138], [204, 133], [260, 123], [316, 117], [371, 114], [400, 113]], nota: 'Para 316L use cerca de 85% destes valores (tensão admissível menor).' },
  duplex: { n: 'Inox duplex 2205 (ASTM A790)', series: ['asmeInox'], c: 0, S: [[38, 207], [93, 207], [149, 199], [204, 192], [260, 188], [316, 185]], nota: 'Duplex não deve trabalhar acima de cerca de 300 °C (fragilização).' },
  cobre: { n: 'Cobre rígido (têmpera dura)', series: ['nbr13206', 'b88'], c: 0, S: [[38, 71], [121, 71], [149, 69], [177, 67], [204, 65]], nota: 'Cobre recozido (flexível) tem cerca de 60% desta pressão. Juntas com solda branda (estanho) limitam a pressão acima de 90 °C: em água quente e vapor, use brasagem.' },
};
// Séries de tubos: norma, rótulo da espessura, espessuras, tolerância (espessura mínima / nominal), fator da tensão admissível (fS),
// eficiência de solda padrão (E), rosca (null = não se rosqueia) e a lista [bitola, diâmetro externo mm, { espessura: parede nominal mm }]
const RQ_TUBOS = {
  nbr5580: { n: 'NBR 5580 (leve, média e pesada; galvanizado ou preto)', rot: 'Classe', esp: ['leve', 'média', 'pesada'], tol: 0.875, fS: 0.8, E: 0.85, rosca: 'bsp',
    nota: 'NBR 5580: tubo com costura, de aço com resistência comparável ao ASTM A53 Gr A; usada a tensão admissível de 80% da do A106/A53 Gr B. Dimensões da Tuper (leve e média) e da Açotubo (pesada), as mesmas do catálogo do PipeSystem.',
    lista: [['1/2"', 21.3, { leve: 2.25, 'média': 2.65, pesada: 3.00 }], ['3/4"', 26.9, { leve: 2.25, 'média': 2.65, pesada: 3.00 }], ['1"', 33.7, { leve: 2.65, 'média': 3.35, pesada: 3.75 }],
      ['1 1/4"', 42.4, { leve: 2.65, 'média': 3.35, pesada: 3.75 }], ['1 1/2"', 48.3, { leve: 3.00, 'média': 3.35, pesada: 3.75 }], ['2"', 60.3, { leve: 3.00, 'média': 3.75, pesada: 4.50 }],
      ['2 1/2"', 76.1, { leve: 3.35, 'média': 3.75, pesada: 4.50 }], ['3"', 88.9, { leve: 3.35, 'média': 4.00, pesada: 4.50 }], ['3 1/2"', 101.6, { leve: 3.75, 'média': 4.25, pesada: 5.00 }],
      ['4"', 114.3, { leve: 3.75, 'média': 4.50, pesada: 5.60 }], ['5"', 139.7, { pesada: 5.60 }], ['6"', 165.1, { pesada: 5.60 }]] },
  asme: { n: 'ASTM A106 / A53 Gr B, schedule (ASME B36.10M)', rot: 'Schedule', esp: ['10', '40', '80'], tol: 0.875, fS: 1, E: 1, rosca: 'npt', lista: [] },
  asmeInox: { n: 'ASTM A312 / A790, schedule (ASME B36.19M)', rot: 'Schedule', esp: ['10S', '40S', '80S'], tol: 0.875, fS: 1, E: 1, rosca: 'npt', lista: [] },
  nbr13206: { n: 'NBR 13206 (classes E, A e I)', rot: 'Classe', esp: ['E', 'A', 'I'], tol: 0.9, fS: 1, E: 1, rosca: null,
    nota: 'NBR 13206: dimensões e pressão de serviço do catálogo de tubos de cobre da Termomecanica (2025), as mesmas do catálogo do PipeSystem.',
    lista: [['15 mm', 15, { E: 0.5, A: 0.8, I: 1.0 }], ['22 mm', 22, { E: 0.6, A: 0.9, I: 1.1 }], ['28 mm', 28, { E: 0.6, A: 0.9, I: 1.2 }], ['35 mm', 35, { E: 0.7, A: 1.1, I: 1.4 }],
      ['42 mm', 42, { E: 0.8, A: 1.1, I: 1.4 }], ['54 mm', 54, { E: 0.9, A: 1.2, I: 1.5 }], ['66 mm', 66, { E: 1.0, A: 1.2, I: 1.5 }], ['79 mm', 79, { E: 1.2, A: 1.5, I: 1.9 }], ['104 mm', 104, { E: 1.2, A: 1.5, I: 2.0 }]],
    // pressão de serviço do fabricante (MPa), para conferência
    pserv: { '15 mm': { E: 4.25, A: 6.91, I: 8.73 }, '22 mm': { E: 3.46, A: 5.24, I: 6.46 }, '28 mm': { E: 2.70, A: 4.09, I: 5.50 }, '35 mm': { E: 2.52, A: 4.00, I: 5.12 }, '42 mm': { E: 2.40, A: 3.32, I: 4.25 },
      '54 mm': { E: 2.09, A: 2.81, I: 3.52 }, '66 mm': { E: 1.88, A: 2.26, I: 2.84 }, '79 mm': { E: 1.90, A: 2.38, I: 3.03 }, '104 mm': { E: 1.43, A: 1.80, I: 2.40 } } },
  b88: { n: 'ASTM B88 (tipos K, L e M)', rot: 'Tipo', esp: ['M', 'L', 'K'], tol: 0.9, fS: 1, E: 1, rosca: null, lista: [
    ['1/2"', 15.875, { M: 0.711, L: 1.016, K: 1.245 }], ['3/4"', 22.225, { M: 0.813, L: 1.143, K: 1.651 }], ['1"', 28.575, { M: 0.889, L: 1.270, K: 1.651 }],
    ['1 1/4"', 34.925, { M: 1.067, L: 1.397, K: 1.651 }], ['1 1/2"', 41.275, { M: 1.245, L: 1.524, K: 1.829 }], ['2"', 53.975, { M: 1.473, L: 1.778, K: 2.108 }],
    ['2 1/2"', 66.675, { M: 1.651, L: 2.032, K: 2.413 }], ['3"', 79.375, { M: 1.829, L: 2.286, K: 2.769 }], ['4"', 104.775, { M: 2.413, L: 2.794, K: 3.404 }]] },
};
// schedule de aço carbono e inox (mesmos diâmetros; SCH 10 ≈ 10S, 40 = 40S e 80 = 80S até 10")
[['1/2"', 21.3, 2.11, 2.77, 3.73], ['3/4"', 26.7, 2.11, 2.87, 3.91], ['1"', 33.4, 2.77, 3.38, 4.55], ['1 1/4"', 42.2, 2.77, 3.56, 4.85], ['1 1/2"', 48.3, 2.77, 3.68, 5.08],
  ['2"', 60.3, 2.77, 3.91, 5.54], ['2 1/2"', 73.0, 3.05, 5.16, 7.01], ['3"', 88.9, 3.05, 5.49, 7.62], ['4"', 114.3, 3.05, 6.02, 8.56], ['6"', 168.3, 3.40, 7.11, 10.97],
  ['8"', 219.1, 3.76, 8.18, 12.70], ['10"', 273.1, 4.19, 9.27, 15.09], ['12"', 323.9, 4.57, 10.31, 17.48]].forEach(([b, d, a, c40, c80]) => {
  RQ_TUBOS.asme.lista.push([b, d, { 10: a, 40: c40, 80: c80 }]);
  RQ_TUBOS.asmeInox.lista.push([b, d, { '10S': a, '40S': c40, '80S': c80 }]);
});
// profundidade da rosca cônica descontada da parede: NPT ≈ 0,8 × passo; BSP (NBR 5580) ≈ 0,64 × passo
const rqRosca = (bit, tipo) => tipo === 'bsp' ? (['1/2"', '3/4"'].includes(bit) ? 1.16 : 1.48)
  : ['1/2"', '3/4"'].includes(bit) ? 1.45 : ['1"', '1 1/4"', '1 1/2"', '2"'].includes(bit) ? 1.77 : 2.54;
// Fator químico aplicado à pressão: A sem redução; B redução indicativa (a confirmar com o fabricante); C não usar
const RQ_FCR = { A: 1, B: 0.6 };

// Classe de um material para um fluido numa temperatura (índice em RQ_TEMPS)
function rqClasse(f, mat, i) {
  if (RQ_TEMPS[i] > RQ_MATERIAIS[mat][2]) return 'X';
  const s = f.r[mat] || '';
  if (i < s.length) return s[i];
  return s && s[s.length - 1] === 'C' ? 'C' : '-';
}

// Fichas do catálogo ligadas à tabela: id da ficha -> materiais da tabela que ela usa
const RQ_FICHAS = {
  'mat-pvc': ['pvc'], 'mat-conexoes-pvc': ['pvc'], 'mat-pvc-roscavel': ['pvc'], 'mat-conexoes-pvc-roscavel': ['pvc'], 'mat-pvc-esgoto': ['pvc'], 'mat-pvc-agua': ['pvc'],
  'mat-pvc-bucha-latao': ['pvc', 'latao'], 'mat-industriais-termoplasticos': ['pvc', 'cpvc'], 'mat-cpvc': ['cpvc'], 'mat-conexoes-cpvc': ['cpvc'],
  'mat-pex': ['pex'], 'mat-multicamada': ['pex'], 'mat-pe': ['pead', 'pp'], 'mat-ppr': ['pp'], 'mat-conexoes-ppr': ['pp'], 'mat-conexoes-pe': ['pead'], 'mat-corrugados': ['pead'],
  'mat-prfv': ['prfv'], 'mat-reservatorios': ['pead', 'prfv'], 'mat-tanques-quimicos': ['pead', 'pp', 'prfv', 'pvdf', 'inox316'],
  'mat-cobre': ['cobre'], 'mat-conexoes-cobre': ['cobre', 'latao'], 'mat-press-cobre': ['cobre', 'latao'],
  'mat-latao-soldaveis': ['latao'], 'mat-latao-rosca': ['latao'], 'mat-registros': ['latao'], 'mat-coletores': ['latao', 'inox304'],
  'mat-aco': ['aco', 'galv'], 'mat-aco-sem-costura': ['aco'], 'mat-press-aco': ['aco'], 'mat-conexoes-forjadas': ['aco', 'inox316'], 'mat-conexoes-solda': ['aco', 'inox316', 'duplex'], 'mat-flanges': ['aco', 'inox316'],
  'mat-inox': ['inox304', 'inox316'], 'mat-conexoes-inox': ['inox304', 'inox316'], 'mat-press-inox': ['inox316'], 'mat-flexiveis': ['inox304', 'epdm'],
  'mat-ferro': ['ferro'], 'mat-smu': ['ferro'], 'mat-grooved': ['ferro', 'epdm'], 'mat-galv': ['galv', 'ferro'],
  'mat-ar-comprimido': ['alu', 'aco', 'pead', 'pp'],
  'mat-valvulas': ['latao', 'ferro', 'inox316', 'epdm', 'ptfe'], 'mat-esfera-monobloco': ['latao', 'inox316', 'ptfe'], 'mat-esfera-tripartida': ['aco', 'inox316', 'ptfe'],
  'mat-gaveta': ['ferro', 'latao', 'epdm'], 'mat-globo': ['ferro', 'aco', 'inox316'], 'mat-retencao': ['ferro', 'latao', 'epdm', 'nbr'],
  'mat-borboleta': ['ferro', 'inox316', 'epdm', 'nbr', 'fkm', 'ptfe'], 'mat-borboleta-wafer': ['ferro', 'epdm', 'nbr', 'fkm'], 'mat-borboleta-lug': ['ferro', 'epdm', 'nbr', 'fkm'],
  'mat-borboleta-flangeada': ['ferro', 'epdm', 'nbr'], 'mat-borboleta-assento-resiliente': ['epdm', 'nbr', 'fkm'], 'mat-borboleta-dupla-excentrica': ['aco', 'inox316', 'ptfe'],
  'mat-borboleta-alto-desempenho': ['aco', 'inox316', 'ptfe'], 'mat-borboleta-tripla-excentrica': ['aco', 'inox316', 'duplex'], 'mat-mangote': ['epdm', 'nbr'], 'mat-macho': ['ferro', 'ptfe'],
  'mat-bombas': ['ferro', 'inox316', 'latao'], 'mat-dosadoras': ['pvc', 'pp', 'pvdf', 'epdm', 'fkm', 'ptfe'], 'mat-cloradores': ['pvc', 'pvdf', 'fkm', 'ptfe'],
  'mat-juntas': ['epdm', 'nbr', 'fkm', 'ptfe'], 'mat-vedantes': ['ptfe'], 'mat-selos-mecanicos': ['epdm', 'nbr', 'fkm', 'ptfe'], 'mat-mangueiras': ['pvc', 'epdm', 'nbr'],
  'mat-juntas-expansao': ['epdm', 'nbr', 'inox304'],
};
// Quadro "Resistência química" na ficha do material (janela da ficha e página própria /materiais/...)
function rqFichaHTML(matId, h = 'h4') {
  const ms = RQ_FICHAS[matId];
  if (!ms) return '';
  const curto = f => f.n + (/^\d/.test(f.c) && f.c !== '100%' ? ' ' + f.c : '');
  const linhas = ms.map(m => {
    const n = { A: 0, B: 0, C: 0 };
    const nao = RQ_FLUIDOS.filter(f => { const c = rqClasse(f, m, 0); if (n[c] !== undefined) n[c]++; return c === 'C'; });
    return `<li><a href="/resistencia-quimica#rqm-${m}"><b>${RQ_MATERIAIS[m][0]}</b> a 20 °C: ${n.A} fluidos resistentes, ${n.B} com restrição e ${n.C} não recomendados →</a>` +
      (nao.length ? `<small>Não usar com: ${nao.slice(0, 8).map(curto).join(', ')}${nao.length > 8 ? ` e mais ${nao.length - 8}` : ''}.</small>` : '') + '</li>';
  }).join('');
  return `<${h}${h === 'h4' ? '' : ' class="page__h"'}>Resistência química</${h}>
    <ul class="rqfi">${linhas}</ul>
    <p class="tags__note">Classes de ${RQ_FLUIDOS.length} fluidos de ${RQ_TEMPS[0]} a ${RQ_TEMPS[RQ_TEMPS.length - 1]} °C na <a href="/resistencia-quimica">Tabela de Resistência Química</a>, para orientação: confirme com o fabricante da linha.</p>`;
}

// Núcleo da calculadora de pressão (usado pela página e pelo PipeSystem Pro): avaliação de um material, num fluido e numa temperatura
const RQC = (() => {
  const MOTIVO = { temp: 'acima da tabela de pressão', quim: 'não resiste ao fluido', sem: 'sem dado químico', parede: 'parede insuficiente' };
  const ehMetal = m => !!RQ_METAIS[m];
  const interp = (p, T) => { if (T < p[0][0]) return p[0][1]; if (T > p[p.length - 1][0]) return null;
    for (let i = 1; i < p.length; i++) if (T <= p[i][0]) { const [t0, f0] = p[i - 1], [t1, f1] = p[i]; return f0 + (f1 - f0) * (T - t0) / (t1 - t0); } return null; };
  const fT = (mat, T) => { const p = RQ_PRESSAO[mat].pts; return T < p[0][0] ? 1 : interp(p, T); };
  // classe química na faixa igual ou logo acima da temperatura (lado da segurança). Acima de 100 °C: sem dado nos plásticos;
  // nos metais vale a classe de 100 °C, com aviso
  const classeEm = (f, mat, T) => { const i = RQ_TEMPS.findIndex(t => T <= t);
    if (i >= 0) return [rqClasse(f, mat, i), RQ_TEMPS[i], false];
    return ehMetal(mat) ? [rqClasse(f, mat, RQ_TEMPS.length - 1), RQ_TEMPS[RQ_TEMPS.length - 1], true] : ['-', T, false]; };
  const faixa = m => ehMetal(m) ? [20, RQ_METAIS[m].S[RQ_METAIS[m].S.length - 1][0]] : [RQ_PRESSAO[m].pts[0][0], RQ_PRESSAO[m].pts[RQ_PRESSAO[m].pts.length - 1][0]];
  const serieDe = (m, q) => RQ_TUBOS[q && RQ_METAIS[m].series.includes(q.ser) ? q.ser : RQ_METAIS[m].series[0]];
  const tubo = (m, q) => serieDe(m, q).lista.find(x => x[0] === q.bit && x[2][q.esp] !== undefined);
  // espessura útil e pressão de um metal (bar), ou null se a parede não sobra
  const pMetal = (m, T, q) => {
    const M = RQ_METAIS[m], Sr = serieDe(m, q), tb = tubo(m, q), S0 = interp(M.S, T);
    if (!tb || S0 === null) return null;
    const S = S0 * Sr.fS, rosca = q.rosca && Sr.rosca ? rqRosca(q.bit, Sr.rosca) : 0;
    const t = tb[2][q.esp] * Sr.tol - q.c - rosca;
    if (t <= 0) return { t, S, D: tb[1], tn: tb[2][q.esp], rosca, P: 0 };
    return { t, S, D: tb[1], tn: tb[2][q.esp], rosca, P: 2 * S * q.E * t / (tb[1] - 0.8 * t) * 10 };
  };
  // avaliação de um material numa temperatura: { P (bar) | erro, c, tc, ... }
  const aval = (m, f, T, q) => {
    const [c, tc, acima] = classeEm(f, m, T), base = { c, tc, acima };
    if (ehMetal(m)) {
      if (interp(RQ_METAIS[m].S, T) === null) return { ...base, erro: 'temp' };
      if (c === 'C' || c === 'X') return { ...base, erro: 'quim' };
      const r = pMetal(m, T, q);
      if (!r) return { ...base, erro: 'temp' };
      if (r.P <= 0) return { ...base, ...r, erro: 'parede' };
      return { ...base, ...r, semDado: c === '-' };
    }
    const ft = fT(m, T);
    if (ft === null) return { ...base, ft, erro: 'temp' };
    if (c === 'C' || c === 'X') return { ...base, ft, erro: 'quim' };
    if (c === '-') return { ...base, ft, erro: 'sem' };
    return { ...base, ft, fcr: RQ_FCR[c], P: q.pn * ft * RQ_FCR[c] };
  };
  return { MOTIVO, ehMetal, interp, fT, classeEm, faixa, serieDe, tubo, pMetal, aval };
})();

(() => {
  const box = typeof document !== 'undefined' && document.getElementById('rqApp');
  if (!box) return;
  const $ = id => document.getElementById(id);
  const norm = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const st = { q: '', g: '', fam: '', t: 0, sel: null, mat: null };
  const grupos = [...new Set(RQ_FLUIDOS.map(f => f.g))];
  const mats = () => Object.keys(RQ_MATERIAIS).filter(m => !st.fam || RQ_MATERIAIS[m][1] === st.fam);
  const cel = (c, extra = '') => `<span class="rq__c rq__c--${c === '-' ? 'n' : c}"${extra}>${c === 'X' ? '×' : c === '-' ? '–' : c}</span>`;
  const nomeF = f => `${f.n}${f.c && f.c !== '—' ? ` <small>${esc(f.c)}</small>` : ''}`;

  $('rqSiglas').innerHTML = RQ_FAMILIAS.map(fa => `<div><dt>${fa}</dt>${Object.keys(RQ_MATERIAIS).filter(m => RQ_MATERIAIS[m][1] === fa).map(m => `<dd><button type="button" data-sigla="${m}"><b>${RQ_MATERIAIS[m][0]}</b></button> ${esc(RQ_NOME[m])}</dd>`).join('')}</div>`).join('');
  $('rqSiglas').addEventListener('click', e => { const b = e.target.closest('[data-sigla]'); if (!b) return; guardarPosicao(); st.mat = b.dataset.sigla; st.sel = null; render(); $('rqFicha').scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  $('rqTemp').innerHTML = RQ_TEMPS.map((t, i) => `<option value="${i}">${t} °C</option>`).join('');
  $('rqGrupos').innerHTML = `<span>Grupo</span>` + [['', 'Todos'], ...grupos.map(g => [g, g])].map(([g, r]) => `<button type="button" class="chip${!g ? ' is-on' : ''}" data-g="${g}" aria-pressed="${!g}">${r}</button>`).join('');
  $('rqFams').innerHTML = `<span>Materiais</span>` + [['', 'Todos'], ...RQ_FAMILIAS.map(f => [f, f])].map(([f, r]) => `<button type="button" class="chip${!f ? ' is-on' : ''}" data-fam="${f}" aria-pressed="${!f}">${r}</button>`).join('');

  const tabela = () => {
    const terms = norm(st.q).split(/\s+/).filter(Boolean);
    const lista = RQ_FLUIDOS.filter(f => (!st.g || f.g === st.g) && terms.every(w => norm([f.n, f.c, f.g, f.k].join(' ')).includes(w)));
    const ms = mats();
    $('rqCount').textContent = `${lista.length} de ${RQ_FLUIDOS.length} fluidos × ${ms.length} materiais a ${RQ_TEMPS[st.t]} °C`;
    $('rqTabela').innerHTML = lista.length ? `<table class="rq__tab"><thead><tr><th scope="col">Fluido</th>${ms.map(m => `<th scope="col" title="${esc(RQ_MATERIAIS[m][0] + ': ' + RQ_NOME[m] + '. Clique para ver todos os fluidos deste material.')}"${st.mat === m ? ' class="is-m"' : ''}><button type="button" data-m="${m}" aria-pressed="${st.mat === m}">${RQ_MATERIAIS[m][0]}</button>${rqPendentes().includes(m) ? '<small class="rq__pend">em revisão</small>' : ''}</th>`).join('')}</tr></thead><tbody>` +
      lista.map(f => `<tr id="rq-${f.id}" class="${st.sel === f.id ? 'is-sel' : ''}"><th scope="row"><button type="button" data-f="${f.id}">${nomeF(f)}</button></th>${ms.map(m => { const c = rqClasse(f, m, st.t); return `<td${st.mat === m ? ' class="is-m"' : ''}>${cel(c, ` title="${RQ_MATERIAIS[m][0]} · ${esc(f.n)} ${esc(f.c)}: ${RQ_CLASSES[c]}"`)}</td>`; }).join('')}</tr>`).join('') + '</tbody></table>'
      : `<p class="rq__vazio">Nenhum fluido encontrado. <a href="#contato" class="link" data-subject="Consulta técnica" data-question="Resistência química: incluir o fluido ">Peça a inclusão →</a></p>`;
  };

  const voltarHTML = '<button type="button" class="rq__voltar" data-voltar>← Voltar à tabela completa</button>';
  // painel de um material: os fluidos de cada classe na temperatura escolhida
  const fichaMat = () => {
    const m = st.mat, M = RQ_MATERIAIS[m];
    const lista = c => RQ_FLUIDOS.filter(f => rqClasse(f, m, st.t) === c);
    const bloco = (c, t) => { const l = lista(c); return l.length ? `<h5>${cel(c)} ${t} <small>(${l.length})</small></h5><p class="rq__fl">${l.map(f => `<button type="button" data-f="${f.id}">${esc(f.n)}${f.c !== '—' ? ` <small>${esc(f.c)}</small>` : ''}</button>`).join('')}</p>` : ''; };
    $('rqFicha').hidden = false;
    $('rqFicha').innerHTML = `${voltarHTML}<div class="rq__fhead"><h4>${M[0]} <small>a ${RQ_TEMPS[st.t]} °C</small></h4><button type="button" class="rq__fechar" data-fechar aria-label="Fechar">×</button></div>
      <p class="rq__nome">${esc(RQ_NOME[m])}</p>
      ${rqPendentes().includes(m) ? '<p class="rq__obs"><b>Em revisão:</b> material incluído depois da revisão técnica de ' + RQ_REVISAO_GERAL.data + '. As classes são da compilação PipeSystem e ainda não foram conferidas.</p>' : ''}
      <p class="rq__fsub">${M[1]} · temperatura máxima de serviço ${M[2]} °C. ${esc(M[3])}</p>
      ${RQ_TEMPS[st.t] > M[2] ? `<p class="rq__obs"><b>Atenção:</b> ${RQ_TEMPS[st.t]} °C está acima da temperatura máxima deste material.</p>` : bloco('C', 'Não recomendado') + bloco('B', 'Resistência limitada') + bloco('A', 'Resistente') + bloco('-', 'Sem dado')}
      <p class="rq__fsub">Clique num fluido para ver todas as temperaturas e os cuidados. Para outra temperatura, use o filtro acima; para outro material, clique no nome dele no topo da tabela.</p>`;
  };
  // bloco "Fontes desta linha" da ficha do fluido
  const linkF = k => { const F = RQ_FONTES[k]; return F.url ? `<a href="${F.url}" target="_blank" rel="noopener noreferrer">${esc(F.n)}</a>` : esc(F.n); };
  const fontesHTML = f => {
    const sit = rqSituacao(f), conf = rqConfs(f);
    const fams = RQ_FAMILIAS.filter(fa => Object.keys(f.r).some(m => RQ_MATERIAIS[m][1] === fa));
    return `<details class="rq__fontes"${sit.k !== 'compilada' ? ' open' : ''}><summary>Fontes desta linha <span class="rq__sit rq__sit--${sit.k}">${sit.t}</span></summary>
      <ul>${fams.map(fa => `<li><b>${fa}:</b> ${RQ_FONTES_FAMILIA[fa].map(linkF).join('; ')}</li>`).join('')}
        ${(RQ_NORMAS_FLUIDO[f.id] || []).length ? `<li><b>Normas deste fluido:</b> ${RQ_NORMAS_FLUIDO[f.id].map(linkF).join('; ')}</li>` : ''}
        ${conf.map(c => `<li><b>Conferência ${esc(c.data)}:</b> ${esc(c.fonte)}${c.mats && c.mats.length ? ` (${c.mats.map(m => RQ_MATERIAIS[m][0]).join(', ')})` : ''}${c.nota ? `. ${esc(c.nota)}` : ''}</li>`).join('')}</ul>
      <p>Cada classe resulta do cruzamento desses documentos, feito pela PipeSystem; onde eles divergem, vale a classe mais conservadora. ${sit.k === 'compilada' ? 'Esta linha ainda não foi conferida por engenheiro, laboratório ou fabricante.' : ''}
        <a href="#contato" data-subject="Consulta técnica" data-question="Conferência da Tabela de Resistência Química: ${esc(f.n)}${f.c !== '—' ? ' ' + esc(f.c) : ''}. Material, temperatura, classe e documento de referência: ">Conferiu esta linha? Envie a fonte</a></p>
    </details>`;
  };
  const ficha = () => {
    const f = RQ_FLUIDOS.find(x => x.id === st.sel);
    if (!f) { if (st.mat) fichaMat(); else $('rqFicha').hidden = true; return; }
    const ordem = { A: 0, B: 1, '-': 2, X: 3, C: 4 };
    const ms = Object.keys(RQ_MATERIAIS).sort((a, b) => ordem[rqClasse(f, a, st.t)] - ordem[rqClasse(f, b, st.t)]);
    const bloco = (titulo, filtro) => { const l = ms.filter(m => filtro(rqClasse(f, m, st.t))); return l.length ? `<p class="rq__res"><b>${titulo}:</b> ${l.map(m => RQ_MATERIAIS[m][0]).join(', ')}</p>` : ''; };
    $('rqFicha').hidden = false;
    $('rqFicha').innerHTML = `${voltarHTML}<div class="rq__fhead"><h4>${nomeF(f)}</h4><button type="button" class="rq__fechar" data-fechar aria-label="Fechar">×</button></div>
      <p class="rq__fsub">${esc(f.g)} · classes em todas as temperaturas · em destaque, ${RQ_TEMPS[st.t]} °C</p>
      ${bloco('Resistem a ' + RQ_TEMPS[st.t] + ' °C', c => c === 'A')}${bloco('Com restrição', c => c === 'B')}${bloco('Não usar', c => c === 'C')}
      <div class="rq__fwrap"><table class="rq__tab rq__tab--f"><thead><tr><th scope="col">Material</th>${RQ_TEMPS.map((t, i) => `<th scope="col"${i === st.t ? ' class="is-t"' : ''}>${t} °C</th>`).join('')}<th scope="col">Máx.</th></tr></thead><tbody>` +
      ms.map(m => `<tr><th scope="row" title="${esc(RQ_NOME[m])}">${RQ_MATERIAIS[m][0]}</th>${RQ_TEMPS.map((t, i) => `<td${i === st.t ? ' class="is-t"' : ''}>${cel(rqClasse(f, m, i))}</td>`).join('')}<td class="rq__max">${RQ_MATERIAIS[m][2]} °C</td></tr>`).join('') + `</tbody></table></div>
      ${f.obs ? `<p class="rq__obs"><b>Atenção:</b> ${esc(f.obs)}</p>` : ''}
      ${fontesHTML(f)}
      <p class="rq__fpe"><button type="button" class="btn btn--ghost btn--sm" data-calc="${f.id}">Calcular a pressão admissível com este fluido</button>
        <a href="#contato" class="rq__corrigir" data-subject="Consulta técnica" data-question="Correção na Tabela de Resistência Química: ${esc(f.n)}${f.c !== '—' ? ' ' + esc(f.c) : ''}. Material, temperatura, classe correta e fonte (norma, ensaio ou ficha técnica): ">Encontrou um erro neste fluido? Envie a correção</a></p>`;
  };

  // calculadora de pressão admissível: plásticos pela classe de pressão × fatores; metais pela ASME B31.3
  const fmt = (n, d = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const bar = n => String(n).replace('.', ',') + ' bar';
  const num = id => parseFloat(String($(id).value).replace(',', '.'));
  const { MOTIVO, ehMetal, interp, fT, classeEm, faixa, serieDe, tubo, pMetal, aval } = RQC;
  const ctx = () => ({ pn: +$('rqcPn').value, ser: $('rqcSerie').value, bit: $('rqcDn').value, esp: $('rqcSch').value, E: +$('rqcE').value, c: Math.max(0, num('rqcC') || 0), rosca: $('rqcRosca').checked });

  $('rqcMat').innerHTML = `<optgroup label="Plásticos (classe de pressão)">${Object.entries(RQ_PRESSAO).map(([k, v]) => `<option value="${k}">${v.n} (${v.unid})</option>`).join('')}</optgroup>
    <optgroup label="Metais (diâmetro e espessura, ASME B31.3)">${Object.entries(RQ_METAIS).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join('')}</optgroup>`;
  $('rqcFluido').innerHTML = RQ_FLUIDOS.map(f => `<option value="${f.id}">${esc(f.n)}${f.c !== '—' ? ' · ' + esc(f.c) : ''}</option>`).join('');
  // campos de cada tipo: classe de pressão (plásticos) ou bitola, espessura, fabricação, corrosão e rosca (metais)
  let serieAnt = null;
  const campos = trocou => {
    const m = $('rqcMat').value, me = ehMetal(m);
    document.querySelectorAll('#rqCalc [data-so]').forEach(el => { el.hidden = el.dataset.so !== (me ? 'me' : 'pl'); });
    if (!me) { const v = $('rqcPn').value; $('rqcPn').innerHTML = RQ_PRESSAO[m].pns.map(p => `<option value="${p}">${bar(p)}</option>`).join(''); if ([...$('rqcPn').options].some(o => o.value === v)) $('rqcPn').value = v; return; }
    const M = RQ_METAIS[m], vs = $('rqcSerie').value;
    $('rqcSerie').innerHTML = M.series.map(k => `<option value="${k}">${RQ_TUBOS[k].n}</option>`).join('');
    $('rqcSerie').value = M.series.includes(vs) ? vs : M.series[0];
    $('rqcSerie').disabled = M.series.length < 2;
    const Tb = RQ_TUBOS[$('rqcSerie').value], vb = $('rqcDn').value, ve = $('rqcSch').value;
    if (trocou || $('rqcSerie').value !== serieAnt) $('rqcE').value = String(Tb.E);
    const D0 = (RQ_TUBOS[serieAnt] && RQ_TUBOS[serieAnt].lista.find(x => x[0] === vb) || [0, 60.3])[1];
    serieAnt = $('rqcSerie').value;
    $('rqcSch').innerHTML = Tb.esp.map(e => `<option value="${e}">${Tb.rot} ${e}</option>`).join('');
    $('rqcSch').value = Tb.esp.includes(ve) ? ve : Tb.esp[1];
    const dns = Tb.lista.filter(x => x[2][$('rqcSch').value] !== undefined);
    $('rqcDn').innerHTML = dns.map(x => `<option value="${x[0].replace(/"/g, '&quot;')}">${x[0]}${x[0].endsWith('mm') ? '' : ` (Ø ${fmt(x[1], 1)} mm)`}</option>`).join('');
    // mantém a bitola; se ela não existe na série nova, a de diâmetro externo mais próximo de 60 mm (2")
    $('rqcDn').value = dns.some(x => x[0] === vb) ? vb : dns.reduce((a, x) => Math.abs(x[1] - D0) < Math.abs(a[1] - D0) ? x : a, dns[0])[0];
    $('rqcEsp').firstChild.textContent = Tb.rot === 'Classe' ? 'Classe' : Tb.rot === 'Tipo' ? 'Tipo' : 'Schedule';
    $('rqcE').disabled = !Tb.rosca && Tb.E === 1 && m === 'cobre'; if (m === 'cobre') $('rqcE').value = '1';
    $('rqcRosca').disabled = !Tb.rosca; if (!Tb.rosca) $('rqcRosca').checked = false;
    if (trocou) $('rqcC').value = String(RQ_METAIS[m].c).replace('.', ',');
  };

  // gráfico: pressão admissível ao longo da temperatura (uma série; trechos sem uso ficam em branco)
  let serie = null;
  const grafico = (m, f, T, oper, q, nome) => {
    const [t0, t1] = faixa(m), pts = [];
    for (let t = t0; t <= t1; t += t1 - t0 > 150 ? 2 : 1) { const x = aval(m, f, t, q); pts.push([t, x.P > 0 ? x.P : null]); }
    const vmax = Math.max(...pts.map(p => p[1] || 0), oper || 0, 1) * 1.1;
    const W = 640, H = 220, ml = 48, mr = 14, mt = 16, mb = 34;
    const X = t => ml + (t - t0) / (t1 - t0 || 1) * (W - ml - mr), Y = v => mt + (1 - v / vmax) * (H - mt - mb);
    const passo = [1, 2, 5, 10, 20, 25, 50, 100, 200].find(p => vmax / p <= 6) || 500, ticksY = []; for (let v = 0; v <= vmax; v += passo) ticksY.push(v);
    const px = [10, 20, 50, 100].find(p => (t1 - t0) / p <= 8), ticksX = []; for (let t = Math.ceil(t0 / px) * px; t <= t1; t += px) ticksX.push(t);
    let d = '', on = false; pts.forEach(([t, v]) => { if (v === null) { on = false; return; } d += `${on ? 'L' : 'M'}${X(t).toFixed(1)},${Y(v).toFixed(1)}`; on = true; });
    const xa = T >= t0 && T <= t1 ? aval(m, f, T, q) : null;
    serie = { m, f, q, t0, t1, X, Y };
    return `<svg class="rqc__svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pressão admissível de ${esc(nome)} com ${esc(f.n)} de ${t0} a ${t1} °C">
      ${ticksY.map(v => `<line class="rqc__gl" x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}"/><text class="rqc__tick" x="${ml - 6}" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join('')}
      ${ticksX.map(t => `<text class="rqc__tick" x="${X(t)}" y="${H - mb + 18}" text-anchor="middle">${t} °C</text>`).join('')}
      <text class="rqc__tick" x="${ml - 6}" y="${mt - 4}" text-anchor="end">bar</text>
      ${oper ? `<line class="rqc__oper" x1="${ml}" x2="${W - mr}" y1="${Y(oper)}" y2="${Y(oper)}"/><text class="rqc__tick rqc__tick--oper" x="${W - mr}" y="${Y(oper) - 6}" text-anchor="end">operação ${fmt(oper, 1)} bar</text>` : ''}
      <path class="rqc__linha" d="${d}"/>
      ${xa && xa.P > 0 ? `<circle class="rqc__ponto" cx="${X(T)}" cy="${Y(xa.P)}" r="5"/>` : ''}
      <line class="rqc__cruz" y1="${mt}" y2="${H - mb}" x1="0" x2="0" hidden/><circle class="rqc__hover" r="4" hidden/>
      <rect class="rqc__alvo" x="${ml}" y="${mt}" width="${W - ml - mr}" height="${H - mt - mb}"/>
    </svg><div class="rqc__tip" hidden></div>
    <p class="rqc__ref">Pressão admissível de ${esc(nome)} com ${esc(f.n)}${f.c !== '—' ? ' ' + esc(f.c) : ''}, de ${t0} a ${t1} °C. Trechos em branco: o material não serve ou não há dado.</p>`;
  };

  // comparação: mesma temperatura, fluido e pressão de operação; plásticos pela classe, metais na mesma bitola
  const comparar = (f, T, oper, q, D0) => {
    const linhas = [...Object.keys(RQ_PRESSAO), ...Object.keys(RQ_METAIS)].map(m => {
      const me = ehMetal(m), nome = me ? RQ_METAIS[m].n.split(' (')[0] : RQ_PRESSAO[m].n;
      if (!me) {
        const xs = RQ_PRESSAO[m].pns.map(o => [o, aval(m, f, T, { pn: o })]), x = xs[xs.length - 1][1];
        if (!(x.P > 0)) return { m, nome, x, txt: `<span class="rqc__nao">${MOTIVO[x.erro] || 'não atende'}</span>`, ord: 9 };
        const ok = oper ? xs.find(([, y]) => y.P >= oper) : xs[xs.length - 1];
        return { m, nome, x, txt: ok ? `${bar(ok[0])} → ${fmt(ok[1].P, 1)} bar` : '<span class="rqc__nao">nenhuma da lista atende</span>', ord: oper && !ok ? 8 : x.c === 'A' ? 0 : 1 };
      }
      const ser = RQ_METAIS[m].series[0], Sr = RQ_TUBOS[ser];
      const tb = Sr.lista.reduce((a, x) => Math.abs(x[1] - D0) < Math.abs(a[1] - D0) ? x : a, Sr.lista[0]);
      const esps = Sr.esp.filter(e => tb[2][e] !== undefined);
      const xs = esps.map(o => [o, aval(m, f, T, { ser, bit: tb[0], esp: o, E: Sr.E, c: RQ_METAIS[m].c, rosca: q.rosca && !!Sr.rosca })]), x = xs[xs.length - 1][1];
      const nomeM = `${nome} <small>${tb[0]} · ${Sr.n.split(' (')[0]}</small>`;
      if (!(x.P > 0)) return { m, nome: nomeM, x, txt: `<span class="rqc__nao">${MOTIVO[x.erro] || 'não atende'}</span>`, ord: 9 };
      const ok = oper ? xs.find(([, y]) => y.P >= oper) : xs[xs.length - 1];
      return { m, nome: nomeM, x, txt: ok ? `${Sr.rot} ${ok[0]} → ${fmt(ok[1].P, 1)} bar` : '<span class="rqc__nao">nenhuma da lista atende</span>', ord: oper && !ok ? 8 : x.c === 'A' ? 0 : 1 };
    }).sort((a, b) => a.ord - b.ord);
    return `<h5 class="rqc__h">Comparar materiais a ${T} °C${oper ? ` para ${fmt(oper, 1)} bar de operação` : ''}</h5>
      <div class="rq__fwrap"><table class="rq__tab rq__tab--f rqc__tab"><thead><tr><th scope="col">Material</th><th scope="col">Química</th><th scope="col">${oper ? 'Menor classe ou espessura que atende' : 'Maior classe ou espessura da lista'}</th></tr></thead><tbody>` +
      linhas.map(l => `<tr><th scope="row"><button type="button" class="rqc__usar" data-usar="${l.m}">${l.nome}</button></th><td>${cel(l.x.c)}</td><td>${l.txt}</td></tr>`).join('') +
      `</tbody></table></div><p class="rqc__ref">Plásticos pelas classes de pressão mais comuns. Metais na norma de tubo mais usada no Brasil (aço carbono NBR 5580, inox schedule, cobre NBR 13206), no diâmetro mais próximo de ${fmt(D0, 1)} mm, com a eficiência de solda e a sobre-espessura de corrosão padrão de cada um${q.rosca ? ', roscados quando a norma permite' : ''}. Clique no material para levá-lo à calculadora.</p>`;
  };

  const calc = () => {
    const m = $('rqcMat').value, me = ehMetal(m), T = +$('rqcTemp').value, f = RQ_FLUIDOS.find(x => x.id === $('rqcFluido').value);
    const oper = num('rqcOper') || 0, q = ctx(), out = $('rqcRes');
    if (!($('rqcTemp').value !== '' && T >= 0)) { out.innerHTML = '<p>Informe a temperatura.</p>'; return; }
    const x = aval(m, f, T, q);
    const Sr = me ? serieDe(m, q) : null;
    const nome = me ? `${RQ_METAIS[m].n.split(' (')[0]} ${q.bit} ${Sr.rot.toLowerCase()} ${q.esp}` : `${RQ_PRESSAO[m].n} ${bar(q.pn)}`;
    const tbSel = me ? Sr.lista.find(x => x[0] === q.bit) : null, D0 = tbSel ? tbSel[1] : 60.3;
    const nomeMat = me ? RQ_METAIS[m].n.split(' (')[0] : RQ_PRESSAO[m].n;
    const head = `<p class="rqc__lin">Classe química de ${nomeMat} com ${esc(f.n)}${f.c !== '—' ? ` (${esc(f.c)})` : ''} até ${x.tc} °C: ${cel(x.c)} ${RQ_CLASSES[x.c]}</p>` +
      (x.acima && !x.erro ? `<p class="rqc__alerta">A tabela química vai até 100 °C: acima disso foi usada a classe de 100 °C. Confirme a corrosão na temperatura real.</p>` : '');
    const limite = me ? RQ_METAIS[m].S[RQ_METAIS[m].S.length - 1][0] : RQ_PRESSAO[m].pts[RQ_PRESSAO[m].pts.length - 1][0];
    let res;
    if (x.erro === 'temp') res = `<p class="rqc__alerta">${T} °C está acima do limite da tabela de pressão deste material (${limite} °C). Use outro material ou consulte o fabricante.</p>`;
    else if (x.erro === 'quim') res = `<p class="rqc__alerta">Não use este material com este fluido nesta temperatura.</p>`;
    else if (x.erro === 'sem') res = `<p class="rqc__alerta">Sem dado de resistência química nesta temperatura: só o fabricante pode liberar.</p><p class="rqc__lin">Só pela temperatura (água): ${fmt(q.pn * x.ft, 1)} bar (fator ${fmt(x.ft)}).</p>`;
    else if (x.erro === 'parede') res = `<p class="rqc__alerta">A parede não sobra: ${fmt(x.tn * Sr.tol, 2)} mm de espessura mínima contra ${fmt(q.c, 1)} mm de corrosão${x.rosca ? ` e ${fmt(x.rosca, 2)} mm de rosca` : ''}. Use espessura maior${q.rosca ? ' ou junta soldada/flangeada' : ''}.</p>`;
    else {
      let alt = null;
      if (oper) alt = me ? Sr.esp.map(e => [e, aval(m, f, T, { ...q, esp: e })]).find(([, y]) => y.P >= oper)
                         : RQ_PRESSAO[m].pns.map(p => [p, aval(m, f, T, { pn: p })]).find(([, y]) => y.P >= oper);
      const rot = o => me ? `${Sr.rot.toLowerCase()} ${o}` : `classe ${bar(o)}`;
      const conta = me
        ? `P = 2 × S × E × t ÷ (D − 2 × Y × t) = 2 × ${fmt(x.S, 0)} MPa × ${fmt(q.E)} × ${fmt(x.t)} mm ÷ (${fmt(x.D, 1)} − 2 × 0,4 × ${fmt(x.t)}) = ${fmt(x.P, 1)} bar.
           Espessura útil t = ${fmt(x.tn)} mm × ${fmt(Sr.tol, 3)} (tolerância de fabricação)${q.c ? ` − ${fmt(q.c, 1)} mm de corrosão` : ''}${x.rosca ? ` − ${fmt(x.rosca)} mm de rosca` : ''} = ${fmt(x.t)} mm; S a ${T} °C pela ASME B31.3${Sr.fS !== 1 ? ` (× ${fmt(Sr.fS)} para o aço da NBR 5580)` : ''}.`
        : `${bar(q.pn)} × fator de temperatura ${fmt(x.ft)} (${T} °C) × fator químico ${fmt(x.fcr)}${x.c === 'B' ? ' (redução indicativa para resistência limitada)' : ''} = ${fmt(x.P, 1)} bar`;
      res = `<div class="rqc__num"><span>Pressão admissível ${me ? 'de projeto (ASME B31.3)' : 'indicativa'}</span><b>${fmt(x.P, 1)} bar</b><small>≈ ${fmt(x.P * 10.197, 0)} m.c.a.</small></div>
      <p class="rqc__lin">${conta}</p>
      ${me && Sr.pserv && Sr.pserv[q.bit] && T <= 38 ? `<p class="rqc__ref">Conferência: o catálogo do fabricante dá ${fmt(Sr.pserv[q.bit][q.esp] * 10, 1)} bar de pressão de serviço para este tubo${q.c ? ' (sem sobre-espessura de corrosão)' : ''}.</p>` : ''}
      ${oper ? (x.P >= oper ? `<p class="rqc__ok"><b>Atende:</b> ${fmt(x.P, 1)} bar admissíveis para ${fmt(oper, 1)} bar de operação (folga de ${fmt((x.P / oper - 1) * 100, 0)}%).${alt && alt[0] !== (me ? q.esp : q.pn) ? ` O mínimo que atende é ${rot(alt[0])}.` : ''}</p>`
        : `<p class="rqc__alerta"><b>Não atende:</b> ${fmt(x.P, 1)} bar admissíveis para ${fmt(oper, 1)} bar de operação. ${alt ? `Use ${rot(alt[0])} (${fmt(alt[1].P, 1)} bar).` : 'Nenhuma opção da lista atende: veja outro material na comparação abaixo.'}</p>`) : ''}
      ${me && x.c === 'B' ? '<p class="rqc__alerta">Resistência limitada: o metal perde espessura com o tempo. Aumente a sobre-espessura de corrosão pela taxa de corrosão esperada ou escolha um material classe A.</p>' : ''}
      ${me && x.semDado ? '<p class="rqc__alerta">Sem dado de resistência química para este metal com este fluido: o cálculo considera só a pressão. Confirme a corrosão antes de especificar.</p>' : ''}
      ${!me && x.c === 'B' ? '<p class="rqc__alerta">Resistência limitada: confirme o fator químico (f<sub>CR</sub>) e a vida útil com o fabricante antes de especificar.</p>' : ''}`;
    }
    const ref = me ? `Metais: ASME B31.3 (tubulações de processo), tensão admissível da Tabela A-1, Y = 0,4, eficiência de solda E = ${fmt(q.E)}. Tubo: ${Sr.n}. ${Sr.nota || ''} ${RQ_METAIS[m].nota || ''} Para instalações prediais, a norma do sistema pode pedir coeficiente maior; flanges, roscas de conexões e válvulas têm classe de pressão própria.`
      : `Fator de temperatura: ${RQ_PRESSAO[m].ref}, água, ${RQ_PRESSAO[m].vida} anos${m === 'cpvc' ? ' (base a 23 °C)' : ''}.${RQ_PRESSAO[m].nota ? ' ' + RQ_PRESSAO[m].nota : ''} Não inclui a perda de resistência de juntas e conexões nem a radiação UV.`;
    out.innerHTML = head + res + (x.erro === 'temp' ? '' : grafico(m, f, T, oper, q, nome)) + comparar(f, T, oper, q, D0) +
      `<p class="rqc__ref">${ref} A pressão de operação deve incluir os transientes (golpe de aríete).</p>`;
  };
  // tooltip do gráfico: temperatura e pressão admissível sob o cursor
  $('rqcRes').addEventListener('pointermove', e => {
    const alvo = e.target.closest('.rqc__alvo'), svg = e.target.closest('svg'), tip = $('rqcRes').querySelector('.rqc__tip');
    if (!alvo || !svg || !tip || !serie) return;
    const r = alvo.getBoundingClientRect(), { t0, t1, X, Y } = serie;
    const t = Math.round(t0 + Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (t1 - t0)), x = aval(serie.m, serie.f, t, serie.q);
    const sx = svg.viewBox.baseVal.width / svg.getBoundingClientRect().width, cruz = svg.querySelector('.rqc__cruz'), pt = svg.querySelector('.rqc__hover');
    cruz.setAttribute('x1', X(t)); cruz.setAttribute('x2', X(t)); cruz.hidden = false;
    if (x.P > 0) { pt.setAttribute('cx', X(t)); pt.setAttribute('cy', Y(x.P)); pt.hidden = false; } else pt.hidden = true;
    tip.innerHTML = `<b>${t} °C</b> ${x.P > 0 ? `${fmt(x.P, 1)} bar` : MOTIVO[x.erro] || ''}`;
    tip.hidden = false;
    const box = $('rqcRes').getBoundingClientRect(), sr = svg.getBoundingClientRect();
    tip.style.left = Math.min(sr.right - box.left - 130, Math.max(0, sr.left - box.left + X(t) / sx + 10)) + 'px';
    tip.style.top = (sr.top - box.top + 8) + 'px';
  });
  $('rqcRes').addEventListener('pointerleave', () => { const r = $('rqcRes'); r.querySelector('.rqc__tip')?.setAttribute('hidden', ''); r.querySelectorAll('.rqc__cruz, .rqc__hover').forEach(el => el.setAttribute('hidden', '')); });
  $('rqcRes').addEventListener('click', e => { const b = e.target.closest('[data-usar]'); if (!b) return; $('rqcMat').value = b.dataset.usar; campos(true); calc(); $('rqCalc').scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  ['rqcMat', 'rqcSerie', 'rqcPn', 'rqcDn', 'rqcSch', 'rqcE', 'rqcRosca', 'rqcFluido'].forEach(id => $(id).addEventListener('change', () => { if (id === 'rqcMat') campos(true); else if (['rqcSerie', 'rqcSch'].includes(id)) campos(false); calc(); }));
  ['rqcTemp', 'rqcOper', 'rqcC'].forEach(id => $(id).addEventListener('input', calc));
  campos(true); calc();

  // planilha para a revisão técnica: uma linha por fluido e material, com as classes, a situação e colunas em branco para o revisor
  const csv = () => {
    const q = v => `"${String(v).replace(/"/g, '""')}"`;
    const cab = ['Grupo', 'Fluido', 'Concentração', 'Material', 'Família', 'Temperatura máxima do material (°C)', ...RQ_TEMPS.map(t => `Classe a ${t} °C`), 'Situação', 'Fontes de base', 'Normas do fluido', 'Classe revisada (por temperatura)', 'Fonte da revisão', 'Observação do revisor'];
    const linhas = RQ_FLUIDOS.flatMap(f => Object.keys(RQ_MATERIAIS).map(m => [f.g, f.n, f.c, RQ_MATERIAIS[m][0], RQ_MATERIAIS[m][1], RQ_MATERIAIS[m][2],
      ...RQ_TEMPS.map((t, i) => rqClasse(f, m, i)), rqSituacao(f).t, RQ_FONTES_FAMILIA[RQ_MATERIAIS[m][1]].map(k => RQ_FONTES[k].n.split(' — ')[0]).join('; '),
      (RQ_NORMAS_FLUIDO[f.id] || []).map(k => RQ_FONTES[k].n.split(' — ')[0]).join('; '), '', '', '']));
    const texto = '﻿' + [cab, ...linhas].map(l => l.map(q).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }));
    a.download = `pipesystem-resistencia-quimica-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('rqCsv')?.addEventListener('click', csv);
  // situação geral da tabela, no rodapé das fontes
  { const n = RQ_FLUIDOS.filter(f => rqSituacao(f).k !== 'compilada').length, el = $('rqSitGeral');
    const pend = rqPendentes().map(m => RQ_MATERIAIS[m][0]);
    if (el) el.textContent = !n ? `Nenhuma das ${RQ_FLUIDOS.length} linhas foi conferida linha a linha até agora.`
      : `${n} de ${RQ_FLUIDOS.length} linhas conferidas na revisão técnica de ${RQ_REVISAO_GERAL.data}${pend.length ? `, exceto a coluna ${pend.join(', ')}, incluída depois e ainda aguardando revisão` : ''}.`; }

  const render = () => { tabela(); ficha(); };
  // fecha o painel do material e a ficha do fluido e volta para a tabela (na posição em que a pessoa estava)
  const fecharPaineis = (rolar = true) => {
    const tinha = st.mat || st.sel; st.mat = null; st.sel = null; render();
    if (rolar && tinha) { if (st.y !== undefined) scrollTo({ top: st.y }); else $('rqTabela').scrollIntoView({ block: 'start' }); }
    st.y = undefined;
  };
  const guardarPosicao = () => { if (!st.mat && !st.sel) st.y = scrollY; };
  $('rqBusca').addEventListener('input', e => { st.q = e.target.value; if (st.mat || st.sel) fecharPaineis(false); else tabela(); });
  $('rqTemp').addEventListener('change', e => { st.t = +e.target.value; render(); });
  $('rqGrupos').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; st.g = b.dataset.g; st.mat = null; st.sel = null; ficha(); $('rqGrupos').querySelectorAll('[data-g]').forEach(x => { x.setAttribute('aria-pressed', x === b); x.classList.toggle('is-on', x === b); }); tabela(); });
  $('rqFams').addEventListener('click', e => { const b = e.target.closest('[data-fam]'); if (!b) return; st.fam = b.dataset.fam; st.mat = null; st.sel = null; ficha(); $('rqFams').querySelectorAll('[data-fam]').forEach(x => { x.setAttribute('aria-pressed', x === b); x.classList.toggle('is-on', x === b); }); tabela(); });
  $('rqTabela').addEventListener('click', e => { const h = e.target.closest('[data-m]'); if (!h) return; guardarPosicao(); st.mat = st.mat === h.dataset.m ? null : h.dataset.m; st.sel = null; render(); if (st.mat) $('rqFicha').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  $('rqTabela').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; guardarPosicao(); st.sel = st.sel === b.dataset.f ? null : b.dataset.f; render(); if (st.sel) $('rqFicha').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  $('rqFicha').addEventListener('click', e => {
    if (e.target.closest('[data-voltar]')) { fecharPaineis(); return; }
    if (e.target.closest('[data-fechar]')) { if (st.sel && st.mat) { st.sel = null; render(); } else fecharPaineis(); return; }
    const fl = e.target.closest('[data-f]'); if (fl) { st.sel = fl.dataset.f; render(); $('rqFicha').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    const b = e.target.closest('[data-calc]'); if (!b) return;
    $('rqcFluido').value = b.dataset.calc; $('rqcTemp').value = RQ_TEMPS[st.t]; calc(); $('rqCalc').scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  // link direto para um fluido: /guias-praticos#rq-acetona
  const abrirHash = () => { const m = location.hash.match(/^#rq-(.+)/); if (m && RQ_FLUIDOS.some(f => f.id === m[1])) { st.sel = m[1]; st.q = ''; st.g = ''; $('rqBusca').value = ''; render(); $('rqFicha').scrollIntoView({ block: 'start' }); } };
  addEventListener('hashchange', abrirHash);
  // material escolhido pelo endereço: /resistencia-quimica?m=pvc (link da ficha do catálogo) ou #rqm-pvc
  const mParam = new URLSearchParams(location.search).get('m') || (location.hash.match(/^#rqm-(\w+)/) || [])[1];
  if (mParam && RQ_MATERIAIS[mParam]) {
    st.mat = mParam;
    const rola = () => $('rqFicha').scrollIntoView({ block: 'start' });
    if (document.readyState === 'complete') setTimeout(rola); else addEventListener('load', () => setTimeout(rola, 50), { once: true });
  }
  // troca de material pelo endereço sem recarregar (#rqm-pvc), ex.: resultado da busca do site nesta mesma página
  addEventListener('hashchange', () => { const m = (location.hash.match(/^#rqm-(\w+)/) || [])[1]; if (m && RQ_MATERIAIS[m]) { st.mat = m; render(); $('rqFicha').scrollIntoView({ block: 'start' }); } });
  render(); abrirHash();
})();
