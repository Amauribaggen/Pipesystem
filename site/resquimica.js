// ===== Tabela de Resistência Química (primeira versão, 30/11/2026) =====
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
  aco: ['Aço carbono', 'Metais', 400, 'Sem revestimento. Com galvanização, epóxi ou cimento a resistência muda: consulte a ficha do revestimento.'],
  inox304: ['Aço inox 304', 'Metais', 400, 'Sujeito a pite e corrosão sob tensão com cloretos, principalmente acima de 50 °C.'],
  inox316: ['Aço inox 316', 'Metais', 400, 'Com molibdênio: resiste melhor a cloretos e ácidos fracos que o 304.'],
  cobre: ['Cobre', 'Metais', 200, 'Atacado por amônia, ácidos oxidantes e cloro úmido.'],
  latao: ['Latão / bronze', 'Metais', 200, 'Latão sofre dezincificação em água agressiva e corrosão sob tensão com amônia; bronze resiste um pouco melhor.'],
  ferro: ['Ferro fundido', 'Metais', 300, 'Cinzento ou dúctil, sem revestimento interno.'],
  epdm: ['EPDM', 'Vedações', 120, 'Borracha para água, vapor leve, ácidos e bases diluídos. Não serve para óleos, combustíveis e solventes de petróleo.'],
  nbr: ['NBR (nitrílica)', 'Vedações', 100, 'Borracha para óleos, combustíveis e gás. Fraca com ozônio, oxidantes e cetonas.'],
  fkm: ['FKM (Viton®)', 'Vedações', 200, 'Fluorelastômero para combustíveis, solventes aromáticos e ácidos. Fraco com cetonas, ésteres, aminas e água quente.'],
  ptfe: ['PTFE (Teflon®)', 'Vedações', 260, 'Inerte a quase todos os químicos. Exceções: metais alcalinos fundidos e flúor elementar.'],
};
const RQ_FAMILIAS = ['Plásticos', 'Metais', 'Vedações'];
const RQ_CLASSES = { A: 'Resistente', B: 'Resistência limitada', C: 'Não recomendado', '-': 'Sem dado', X: 'Fora do limite de temperatura do material' };

// Fluidos: id, n nome, c concentração, g grupo, k palavras-chave (sinônimos, inglês, fórmula), r classes por material, obs
const RQ_FLUIDOS = [
  // ---- Água e saneamento ----
  { id: 'agua-potavel', n: 'Água potável', c: '—', g: 'Água e saneamento', k: 'água fria água quente drinking water H2O abastecimento',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAAA', pead: 'AAA', pvdf: 'AAAAA', pex: 'AAAA', abs: 'AAA', aco: 'BBBBB', inox304: 'AAAAA', inox316: 'AAAAA', cobre: 'AAAAA', latao: 'AAAAA', ferro: 'BBBBB', epdm: 'AAAAA', nbr: 'AAAAB', fkm: 'AAABC', ptfe: 'AAAAA' },
    obs: 'Aço carbono e ferro fundido sem revestimento corroem (ferrugem, água vermelha): use galvanizado, cimento ou epóxi. FKM comum não serve para água quente contínua.' },
  { id: 'agua-desmineralizada', n: 'Água deionizada / desmineralizada', c: '—', g: 'Água e saneamento', k: 'água DI osmose reversa ultrapura demineralized deionized water',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAAA', pead: 'AAA', pvdf: 'AAAAA', pex: 'AAAA', abs: 'AAA', aco: 'C', inox304: 'AAAAA', inox316: 'AAAAA', cobre: 'BB', latao: 'BB', ferro: 'C', epdm: 'AAAA', nbr: 'AAA', fkm: 'AAB', ptfe: 'AAAAA' },
    obs: 'Água agressiva: dissolve metais e contamina o processo. Para água ultrapura, prefira PVDF ou PP natural sem pigmento.' },
  { id: 'agua-mar', n: 'Água do mar / salmoura', c: '3,5% de sais', g: 'Água e saneamento', k: 'água salgada seawater brine cloreto',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAAA', pex: 'AAA', abs: 'AAA', aco: 'C', inox304: 'BC', inox316: 'BBC', cobre: 'BB', latao: 'C', ferro: 'C', epdm: 'AAAA', nbr: 'AAAA', fkm: 'AAAA', ptfe: 'AAAAA' },
    obs: 'Inox sofre pite e corrosão em frestas com cloretos; para água do mar quente use duplex, superaustenítico ou plástico. Cobre-níquel (90/10) é a liga de cobre indicada.' },
  { id: 'agua-piscina', n: 'Água clorada de piscina', c: 'até 5 ppm de cloro livre', g: 'Água e saneamento', k: 'piscina cloro livre swimming pool chlorinated water',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAB', pead: 'AAB', pvdf: 'AAAAA', pex: 'AAB', abs: 'AA', aco: 'C', inox304: 'B', inox316: 'AB', cobre: 'AB', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'B', fkm: 'AAA', ptfe: 'AAAAA' },
    obs: 'O cloro dosado puro (hipoclorito concentrado) é muito mais agressivo: veja Hipoclorito de sódio.' },
  { id: 'esgoto', n: 'Esgoto doméstico', c: '—', g: 'Água e saneamento', k: 'esgoto sanitário sewage wastewater efluente',
    r: { pvc: 'AAA', cpvc: 'AAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AAA', abs: 'AA', aco: 'C', inox304: 'AAA', inox316: 'AAA', cobre: 'B', latao: 'B', ferro: 'BB', epdm: 'AAA', nbr: 'AAA', fkm: 'AAA', ptfe: 'AAAAA' },
    obs: 'O gás sulfídrico das redes vira ácido sulfúrico na parte de cima de tubos e poços de concreto e metal (corrosão por H₂S).' },
  { id: 'chorume', n: 'Chorume (lixiviado de aterro)', c: '—', g: 'Água e saneamento', k: 'lixiviado aterro sanitário leachate',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'AA', pead: 'AA', pvdf: 'AA', pex: 'A', abs: 'A', aco: 'C', inox304: 'B', inox316: 'B', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'A', nbr: 'A', fkm: 'A', ptfe: 'AA' },
    obs: 'Composição muito variável (ácidos orgânicos, amônia, cloretos e solventes): confirme com a análise do efluente.' },
  { id: 'h2s', n: 'Gás sulfídrico (H₂S) úmido', c: 'traços, biogás e esgoto', g: 'Água e saneamento', k: 'sulfeto de hidrogênio hydrogen sulfide biogás H2S',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'AA', pead: 'AA', pvdf: 'AA', pex: 'A', abs: 'A', aco: 'C', inox304: 'B', inox316: 'A', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'A', nbr: 'B', fkm: 'A', ptfe: 'AA' } },

  // ---- Tratamento de água ----
  { id: 'hipoclorito-12', n: 'Hipoclorito de sódio', c: '12,5% (cloro ativo)', g: 'Tratamento de água', k: 'cloro líquido sodium hypochlorite NaOCl alvejante',
    r: { pvc: 'AAB', cpvc: 'AAB', pp: 'BC', pead: 'AB', pvdf: 'AAAB', pex: 'BC', abs: 'C', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AB', nbr: 'C', fkm: 'AAB', ptfe: 'AAAAA' },
    obs: 'Libera gás com o tempo: prefira válvulas com dreno de alívio. Guarde longe do sol. Nenhum metal comum resiste.' },
  { id: 'hipoclorito-1', n: 'Hipoclorito de sódio diluído', c: 'até 1% (água sanitária diluída)', g: 'Tratamento de água', k: 'água sanitária desinfecção cloro diluído bleach',
    r: { pvc: 'AAA', cpvc: 'AAA', pp: 'AB', pead: 'AA', pvdf: 'AAAA', pex: 'AB', abs: 'B', aco: 'C', inox304: 'B', inox316: 'B', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AA', nbr: 'B', fkm: 'AAA', ptfe: 'AAAAA' } },
  { id: 'cloro-gas', n: 'Cloro gás seco', c: '100%', g: 'Tratamento de água', k: 'cloro gasoso chlorine gas Cl2 clorador',
    r: { pvc: 'B', cpvc: 'B', pp: 'C', pead: 'C', pvdf: 'AAA', pex: 'C', abs: 'C', aco: 'A', inox304: 'B', inox316: 'B', cobre: 'A', latao: 'A', ferro: 'B', epdm: 'C', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA' },
    obs: 'Seco, o cloro corrói pouco o aço; com umidade fica muito agressivo a todos os metais. Use materiais e válvulas próprios para cloro.' },
  { id: 'dioxido-cloro', n: 'Dióxido de cloro em água', c: 'até 0,5%', g: 'Tratamento de água', k: 'dióxido de cloro chlorine dioxide ClO2',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'B', pead: 'B', pvdf: 'AAA', pex: 'C', abs: 'C', aco: 'C', inox304: 'B', inox316: 'B', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'B', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA' },
    obs: 'Ataca polietileno e PEX mesmo em doses de água potável ao longo dos anos.' },
  { id: 'ozonio', n: 'Água ozonizada', c: 'ozônio dissolvido', g: 'Tratamento de água', k: 'ozônio ozone O3 ozonização',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'B', pead: 'B', pvdf: 'AAA', pex: 'B', abs: 'C', aco: 'C', inox304: 'AA', inox316: 'AA', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'B', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA' } },
  { id: 'sulfato-aluminio', n: 'Sulfato de alumínio', c: 'solução', g: 'Tratamento de água', k: 'coagulante aluminum sulfate alúmen',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'B', inox316: 'AB', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA' } },
  { id: 'cloreto-ferrico', n: 'Cloreto férrico', c: '40%', g: 'Tratamento de água', k: 'coagulante ferric chloride FeCl3 percloreto',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'A', abs: 'AA', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AAA', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA' },
    obs: 'Ataca todos os metais comuns, inclusive inox: use só plástico, PTFE ou revestimento.' },
  { id: 'pac', n: 'Policloreto de alumínio (PAC)', c: 'solução comercial', g: 'Tratamento de água', k: 'PAC coagulante polyaluminium chloride',
    r: { pvc: 'AAA', cpvc: 'AAA', pp: 'AAA', pead: 'AAA', pvdf: 'AAA', pex: 'A', abs: 'A', aco: 'C', inox304: 'C', inox316: 'B', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AA', nbr: 'AA', fkm: 'AA', ptfe: 'AAAAA' } },
  { id: 'acido-fluossilicico', n: 'Ácido fluossilícico', c: '20%', g: 'Tratamento de água', k: 'fluoretação flúor fluosilicic acid H2SiF6',
    r: { pvc: 'AAA', cpvc: 'AA', pp: 'AAA', pead: 'AAA', pvdf: 'AAA', pex: 'A', abs: 'B', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AA', nbr: 'B', fkm: 'AA', ptfe: 'AAAAA' } },
  { id: 'cal', n: 'Hidróxido de cálcio (leite de cal)', c: 'saturado', g: 'Tratamento de água', k: 'cal hidratada lime calcium hydroxide correção de pH',
    r: { pvc: 'AAA', cpvc: 'AAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAA', pex: 'AA', abs: 'AA', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'A', latao: 'B', ferro: 'AA', epdm: 'AAA', nbr: 'AA', fkm: 'AB', ptfe: 'AAAAA' },
    obs: 'Forma incrustação: prefira traçados com limpeza fácil e velocidade suficiente.' },
  { id: 'permanganato', n: 'Permanganato de potássio', c: '10%', g: 'Tratamento de água', k: 'permanganato potassium permanganate KMnO4 oxidante',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'AB', pead: 'AB', pvdf: 'AAA', pex: 'B', abs: 'B', aco: 'B', inox304: 'AA', inox316: 'AA', cobre: 'B', latao: 'B', ferro: 'B', epdm: 'A', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA' } },

  // ---- Ácidos ----
  { id: 'hcl-10', n: 'Ácido clorídrico', c: '10%', g: 'Ácidos', k: 'ácido muriático diluído hydrochloric acid HCl',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAB', pead: 'AAA', pvdf: 'AAAAA', pex: 'AA', abs: 'AB', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AAB', nbr: 'BC', fkm: 'AAAA', ptfe: 'AAAAA' } },
  { id: 'hcl-36', n: 'Ácido clorídrico concentrado', c: '30 a 36% (muriático)', g: 'Ácidos', k: 'ácido muriático hydrochloric acid HCl concentrado',
    r: { pvc: 'AAB', cpvc: 'AAAB', pp: 'AAB', pead: 'AAB', pvdf: 'AAAAB', pex: 'B', abs: 'BC', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'BC', nbr: 'C', fkm: 'AAAB', ptfe: 'AAAAA' },
    obs: 'Desprende vapores que passam por difusão em PP e PE e corroem o que estiver por perto: ventile e afaste metais.' },
  { id: 'h2so4-10', n: 'Ácido sulfúrico', c: '10%', g: 'Ácidos', k: 'sulfuric acid H2SO4 diluído',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAAB', pead: 'AAA', pvdf: 'AAAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'C', inox316: 'BC', cobre: 'BC', latao: 'C', ferro: 'C', epdm: 'AAAB', nbr: 'B', fkm: 'AAAA', ptfe: 'AAAAA' } },
  { id: 'h2so4-50', n: 'Ácido sulfúrico', c: '50%', g: 'Ácidos', k: 'sulfuric acid H2SO4',
    r: { pvc: 'AAB', cpvc: 'AAAB', pp: 'AAB', pead: 'AAB', pvdf: 'AAAAB', pex: 'B', abs: 'BC', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AB', nbr: 'C', fkm: 'AAAB', ptfe: 'AAAAA' } },
  { id: 'h2so4-98', n: 'Ácido sulfúrico concentrado', c: '96 a 98%', g: 'Ácidos', k: 'sulfuric acid H2SO4 concentrado',
    r: { pvc: 'BC', cpvc: 'BC', pp: 'BC', pead: 'BC', pvdf: 'AAB', pex: 'C', abs: 'C', aco: 'AC', inox304: 'B', inox316: 'B', cobre: 'C', latao: 'C', ferro: 'BC', epdm: 'C', nbr: 'C', fkm: 'AB', ptfe: 'AAAAA' },
    obs: 'Concentrado e frio, é guardado em aço carbono (forma camada protetora); diluído ou com velocidade alta, corrói rápido. Ao diluir, sempre ácido na água: a reação esquenta muito.' },
  { id: 'hno3-10', n: 'Ácido nítrico', c: '10%', g: 'Ácidos', k: 'nitric acid HNO3',
    r: { pvc: 'AAB', cpvc: 'AAAB', pp: 'AAB', pead: 'AAB', pvdf: 'AAAA', pex: 'B', abs: 'B', aco: 'C', inox304: 'AAAA', inox316: 'AAAA', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'B', nbr: 'C', fkm: 'AAAB', ptfe: 'AAAAA' } },
  { id: 'hno3-65', n: 'Ácido nítrico concentrado', c: '65%', g: 'Ácidos', k: 'nitric acid HNO3 concentrado',
    r: { pvc: 'BC', cpvc: 'BC', pp: 'C', pead: 'C', pvdf: 'AAB', pex: 'C', abs: 'C', aco: 'C', inox304: 'AAB', inox316: 'AAB', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'C', nbr: 'C', fkm: 'BC', ptfe: 'AAAAA' },
    obs: 'Oxidante forte: ataca as poliolefinas e quase todas as borrachas.' },
  { id: 'h3po4-50', n: 'Ácido fosfórico', c: '50%', g: 'Ácidos', k: 'phosphoric acid H3PO4',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAAA', pex: 'A', abs: 'AB', aco: 'C', inox304: 'B', inox316: 'AAB', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AAA', nbr: 'B', fkm: 'AAA', ptfe: 'AAAAA' } },
  { id: 'acetico-10', n: 'Ácido acético (vinagre)', c: '10%', g: 'Ácidos', k: 'vinagre acetic acid CH3COOH',
    r: { pvc: 'AAB', cpvc: 'AAB', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AB', aco: 'C', inox304: 'AAA', inox316: 'AAAA', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'B', fkm: 'B', ptfe: 'AAAAA' } },
  { id: 'acetico-glacial', n: 'Ácido acético glacial', c: '100%', g: 'Ácidos', k: 'acetic acid glacial',
    r: { pvc: 'BC', cpvc: 'C', pp: 'AAB', pead: 'AAB', pvdf: 'AB', pex: 'B', abs: 'C', aco: 'C', inox304: 'AB', inox316: 'AAB', cobre: 'B', latao: 'C', ferro: 'C', epdm: 'AB', nbr: 'C', fkm: 'C', ptfe: 'AAAAA' } },
  { id: 'citrico', n: 'Ácido cítrico', c: '10%', g: 'Ácidos', k: 'citric acid limpeza',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'AAA', inox316: 'AAAA', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA' } },
  { id: 'hf-40', n: 'Ácido fluorídrico', c: '40%', g: 'Ácidos', k: 'hydrofluoric acid HF',
    r: { pvc: 'BC', cpvc: 'B', pp: 'AAB', pead: 'AAB', pvdf: 'AAAA', abs: 'C', aco: 'C', inox304: 'C', inox316: 'C', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'B', nbr: 'C', fkm: 'AB', ptfe: 'AAAAA' },
    obs: 'Muito tóxico, atravessa a pele. Ataca vidro e cerâmica. Projeto só com especialista.' },
  { id: 'borico', n: 'Ácido bórico', c: 'saturado', g: 'Ácidos', k: 'boric acid H3BO3',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'B', inox304: 'AAA', inox316: 'AAA', cobre: 'B', latao: 'B', ferro: 'B', epdm: 'AAA', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA' } },

  // ---- Bases ----
  { id: 'naoh-10', n: 'Hidróxido de sódio (soda cáustica)', c: '10%', g: 'Bases', k: 'soda cáustica sodium hydroxide NaOH caustic',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAAA', pead: 'AAA', pvdf: 'ABC', pex: 'AAA', abs: 'AA', aco: 'AAB', inox304: 'AAAB', inox316: 'AAAB', cobre: 'B', latao: 'B', ferro: 'AAB', epdm: 'AAAA', nbr: 'AB', fkm: 'BC', ptfe: 'AAAAA' } },
  { id: 'naoh-50', n: 'Hidróxido de sódio (soda cáustica)', c: '50%', g: 'Bases', k: 'soda cáustica sodium hydroxide NaOH caustic concentrada',
    r: { pvc: 'AAB', cpvc: 'AAB', pp: 'AAAA', pead: 'AAA', pvdf: 'BC', pex: 'AA', abs: 'B', aco: 'AB', inox304: 'AAB', inox316: 'AAB', cobre: 'B', latao: 'C', ferro: 'AB', epdm: 'AAA', nbr: 'B', fkm: 'C', ptfe: 'AAAAA' },
    obs: 'Aço carbono quente com soda concentrada sofre fragilização cáustica: acima de 60 °C, alivie as tensões das soldas ou use inox/níquel.' },
  { id: 'koh', n: 'Hidróxido de potássio', c: '30%', g: 'Bases', k: 'potassa cáustica potassium hydroxide KOH',
    r: { pvc: 'AAB', cpvc: 'AAB', pp: 'AAAA', pead: 'AAA', pvdf: 'BC', pex: 'AA', abs: 'B', aco: 'AB', inox304: 'AAB', inox316: 'AAB', cobre: 'B', latao: 'C', ferro: 'AB', epdm: 'AAA', nbr: 'B', fkm: 'C', ptfe: 'AAAAA' } },
  { id: 'amonia', n: 'Amônia em solução (hidróxido de amônio)', c: '25%', g: 'Bases', k: 'amoníaco ammonium hydroxide NH4OH ammonia',
    r: { pvc: 'AAB', cpvc: 'AB', pp: 'AAA', pead: 'AAA', pvdf: 'AAB', pex: 'A', abs: 'B', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'C', latao: 'C', ferro: 'AB', epdm: 'AAA', nbr: 'B', fkm: 'C', ptfe: 'AAAAA' },
    obs: 'Cobre, latão e bronze sofrem corrosão sob tensão com amônia (trincas): não use em sistemas de amônia.' },
  { id: 'barrilha', n: 'Carbonato de sódio (barrilha)', c: 'solução', g: 'Bases', k: 'barrilha soda ash sodium carbonate Na2CO3 correção de pH',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAA', pex: 'AA', abs: 'AA', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'B', latao: 'B', ferro: 'AA', epdm: 'AAA', nbr: 'AA', fkm: 'B', ptfe: 'AAAAA' } },

  // ---- Sais e oxidantes ----
  { id: 'nacl', n: 'Cloreto de sódio', c: 'saturado', g: 'Sais e oxidantes', k: 'sal salmoura brine sodium chloride NaCl',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'BC', inox316: 'AB', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA' } },
  { id: 'sulfato-cobre', n: 'Sulfato de cobre', c: 'solução', g: 'Sais e oxidantes', k: 'copper sulfate CuSO4 algicida',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'AA', inox316: 'AA', cobre: 'A', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA' } },
  { id: 'peroxido-30', n: 'Peróxido de hidrogênio (água oxigenada)', c: '30%', g: 'Sais e oxidantes', k: 'água oxigenada hydrogen peroxide H2O2',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'AB', pead: 'AB', pvdf: 'AAA', pex: 'B', abs: 'B', aco: 'C', inox304: 'AB', inox316: 'AAB', cobre: 'C', latao: 'C', ferro: 'C', epdm: 'AB', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA' },
    obs: 'Metais e sujeira catalisam a decomposição (gás e calor): sistema limpo, passivado e com alívio de pressão.' },

  // ---- Solventes ----
  { id: 'acetona', n: 'Acetona', c: '100%', g: 'Solventes', k: 'cetona acetone propanona',
    r: { pvc: 'C', cpvc: 'C', pp: 'AAB', pead: 'AAB', pvdf: 'C', pex: 'AB', abs: 'C', aco: 'AAA', inox304: 'AAA', inox316: 'AAA', cobre: 'AAA', latao: 'AAA', ferro: 'AAA', epdm: 'AA', nbr: 'C', fkm: 'C', ptfe: 'AAAAA' },
    obs: 'Dissolve PVC, CPVC e ABS (é base de solda química). Um dos poucos fluidos em que PVDF e FKM falham.' },
  { id: 'etanol', n: 'Álcool etílico (etanol)', c: '96%', g: 'Solventes', k: 'álcool etanol ethanol ethyl alcohol combustível',
    r: { pvc: 'AAB', cpvc: 'AB', pp: 'AAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'B', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'AA', nbr: 'AB', fkm: 'AB', ptfe: 'AAAAA' } },
  { id: 'metanol', n: 'Álcool metílico (metanol)', c: '100%', g: 'Solventes', k: 'metanol methanol methyl alcohol',
    r: { pvc: 'AA', cpvc: 'B', pp: 'AAA', pead: 'AAA', pvdf: 'AAA', pex: 'A', abs: 'B', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'AA', nbr: 'A', fkm: 'C', ptfe: 'AAAAA' },
    obs: 'O FKM comum incha com metanol; existem graus especiais de FKM para metanol.' },
  { id: 'isopropanol', n: 'Álcool isopropílico', c: '100%', g: 'Solventes', k: 'isopropanol IPA isopropyl alcohol',
    r: { pvc: 'AA', cpvc: 'AB', pp: 'AAA', pead: 'AAA', pvdf: 'AAA', pex: 'A', abs: 'B', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'AA', nbr: 'AB', fkm: 'AA', ptfe: 'AAAAA' } },
  { id: 'tolueno', n: 'Tolueno / xileno', c: '100%', g: 'Solventes', k: 'toluol xilol aromático toluene xylene thinner',
    r: { pvc: 'C', cpvc: 'C', pp: 'BC', pead: 'BC', pvdf: 'AAA', pex: 'C', abs: 'C', aco: 'AAA', inox304: 'AAA', inox316: 'AAA', cobre: 'AAA', latao: 'AAA', ferro: 'AAA', epdm: 'C', nbr: 'C', fkm: 'AAA', ptfe: 'AAAAA' } },
  { id: 'clorados', n: 'Solventes clorados (tricloroetileno, percloroetileno)', c: '100%', g: 'Solventes', k: 'tricloroetileno percloroetileno desengraxante chlorinated solvents TCE PCE',
    r: { pvc: 'C', cpvc: 'C', pp: 'C', pead: 'C', pvdf: 'AA', pex: 'C', abs: 'C', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'C', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA' },
    obs: 'Com umidade formam ácido clorídrico e passam a corroer o aço.' },
  { id: 'acetato-etila', n: 'Acetato de etila', c: '100%', g: 'Solventes', k: 'éster ethyl acetate',
    r: { pvc: 'C', cpvc: 'C', pp: 'AB', pead: 'AB', pvdf: 'BC', pex: 'B', abs: 'C', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'AB', nbr: 'C', fkm: 'C', ptfe: 'AAAAA' } },
  { id: 'glicol', n: 'Etilenoglicol / propilenoglicol', c: 'até 50% em água', g: 'Solventes', k: 'glicol anticongelante fluido térmico glycol antifreeze chiller',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAAA', pead: 'AAA', pvdf: 'AAAAA', pex: 'AAAA', abs: 'AA', aco: 'AAAA', inox304: 'AAAAA', inox316: 'AAAAA', cobre: 'AAAA', latao: 'AAAA', ferro: 'AAAA', epdm: 'AAAAA', nbr: 'AAA', fkm: 'AAA', ptfe: 'AAAAA' },
    obs: 'Em circuitos metálicos use glicol com inibidor de corrosão e controle o pH: glicol degradado fica ácido.' },
  { id: 'formol', n: 'Formaldeído (formol)', c: '37%', g: 'Solventes', k: 'formol formalina formaldehyde',
    r: { pvc: 'AA', cpvc: 'AB', pp: 'AAA', pead: 'AAA', pvdf: 'AAA', pex: 'A', abs: 'B', aco: 'B', inox304: 'AAA', inox316: 'AAA', cobre: 'B', latao: 'B', ferro: 'B', epdm: 'AA', nbr: 'B', fkm: 'B', ptfe: 'AAAAA' } },
  { id: 'fenol', n: 'Fenol', c: 'solução', g: 'Solventes', k: 'ácido fênico phenol',
    r: { pvc: 'C', cpvc: 'C', pp: 'AB', pead: 'AB', pvdf: 'AAA', pex: 'B', abs: 'C', aco: 'B', inox304: 'AA', inox316: 'AA', cobre: 'B', latao: 'B', ferro: 'B', epdm: 'B', nbr: 'C', fkm: 'AA', ptfe: 'AAAAA' } },

  // ---- Combustíveis, óleos e gases ----
  { id: 'gasolina', n: 'Gasolina', c: 'comercial (com etanol)', g: 'Combustíveis, óleos e gases', k: 'gasoline petrol combustível posto',
    r: { pvc: 'B', cpvc: 'C', pp: 'BC', pead: 'BC', pvdf: 'AAA', pex: 'C', abs: 'C', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'C', nbr: 'AA', fkm: 'AAA', ptfe: 'AAAAA' },
    obs: 'Tubulação enterrada de posto usa sistemas próprios (PEAD com barreira, PRFV), certificados pelo INMETRO: não improvise.' },
  { id: 'diesel', n: 'Óleo diesel', c: 'S10 / S500', g: 'Combustíveis, óleos e gases', k: 'diesel fuel oil combustível gerador',
    r: { pvc: 'AB', cpvc: 'B', pp: 'AB', pead: 'AB', pvdf: 'AAA', pex: 'B', abs: 'B', aco: 'AAA', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'AAA', epdm: 'C', nbr: 'AAA', fkm: 'AAA', ptfe: 'AAAAA' } },
  { id: 'biodiesel', n: 'Biodiesel (B100)', c: '100%', g: 'Combustíveis, óleos e gases', k: 'biodiesel FAME',
    r: { pvc: 'B', cpvc: 'B', pp: 'AB', pead: 'AB', pvdf: 'AA', pex: 'B', abs: 'C', aco: 'AA', inox304: 'AAA', inox316: 'AAA', cobre: 'B', latao: 'B', ferro: 'AA', epdm: 'C', nbr: 'B', fkm: 'AA', ptfe: 'AAAAA' },
    obs: 'Cobre e latão aceleram a oxidação do biodiesel (borra): evite-os no tanque e na linha.' },
  { id: 'oleo-mineral', n: 'Óleo mineral / hidráulico', c: '100%', g: 'Combustíveis, óleos e gases', k: 'óleo lubrificante hidráulico mineral oil',
    r: { pvc: 'AA', cpvc: 'A', pp: 'AB', pead: 'AB', pvdf: 'AAAA', pex: 'B', abs: 'AB', aco: 'AAAA', inox304: 'AAAA', inox316: 'AAAA', cobre: 'AAA', latao: 'AAA', ferro: 'AAAA', epdm: 'C', nbr: 'AAA', fkm: 'AAAA', ptfe: 'AAAAA' } },
  { id: 'oleo-vegetal', n: 'Óleos vegetais e gorduras', c: '100%', g: 'Combustíveis, óleos e gases', k: 'gordura óleo de cozinha caixa de gordura vegetal oil grease',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'AAB', pead: 'AAB', pvdf: 'AAAA', pex: 'A', abs: 'AB', aco: 'AA', inox304: 'AAAA', inox316: 'AAAA', cobre: 'B', latao: 'B', ferro: 'AA', epdm: 'B', nbr: 'AAA', fkm: 'AAA', ptfe: 'AAAAA' } },
  { id: 'gas-natural', n: 'Gás natural', c: 'seco', g: 'Combustíveis, óleos e gases', k: 'GN metano natural gas',
    r: { pvc: 'A', cpvc: 'A', pp: 'A', pead: 'AA', pvdf: 'AA', pex: 'AA', abs: 'B', aco: 'AA', inox304: 'AA', inox316: 'AA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'B', nbr: 'AA', fkm: 'AA', ptfe: 'AA' },
    obs: 'A classe é só química. Rede de gás segue a ABNT NBR 15526 e a concessionária, que definem os materiais permitidos (PEAD, PEX-Al-PEX multicamada, cobre, aço).' },
  { id: 'glp', n: 'GLP (fase vapor)', c: 'propano / butano', g: 'Combustíveis, óleos e gases', k: 'gás de cozinha botijão propano butano LPG',
    r: { pvc: 'B', cpvc: 'B', pp: 'B', pead: 'A', pvdf: 'AA', pex: 'A', abs: 'C', aco: 'AA', inox304: 'AA', inox316: 'AA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'C', nbr: 'AA', fkm: 'AA', ptfe: 'AA' },
    obs: 'GLP líquido é bem mais agressivo aos plásticos. Materiais permitidos: ABNT NBR 15526 e NBR 13523.' },
  { id: 'ar-comprimido', n: 'Ar comprimido (com névoa de óleo)', c: '—', g: 'Combustíveis, óleos e gases', k: 'ar comprimido compressed air pneumática',
    r: { pvc: 'C', cpvc: 'C', pp: 'AA', pead: 'AA', pvdf: 'AA', pex: 'AA', abs: 'AA', aco: 'AA', inox304: 'AA', inox316: 'AA', cobre: 'AA', latao: 'AA', ferro: 'AA', epdm: 'B', nbr: 'AA', fkm: 'AA', ptfe: 'AA' },
    obs: 'PVC e CPVC marcados como C por segurança, não por ataque químico: com gás sob pressão, a ruptura frágil lança estilhaços. Use sistemas próprios para ar (alumínio, PEAD, PP-R, ABS de ar comprimido, aço). Aço carbono sem tratamento solta ferrugem com a umidade do ar.' },

  // ---- Alimentos e limpeza ----
  { id: 'leite', n: 'Leite e derivados', c: '—', g: 'Alimentos e limpeza', k: 'laticínio leite soro milk dairy',
    r: { pvc: 'AAA', cpvc: 'AAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'AAAAA', inox316: 'AAAAA', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AAAA', nbr: 'AAA', fkm: 'AAA', ptfe: 'AAAAA' },
    obs: 'A classe é química: em contato com alimento o material precisa de grau alimentício (ANVISA, FDA ou EU 10/2011).' },
  { id: 'bebidas', n: 'Cerveja, vinho e sucos', c: '—', g: 'Alimentos e limpeza', k: 'cervejaria vinícola suco refrigerante beer wine juice',
    r: { pvc: 'AA', cpvc: 'AA', pp: 'AAA', pead: 'AA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'C', inox304: 'AAA', inox316: 'AAAA', cobre: 'B', latao: 'B', ferro: 'C', epdm: 'AAA', nbr: 'AA', fkm: 'AA', ptfe: 'AAAAA' },
    obs: 'Grau alimentício obrigatório. Sucos ácidos e com sal pedem inox 316.' },
  { id: 'acucar', n: 'Açúcar / xarope', c: 'solução', g: 'Alimentos e limpeza', k: 'açúcar melaço caldo de cana xarope sugar syrup',
    r: { pvc: 'AAA', cpvc: 'AAAA', pp: 'AAAA', pead: 'AAA', pvdf: 'AAAA', pex: 'AA', abs: 'AA', aco: 'B', inox304: 'AAAAA', inox316: 'AAAAA', cobre: 'A', latao: 'A', ferro: 'B', epdm: 'AAAA', nbr: 'AAA', fkm: 'AAA', ptfe: 'AAAAA' } },
  { id: 'detergente', n: 'Detergentes e tensoativos', c: 'até 10%', g: 'Alimentos e limpeza', k: 'detergente sabão tensoativo surfactante limpeza detergent soap',
    r: { pvc: 'AAA', cpvc: 'AAA', pp: 'AAA', pead: 'AB', pvdf: 'AAA', pex: 'AA', abs: 'AB', aco: 'B', inox304: 'AAA', inox316: 'AAA', cobre: 'AA', latao: 'AA', ferro: 'B', epdm: 'AAA', nbr: 'AA', fkm: 'AA', ptfe: 'AAAAA' },
    obs: 'PEAD e ABS sob tensão (dobras, roscas, interferência) podem trincar em contato com tensoativos (fissura sob tensão ambiental).' },
];

// Fator de temperatura da pressão (água, 50 anos), interpolado entre os pontos: [°C, fator]
// PVC-U: ISO 1452-2 (Anexo A) e tabelas de fabricantes; CPVC: ASTM F441/F442 e tabelas de fabricantes (água, pressão base a 23 °C);
// PP-R: DIN 8077 / ISO 15874 (relação com a pressão a 20 °C, 50 anos; acima de 70 °C a vida útil das tabelas cai);
// PE 100: ISO 13761 (até 40 °C).
const RQ_PRESSAO = {
  pvc: { n: 'PVC-U (PN)', base: 20, pts: [[20, 1], [25, 1], [30, 0.88], [35, 0.8], [40, 0.7], [45, 0.63], [50, 0.5], [55, 0.38], [60, 0.25]], pns: [6, 7.5, 10, 12.5, 15, 16, 20], ref: 'ISO 1452-2 (Anexo A) e tabelas de fabricantes' },
  cpvc: { n: 'CPVC (classe de pressão a 23 °C)', base: 23, pts: [[23, 1], [27, 1], [32, 0.91], [38, 0.82], [43, 0.72], [49, 0.65], [54, 0.57], [60, 0.5], [66, 0.45], [71, 0.4], [77, 0.32], [82, 0.25], [90, 0.2]], pns: [6, 10, 16, 20, 25], ref: 'ASTM F441/F442 e tabelas de fabricantes' },
  pp: { n: 'PP-R (PN a 20 °C)', base: 20, pts: [[20, 1], [30, 0.85], [40, 0.72], [50, 0.61], [60, 0.51], [70, 0.42], [80, 0.3], [95, 0.18]], pns: [10, 12.5, 16, 20, 25], ref: 'DIN 8077 / ISO 15874 e tabelas de fabricantes' },
  pead: { n: 'PEAD PE 100 (PN)', base: 20, pts: [[20, 1], [30, 0.87], [40, 0.74]], pns: [4, 6, 8, 10, 12.5, 16, 20, 25], ref: 'ISO 13761' },
};
// Fator químico aplicado à pressão: A sem redução; B redução indicativa (a confirmar com o fabricante); C não usar
const RQ_FCR = { A: 1, B: 0.6 };

// Classe de um material para um fluido numa temperatura (índice em RQ_TEMPS)
function rqClasse(f, mat, i) {
  if (RQ_TEMPS[i] > RQ_MATERIAIS[mat][2]) return 'X';
  const s = f.r[mat] || '';
  if (i < s.length) return s[i];
  return s && s[s.length - 1] === 'C' ? 'C' : '-';
}

(() => {
  const box = document.getElementById('rqApp');
  if (!box) return;
  const $ = id => document.getElementById(id);
  const norm = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const st = { q: '', g: '', fam: '', t: 0, sel: null };
  const grupos = [...new Set(RQ_FLUIDOS.map(f => f.g))];
  const mats = () => Object.keys(RQ_MATERIAIS).filter(m => !st.fam || RQ_MATERIAIS[m][1] === st.fam);
  const cel = (c, extra = '') => `<span class="rq__c rq__c--${c === '-' ? 'n' : c}"${extra}>${c === 'X' ? '×' : c === '-' ? '–' : c}</span>`;
  const nomeF = f => `${f.n}${f.c && f.c !== '—' ? ` <small>${esc(f.c)}</small>` : ''}`;

  $('rqTemp').innerHTML = RQ_TEMPS.map((t, i) => `<option value="${i}">${t} °C</option>`).join('');
  $('rqGrupos').innerHTML = `<span>Grupo</span>` + [['', 'Todos'], ...grupos.map(g => [g, g])].map(([g, r]) => `<button type="button" class="chip${!g ? ' is-on' : ''}" data-g="${g}" aria-pressed="${!g}">${r}</button>`).join('');
  $('rqFams').innerHTML = `<span>Materiais</span>` + [['', 'Todos'], ...RQ_FAMILIAS.map(f => [f, f])].map(([f, r]) => `<button type="button" class="chip${!f ? ' is-on' : ''}" data-fam="${f}" aria-pressed="${!f}">${r}</button>`).join('');

  const tabela = () => {
    const terms = norm(st.q).split(/\s+/).filter(Boolean);
    const lista = RQ_FLUIDOS.filter(f => (!st.g || f.g === st.g) && terms.every(w => norm([f.n, f.c, f.g, f.k].join(' ')).includes(w)));
    const ms = mats();
    $('rqCount').textContent = `${lista.length} de ${RQ_FLUIDOS.length} fluidos × ${ms.length} materiais a ${RQ_TEMPS[st.t]} °C`;
    $('rqTabela').innerHTML = lista.length ? `<table class="rq__tab"><thead><tr><th scope="col">Fluido</th>${ms.map(m => `<th scope="col" title="${esc(RQ_MATERIAIS[m][3])}"><span>${RQ_MATERIAIS[m][0]}</span></th>`).join('')}</tr></thead><tbody>` +
      lista.map(f => `<tr id="rq-${f.id}" class="${st.sel === f.id ? 'is-sel' : ''}"><th scope="row"><button type="button" data-f="${f.id}">${nomeF(f)}</button></th>${ms.map(m => { const c = rqClasse(f, m, st.t); return `<td>${cel(c, ` title="${RQ_MATERIAIS[m][0]} · ${esc(f.n)} ${esc(f.c)}: ${RQ_CLASSES[c]}"`)}</td>`; }).join('')}</tr>`).join('') + '</tbody></table>'
      : `<p class="rq__vazio">Nenhum fluido encontrado. <a href="#contato" class="link" data-subject="Consulta técnica" data-question="Resistência química: incluir o fluido ">Peça a inclusão →</a></p>`;
  };

  const ficha = () => {
    const f = RQ_FLUIDOS.find(x => x.id === st.sel);
    if (!f) { $('rqFicha').hidden = true; return; }
    const ordem = { A: 0, B: 1, '-': 2, X: 3, C: 4 };
    const ms = Object.keys(RQ_MATERIAIS).sort((a, b) => ordem[rqClasse(f, a, st.t)] - ordem[rqClasse(f, b, st.t)]);
    const bloco = (titulo, filtro) => { const l = ms.filter(m => filtro(rqClasse(f, m, st.t))); return l.length ? `<p class="rq__res"><b>${titulo}:</b> ${l.map(m => RQ_MATERIAIS[m][0]).join(', ')}</p>` : ''; };
    $('rqFicha').hidden = false;
    $('rqFicha').innerHTML = `<div class="rq__fhead"><h4>${nomeF(f)}</h4><button type="button" class="rq__fechar" data-fechar aria-label="Fechar">×</button></div>
      <p class="rq__fsub">${esc(f.g)} · classes em todas as temperaturas · em destaque, ${RQ_TEMPS[st.t]} °C</p>
      ${bloco('Resistem a ' + RQ_TEMPS[st.t] + ' °C', c => c === 'A')}${bloco('Com restrição', c => c === 'B')}${bloco('Não usar', c => c === 'C')}
      <div class="rq__fwrap"><table class="rq__tab rq__tab--f"><thead><tr><th scope="col">Material</th>${RQ_TEMPS.map((t, i) => `<th scope="col"${i === st.t ? ' class="is-t"' : ''}>${t} °C</th>`).join('')}<th scope="col">Máx.</th></tr></thead><tbody>` +
      ms.map(m => `<tr><th scope="row">${RQ_MATERIAIS[m][0]}</th>${RQ_TEMPS.map((t, i) => `<td${i === st.t ? ' class="is-t"' : ''}>${cel(rqClasse(f, m, i))}</td>`).join('')}<td class="rq__max">${RQ_MATERIAIS[m][2]} °C</td></tr>`).join('') + `</tbody></table></div>
      ${f.obs ? `<p class="rq__obs"><b>Atenção:</b> ${esc(f.obs)}</p>` : ''}
      <p class="rq__fpe"><button type="button" class="btn btn--ghost btn--sm" data-calc="${f.id}">Calcular a pressão admissível com este fluido</button></p>`;
  };

  // calculadora de pressão admissível
  const fT = (mat, T) => { const p = RQ_PRESSAO[mat].pts; if (T < p[0][0]) return 1; if (T > p[p.length - 1][0]) return null;
    for (let i = 1; i < p.length; i++) if (T <= p[i][0]) { const [t0, f0] = p[i - 1], [t1, f1] = p[i]; return f0 + (f1 - f0) * (T - t0) / (t1 - t0); } return null; };
  $('rqcMat').innerHTML = Object.entries(RQ_PRESSAO).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join('');
  $('rqcFluido').innerHTML = RQ_FLUIDOS.map(f => `<option value="${f.id}">${esc(f.n)}${f.c !== '—' ? ' · ' + esc(f.c) : ''}</option>`).join('');
  const pns = () => { const v = $('rqcPn').value; $('rqcPn').innerHTML = RQ_PRESSAO[$('rqcMat').value].pns.map(p => `<option value="${p}">${String(p).replace('.', ',')} bar</option>`).join(''); if ([...$('rqcPn').options].some(o => o.value === v)) $('rqcPn').value = v; };
  const fmt = (n, d = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const calc = () => {
    const mat = $('rqcMat').value, P = RQ_PRESSAO[mat], pn = +$('rqcPn').value, T = +$('rqcTemp').value, f = RQ_FLUIDOS.find(x => x.id === $('rqcFluido').value);
    const out = $('rqcRes');
    if (!(T >= 0)) { out.innerHTML = '<p>Informe a temperatura.</p>'; return; }
    const ft = fT(mat, T);
    // classe química: a da faixa de temperatura igual ou logo acima da informada (lado da segurança)
    let i = RQ_TEMPS.findIndex(t => T <= t); if (i < 0) i = RQ_TEMPS.length - 1;
    const c = rqClasse(f, mat, i);
    const head = `<p class="rqc__lin">Classe química de ${P.n.split(' (')[0]} com ${esc(f.n)}${f.c !== '—' ? ` (${esc(f.c)})` : ''} até ${RQ_TEMPS[i]} °C: ${cel(c)} ${RQ_CLASSES[c]}</p>`;
    if (ft === null) { out.innerHTML = head + `<p class="rqc__alerta">${T} °C está acima do limite da tabela de pressão deste material (${P.pts[P.pts.length - 1][0]} °C). Use outro material ou consulte o fabricante.</p>`; return; }
    if (c === 'C' || c === 'X') { out.innerHTML = head + `<p class="rqc__alerta">Não use este material com este fluido nesta temperatura.</p>`; return; }
    if (c === '-') { out.innerHTML = head + `<p class="rqc__alerta">Sem dado de resistência química nesta temperatura: só o fabricante pode liberar.</p><p class="rqc__lin">Só pela temperatura (água): ${fmt(pn * ft, 1)} bar (fator ${fmt(ft)}).</p>`; return; }
    const fcr = RQ_FCR[c], pa = pn * ft * fcr;
    out.innerHTML = head + `<div class="rqc__num"><span>Pressão admissível indicativa</span><b>${fmt(pa, 1)} bar</b><small>≈ ${fmt(pa * 10.197, 0)} m.c.a.</small></div>
      <p class="rqc__lin">${String(pn).replace('.', ',')} bar × fator de temperatura ${fmt(ft)} (${T} °C) × fator químico ${fmt(fcr)}${c === 'B' ? ' (redução indicativa para resistência limitada)' : ''} = ${fmt(pa, 1)} bar</p>
      ${c === 'B' ? '<p class="rqc__alerta">Resistência limitada: confirme o fator químico (f<sub>CR</sub>) e a vida útil com o fabricante antes de especificar.</p>' : ''}
      <p class="rqc__ref">Fator de temperatura: ${P.ref}, água, 50 anos${mat === 'cpvc' ? ' (base a 23 °C)' : ''}. Não inclui o coeficiente de projeto de transientes (golpe de aríete), a perda de resistência das juntas e conexões nem a radiação UV.</p>`;
  };
  ['rqcMat', 'rqcPn', 'rqcTemp', 'rqcFluido'].forEach(id => $(id).addEventListener(id === 'rqcTemp' ? 'input' : 'change', () => { if (id === 'rqcMat') pns(); calc(); }));
  pns(); calc();

  const render = () => { tabela(); ficha(); };
  $('rqBusca').addEventListener('input', e => { st.q = e.target.value; tabela(); });
  $('rqTemp').addEventListener('change', e => { st.t = +e.target.value; render(); });
  $('rqGrupos').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; st.g = b.dataset.g; $('rqGrupos').querySelectorAll('[data-g]').forEach(x => { x.setAttribute('aria-pressed', x === b); x.classList.toggle('is-on', x === b); }); tabela(); });
  $('rqFams').addEventListener('click', e => { const b = e.target.closest('[data-fam]'); if (!b) return; st.fam = b.dataset.fam; $('rqFams').querySelectorAll('[data-fam]').forEach(x => { x.setAttribute('aria-pressed', x === b); x.classList.toggle('is-on', x === b); }); tabela(); });
  $('rqTabela').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; st.sel = st.sel === b.dataset.f ? null : b.dataset.f; render(); if (st.sel) $('rqFicha').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  $('rqFicha').addEventListener('click', e => {
    if (e.target.closest('[data-fechar]')) { st.sel = null; render(); return; }
    const b = e.target.closest('[data-calc]'); if (!b) return;
    $('rqcFluido').value = b.dataset.calc; $('rqcTemp').value = RQ_TEMPS[st.t]; calc(); $('rqCalc').scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  // link direto para um fluido: /guias-praticos#rq-acetona
  const abrirHash = () => { const m = location.hash.match(/^#rq-(.+)/); if (m && RQ_FLUIDOS.some(f => f.id === m[1])) { st.sel = m[1]; st.q = ''; st.g = ''; $('rqBusca').value = ''; render(); $('rqFicha').scrollIntoView({ block: 'start' }); } };
  addEventListener('hashchange', abrirHash);
  render(); abrirHash();
})();
