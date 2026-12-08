// Sistemas hidráulicos e de condução: fichas técnicas e esquemas ilustrativos.
// Nos esquemas: .p = tubulação principal (cor do sistema), .p2 = linha secundária (quente/retorno),
// .pe = esgoto, .b = equipamento, text.s / text.e = texto alinhado à esquerda / direita.
const SYSTEMS = [
  { id: 'sis-agua', name: 'Água fria', color: '#1fb6c9',
    chaves: ['água fria', 'instalação de água fria', 'água potável', 'reservatório', 'caixa d’água', 'caixa de água', 'barrilete', 'coluna de água', 'ramal', 'sub-ramal', 'recalque', 'boia', 'hidrômetro', 'pressurizador', 'válvula redutora de pressão', 'VRP', 'PVC soldável', 'pressão estática', 'NBR 5626', 'filtro de entrada', 'filtro de cavalete', 'filtro de caixa d’água'],
    desc: 'A rede predial de água fria leva a água potável da concessionária (ramal predial e hidrômetro) aos reservatórios e destes aos pontos de uso. No sistema indireto, o mais comum no Brasil, a água é recalcada do reservatório inferior para o superior e desce por gravidade pelo barrilete, pelas colunas, ramais e sub-ramais até torneiras, chuveiros, bacias e equipamentos. Em edifícios altos, válvulas redutoras de pressão ou reservatórios intermediários limitam a pressão; onde falta altura, um pressurizador garante a vazão nos últimos pavimentos.',
    componentes: ['Alimentador predial, hidrômetro e registro de entrada', 'Filtro de entrada depois do hidrômetro ou na entrada do reservatório, com desvio (by-pass) para a troca do refil', 'Reservatórios inferior e superior, com torneira de boia, extravasor e limpeza', 'Conjunto motobomba de recalque com automação de nível', 'Barrilete, colunas, ramais e sub-ramais em PVC soldável, PPR ou PEX', 'Registros de gaveta (bloqueio) e de pressão (controle)', 'Válvulas redutoras de pressão ou pressurizador, conforme a altura do prédio'],
    cuidados: ['Pressão estática de até 400 kPa (40 mca) e dinâmica mínima de 10 kPa (1 mca) nos pontos de utilização (NBR 5626)', 'Velocidade de até 3 m/s, para evitar ruído e golpe de aríete', 'Reservação normalmente para 1 a 2 dias de consumo, dividida entre os reservatórios inferior e superior', 'Separação atmosférica e proteção contra refluxo: a rede potável nunca se liga a água de reúso, de chuva ou de poço', 'Ensaio de estanqueidade antes de fechar paredes e forros', 'Limpeza e desinfecção dos reservatórios, recomendadas a cada 6 meses', 'Em edificações habitacionais, atender à NBR 15575-6: estanqueidade, ruído e vida útil de projeto mínima de 20 anos'],
    normas: ['NBR 5626', 'NBR 5648', 'NBR 15575-6'],
    produtos: ['tubos-pvc', 'mat-conexoes-pvc', 'mat-ppr', 'mat-pex', 'registros-latao', 'mat-gaveta', 'mat-boia', 'mat-hidrometros', 'mat-reservatorios', 'mat-bombas', 'mat-pressurizadores', 'mat-redutora', 'mat-filtros-entrada'],
    svg: `<rect class="b" x="16" y="112" width="64" height="30" rx="4"/><text x="48" y="131">Inferior</text>
      <circle class="b" cx="102" cy="127" r="10"/><text x="102" y="158">Recalque</text>
      <path class="p" d="M80 127H92M112 127H130V27H150"/>
      <rect class="b" x="150" y="12" width="74" height="30" rx="4"/><text x="187" y="31">Superior</text>
      <path class="p" d="M224 27H250V150"/><path class="p" d="M250 70H296M250 120H296"/>
      <circle class="b" cx="303" cy="70" r="7"/><rect class="b" x="296" y="110" width="14" height="22" rx="3"/>
      <text class="s" x="256" y="100">Coluna</text><text x="276" y="62">Ramal</text>
      <text x="236" y="10">Barrilete</text><text class="e" x="316" y="160">Ponto de uso</text>` },

  { id: 'sis-agua-quente', novo: true, name: 'Água quente', color: '#d9534f',
    chaves: ['água quente', 'instalação de água quente', 'aquecedor', 'aquecedor de passagem', 'aquecedor a gás', 'boiler', 'aquecedor de acumulação', 'bomba de calor', 'recirculação', 'retorno de água quente', 'Legionella', 'misturadora termostática', 'CPVC', 'PPR', 'PEX', 'cobre', 'multicamada', 'isolamento térmico', 'dilatação térmica'],
    desc: 'A rede predial de água quente leva água aquecida aos chuveiros, lavatórios, pias e equipamentos. O aquecimento pode ser individual (aquecedor de passagem a gás ou elétrico), central privado, com um aquecedor de acumulação (boiler) por unidade, ou central coletivo, com aquecedores, caldeiras, bombas de calor ou coletores solares atendendo o prédio todo. Nas redes maiores, um circuito de recirculação com bomba mantém a água quente perto dos pontos, para o usuário não desperdiçar água fria esperando esquentar.',
    componentes: ['Aquecedor de passagem, aquecedor de acumulação (boiler), bomba de calor ou aquecimento solar', 'Rede de distribuição em CPVC, PPR, PEX, multicamada ou cobre', 'Isolamento térmico contínuo na ida e no retorno', 'Circuito de recirculação com bomba, comandado por termostato ou temporizador', 'Misturadoras termostáticas nos pontos de uso', 'Válvula de alívio de pressão e temperatura, respiro e vaso de expansão nos aquecedores de acumulação'],
    cuidados: ['Usar só materiais classificados para a temperatura e a pressão de trabalho: CPVC, PPR PN 20, PEX, multicamada ou cobre', 'Guardar a água acima de 60 °C, contra a Legionella, e usar misturadora termostática para não queimar no ponto de uso', 'Absorver a dilatação térmica nas linhas longas com liras, curvas e pontos de ancoragem', 'Isolamento térmico em todo o trajeto, inclusive no retorno da recirculação', 'Equilibrar as pressões de água quente e fria nos misturadores (mesma origem ou redutoras ajustadas)', 'Ensaio de estanqueidade, de preferência também com água quente, antes de fechar paredes e forros', 'Em edificações habitacionais, atender à NBR 15575-6: temperatura segura da água quente e estanqueidade'],
    normas: ['NBR 5626', 'NBR 15884-1', 'NBR 15813-1', 'NBR 15939-1', 'NBR 15569', 'NBR 15575-6'],
    produtos: ['tubos-cpvc', 'conexoes-cpvc', 'tubos-cobre', 'mat-ppr', 'mat-pex', 'mat-multicamada', 'mat-caldeiras', 'mat-solar', 'mat-termostaticas', 'mat-vasos-expansao', 'mat-seguranca', 'mat-isolamento'],
    svg: `<rect class="b" x="16" y="14" width="64" height="30" rx="4"/><text x="48" y="33">Água fria</text>
      <path class="p thin" style="stroke:#3b8fd9" d="M48 44V70"/>
      <rect class="b" x="16" y="70" width="64" height="40" rx="10"/><text x="48" y="94">Aquecedor</text>
      <path class="p" d="M80 80H240V60H290M240 80V110H290"/>
      <circle class="b" cx="297" cy="60" r="7"/><rect class="b" x="290" y="100" width="14" height="22" rx="3"/>
      <path class="p2" d="M240 110V146H140M120 146H48V110"/>
      <circle class="b" cx="130" cy="146" r="10"/><text x="130" y="168">Bomba de recirculação</text>
      <text x="160" y="72">Rede quente isolada</text><text x="190" y="138">Retorno</text>
      <text class="e" x="316" y="140">Ponto de uso</text>` },

  { id: 'sis-solar', name: 'Aquecimento solar de água', color: '#e8a317',
    desc: 'Coletores solares instalados na cobertura aquecem a água, que segue para um reservatório térmico isolado (boiler) por termossifão, com circulação natural, ou por bomba comandada por um controlador diferencial de temperatura. Um aquecimento de apoio, elétrico ou a gás, garante água quente nos dias nublados.',
    componentes: ['Coletores solares planos ou de tubos a vácuo', 'Reservatório térmico (boiler) de baixa ou alta pressão', 'Caixa d’água fria de alimentação', 'Bomba e controlador diferencial (circulação forçada)', 'Aquecimento de apoio elétrico ou a gás', 'Tubulação de cobre, CPVC ou PPR com isolamento térmico'],
    cuidados: ['Coletores voltados para o norte, com inclinação próxima à latitude do local mais 10°', 'Respiro e válvula de alívio de pressão e temperatura no reservatório', 'Materiais que suportem 80 °C ou mais nas linhas de água quente', 'Isolamento térmico contínuo nas tubulações quentes', 'Proteção contra superaquecimento e, em regiões frias, contra congelamento'],
    normas: ['NBR 15569', 'NBR 15747-1', 'NBR 5626', 'NBR 15575-6'],
    produtos: ['tubos-cobre', 'tubos-cpvc', 'conexoes-cpvc', 'caldeiras', 'bombas', 'valvulas', 'mat-solar', 'mat-ppr', 'mat-isolamento', 'mat-reservatorios'],
    svg: `<circle cx="140" cy="14" r="8" fill="#f5b700"/>
      <path class="b" d="M10 70L90 30L170 70"/><rect class="b" x="20" y="70" width="150" height="70"/>
      <rect class="b" x="40" y="34" width="44" height="14" rx="2" transform="rotate(-27 62 41)"/><text x="62" y="18">Coletores</text>
      <rect class="b" x="196" y="30" width="70" height="26" rx="13"/><text x="240" y="72">Reservatório térmico</text>
      <rect class="b" x="276" y="4" width="34" height="20" rx="3"/><text x="293" y="18">Fria</text>
      <path class="p thin" style="stroke:#3b8fd9" d="M293 24V43H266M196 50H180V96H40V54"/>
      <path class="p2" d="M84 30H150V43H196M266 36H308V120"/>
      <text x="300" y="134">Consumo</text><text x="240" y="86">Apoio elétrico ou a gás</text>` },

  { id: 'sis-filtracao', novo: true, revisado: '2026-12-08', name: 'Filtração da água de entrada', color: '#2f86c9',
    chaves: ['filtração', 'filtragem', 'filtração da água', 'filtragem da água', 'tratamento da água de entrada', 'água de entrada', 'filtro de entrada', 'filtro central', 'filtro ponto de entrada', 'POE', 'point of entry', 'whole house filter', 'filtro de cavalete', 'filtro de caixa d’água', 'filtro para prédio', 'filtro para condomínio', 'Big Blue', 'filtro autolimpante', 'filtro de areia', 'filtro multimídia', 'carvão ativado', 'remoção de ferro', 'ferro e manganês', 'abrandador', 'retrolavagem', 'água de poço', 'água barrenta', 'qualidade da água', 'NBR 16098'],
    desc: 'A água que chega da rede pública ou do poço pode trazer areia, barro, ferrugem e, no caso do poço, ferro, manganês e turbidez. A filtração na entrada retém essas impurezas antes do reservatório, nos prédios, ou antes do processo, nas indústrias, e protege boias, registros, aquecedores, bombas e equipamentos. Nas residências e nos condomínios, basta em geral um filtro de sedimentos no cavalete ou na entrada da caixa d’água. Nas indústrias e na água de poço, a sequência cresce: filtro autolimpante, filtro de areia ou multimídia, carvão ativado, remoção de ferro e, conforme o uso, abrandador e desinfecção.',
    componentes: ['Registros antes e depois dos filtros e desvio (by-pass) para a manutenção', 'Filtro de sedimentos no cavalete ou na entrada da caixa d’água; carcaças Big Blue em bateria nos prédios', 'Filtro autolimpante de tela ou discos, para areia e partículas grossas', 'Filtro de pressão de areia ou multimídia, com válvula de comando e retrolavagem', 'Filtros de carvão ativado e de remoção de ferro e manganês, conforme a análise', 'Abrandador, desinfecção e dosagem de cloro, quando o uso pede', 'Manômetros antes e depois de cada filtro e hidrômetro'],
    cuidados: ['Análise da água antes de escolher os filtros: turbidez, ferro, manganês, dureza, cloro e microbiologia', 'Vazão do filtro igual ou maior que a vazão que enche o reservatório ou abastece o processo', 'Troca do refil ou retrolavagem pela perda de carga, e não só pelo calendário', 'Não instalar carvão ativado antes do reservatório: ele retira o cloro residual que protege a água guardada', 'Água de poço para consumo: filtração não substitui a desinfecção nem a análise de potabilidade (Portaria GM/MS 888/2021)', 'Destino adequado para a água de retrolavagem'],
    normas: ['NBR 16098', 'NBR 5626', 'Portaria GM/MS 888/2021'],
    produtos: ['mat-filtros-entrada', 'mat-filtros-agua-industrial', 'mat-filtros', 'mat-hidrometros', 'mat-reservatorios', 'mat-tratamento-agua-caldeira', 'mat-cloradores', 'mat-dosadoras', 'manometros'],
    svg: `<text class="s" x="8" y="84">Rua ou poço</text>
      <path class="p" d="M8 96H62M78 96H244"/><circle class="b" cx="70" cy="96" r="8"/><text x="70" y="124">Hidrômetro</text>
      <path class="p2" d="M98 96V56H222V96"/><text x="160" y="50">Desvio (by-pass)</text>
      <rect class="b" x="102" y="90" width="8" height="12"/><rect class="b" x="210" y="90" width="8" height="12"/>
      <rect class="b" x="128" y="88" width="20" height="44" rx="4"/><text x="138" y="148">Pré-filtro</text>
      <rect class="b" x="170" y="88" width="20" height="44" rx="4"/><text x="180" y="162">Filtro fino</text>
      <circle class="b" cx="159" cy="80" r="5"/><text x="159" y="72">Manômetro</text>
      <rect class="b" x="244" y="70" width="68" height="56" rx="3"/><text x="278" y="102">Reservatório</text>` },
  { id: 'sis-gas', name: 'Gás natural e GLP', color: '#f2a03d',
    desc: 'A rede interna leva o gás natural, fornecido pela distribuidora, ou o GLP, de uma central de cilindros ou tanques, até fogões, aquecedores e equipamentos. O gás natural é mais leve que o ar e se dispersa para cima. O GLP é mais pesado e se acumula em pontos baixos, por isso exige ventilação e cuidados com ralos e subsolos.',
    componentes: ['Abrigo de medidores ou central de GLP', 'Reguladores de pressão de 1º e 2º estágio', 'Rede em cobre, aço ou multicamada; PE na parte enterrada', 'Registro de bloqueio em cada ponto de consumo', 'Ventilação permanente nos ambientes com aparelhos'],
    cuidados: ['Ensaio de estanqueidade antes de liberar o gás', 'Não passar a tubulação por espaços confinados sem ventilação', 'Vedantes e registros certificados para gás', 'Projeto e execução por profissional habilitado, com ART'],
    normas: ['NBR 15526', 'NBR 13523'],
    produtos: ['tubos-cobre', 'tubos-aco', 'conexoes-ferro', 'vedantes', 'mat-vedantes-pasta', 'mat-selante-rosca', 'valvulas', 'manometros'],
    svg: `<rect class="b" x="14" y="100" width="56" height="50" rx="4"/><text x="42" y="129">Medidor</text>
      <path class="p" d="M70 125H87M105 125H160V40H252M160 95H232"/>
      <circle class="b" cx="96" cy="125" r="9"/><text x="96" y="152">Regulador</text>
      <rect class="b" x="196" y="34" width="10" height="12" rx="2"/><text x="201" y="28">Registro</text>
      <rect class="b" x="252" y="26" width="60" height="28" rx="4"/><text x="282" y="44">Aquecedor</text>
      <rect class="b" x="232" y="82" width="44" height="26" rx="4"/><text x="254" y="99">Fogão</text>
      <text x="230" y="140">Ventilação permanente</text>` },

  { id: 'sis-gases-medicinais', name: 'Gases medicinais e hospitalares', color: '#e85d9a',
    desc: 'Redes centralizadas levam oxigênio, ar comprimido medicinal, óxido nitroso e vácuo clínico das centrais de suprimento até os postos de utilização em leitos, centros cirúrgicos e UTIs. São instalações críticas para a vida dos pacientes: tubulação de cobre limpa e desengraxada, válvulas de seção, alarmes de pressão e identificação por cores.',
    componentes: ['Centrais de suprimento: tanque criogênico, baterias de cilindros, compressores e bombas de vácuo', 'Tubulação de cobre sem costura, limpa para oxigênio, unida por brasagem', 'Válvulas de seção por setor, em caixas com visor', 'Painéis de alarme de pressão', 'Postos de utilização em réguas e painéis de cabeceira', 'Identificação por cores: oxigênio verde, ar medicinal amarelo, vácuo cinza e óxido nitroso azul'],
    cuidados: ['Brasagem com passagem de nitrogênio e nenhum óleo ou graxa em contato com o oxigênio', 'Suprimento primário, secundário e reserva, com comutação automática', 'Testes de estanqueidade, de pureza e de troca de gases (identificação cruzada) antes da liberação', 'Projeto e execução por empresa especializada, com responsável técnico', 'Centrais protegidas, ventiladas e com acesso controlado'],
    normas: ['NBR 12188', 'ISO 7396-1'],
    produtos: ['tubos-cobre', 'mat-conexoes-cobre', 'valvulas', 'mat-reguladores', 'manometros'],
    svg: `<rect class="b" x="14" y="60" width="10" height="50" rx="4"/><rect class="b" x="28" y="60" width="10" height="50" rx="4"/><rect class="b" x="42" y="60" width="10" height="50" rx="4"/>
      <text x="40" y="126">Central de gases</text>
      <path class="p" d="M52 80H120M156 80H300M200 80V118M250 80V118M300 80V118"/>
      <rect class="b" x="120" y="66" width="36" height="28" rx="3"/><text x="138" y="108">Válvulas</text>
      <circle class="b" cx="138" cy="56" r="5"/><text x="138" y="44">Alarme</text>
      <rect class="b" x="186" y="118" width="28" height="18" rx="3"/><rect class="b" x="236" y="118" width="28" height="18" rx="3"/><rect class="b" x="286" y="118" width="28" height="18" rx="3"/>
      <text x="200" y="152">UTI</text><text x="250" y="152">Cirurgia</text><text x="300" y="152">Leitos</text>
      <text x="228" y="62">O₂ · ar medicinal · vácuo</text>` },

  { id: 'sis-incendio', name: 'Rede de incêndio', color: '#e5534b',
    desc: 'Os sistemas hidráulicos de combate a incêndio combinam hidrantes e mangotinhos com chuveiros automáticos (sprinklers). Eles são alimentados por uma reserva técnica de incêndio e por bombas dedicadas. O que cada edificação precisa ter é definido pelas Instruções Técnicas do Corpo de Bombeiros de cada estado.',
    componentes: ['Reserva técnica de incêndio', 'Bomba principal, bomba jockey e, quando exigida, bomba a combustão', 'Rede em aço com conexões ranhuradas ou roscadas; no ranhurado, tubo NBR 5580 classe leve ou NBR 5590 Schedule 10', 'Hidrantes, mangueiras e esguichos', 'Sprinklers, válvula de governo e alarme', 'Registro de recalque no passeio'],
    cuidados: ['Projeto aprovado pelo Corpo de Bombeiros', 'Pressão e vazão mínimas no hidrante mais desfavorável', 'Inspeções e testes periódicos de bombas e válvulas', 'Tubulação aparente identificada em vermelho'],
    normas: ['NBR 13714', 'NBR 10897', 'NFPA 13', 'NFPA 20'],
    produtos: ['tubos-aco', 'conexoes-ranhuradas', 'sprinklers', 'bombas', 'valvulas', 'mat-hidrantes', 'mat-reservatorios'],
    svg: `<rect class="b" x="14" y="14" width="76" height="40" rx="4"/><text x="52" y="38">Reservatório</text>
      <path class="p" d="M60 54V106M74 120H120V30H300M170 30V46M220 30V46M270 30V46M120 120H232"/>
      <circle class="b" cx="60" cy="120" r="14"/><text x="60" y="152">Bomba</text>
      <path class="b" d="M164 48h12l-6 8zM214 48h12l-6 8zM264 48h12l-6 8z"/><text x="220" y="72">Sprinklers</text>
      <rect class="b" x="232" y="104" width="52" height="34" rx="4"/><text x="258" y="125">Hidrante</text>` },

  { id: 'sis-vapor', novo: true, name: 'Vapor e caldeiras', color: '#9aa7b8',
    desc: 'O vapor transporta grande quantidade de energia, na forma de calor latente, da caldeira até os consumidores: trocadores de calor, autoclaves, marmitas e prensas. Depois de ceder calor, ele vira condensado, que deve ser drenado pelos purgadores e devolvido à caldeira. Linhas bem drenadas e isoladas evitam golpe de aríete e perdas de energia.',
    componentes: ['Caldeira, com controle de nível, válvulas de segurança e descarga de fundo', 'Tratamento da água (abrandador e dosagem química) e tanque de alimentação com bomba', 'Linhas de vapor em aço-carbono sem costura, com válvulas globo de fole', 'Poços de drenagem com purgadores, filtros Y, visores e retenções', 'Separadores de umidade, eliminadores de ar e quebra-vácuo', 'Estações redutoras de pressão com válvula de segurança', 'Medidores de vazão de vapor e manômetros com sifão', 'Retorno de condensado com tanque de reevaporação e bomba de condensado', 'Isolamento térmico, juntas de expansão e liras'],
    cuidados: ['Caimento das linhas no sentido do fluxo, de 1:100 a 1:250, com poços de drenagem a cada 30 a 50 m', 'Ramais sempre saindo por cima da linha principal', 'Dimensionamento por velocidade e perda de pressão', 'Absorver a dilatação com liras ou juntas de expansão, com ancoragens e guias', 'Água da caldeira tratada e controlada por análises', 'Caldeiras e vasos sob a NR-13: inspeção, prontuário e operador qualificado'],
    normas: ['NR-13', 'ASME BPVC Seção I', 'ASME B31.1', 'ASME B31.3'],
    produtos: ['caldeiras', 'mat-alimentacao-caldeira', 'mat-tratamento-agua-caldeira', 'mat-controle-nivel-caldeira', 'mat-descarga-fundo', 'mat-seguranca', 'tubos-aco', 'mat-aco-sem-costura', 'conexoes-forjadas', 'flanges', 'mat-globo', 'mat-gaveta', 'mat-filtros', 'mat-separadores-vapor', 'purgadores', 'mat-visores', 'mat-retencao', 'mat-eliminadores-ar', 'mat-redutora', 'mat-controle', 'mat-controlador-temperatura', 'mat-manifolds-vapor', 'mat-medidores', 'mat-medidores-vazao-vapor', 'mat-trocadores-vapor', 'mat-dessuperaquecedores', 'mat-umidificadores-vapor', 'mat-tanque-reevaporacao', 'mat-bomba-condensado', 'juntas-vedacao', 'mat-juntas-expansao', 'mat-isolamento'],
    svg: `<rect class="b" x="14" y="70" width="70" height="50" rx="14"/><text x="49" y="99">Caldeira</text>
      <path class="p" d="M84 80H150V40H258V70"/><path class="p" d="M190 40V60"/>
      <rect class="b" x="184" y="60" width="12" height="12" rx="2"/><text class="s" x="200" y="70">Purgador</text>
      <rect class="b" x="230" y="70" width="56" height="34" rx="4"/><text x="258" y="91">Trocador</text>
      <path class="p2" d="M258 104V140H49V120M190 72V140"/>
      <text x="200" y="32">Linha de vapor</text><text x="150" y="156">Retorno de condensado</text>` },

  { id: 'sis-ar', name: 'Ar comprimido', color: '#6c8cff',
    desc: 'O ar comprimido alimenta ferramentas pneumáticas, cilindros, automação e sopro. É uma das utilidades mais caras da indústria: vazamentos e quedas de pressão significam energia elétrica desperdiçada. O sistema reúne geração, tratamento (secagem e filtragem) e uma rede de distribuição bem dimensionada.',
    componentes: ['Compressor e reservatório de ar', 'Secador por refrigeração ou adsorção', 'Filtros de partículas e coalescentes', 'Rede em anel com inclinação e drenos', 'Derivações pela parte superior da rede', 'Unidades de tratamento (filtro, regulador e lubrificador) nos pontos de uso'],
    cuidados: ['Pequena queda de pressão entre o compressor e o ponto de uso', 'Programa periódico de detecção e correção de vazamentos', 'Qualidade do ar definida pela ISO 8573-1, conforme a aplicação', 'Reservatórios são vasos de pressão sujeitos à NR-13'],
    normas: ['ISO 8573-1', 'ISO 1217', 'NR-13'],
    produtos: ['compressores', 'filtros', 'tubos-aco', 'conexoes-ferro', 'manometros', 'valvulas'],
    svg: `<rect class="b" x="10" y="96" width="64" height="40" rx="4"/><text x="42" y="120">Compressor</text>
      <rect class="b" x="88" y="60" width="30" height="76" rx="15"/><text x="103" y="152">Reservatório</text>
      <rect class="b" x="134" y="96" width="44" height="40" rx="4"/><text x="156" y="120">Secador</text>
      <rect class="b" x="190" y="104" width="18" height="28" rx="3"/><text x="199" y="148">Filtro</text>
      <path class="p" d="M74 116H88M118 116H134M178 116H190M208 116H230V30H300V90H230M300 90V118"/>
      <circle class="b" cx="300" cy="126" r="7"/><text x="265" y="64">Rede em anel</text><text class="e" x="316" y="150">Ponto de uso</text>` },

  { id: 'sis-oleohidraulica', name: 'Hidráulica de potência (óleo hidráulico)', color: '#d9822b',
    desc: 'Os sistemas oleodinâmicos transmitem força e movimento por meio de óleo sob pressão. A bomba, acionada por um motor, gera a vazão; válvulas direcionais, de pressão e de vazão controlam o fluxo; e cilindros ou motores hidráulicos realizam o trabalho. Estão em prensas, injetoras, máquinas agrícolas e de construção, guindastes, elevadores e comportas.',
    componentes: ['Reservatório com filtro de retorno, respiro e indicador de nível', 'Bomba de engrenagens, de palhetas ou de pistões', 'Válvula de alívio (limitadora de pressão)', 'Válvulas direcionais, de vazão e de retenção', 'Cilindros e motores hidráulicos', 'Mangueiras de alta pressão, tubos de aço sem costura e conexões de anilha', 'Manômetros, acumuladores e trocador de calor'],
    cuidados: ['Óleo limpo: filtragem para manter o nível de contaminação exigido (ISO 4406)', 'Pressões de 200 a 350 bar ou mais: usar só componentes certificados para a pressão de trabalho', 'Nunca procurar vazamentos com a mão: um jato de óleo fino pode perfurar a pele', 'Despressurizar o circuito e descarregar os acumuladores antes da manutenção', 'Controlar a temperatura do óleo'],
    normas: ['ISO 4413', 'ISO 1219-1', 'ISO 4406'],
    produtos: ['bombas', 'valvulas', 'mat-mangueiras', 'filtros', 'manometros', 'tubos-aco'],
    svg: `<rect class="b" x="14" y="118" width="70" height="36" rx="4"/><text x="49" y="140">Reservatório</text>
      <circle class="b" cx="110" cy="100" r="12"/><text x="110" y="128">Bomba</text>
      <path class="p" d="M60 118V100H98M122 100H170V60M200 48H236"/>
      <path class="p thin" d="M150 100V128"/><rect class="b" x="144" y="128" width="12" height="10" rx="2"/><text class="s" x="162" y="136">Alívio</text>
      <path class="pe" d="M146 60V76H30V118M150 138V150H84"/><text class="s" x="34" y="70">Retorno</text>
      <rect class="b" x="140" y="36" width="60" height="24" rx="2"/><path class="b" d="M170 36V60"/><text x="170" y="28">Direcional</text>
      <rect class="b" x="236" y="38" width="60" height="22" rx="3"/><rect class="b" x="296" y="45" width="20" height="8" rx="2"/><text x="266" y="30">Cilindro</text>` },

  { id: 'sis-gases-industriais', name: 'Gases industriais e vácuo', color: '#9b6bd6',
    desc: 'Redes que distribuem nitrogênio, oxigênio, argônio, CO₂, hidrogênio, acetileno e misturas para soldagem, corte, inertização, laboratórios e processos, a partir de tanques criogênicos ou de centrais de cilindros. As redes de vácuo atendem laboratórios, embalagens e processos industriais.',
    componentes: ['Tanques criogênicos com vaporizadores ou centrais de cilindros (manifolds)', 'Reguladores de pressão de primeiro e de segundo estágio', 'Tubulação de cobre, inox ou aço, conforme o gás', 'Válvulas de bloqueio, de retenção e corta-chamas (gases combustíveis)', 'Pontos de consumo com regulador e manômetro', 'Bombas de vácuo, reservatório e filtros (redes de vácuo)'],
    cuidados: ['Material compatível com o gás: oxigênio exige tubulação limpa e sem óleo; acetileno não pode ter contato com cobre nem com ligas de alto teor de cobre', 'Ventilação e detecção de vazamentos: gases inertes causam asfixia e os combustíveis podem explodir', 'Cilindros presos, protegidos e longe de fontes de calor', 'Linhas identificadas por cor e pelo nome do gás', 'Teste de estanqueidade e purga antes de colocar em uso'],
    normas: ['NBR 12176', 'ISO 9539'],
    produtos: ['tubos-cobre', 'tubos-inox', 'mat-reguladores', 'valvulas', 'manometros', 'filtros'],
    svg: `<rect class="b" x="16" y="24" width="34" height="80" rx="12"/><text x="33" y="118">Tanque</text><text x="33" y="130">criogênico</text>
      <path class="b" d="M64 40V90M72 40V90M80 40V90M64 40H80M64 90H80"/><text x="80" y="16">Vaporizador</text>
      <path class="p" d="M50 60H64M80 60H121M135 60H300M180 60V100M240 60V100M296 60V100"/>
      <circle class="b" cx="128" cy="60" r="7"/><text x="128" y="44">Regulador</text>
      <rect class="b" x="174" y="100" width="12" height="12" rx="2"/><rect class="b" x="234" y="100" width="12" height="12" rx="2"/><rect class="b" x="290" y="100" width="12" height="12" rx="2"/>
      <text class="e" x="172" y="128">Solda</text><text class="e" x="232" y="128">Laboratório</text><text class="e" x="288" y="128">Processo</text>
      <path class="p2" d="M240 112V146M296 112V146H118"/><circle class="b" cx="108" cy="146" r="10"/><text x="108" y="166">Bomba de vácuo</text><text x="200" y="160">Vácuo</text>` },

  { id: 'sis-irrigacao', name: 'Irrigação', color: '#3fb27f',
    desc: 'A irrigação leva água às culturas com eficiência, por aspersão, pivô central ou irrigação localizada (gotejamento e microaspersão). O projeto equilibra vazão, pressão e uniformidade de aplicação. O sistema também pode distribuir fertilizantes junto com a água (fertirrigação).',
    componentes: ['Captação e conjunto motobomba', 'Filtros de tela, disco ou areia', 'Adutora e linhas principais em PVC ou PEAD', 'Linhas laterais com gotejadores ou aspersores', 'Válvulas, ventosas e automação', 'Injetor de fertilizantes'],
    cuidados: ['Variação de pressão limitada nas linhas laterais, para manter a uniformidade', 'Filtragem adequada, principalmente no gotejamento', 'Ventosas e proteção contra golpe de aríete na adutora', 'Outorga de uso da água junto ao órgão competente'],
    normas: ['ISO 9261', 'NBR 15561'],
    produtos: ['tubos-pvc', 'conexoes-pvc', 'filtros', 'bombas', 'mat-bombas-poco', 'mat-motobombas', 'valvulas'],
    svg: `<rect class="b" x="12" y="104" width="50" height="40" rx="4"/><text x="37" y="128">Captação</text>
      <circle class="b" cx="84" cy="118" r="12"/><text x="84" y="146">Bomba</text>
      <rect class="b" x="108" y="106" width="16" height="26" rx="3"/><text x="116" y="98">Filtro</text>
      <path class="p" d="M62 118H72M96 118H108M124 118H150V40H306"/>
      <path class="p thin" d="M190 40V140M240 40V140M290 40V140"/>
      <g class="drip"><circle cx="190" cy="70" r="3"/><circle cx="190" cy="100" r="3"/><circle cx="190" cy="130" r="3"/><circle cx="240" cy="70" r="3"/><circle cx="240" cy="100" r="3"/><circle cx="240" cy="130" r="3"/><circle cx="290" cy="70" r="3"/><circle cx="290" cy="100" r="3"/><circle cx="290" cy="130" r="3"/></g>
      <text x="228" y="32">Linha principal</text><text x="240" y="160">Linhas laterais com gotejadores</text>` },

  { id: 'sis-saneamento', name: 'Saneamento e drenagem', color: '#2d7fd3',
    desc: 'O saneamento abrange o abastecimento público de água: captação, tratamento (ETA), adução, reservação e distribuição. Abrange também o esgotamento sanitário, com redes coletoras, interceptores, elevatórias e tratamento (ETE), e a drenagem das águas pluviais urbanas.',
    componentes: ['Adutoras em ferro fundido dúctil, PEAD, PVC DEFoFo ou aço', 'Estações elevatórias de água e de esgoto', 'Válvulas de gaveta, borboleta, retenção e ventosas', 'Reservatórios de distribuição', 'Poços de visita e redes coletoras', 'Macro e micromedição'],
    cuidados: ['Proteção contra transientes hidráulicos (golpe de aríete)', 'Controle de perdas e estanqueidade das redes', 'Declividade e profundidade mínimas nas redes de esgoto', 'Materiais aprovados para contato com água potável'],
    normas: ['NBR 12218', 'NBR 12215', 'NBR 9649'],
    produtos: ['tubos-pvc', 'conexoes-pvc', 'valvulas', 'bombas', 'mat-motobombas', 'flanges', 'juntas-vedacao', 'mat-ventosas', 'mat-cloradores'],
    svg: `<path class="p2" d="M8 124q10-6 20 0t20 0t20 0"/><text x="38" y="112">Rio</text>
      <path class="p" d="M30 120V58H60M116 58H130V48H148M206 48H240V100H306"/>
      <rect class="b" x="60" y="40" width="56" height="36" rx="4"/><text x="88" y="62">ETA</text>
      <rect class="b" x="148" y="30" width="58" height="36" rx="4"/><text x="177" y="52">Reservação</text>
      <path class="b" d="M252 100v-12l8-8l8 8v12zM282 100v-12l8-8l8 8v12z"/>
      <path class="pe" d="M275 104V140H60"/>
      <rect class="b" x="14" y="128" width="46" height="26" rx="4"/><text x="37" y="145">ETE</text>
      <text x="270" y="72">Distribuição</text><text x="168" y="156">Rede de esgoto</text>` },

  { id: 'sis-refrigeracao', name: 'Refrigeração', color: '#7fd6e6',
    desc: 'Os circuitos frigoríficos por compressão de vapor fazem o fluido refrigerante circular num ciclo fechado: compressor, condensador, dispositivo de expansão e evaporador. Em sistemas centrais de ar-condicionado, chillers produzem água gelada que é distribuída aos fan-coils. Tubulações limpas, secas e estanques são essenciais para a vida útil do compressor.',
    componentes: ['Compressor, condensador, evaporador e dispositivo de expansão', 'Linhas de líquido e de sucção em cobre', 'Isolamento elastomérico na linha de sucção', 'Em água gelada: bombas, tubulação de aço ou PPR e válvulas de balanceamento'],
    cuidados: ['Brasagem com passagem de nitrogênio, para evitar oxidação interna', 'Teste de pressão com nitrogênio e vácuo antes da carga de refrigerante', 'Garantir o retorno de óleo (inclinação e sifões)', 'Isolamento contínuo para evitar condensação'],
    normas: ['NBR 16401', 'NBR 16069', 'ASHRAE 15'],
    produtos: ['tubos-cobre', 'conexoes-cobre', 'bombas', 'valvulas', 'filtros', 'mat-isolamento'],
    svg: `<circle class="b" cx="60" cy="120" r="16"/><text x="60" y="154">Compressor</text>
      <rect class="b" x="40" y="20" width="80" height="30" rx="4"/><text x="80" y="39">Condensador</text>
      <path class="b" d="M240 25l10 10l-10 10l-10-10z"/><text x="240" y="62">Expansão</text>
      <rect class="b" x="220" y="100" width="80" height="30" rx="4"/><text x="260" y="119">Evaporador</text>
      <path class="p2" d="M60 104V50M120 35H230"/><path class="p" d="M250 35H280V100M220 120H76"/>
      <text x="176" y="28">Linha de líquido</text><text x="150" y="112">Sucção (isolada)</text>` },

  { id: 'sis-combustiveis', name: 'Petróleo e combustíveis', color: '#b46a2a',
    desc: 'Estes sistemas movimentam e armazenam diesel, gasolina, óleos combustíveis e lubrificantes em indústrias, postos e bases de distribuição. São ambientes com risco de incêndio e de contaminação do solo, por isso exigem materiais compatíveis com hidrocarbonetos, contenção de vazamentos e controle de eletricidade estática.',
    componentes: ['Tanques aéreos ou subterrâneos de parede dupla', 'Bombas de transferência', 'Tubulação em aço-carbono ou não metálica aprovada', 'Filtros, medidores e válvulas de bloqueio', 'Bacia de contenção e detecção de vazamentos'],
    cuidados: ['Aterramento e equipotencialização contra eletricidade estática', 'Equipamentos adequados às áreas classificadas', 'Licenciamento ambiental e monitoramento do solo', 'Juntas e vedações compatíveis com hidrocarbonetos'],
    normas: ['NBR 17505', 'NBR 13786', 'ASME B31.3'],
    produtos: ['tubos-aco', 'conexoes-forjadas', 'flanges', 'juntas-vedacao', 'bombas', 'filtros'],
    svg: `<path class="b dash" d="M6 30V96H112V30"/><text x="59" y="112">Bacia de contenção</text>
      <rect class="b" x="14" y="40" width="90" height="44" rx="22"/><text x="59" y="66">Tanque</text>
      <circle class="b" cx="150" cy="62" r="12"/><text x="150" y="90">Bomba</text>
      <rect class="b" x="180" y="50" width="16" height="24" rx="3"/><text x="188" y="90">Filtro</text>
      <rect class="b" x="214" y="48" width="30" height="28" rx="4"/><text x="229" y="90">Medidor</text>
      <path class="p" d="M104 62H138M162 62H180M196 62H214M244 62H290V110"/>
      <rect class="b" x="272" y="110" width="36" height="36" rx="4"/><text x="290" y="162">Consumo</text>` },

  { id: 'sis-industrial', name: 'Água industrial e recalque', color: '#5c6b7d',
    desc: 'Estes sistemas elevam e distribuem água para processos, torres de resfriamento, caldeiras e utilidades. O recalque bombeia a água de um nível mais baixo, como um reservatório inferior ou um poço, até um reservatório elevado ou uma rede pressurizada.',
    componentes: ['Conjuntos motobomba titular e reserva', 'Sucção afogada ou com válvula de pé', 'Recalque com válvula de retenção e registro', 'Tratamento: filtros autolimpantes, de areia e de carvão, e abrandadores', 'Manômetros e medidores de vazão', 'Reservatório elevado'],
    cuidados: ['NPSH disponível suficiente; sucção curta e sem bolsas de ar', 'Velocidade econômica na linha de recalque', 'Proteção contra golpe de aríete na parada da bomba', 'Alternância periódica entre as bombas titular e reserva'],
    normas: ['NBR 12214', 'NBR 5626', 'ISO 9906'],
    produtos: ['bombas', 'valvulas', 'manometros', 'filtros', 'tubos-aco', 'flanges', 'mat-ventosas', 'mat-reservatorios', 'mat-tanques-quimicos', 'mat-dosadoras', 'mat-filtros-agua-industrial'],
    svg: `<rect class="b" x="14" y="110" width="70" height="40" rx="4"/><text x="49" y="134">Inferior</text>
      <circle class="b" cx="120" cy="130" r="14"/><text x="120" y="162">Bomba</text>
      <path class="p" d="M84 130H106M134 130H170V40H230"/>
      <rect class="b" x="164" y="96" width="12" height="12" rx="2"/><text class="s" x="182" y="106">Retenção</text>
      <rect class="b" x="230" y="20" width="76" height="40" rx="4"/><text x="268" y="44">Superior</text>
      <text x="86" y="122">Sucção</text><text class="s" x="178" y="76">Recalque</text>` },

  { id: 'sis-processos-quimicos', novo: true, name: 'Tubulações de processo industrial (química e petroquímica)', color: '#7b8f2a',
    chaves: ['processo industrial', 'tubulação de processo', 'tubulação industrial', 'process piping', 'indústria química', 'petroquímica', 'produtos químicos', 'fluidos corrosivos', 'ácido', 'ácido sulfúrico', 'ácido clorídrico', 'soda cáustica', 'hipoclorito', 'solvente', 'PVDF', 'PP', 'PVC-U', 'CPVC SCH 80', 'PRFV', 'aço revestido', 'PTFE', 'spec de tubulação', 'classe de tubulação', 'pipe rack', 'galvanoplastia', 'papel e celulose', 'resistência química', 'identificação de tubulações', 'cores de tubulação'],
    desc: 'Nas indústrias química, petroquímica, de papel e celulose, de galvanoplastia e de tratamento de água, as tubulações de processo levam ácidos, bases, solventes, hipoclorito e outros produtos entre tanques, reatores, bombas e equipamentos. Cada fluido pede um material: termoplásticos (PVC-U, CPVC, PP, PVDF), PRFV, aço inoxidável, aço-carbono ou aço com revestimento interno de PTFE ou PP. A escolha segue a "spec" de tubulação do projeto, que define o material, a classe de pressão, as juntas e as válvulas de cada fluido.',
    componentes: ['Tubos e conexões em PVC-U, CPVC, PP, PVDF, PRFV, inox 316L, aço-carbono ou aço revestido', 'Flanges e juntas de vedação compatíveis com o produto (PTFE, EPDM, FKM)', 'Válvulas de esfera, borboleta, diafragma e retenção, com atuadores pneumáticos ou elétricos', 'Bombas centrífugas químicas, de acoplamento magnético ou dosadoras', 'Tanques de armazenamento com dique de contenção', 'Instrumentos de pressão, vazão e nível; chuveiros e lava-olhos de emergência'],
    cuidados: ['Conferir a tabela de resistência química do fabricante para o produto, a concentração e a temperatura', 'Seguir a spec de tubulação: material, classe de pressão, juntas e válvulas por fluido', 'Os termoplásticos dilatam muito mais que o aço e perdem pressão admissível com a temperatura: prever liras e suportes mais próximos', 'Teste hidrostático antes da partida, com registro', 'Identificar as linhas com a cor do fluido, o nome do produto e o sentido do fluxo (NBR 6493)', 'Bacia de contenção, drenagem segregada e chuveiro com lava-olhos perto dos pontos de manuseio', 'Tubulações ligadas a vasos de pressão e caldeiras entram na NR-13: inventário, inspeção e documentação'],
    normas: ['ASME B31.3', 'ASME B16.5', 'NBR 6493', 'NR-13', 'NR-26'],
    produtos: ['mat-industriais-termoplasticos', 'mat-prfv', 'mat-pe', 'mat-inox', 'mat-aco-sem-costura', 'mat-flanges', 'mat-juntas', 'mat-esfera-tripartida', 'mat-borboleta', 'mat-retencao', 'mat-atuadores', 'mat-bombas', 'mat-dosadoras', 'mat-tanques-quimicos', 'mat-medidores', 'mat-emergencia', 'mat-suportes', 'mat-ferr-teste'],
    svg: `<rect class="b" x="14" y="56" width="56" height="64" rx="6"/><text x="42" y="92">Tanque</text>
      <path class="b" d="M6 104V136H78V104"/><text x="42" y="152">Dique</text>
      <path class="p" d="M70 112H100"/><circle class="b" cx="112" cy="112" r="12"/><text x="112" y="142">Bomba</text>
      <path class="p" d="M124 112H160V50H246V70"/>
      <rect class="b" x="190" y="42" width="14" height="16" rx="2"/><text x="197" y="34">Válvula com atuador</text>
      <rect class="b" x="218" y="70" width="56" height="60" rx="10"/><text x="246" y="104">Reator</text>
      <path class="p2" d="M274 100H304V146"/><text class="e" x="316" y="162">Processo</text>` },

  { id: 'sis-oleo-termico', novo: true, name: 'Óleo térmico (fluido térmico)', color: '#bf360c',
    chaves: ['óleo térmico', 'fluido térmico', 'thermal oil', 'aquecedor de fluido térmico', 'caldeira de óleo térmico', 'termofluido', 'óleo mineral', 'óleo sintético', 'aquecimento indireto', 'alta temperatura', 'tanque de expansão', 'junta espiral', 'reator encamisado', 'prensa', 'secador', 'calandra', 'tanque de asfalto', 'fritadeira industrial'],
    desc: 'O sistema de fluido térmico aquece processos com óleo mineral ou sintético que circula em circuito fechado entre um aquecedor (a gás, óleo, biomassa ou elétrico) e os consumidores: reatores, prensas, secadores, calandras, tanques de asfalto e fritadeiras industriais. Ele chega a cerca de 300 °C, e alguns fluidos sintéticos passam disso, com pressões baixas. Isso dispensa a caldeira de vapor de alta pressão, mas exige cuidado com vazamentos, porque o óleo quente é inflamável.',
    componentes: ['Aquecedor de fluido térmico (serpentina) com queimador ou resistências', 'Bomba de circulação própria para alta temperatura, com selo mecânico ou acoplamento magnético', 'Tanque de expansão no ponto mais alto, com selo frio ou gás inerte, e tanque de drenagem', 'Tubulação de aço-carbono sem costura, soldada, com flanges e juntas espirais metálicas', 'Válvulas globo de fole e filtro na sucção da bomba', 'Controles de temperatura, de vazão mínima e de nível, com intertravamento do queimador'],
    cuidados: ['Ligações soldadas sempre que possível; flanges com juntas espirais metálicas e o mínimo de roscas', 'Isolamento térmico não absorvente junto a flanges e válvulas: o óleo que vaza e encharca a lã mineral pode pegar fogo sozinho', 'Absorver a dilatação com liras e ancoragens', 'Na partida, aquecer devagar e retirar o ar e a umidade: água no óleo vira vapor e causa golpes', 'Garantir a vazão mínima no aquecedor, para não degradar o óleo nem queimar a serpentina', 'Analisar o fluido pelo menos uma vez por ano (acidez, viscosidade e ponto de fulgor) e trocá-lo quando degradado'],
    normas: ['DIN 4754', 'ASME B31.3', 'ASME B16.20'],
    produtos: ['mat-caldeiras', 'mat-bombas', 'mat-selos-mecanicos', 'mat-aco-sem-costura', 'mat-conexoes-forjadas', 'mat-flanges', 'mat-juntas', 'mat-globo', 'mat-filtros', 'mat-juntas-expansao', 'mat-vasos-expansao', 'mat-isolamento', 'mat-medidores'],
    svg: `<rect class="b" x="14" y="70" width="66" height="50" rx="8"/><text x="47" y="99">Aquecedor</text>
      <path class="p" d="M80 82H252V64"/><rect class="b" x="222" y="34" width="62" height="30" rx="4"/><text x="253" y="53">Consumidor</text>
      <text x="150" y="74">Ida (até cerca de 300 °C)</text>
      <path class="p2" d="M284 49H306V146H124M100 146H47V120"/>
      <circle class="b" cx="112" cy="146" r="12"/><text x="112" y="172">Bomba</text>
      <rect class="b" x="176" y="102" width="66" height="22" rx="11"/><text x="209" y="117">Expansão</text>
      <path class="p2 thin" d="M209 124V146"/><text x="270" y="138">Retorno</text>` },

  { id: 'sis-agua-resfriamento', novo: true, name: 'Água de resfriamento e torres', color: '#3949ab',
    chaves: ['água de resfriamento', 'torre de resfriamento', 'torre de arrefecimento', 'cooling tower', 'circuito aberto', 'circuito fechado', 'resfriador seco', 'dry cooler', 'trocador de placas', 'condensador', 'purga', 'ciclos de concentração', 'água de reposição', 'incrustação', 'biocida', 'Legionella', 'tratamento de água de torre', 'resfriamento de moldes', 'resfriamento de compressores'],
    desc: 'A água de resfriamento retira o calor de condensadores, trocadores, compressores, moldes e fornos. No circuito aberto, a água aquecida segue para a torre de resfriamento, onde uma parte evapora e resfria o restante. No circuito fechado, a água tratada circula entre os equipamentos e um trocador de placas ou um resfriador seco, sem contato com o ar. A torre perde água por evaporação, arraste e descarga de fundo (purga), repostas pela água de reposição.',
    componentes: ['Torre de resfriamento com enchimento, ventilador, bacia e eliminadores de gotas', 'Bombas de circulação titular e reserva', 'Trocador de placas para separar o circuito fechado', 'Tubulação de PEAD, PRFV, PVC ou aço-carbono, conforme o diâmetro e a temperatura', 'Filtro lateral, dosagem de inibidores e biocida, e purga automática por condutividade', 'Válvulas de bloqueio, de retenção e de balanceamento; medidores de temperatura e de vazão'],
    cuidados: ['Tratamento químico contínuo contra incrustação, corrosão e crescimento biológico', 'Controle da Legionella na torre: biocida, limpeza periódica e eliminadores de gotas em bom estado', 'Controlar os ciclos de concentração com a purga, para economizar água sem incrustar', 'Sucção das bombas na bacia da torre sem entrada de ar nem vórtice, com NPSH suficiente', 'Proteção contra golpe de aríete nas linhas longas', 'Torre afastada das tomadas de ar externo dos prédios'],
    normas: ['CTI ATC-105', 'ASHRAE 188', 'NBR 13971'],
    produtos: ['mat-bombas', 'mat-pe', 'mat-prfv', 'mat-aco', 'mat-borboleta', 'mat-retencao', 'mat-filtros', 'mat-dosadoras', 'mat-medidores', 'mat-juntas-expansao'],
    svg: `<path class="b" d="M20 24H90L84 106H26Z"/><text x="55" y="68">Torre</text>
      <rect class="b" x="14" y="106" width="82" height="20" rx="3"/><text x="55" y="142">Bacia</text>
      <path class="p" d="M96 116H136"/><circle class="b" cx="148" cy="116" r="12"/><text x="148" y="146">Bomba</text>
      <path class="p" d="M160 116H222"/><rect class="b" x="222" y="92" width="62" height="48" rx="4"/><text x="253" y="120">Trocador</text>
      <path class="p2" d="M253 92V14H55V24"/><text x="160" y="10">Retorno aquecido</text>
      <text class="e" x="316" y="160">Equipamentos</text>` },

  { id: 'sis-transporte-pneumatico', novo: true, name: 'Transporte pneumático de sólidos', color: '#b08900',
    chaves: ['transporte pneumático', 'pneumatic conveying', 'transporte de pó', 'transporte de grãos', 'fase diluída', 'fase densa', 'soprador Roots', 'válvula rotativa', 'eclusa rotativa', 'vaso de transporte', 'válvula desviadora', 'filtro de mangas', 'ciclone', 'silo', 'cimento', 'cal', 'farinha', 'açúcar', 'grânulos plásticos', 'cinzas', 'poeira combustível', 'explosão de pó'],
    desc: 'Pós e grãos, como cimento, cal, farinha, açúcar, plásticos em grânulos e cinzas, podem ser levados por tubulações com ar, de silos e caminhões até misturadores, ensacadeiras e máquinas. Na fase diluída, um soprador movimenta o material em suspensão, em alta velocidade. Na fase densa, um vaso de pressão empurra o material em blocos, devagar, com menos desgaste e quebra. O sistema pode trabalhar por pressão ou por vácuo.',
    componentes: ['Soprador Roots, compressor ou bomba de vácuo', 'Válvula rotativa (eclusa) ou vaso de transporte (fase densa) para alimentar a linha', 'Tubulação de aço-carbono, inox ou aço com revestimento antidesgaste', 'Curvas de raio longo ou curvas especiais contra desgaste', 'Válvulas desviadoras e de bloqueio, do tipo esfera ou guilhotina', 'Filtro de mangas ou ciclone no destino e silo com respiro e alívio de explosão'],
    cuidados: ['Velocidade do ar acima da mínima de arraste do material, para não entupir, mas sem exagero, que gasta as curvas e quebra o produto', 'Juntas com os tubos alinhados por dentro: degraus e frestas causam desgaste e entupimento', 'Poeiras combustíveis (farinha, açúcar, amido, plásticos): aterramento contra eletricidade estática e alívio de explosão nos silos e filtros', 'Ar seco no transporte de materiais que empedram com umidade', 'Pontos de inspeção e limpeza nas curvas e nas válvulas desviadoras'],
    normas: ['NFPA 652', 'NFPA 654', 'NBR IEC 60079-10-2'],
    produtos: ['mat-sopradores', 'mat-aco', 'mat-aco-sem-costura', 'mat-inox', 'mat-guilhotina', 'mat-mangote', 'mat-filtros', 'mat-mangueiras', 'mat-suportes'],
    svg: `<path class="b" d="M70 14H120V60L104 80H86L70 60Z"/><text x="95" y="42">Silo</text>
      <rect class="b" x="86" y="80" width="18" height="14" rx="2"/><text class="s" x="110" y="92">Válvula rotativa</text>
      <path class="p thin" d="M95 94V124"/>
      <circle class="b" cx="40" cy="128" r="12"/><text x="40" y="156">Soprador</text>
      <path class="p" d="M52 128H230Q250 128 250 108V40H270"/>
      <path class="b" d="M270 20H310V70L295 90H285L270 70Z"/><text x="290" y="48">Filtro</text><text x="290" y="106">Destino</text>
      <text x="160" y="120">Linha de transporte</text>` },

  { id: 'sis-processos-sanitarios', name: 'Processos sanitários (alimentos, bebidas e farmacêutica)', color: '#5fb0c8',
    desc: 'Nas indústrias de alimentos, bebidas, laticínios, cosméticos e farmacêutica, as tubulações conduzem produtos que não podem ser contaminados. Usam aço inoxidável com acabamento polido, uniões sanitárias de desmontagem rápida, válvulas sanitárias e limpeza automática no local (CIP), sem desmontar a linha.',
    componentes: ['Tubos e conexões inox 304L ou 316L com acabamento polido', 'Uniões sanitárias tipo clamp (tri-clamp), DIN 11851 (rosca) ou SMS', 'Válvulas borboleta, de assento e de diafragma sanitárias', 'Bombas centrífugas e de lóbulos sanitárias', 'Sistema CIP: tanques de solução alcalina, ácida e água, bomba e retorno', 'Instrumentos sanitários, sem pontos mortos'],
    cuidados: ['Linhas drenáveis: inclinadas, sem pontos baixos nem trechos mortos', 'Superfície interna lisa (rugosidade baixa) e soldas orbitais sem frestas', 'Juntas e vedações em materiais aprovados para contato com alimentos e fármacos', 'Validação da limpeza (CIP) e da sanitização (SIP)', 'Rastreabilidade dos materiais por certificados'],
    normas: ['ASME BPE', 'DIN 11850', 'DIN 11851', 'DIN 32676'],
    produtos: ['tubos-inox', 'conexoes-inox', 'valvulas', 'bombas', 'juntas-vedacao', 'filtros'],
    svg: `<rect class="b" x="20" y="30" width="40" height="70" rx="10"/><text x="40" y="22">Tanque</text>
      <circle class="b" cx="120" cy="110" r="11"/><text x="120" y="136">Bomba</text>
      <path class="p" d="M40 100V110H109M131 110H180V60H230"/>
      <path class="b" d="M174 80l6 8l6-8zM174 96l6-8l6 8z"/><text class="s" x="190" y="92">Válvula</text>
      <rect class="b" x="230" y="40" width="70" height="40" rx="4"/><text x="265" y="64">Envase</text>
      <rect class="b" x="150" y="130" width="50" height="26" rx="4"/><text x="175" y="147">CIP</text>
      <path class="p2" d="M150 143H30V100M265 80V143H200"/><text class="s" x="270" y="118">Retorno CIP</text>` },

  { id: 'sis-adutoras', name: 'Adutoras / linhas de transporte', color: '#0e7c9e',
    desc: 'Adutoras são as tubulações que levam a água bruta da captação até a estação de tratamento e a água tratada até os reservatórios, por gravidade ou por recalque. As linhas de transporte (dutos) conduzem água, petróleo, derivados e gás natural por longas distâncias. São redes de grande diâmetro e pressão elevada, enterradas ou aparentes, que exigem atenção ao golpe de aríete, ao ar na linha e à corrosão.',
    componentes: ['Tubos de ferro fundido dúctil, aço, PEAD ou PRFV', 'Estações elevatórias e boosters de pressão', 'Válvulas de bloqueio (borboleta e gaveta), de retenção e de controle', 'Ventosas nos pontos altos e descargas nos pontos baixos', 'Blocos de ancoragem em curvas, tês, reduções e extremidades', 'Macromedidores de vazão e transmissores de pressão'],
    cuidados: ['Proteção contra golpe de aríete: tanques de alívio, válvulas antecipadoras e partida e parada suaves das bombas', 'Ventosas bem dimensionadas para expulsar e admitir ar', 'Proteção contra corrosão nos tubos metálicos: revestimentos e proteção catódica', 'Teste hidrostático por trechos antes de entrar em operação', 'Faixa de servidão e sinalização dos dutos enterrados'],
    normas: ['NBR 12215', 'NBR 12211', 'NBR 7675', 'ASME B31.4', 'ASME B31.8'],
    produtos: ['mat-ferro', 'tubos-aco', 'mat-pe', 'valvulas', 'flanges', 'bombas', 'juntas-vedacao', 'mat-ventosas'],
    svg: `<path class="b dash" d="M8 154H60C96 154 112 112 146 110S196 132 222 116S270 76 312 74"/>
      <path class="p2" d="M8 146q8-5 16 0t16 0"/><text x="28" y="166">Captação</text>
      <circle class="b" cx="66" cy="138" r="11"/><text x="66" y="118">Elevatória</text>
      <path class="p" d="M40 140H55M77 138C104 134 116 102 146 100S194 122 222 106S268 70 284 68"/>
      <path class="b" d="M98 126l9 5l-9 5zM116 126l-9 5l9 5z" transform="rotate(-24 107 131)"/>
      <circle class="b" cx="146" cy="88" r="5"/><path class="b" d="M146 93V100"/><text x="146" y="78">Ventosa</text>
      <path class="pe" d="M194 118V140"/><text x="194" y="152">Descarga</text>
      <rect class="b" x="236" y="88" width="14" height="10" rx="2"/><text class="s" x="252" y="112">Ancoragem</text>
      <rect class="b" x="284" y="40" width="28" height="32" rx="3"/><text x="290" y="32">Reservatório</text>
      <text x="110" y="62">Adutora (perfil do terreno)</text>` },

  { id: 'sis-ramais', name: 'Ramais prediais', color: '#14a3a3',
    desc: 'O ramal predial liga a rede pública ao imóvel. Na entrada de água ficam o ramal, o cavalete com o hidrômetro e o alimentador predial, que vai até o reservatório. Na saída, o ramal de esgoto leva os efluentes do imóvel até a rede coletora pública.',
    componentes: ['Colar de tomada e ramal em PEAD ou PVC', 'Cavalete com registro, hidrômetro e válvula de retenção', 'Caixa de proteção do hidrômetro', 'Alimentador predial e torneira de boia', 'Ligação de esgoto com caixa de inspeção'],
    cuidados: ['Seguir o padrão de ligação da concessionária local', 'Cavalete acessível para leitura e manutenção', 'Proteção contra refluxo para a rede pública', 'Medição individualizada em condomínios'],
    normas: ['NBR 5626', 'NBR 8160', 'Padrão da concessionária', 'NBR 15575-6'],
    produtos: ['suportes', 'registros-latao', 'tubos-pvc', 'conexoes-pvc', 'valvulas', 'mat-reservatorios', 'mat-pressurizadores'],
    svg: `<path class="p" d="M10 150H120"/><text x="60" y="166">Rede pública</text>
      <path class="p" d="M90 150V110H150V80H190V110H230V33H256"/>
      <rect class="b dash" x="140" y="56" width="60" height="68" rx="4"/>
      <circle class="b" cx="170" cy="80" r="9"/><text x="170" y="50">Hidrômetro</text><text x="170" y="138">Cavalete</text>
      <rect class="b" x="256" y="18" width="60" height="30" rx="4"/><text x="286" y="37">Reservatório</text>
      <text x="118" y="102">Ramal</text><text class="s" x="238" y="90">Alimentador</text>` },

  { id: 'sis-sanitarias', name: 'Instalações sanitárias', color: '#c48aff',
    desc: 'O sistema predial de esgoto sanitário coleta os efluentes de bacias, pias, ralos e chuveiros e os conduz por gravidade até a rede pública ou o sistema de tratamento local. A ventilação protege os fechos hídricos (sifões), impedindo que gases do esgoto voltem aos ambientes.',
    componentes: ['Ramais de descarga e de esgoto', 'Tubos de queda', 'Caixas sifonadas, ralos e caixas de gordura', 'Ventilação primária e secundária', 'Caixas de inspeção e subcoletores'],
    cuidados: ['Declividade mínima: 2% para diâmetros até 75 mm e 1% a partir de 100 mm', 'Ventilação adequada para não romper o fecho hídrico', 'Separação entre esgoto sanitário e águas pluviais', 'Acesso para inspeção e desobstrução', 'Em edificações habitacionais, atender à NBR 15575-6: estanqueidade, separação da água não potável, temperatura segura da água quente, ruído e vida útil de projeto mínima de 20 anos'],
    normas: ['NBR 8160', 'NBR 10844', 'NBR 17076', 'NBR 15575-6'],
    produtos: ['tubos-pvc', 'conexoes-pvc', 'vedantes', 'suportes', 'mat-ralos', 'mat-smu'],
    svg: `<path class="p thin" d="M200 14V2"/><text class="s" x="208" y="12">Ventilação</text>
      <path class="pe" d="M200 14V140H270M294 140H310M120 56L200 64M120 106L200 114"/>
      <rect class="b" x="96" y="46" width="24" height="18" rx="6"/><rect class="b" x="96" y="96" width="24" height="18" rx="6"/>
      <text x="108" y="80">Bacia</text><text x="160" y="50">Ramal de esgoto</text>
      <rect class="b" x="270" y="130" width="24" height="20" rx="3"/><text class="e" x="316" y="164">Caixa de inspeção</text>
      <text class="s" x="208" y="88">Tubo de queda</text>` },

  { id: 'sis-pluviais', name: 'Águas pluviais e aproveitamento de chuva', color: '#4aa3df',
    desc: 'Calhas e condutores verticais e horizontais levam a água da chuva das coberturas até a rede pública de drenagem ou até um reservatório. No aproveitamento, a água passa por um filtro e pelo descarte da primeira chuva e é guardada em cisterna, para usos não potáveis como descargas, rega e lavagem de pisos.',
    componentes: ['Calhas e rufos', 'Condutores verticais e horizontais, em geral de PVC', 'Ralos e grelhas com proteção contra folhas', 'Filtro e dispositivo de descarte da primeira chuva', 'Cisterna, bomba e reservatório superior exclusivo para a água de reúso', 'Extravasor e caixas de inspeção'],
    cuidados: ['Calhas e condutores dimensionados pela intensidade de chuva do local', 'Águas pluviais nunca ligadas à rede de esgoto', 'Rede de água de chuva separada e identificada, sem ligação com a rede potável', 'Torneiras de uso restrito, com aviso de água não potável', 'Limpeza periódica de calhas, filtros e cisterna'],
    normas: ['NBR 10844', 'NBR 15527', 'NBR 5626', 'NBR 15575-6'],
    produtos: ['tubos-pvc', 'conexoes-pvc', 'filtros', 'mat-filtros-entrada', 'bombas', 'suportes', 'mat-ralos', 'mat-reservatorios'],
    svg: `<g class="drip"><circle cx="40" cy="10" r="2"/><circle cx="70" cy="6" r="2"/><circle cx="100" cy="12" r="2"/><circle cx="125" cy="8" r="2"/></g>
      <path class="b" d="M20 60L80 24L140 60Z"/><rect class="b" x="30" y="60" width="100" height="68"/>
      <path class="b dash" d="M8 128H312"/>
      <path class="p" d="M140 60H152V128H176M202 128H222"/><text x="152" y="52">Calha</text><text class="s" x="158" y="96">Condutor</text>
      <rect class="b" x="176" y="118" width="26" height="20" rx="3"/><text x="189" y="112">Filtro</text>
      <path class="pe" d="M189 138V156"/><text x="160" y="166">Descarte</text>
      <rect class="b" x="222" y="120" width="56" height="36" rx="3"/><text x="250" y="142">Cisterna</text>
      <circle class="b" cx="294" cy="110" r="8"/>
      <path class="p2" d="M278 130H294V118M294 102V40H260"/>
      <rect class="b" x="226" y="26" width="34" height="24" rx="3"/><text x="243" y="18">Reúso</text>` },
  // ----- Áreas acrescentadas em 24/10/2026 (revisão do menu Sistemas) -----
  { id: 'sis-agua-gelada', name: 'Climatização por água gelada', color: '#4fc3f7',
    desc: 'Em shoppings, hospitais, prédios comerciais e data centers, um chiller resfria a água, que circula por bombas até os fan-coils e climatizadores dos ambientes. A água volta mais quente ao chiller, e o calor retirado é rejeitado por uma torre de resfriamento (condensação a água) ou pelo ar.',
    componentes: ['Chiller resfriado a água ou a ar', 'Bombas de água gelada (primárias e secundárias) e de condensação', 'Fan-coils e climatizadores', 'Torre de resfriamento', 'Vaso de expansão, reposição e purgadores de ar', 'Válvulas de balanceamento e de controle (2 ou 3 vias)', 'Isolamento térmico com barreira de vapor'],
    cuidados: ['Isolamento com barreira de vapor em toda a rede fria, para não condensar', 'Tratamento químico da água da torre contra incrustação, corrosão e Legionella', 'Balanceamento hidráulico dos circuitos', 'Juntas antivibração nas bombas e no chiller', 'Filtros e purga de ar nos pontos altos'],
    normas: ['NBR 16401', 'NBR 13971'],
    produtos: ['mat-bombas', 'mat-borboleta', 'mat-ranhurado', 'mat-isolamento', 'mat-vasos-expansao', 'mat-juntas-expansao', 'mat-aco', 'mat-filtros'],
    svg: `<rect class="b" x="14" y="92" width="70" height="44" rx="4"/><text x="49" y="118">Chiller</text>
      <rect class="b" x="18" y="18" width="62" height="34" rx="4"/><text x="49" y="39">Torre</text>
      <path class="p2" d="M60 52V92M38 92V52"/>
      <circle class="b" cx="120" cy="114" r="10"/><text x="120" y="146">Bomba</text>
      <path class="p" d="M84 114H110M130 114H290V40"/>
      <path class="p thin" d="M84 126H300V40"/>
      <rect class="b" x="180" y="30" width="44" height="26" rx="3"/><text x="202" y="47">Fan-coil</text>
      <rect class="b" x="256" y="30" width="44" height="26" rx="3"/><text x="278" y="47">Fan-coil</text>
      <path class="p" d="M202 56V114M278 56V114"/><text class="s" x="150" y="104">Água gelada 7 °C</text>` },
  { id: 'sis-split-vrf', name: 'Ar-condicionado split e VRF', color: '#26c6da',
    desc: 'No split, a unidade externa (condensadora, com o compressor) se liga à unidade interna (evaporadora) por duas linhas de cobre de fluido refrigerante: a de líquido, mais fina, e a de sucção, mais grossa. No VRF (ou VRV), uma condensadora com compressor de rotação variável atende muitas evaporadoras pela mesma rede, com derivações (refnets) e controle individual por ambiente. Toda evaporadora gera água de condensação, que precisa de um dreno com caimento até um ponto de descarte adequado.',
    componentes: ['Unidade condensadora (externa) e evaporadoras (internas): hi-wall, cassete, piso-teto ou dutada', 'Linha de líquido e linha de sucção em tubo de cobre, com conexões soldadas ou flangeadas', 'Derivações (refnets) e coletores de distribuição no VRF', 'Isolamento térmico elastomérico em cada linha', 'Dreno de condensado em tubo de PVC, com sifão, e bomba de dreno quando não há caimento', 'Suportes, abraçadeiras e eletrocalhas ou canaletas para as linhas', 'Cabos de alimentação elétrica e de comunicação entre as unidades', 'Infraestrutura deixada na obra: linhas, dreno e ponto elétrico de espera'],
    cuidados: ['Brasagem com passagem de nitrogênio e flanges feitos com ferramenta própria, para não contaminar o circuito', 'Teste de estanqueidade com nitrogênio e vácuo antes de liberar ou completar o refrigerante, conforme a NBR 16655-2 e o fabricante', 'Respeitar o comprimento máximo das linhas e o desnível entre as unidades indicados pelo fabricante; acima do comprimento padrão, completar a carga de refrigerante', 'Isolar as duas linhas separadamente, sem emendas abertas, para não condensar nem perder rendimento', 'Dreno com caimento contínuo, sifão e descarte em ponto adequado, sem ligação direta ao esgoto sem fecho hídrico', 'Prever pontos de espera de linhas, dreno e elétrica antes do acabamento, e acesso para manutenção das unidades'],
    normas: ['NBR 16655-1', 'NBR 16655-2', 'NBR 16401', 'NBR 13206', 'ASHRAE 15'],
    produtos: ['mat-cobre', 'mat-conexoes-cobre', 'mat-isolamento', 'mat-pvc', 'mat-conexoes-pvc', 'mat-suportes', 'mat-ferramentas'],
    svg: `<rect class="b" x="12" y="96" width="74" height="50" rx="4"/><circle class="b" cx="49" cy="121" r="13"/><text x="49" y="160">Condensadora</text>
      <path class="p" d="M86 108H150V34H190M150 70H190"/>
      <path class="p thin" d="M86 124H162V46H190M162 82H190"/>
      <circle class="b" cx="150" cy="70" r="5"/><text class="s" x="132" y="24">Refnet</text>
      <rect class="b" x="190" y="24" width="96" height="28" rx="6"/><text x="238" y="42">Evaporadora</text>
      <rect class="b" x="190" y="62" width="96" height="28" rx="6"/><text x="238" y="80">Evaporadora</text>
      <path class="pe" d="M294 40V130H304M294 78H300"/><text class="s" x="268" y="146">Dreno com caimento</text>
      <text class="s" x="118" y="100">Sucção</text><text class="s" x="118" y="140">Líquido</text>` },
  { id: 'sis-piscinas', name: 'Piscinas, spas e áreas aquáticas', color: '#29b6f6',
    desc: 'A motobomba aspira a água pelo ralo de fundo, pelos skimmers e pela tomada de aspiração, passa por um pré-filtro e pelo filtro (areia ou cartucho), pelo aquecimento e pela dosagem de cloro, e devolve a água pelos retornos. O conjunto fica numa casa de máquinas próxima.',
    componentes: ['Ralos de fundo com grelha anti-aprisionamento', 'Skimmers e tomada de aspiração', 'Motobomba com pré-filtro', 'Filtro de areia ou de cartucho com válvula seletora', 'Aquecimento solar, bomba de calor ou trocador', 'Dosagem ou geração de cloro', 'Dispositivos de retorno'],
    cuidados: ['Proteção contra sucção: grelhas anti-aprisionamento e mais de uma tomada por bomba', 'Recirculação dimensionada pelo volume e pelo uso da piscina', 'Bomba abaixo do nível da água ou autoescorvante', 'Equipotencialização e proteção elétrica da casa de máquinas', 'Controle diário de pH e cloro'],
    normas: ['NBR 10339', 'NBR 5410'],
    produtos: ['mat-bombas', 'mat-filtros', 'mat-pvc', 'mat-conexoes-pvc', 'mat-esfera-monobloco', 'mat-esfera-tripartida', 'mat-retencao', 'mat-solar'],
    svg: `<path class="b" d="M10 40H170V120Q170 130 160 130H20Q10 130 10 120Z"/><path class="b dash" d="M18 58H162"/><text x="90" y="96">Piscina</text>
      <rect class="b" x="80" y="124" width="20" height="8" rx="2"/><text x="90" y="150">Ralo de fundo</text>
      <path class="p" d="M90 132V140H196V110"/><circle class="b" cx="196" cy="100" r="10"/><text x="196" y="80">Bomba</text>
      <path class="p" d="M206 100H226"/><rect class="b" x="226" y="78" width="32" height="44" rx="12"/><text x="242" y="140">Filtro</text>
      <path class="p2" d="M258 100H300V24H40V44"/><rect class="b" x="268" y="32" width="28" height="22" rx="3"/><text x="282" y="70">Aquec.</text><text class="s" x="120" y="18">Retorno</text>` },
  { id: 'sis-reuso', name: 'Reúso de água e águas cinzas', color: '#66bb6a',
    desc: 'As águas cinzas de chuveiros, lavatórios e máquinas de lavar seguem por rede separada até o tratamento (filtração, tratamento biológico ou físico-químico e desinfecção) e voltam para descargas, rega e lavagem de pisos. Água de chuva e a condensada do ar-condicionado podem se somar ao sistema.',
    componentes: ['Rede de coleta separada das águas cinzas', 'Gradeamento e tanque de equalização', 'Tratamento: filtro, reator biológico ou membrana', 'Desinfecção (cloro ou UV)', 'Reservatório e bomba da água de reúso', 'Rede de distribuição identificada', 'Reposição de água potável com separação atmosférica'],
    cuidados: ['Rede não potável identificada e sem ligação com a rede potável', 'Qualidade monitorada conforme o uso previsto', 'Torneiras de uso restrito, com aviso', 'Reposição potável sempre com separação atmosférica', 'Manutenção do tratamento com registro'],
    normas: ['NBR 16783', 'NBR 17076', 'NBR 5626'],
    produtos: ['mat-pvc-esgoto', 'mat-filtros', 'mat-filtros-agua-industrial', 'mat-bombas', 'mat-reservatorios', 'mat-agua-chuva', 'mat-fossa'],
    svg: `<rect class="b" x="14" y="20" width="70" height="120"/><path class="b" d="M14 60H84M14 100H84"/><text x="49" y="44">Chuveiro</text><text x="49" y="84">Lavatório</text><text x="49" y="124">Descarga</text>
      <path class="pe" d="M84 50H110V140H140"/><rect class="b" x="140" y="120" width="56" height="34" rx="3"/><text x="168" y="141">Tratamento</text>
      <path class="p" d="M196 137H228"/><rect class="b" x="228" y="116" width="50" height="38" rx="3"/><text x="253" y="139">Reúso</text>
      <circle class="b" cx="296" cy="104" r="8"/><path class="p" d="M278 126H296V112M296 96V20H130V120H84"/><text x="210" y="14">Água de reúso</text>` },
  { id: 'sis-pocos', name: 'Poços tubulares e água subterrânea', color: '#8d6e63',
    chaves: ['poço semiartesiano', 'poço semi-artesiano', 'semiartesiano', 'poço artesiano', 'poço tubular', 'poço profundo', 'água subterrânea', 'aquífero', 'perfuração de poço', 'bomba de poço', 'bomba submersa', 'outorga', 'nível dinâmico'],
    desc: 'O poço tubular profundo capta água do aquífero por um furo revestido, com filtros na altura da camada que fornece água. Uma bomba submersa eleva a água até o reservatório. Exige outorga do órgão de recursos hídricos, proteção sanitária e análise da água antes do consumo.',
    componentes: ['Perfuração com revestimento de aço ou PVC geomecânico', 'Filtros e pré-filtro de cascalho', 'Laje e cimentação de proteção sanitária', 'Bomba submersa e tubo edutor', 'Painel de comando com proteção contra falta de água', 'Filtros para areia, ferro e manganês e desinfecção, conforme a análise da água', 'Hidrômetro, válvula de retenção e torneira de amostra', 'Clorador'],
    cuidados: ['Outorga e cadastro no órgão estadual antes de usar a água', 'Teste de vazão para dimensionar a bomba', 'Proteção sanitária contra contaminação pela superfície', 'Análise de potabilidade antes do consumo e periodicamente', 'Medição do nível e da vazão retirada'],
    normas: ['NBR 12212', 'NBR 12244', 'Portaria GM/MS 888/2021'],
    produtos: ['mat-bombas-poco', 'mat-bombas', 'mat-retencao', 'mat-hidrometros', 'mat-medidores', 'mat-aco', 'mat-pvc', 'mat-reservatorios', 'mat-cloradores', 'mat-filtros-entrada', 'mat-filtros-agua-industrial'],
    svg: `<path class="b dash" d="M8 44H312"/><text class="s" x="232" y="38">Superfície</text>
      <rect class="b" x="60" y="44" width="24" height="118"/><path class="b dash" d="M8 120H312"/><text class="s" x="100" y="138">Aquífero</text>
      <rect class="b" x="64" y="122" width="16" height="30" rx="3"/><text class="s" x="90" y="154">Bomba submersa</text>
      <path class="p" d="M72 122V30H200V60"/><rect class="b" x="40" y="34" width="64" height="10"/><text x="72" y="26">Laje</text>
      <rect class="b" x="186" y="60" width="70" height="44" rx="3"/><text x="221" y="86">Reservatório</text>
      <circle class="b" cx="140" cy="30" r="6"/><text x="140" y="16">Hidrômetro</text>` },
  { id: 'sis-elevatorias', name: 'Estações elevatórias de esgoto e drenagem', color: '#8a6d3b',
    desc: 'Quando o esgoto ou a água de drenagem fica abaixo da rede pública, um poço de sucção recebe o efluente e bombas, em geral submersíveis e com uma de reserva, o recalcam até uma caixa de quebra de pressão ou a rede por gravidade. É comum em subsolos de prédios e nas redes das cidades.',
    componentes: ['Poço de sucção com tampa e ventilação', 'Bombas submersíveis (operação e reserva)', 'Boias ou sensores de nível', 'Válvulas de retenção e de bloqueio no recalque', 'Linha de recalque e caixa de quebra de pressão', 'Painel com alternância das bombas e alarme'],
    cuidados: ['Bomba reserva com alternância automática', 'Alarme de nível alto', 'Gradeamento ou bomba trituradora para sólidos', 'Ventilação do poço para os gases', 'Válvula de retenção contra o retorno', 'Acesso para içar e manter as bombas'],
    normas: ['NBR 12208', 'NBR 8160'],
    produtos: ['mat-bombas', 'mat-retencao', 'mat-gaveta', 'mat-pvc-esgoto', 'mat-caixas-inspecao', 'mat-pe'],
    svg: `<path class="b dash" d="M8 50H312"/><text class="s" x="10" y="44">Térreo</text>
      <rect class="b" x="20" y="64" width="70" height="40"/><text x="55" y="88">Subsolo</text>
      <path class="pe" d="M90 96H130V110"/><rect class="b" x="120" y="106" width="70" height="56"/><text class="s" x="196" y="132">Poço de sucção</text>
      <rect class="b" x="134" y="134" width="16" height="22" rx="3"/><rect class="b" x="160" y="134" width="16" height="22" rx="3"/><text x="155" y="170">Bombas</text>
      <path class="pe" d="M142 134V30H240V50"/><rect class="b" x="226" y="50" width="28" height="18" rx="3"/><text x="240" y="84">Quebra de pressão</text>
      <path class="pe" d="M254 60H300"/><text x="290" y="76">Rede</text>` },
  { id: 'sis-efluentes', name: 'Tratamento de efluentes', color: '#7cb342',
    desc: 'Antes de chegar à rede pública ou a um rio, o esgoto sanitário e os efluentes industriais passam por tratamento preliminar (gradeamento, desarenação e separação de óleo), tratamento biológico (reator anaeróbio, lodo ativado ou filtro) e, quando a licença exige, por tratamento físico-químico e desinfecção.',
    componentes: ['Gradeamento e caixa de areia', 'Separador de água e óleo', 'Tanque de equalização', 'Reator anaeróbio, lodo ativado ou filtro biológico', 'Decantador e tratamento do lodo', 'Dosagem química (pH, coagulante, desinfetante)', 'Medição de vazão e ponto de amostragem'],
    cuidados: ['Atender aos padrões de lançamento da licença ambiental', 'Materiais resistentes aos produtos químicos: PP, PVC, PEAD ou inox', 'Destino licenciado para o lodo', 'Monitoramento periódico com laudo', 'Operação por equipe treinada'],
    normas: ['Resolução CONAMA 430', 'NBR 12209', 'NBR 17076'],
    produtos: ['mat-fossa', 'mat-separador', 'mat-bombas', 'mat-pe', 'mat-pvc', 'mat-medidores', 'mat-valvulas', 'mat-cloradores', 'mat-tanques-quimicos', 'mat-dosadoras'],
    svg: `<path class="pe" d="M8 90H30"/><rect class="b" x="30" y="72" width="44" height="36" rx="3"/><text x="52" y="64">Grade</text>
      <path class="pe" d="M74 90H92"/><rect class="b" x="92" y="72" width="50" height="36" rx="3"/><text x="117" y="64">Equalização</text>
      <path class="pe" d="M142 90H160"/><rect class="b" x="160" y="60" width="60" height="60" rx="3"/><text x="190" y="52">Reator</text>
      <path class="p" d="M220 90H238"/><path class="b" d="M238 70H286L274 120H250Z"/><text x="262" y="52">Decantador</text>
      <path class="p" d="M286 90H312"/><path class="pe" d="M262 120V150H190"/><text x="210" y="164">Lodo</text>` },
  { id: 'sis-piso-radiante', name: 'Aquecimento hidrônico e piso radiante', color: '#ef6c00',
    desc: 'Água quente de uma caldeira, bomba de calor ou sistema solar circula em circuito fechado por tubos embutidos no piso ou por radiadores e aquece os ambientes por radiação. Coletores distribuem a água em vários circuitos, cada um com sua regulagem.',
    componentes: ['Gerador de calor: caldeira, bomba de calor ou solar', 'Bomba de circulação', 'Coletor (manifold) com registros e medidores de vazão', 'Tubos PEX ou multicamada no contrapiso, sobre isolante', 'Vaso de expansão e válvula de segurança', 'Termostatos e válvula misturadora'],
    cuidados: ['Isolamento térmico sob os tubos', 'Teste de pressão antes de concretar o contrapiso', 'Temperatura da água limitada para o piso ficar confortável', 'Purga do ar do circuito', 'Balanceamento dos circuitos no coletor'],
    normas: ['EN 1264', 'ISO 21003', 'NBR 15939'],
    produtos: ['mat-pex', 'mat-multicamada', 'mat-caldeiras', 'mat-solar', 'mat-vasos-expansao', 'mat-seguranca', 'mat-bombas', 'mat-isolamento'],
    svg: `<rect class="b" x="14" y="40" width="50" height="60" rx="4"/><text x="39" y="74">Caldeira</text>
      <path class="p" d="M64 56H100"/><circle class="b" cx="110" cy="56" r="10"/><path class="p" d="M120 56H150"/>
      <rect class="b" x="150" y="40" width="20" height="60" rx="3"/><text x="160" y="32">Coletor</text>
      <path class="p" d="M170 50H300V64H186V78H300V92H170"/><path class="p2" d="M150 92H64"/>
      <path class="b dash" d="M178 104H306"/><text x="242" y="124">Piso radiante</text>` },
  { id: 'sis-agua-purificada', name: 'Água purificada e hemodiálise', color: '#26c6da',
    desc: 'Clínicas de hemodiálise, hospitais, laboratórios e indústria farmacêutica tratam a água potável por pré-filtração, abrandamento, carvão ativado e osmose reversa, e a distribuem em circuito fechado (loop) sem trechos mortos, com desinfecção periódica e monitoramento contínuo da qualidade.',
    componentes: ['Pré-filtros, abrandador e filtro de carvão ativado', 'Osmose reversa (uma ou duas passagens)', 'Reservatório de água tratada', 'Loop de distribuição com retorno', 'Desinfecção química, térmica ou por UV', 'Tubulação sanitária (PVC-U, PVDF, PEX ou inox)', 'Medição de condutividade'],
    cuidados: ['Loop sem trechos mortos e com velocidade mínima', 'Desinfecção e análises microbiológicas periódicas', 'Monitoramento de condutividade e endotoxinas', 'Materiais que não liberam contaminantes na água', 'Registros de operação para a vigilância sanitária'],
    normas: ['RDC Anvisa 11/2014', 'ISO 23500'],
    produtos: ['mat-filtros', 'mat-filtros-agua-industrial', 'mat-inox', 'mat-conexoes-inox', 'mat-pvc', 'mat-bombas', 'mat-medidores'],
    svg: `<path class="p" d="M8 60H30"/><rect class="b" x="30" y="44" width="24" height="34" rx="8"/><rect class="b" x="60" y="44" width="24" height="34" rx="8"/><text x="57" y="36">Pré-tratamento</text>
      <path class="p" d="M84 60H104"/><rect class="b" x="104" y="48" width="70" height="24" rx="12"/><text x="139" y="40">Osmose reversa</text>
      <path class="p" d="M174 60H196"/><rect class="b" x="196" y="40" width="40" height="44" rx="4"/><text x="216" y="100">Tanque</text>
      <path class="p" d="M236 70H300V140H140V110"/><path class="p2" d="M140 110V96"/><text x="220" y="156">Loop sem trecho morto</text>
      <rect class="b" x="120" y="110" width="40" height="18" rx="3"/><text x="140" y="123">Uso</text>` },
  { id: 'sis-polpas', name: 'Mineração e transporte de polpas', color: '#a1887f',
    desc: 'Na mineração, o minério moído misturado com água (polpa) e os rejeitos são bombeados por longas distâncias. A abrasão define os materiais: bombas de polpa com peças de desgaste, tubos de PEAD ou de aço com revestimento de borracha ou poliuretano, e válvulas próprias para sólidos.',
    componentes: ['Bombas de polpa com revestimento antidesgaste', 'Tubos de PEAD, aço revestido de borracha ou poliuretano', 'Válvulas de mangote (pinch) e de faca', 'Curvas de raio longo e peças de desgaste', 'Hidrociclones e espessadores', 'Sistemas de drenagem e lavagem da linha'],
    cuidados: ['Velocidade acima da de deposição dos sólidos, mas sem exagero (desgaste)', 'Girar periodicamente os tubos de PEAD para distribuir o desgaste', 'Curvas de raio longo', 'Drenar ou lavar a linha nas paradas', 'Medir a espessura nas regiões críticas'],
    normas: ['ISO 4427', 'ASME B31.4'],
    produtos: ['mat-bombas', 'mat-pe', 'mat-aco', 'mat-conexoes-pe', 'mat-valvulas', 'mat-flanges'],
    svg: `<rect class="b" x="14" y="40" width="54" height="50" rx="4"/><text x="41" y="68">Moinho</text>
      <path class="pe" d="M68 80H96"/><circle class="b" cx="108" cy="80" r="12"/><text x="108" y="110">Bomba de polpa</text>
      <path class="pe" d="M120 80H190Q206 80 206 64V44H300"/><text x="250" y="36">Linha de PEAD</text>
      <path class="b" d="M280 54L300 54L296 110L284 110Z"/><text x="290" y="126">Ciclone</text>` },
];

// Fotos de instalações reais (Wikimedia Commons, licenças livres; manter os créditos).
// Grupos por área, para a apresentação da seção (página inicial e /sistemas).
// Sistema novo: incluir o id num grupo; o que ficar fora aparece em "Outras áreas".
// quebra: ids depois dos quais o próximo item começa numa linha nova.
const SYSTEM_GROUPS = [
  { id: 'predial', nome: 'Predial', resumo: 'Edifícios residenciais, comerciais e públicos', cor: '#1fb6c9', icone: 'predio', quebra: ['sis-agua'],
    ids: ['sis-agua', 'sis-agua-quente', 'sis-filtracao', 'sis-solar', 'sis-gas', 'sis-sanitarias', 'sis-pluviais', 'sis-ramais', 'sis-reuso', 'sis-piscinas', 'sis-piso-radiante'] },
  { id: 'industrial', nome: 'Industrial e processos', resumo: 'Utilidades e linhas de processo nas fábricas', cor: '#d9822b', icone: 'fabrica',
    ids: ['sis-processos-quimicos', 'sis-filtracao', 'sis-vapor', 'sis-oleo-termico', 'sis-agua-resfriamento', 'sis-ar', 'sis-gases-industriais', 'sis-oleohidraulica', 'sis-transporte-pneumatico', 'sis-processos-sanitarios', 'sis-industrial', 'sis-combustiveis', 'sis-polpas'] },
  { id: 'seguranca', nome: 'Segurança e saúde', resumo: 'Proteção contra incêndio e hospitais', cor: '#e5534b', icone: 'escudo',
    ids: ['sis-incendio', 'sis-gases-medicinais', 'sis-agua-purificada'] },
  { id: 'clima', nome: 'Climatização e refrigeração', resumo: 'Ar-condicionado, água gelada e frio', cor: '#4fc3f7', icone: 'floco',
    ids: ['sis-agua-gelada', 'sis-split-vrf', 'sis-refrigeracao'] },
  { id: 'saneamento', nome: 'Saneamento e infraestrutura', resumo: 'Água, esgoto e drenagem nas cidades e no campo', cor: '#2d7fd3', icone: 'gota',
    ids: ['sis-saneamento', 'sis-adutoras', 'sis-elevatorias', 'sis-efluentes', 'sis-pocos', 'sis-irrigacao'] },
];

const SYSTEM_PHOTOS = {
  'sis-processos-quimicos': [
    { src: 'img/materiais/mat-industriais-termoplasticos-gf-pvc.webp', alt: 'Conjunto de tubos, conexões e válvulas de PVC cinza para instalações industriais', legenda: 'Tubos, conexões e válvulas de PVC industrial', autor: 'GF Piping Systems', licenca: 'Divulgação', licUrl: 'https://www.gfps.com/en-us/products-solutions/systems/pvc-u.html', fonte: 'https://www.gfps.com/en-us/products-solutions/systems/pvc-u.html', fab: true },
    { src: 'img/materiais/mat-tanques-quimicos-fluidfeeder-fab.webp', alt: 'Dois tanques verticais cinza de polipropileno soldado, com tampa e respiro', legenda: 'Tanques de polipropileno para produtos químicos', autor: 'Fluid Feeder', licenca: 'Divulgação', licUrl: 'https://www.fluidfeeder.com.br/produtos/tanque-de-polipropileno/', fonte: 'https://www.fluidfeeder.com.br/produtos/tanque-de-polipropileno/', fab: true },
    { src: 'img/materiais/mat-emergencia-1.webp', alt: 'Lava-olhos de emergência de parede, com dois esguichos protegidos por tampas', legenda: 'Lava-olhos de emergência', autor: 'Robert Cudmore', licenca: 'CC BY-SA 2.0', licUrl: 'https://creativecommons.org/licenses/by-sa/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:Eye_Wash_Station.jpg' },
  ],
  'sis-oleo-termico': [
    { src: 'img/materiais/mat-isolamento-armacell-fab.webp', alt: 'Tubulações de uma central térmica isoladas com espuma elastomérica preta e acabamento de alumínio', legenda: 'Tubulações isoladas de uma central térmica', autor: 'Armacell', licenca: 'Divulgação', licUrl: 'https://www.armacell.com/en-GB/armaflex-overview', fonte: 'https://www.armacell.com/en-GB/armaflex-overview', fab: true },
  ],
  'sis-transporte-pneumatico': [
    { src: 'img/materiais/mat-sopradores-1-fab.webp', alt: 'Soprador Roots laranja com flanges de entrada e saída', legenda: 'Soprador tipo Roots', autor: 'Omel', licenca: 'Divulgação', licUrl: 'https://omel.com.br/sopradores-roots/', fonte: 'https://omel.com.br/sopradores-roots/', fab: true },
  ],
  // Áreas acrescentadas em 24/10/2026
  'sis-agua-gelada': [
    { src: 'img/sistemas/sis-agua-gelada-1.webp', alt: 'Central de água gelada com chillers e tubulações isoladas', legenda: 'Central de água gelada', autor: 'Mbrickn', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Chiller_Plant_Interior.jpg' },
    { src: 'img/sistemas/sis-agua-gelada-2.webp', alt: 'Chiller resfriado a água com bombas e tubulações de água gelada', legenda: 'Chiller resfriado a água', autor: 'Kgbo', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Chiller_in_a_large_commercial_building,_Brisbane.jpg' },
  ],
  'sis-piscinas': [
    { src: 'img/sistemas/sis-piscinas-1.webp', alt: 'Piscina externa com borda e área de deck', legenda: 'Piscina', autor: 'Caterpillar84', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Adamson_pool_2.jpg' },
  ],
  'sis-reuso': [
    { src: 'img/sistemas/sis-reuso-1.webp', alt: 'Estação compacta de tratamento de águas cinzas com tanques e painel', legenda: 'Estação de águas cinzas', autor: 'SuSanA Secretariat', licenca: 'CC BY 2.0', licUrl: 'https://creativecommons.org/licenses/by/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:Greywater_treatment_plant_(5729648031).jpg' },
    { src: 'img/sistemas/sis-reuso-2.webp', alt: 'Tratamento de águas cinzas em escala domiciliar, com tanques enterrados', legenda: 'Tratamento domiciliar de águas cinzas', autor: 'SuSanA Secretariat', licenca: 'CC BY 2.0', licUrl: 'https://creativecommons.org/licenses/by/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:Greywater_treatment_system_(4666056058).jpg' },
  ],
  'sis-pocos': [
    { src: 'img/sistemas/sis-pocos-1.webp', alt: 'Caminhão-sonda para perfuração de poços de água', legenda: 'Sonda de perfuração', autor: 'Mcfly05', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Water_well_drilling_rig.jpg' },
    { src: 'img/sistemas/sis-pocos-2.webp', alt: 'Bomba submersa para poço tubular com cabo elétrico', legenda: 'Bomba submersa', autor: 'Mar11', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Submersible_pump_0.75HP.jpg' },
  ],
  'sis-elevatorias': [
    { src: 'img/sistemas/sis-elevatorias-1.webp', alt: 'Edifício histórico de estação elevatória de esgoto com chaminé', legenda: 'Estação elevatória de esgoto', autor: 'Collywolly', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Sewage_Pumping_Station_271,_Carrington_Road,_Marrickville,_New_South_Wales.jpg' },
    { src: 'img/sistemas/sis-elevatorias-2.webp', alt: 'Inspeção do poço de sucção com grades de piso em estação de esgoto', legenda: 'Inspeção do poço de sucção', autor: 'U.S. Navy NAVFACEUR', licenca: 'Domínio público', licUrl: 'https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia', fonte: 'https://commons.wikimedia.org/wiki/File:PWD_Souda_Bay_Sewage_Treatment_Plant_(6207251).jpg' },
  ],
  'sis-efluentes': [
    { src: 'img/sistemas/sis-efluentes-1.webp', alt: 'Decantadores secundários de estação de tratamento de esgoto', legenda: 'Decantadores secundários', autor: 'PortlandAppraisalBlog', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Gresham_Wastewater_Treatment_Plant_secondary_clarifiers_2025.jpg' },
    { src: 'img/sistemas/sis-efluentes-2.webp', alt: 'Decantador circular com ponte raspadora em estação de tratamento', legenda: 'Decantador circular', autor: 'Czeva', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:%C4%8CBu,_wastewater_treatment_plant_05.jpg' },
  ],
  'sis-piso-radiante': [
    { src: 'img/sistemas/sis-piso-radiante-1.webp', alt: 'Tubos de piso radiante fixados sobre tela e isolamento antes do contrapiso', legenda: 'Tubos de piso radiante', autor: 'Viii23dawari', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Underfloor_heating_pipes_1.jpg' },
    { src: 'img/sistemas/sis-piso-radiante-2.webp', alt: 'Circuitos de piso radiante sobre isolante, prontos para o contrapiso', legenda: 'Circuitos de piso radiante', autor: 'Ralph Oesker', licenca: 'CC BY-SA 3.0', licUrl: 'https://creativecommons.org/licenses/by-sa/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Floorheating_pipes.jpg' },
  ],
  'sis-agua-purificada': [
    { src: 'img/sistemas/sis-agua-purificada-1.webp', alt: 'Sistema de osmose reversa em aço inox com bomba e tanque', legenda: 'Sistema de osmose reversa', autor: 'Mas mufti', licenca: 'CC BY-SA 3.0', licUrl: 'https://creativecommons.org/licenses/by-sa/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Reverse_Osmosis_System.jpg' },
    { src: 'img/sistemas/sis-agua-purificada-2.webp', alt: 'Bancada de membranas de osmose reversa em estação de água de reúso', legenda: 'Membranas de osmose reversa', autor: 'Z22', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Reverse_osmosis_system_at_Bedok_NEWater_Factory.jpg' },
  ],
  'sis-polpas': [
    { src: 'img/sistemas/sis-polpas-1.webp', alt: 'Tubulações de PEAD para rejeitos de mineração com juntas soldadas', legenda: 'Linhas de rejeito em PEAD', autor: 'James St. John', licenca: 'CC BY 2.0', licUrl: 'https://creativecommons.org/licenses/by/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:Waste_rock_slurry_pipelines_(Yankee_Doodle_Tailings_Pond,_Continental_Mine,_Butte,_Montana,_USA)_6.jpg' },
  ],
  'sis-pluviais': [
    { src: 'img/sistemas/sis-pluviais-1.webp', alt: 'Condutores verticais de águas pluviais', legenda: 'Condutores', autor: 'Stilfehler', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Downspouts.jpg' },
    { src: 'img/sistemas/sis-pluviais-2.webp', alt: 'Fachada com condutor de água de chuva descendo da calha', legenda: 'Calha e condutor', autor: 'Ivangiesen', licenca: 'CC0', licUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', fonte: 'https://commons.wikimedia.org/wiki/File:External_Gutter.jpg' },
    { src: 'img/sistemas/sis-pluviais-3.webp', alt: 'Reservatórios de aproveitamento de água de chuva', legenda: 'Reservatórios de chuva', autor: 'Meg Stewart', licenca: 'CC BY-SA 2.0', licUrl: 'https://creativecommons.org/licenses/by-sa/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:Rooftop_rainwater_harvesting.jpg' },
  ],
  'sis-oleohidraulica': [
    { src: 'img/sistemas/sis-oleohidraulica-1.webp', alt: 'Unidade hidráulica com cilindros de direção', legenda: 'Unidade hidráulica', autor: 'Spielvogel', licenca: 'CC0', licUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', fonte: 'https://commons.wikimedia.org/wiki/File:Hydraulic_power_unit._Hydraulisches_Lenkaggregat._Spielvogel.jpg' },
    { src: 'img/sistemas/sis-oleohidraulica-2.webp', alt: 'Conexões prensadas para mangueiras hidráulicas', legenda: 'Conexões de mangueira', autor: 'Jstapko', licenca: 'CC BY-SA 3.0', licUrl: 'https://creativecommons.org/licenses/by-sa/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Hydraulic_hose_fittings.JPG' },
    { src: 'img/sistemas/sis-oleohidraulica-3.webp', alt: 'Cilindro hidráulico de uma prensa dobradeira', legenda: 'Cilindro de prensa', autor: 'Márton Kiss-Albert', licenca: 'CC BY-SA 3.0', licUrl: 'https://creativecommons.org/licenses/by-sa/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Hydraulic_press_brake%27s_cylinder.jpg' },
  ],
  'sis-gases-medicinais': [
    { src: 'img/sistemas/sis-gases-medicinais-1.webp', alt: 'Tanque de oxigênio líquido medicinal em hospital', legenda: 'Central de oxigênio', autor: 'Tim Sheerman-Chase', licenca: 'CC BY 2.0', licUrl: 'https://creativecommons.org/licenses/by/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:Liquid_Medical_Oxygen_Storage_Tank.jpg' },
    { src: 'img/sistemas/sis-gases-medicinais-2.webp', alt: 'Tanque e vaporizadores de oxigênio de hospital', legenda: 'Vaporizadores', autor: 'Jidanni', licenca: 'CC0', licUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', fonte: 'https://commons.wikimedia.org/wiki/File:Frozen_hospital_oxygen_pipes_01.jpg' },
    { src: 'img/sistemas/sis-gases-medicinais-3.webp', alt: 'Caminhão abastecendo o tanque de oxigênio líquido de um hospital', legenda: 'Abastecimento', autor: 'Walter Baxter', licenca: 'CC BY-SA 2.0', licUrl: 'https://creativecommons.org/licenses/by-sa/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:A_liquid_oxygen_delivery_at_the_Borders_General_Hospital_-_geograph.org.uk_-_868864.jpg' },
  ],
  'sis-solar': [
    { src: 'img/sistemas/sis-solar-1.webp', alt: 'Aquecedor solar de tubos a vácuo com reservatório na cobertura', legenda: 'Aquecedor compacto', autor: 'రవిచంద్ర', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Solar_water_heater_installed_on_rooftop.jpg' },
    { src: 'img/sistemas/sis-solar-2.webp', alt: 'Bateria de coletores de tubos a vácuo em cobertura', legenda: 'Coletores a vácuo', autor: 'Greensolarvacuum', licenca: 'CC BY-SA 3.0', licUrl: 'https://creativecommons.org/licenses/by-sa/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Solar_vacuum_tube_collectors_Thessaloniki.jpg' },
    { src: 'img/sistemas/sis-solar-3.webp', alt: 'Ligações hidráulicas de um coletor solar no telhado', legenda: 'Ligações do coletor', autor: 'Barelyhere', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Thermal_Solar_Panel_fittings.JPG' },
  ],
  'sis-processos-sanitarios': [
    { src: 'img/sistemas/sis-processos-sanitarios-1.webp', alt: 'Tubulações de aço inoxidável em indústria de bebidas', legenda: 'Tubulação inox', autor: 'Matteo Bagnoli', licenca: 'CC BY 2.0', licUrl: 'https://creativecommons.org/licenses/by/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:Pipelines3.jpg' },
    { src: 'img/sistemas/sis-processos-sanitarios-2.webp', alt: 'Tanques de fermentação em inox numa cervejaria', legenda: 'Tanques de processo', autor: 'Stephen Craven', licenca: 'CC BY-SA 2.0', licUrl: 'https://creativecommons.org/licenses/by-sa/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:Leeds_Brewery-_new_fermentation_tanks_(geograph_5621751).jpg' },
    { src: 'img/sistemas/sis-processos-sanitarios-3.webp', alt: 'Linha de envase com tubulação inox numa cervejaria', legenda: 'Linha de envase', autor: 'Jan Polák', licenca: 'CC BY-SA 3.0', licUrl: 'https://creativecommons.org/licenses/by-sa/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Humpolec,_pivovar_Bernard_(53).jpg' },
  ],
  'sis-gases-industriais': [
    { src: 'img/sistemas/sis-gases-industriais-1.webp', alt: 'Tanque de nitrogênio líquido com vaporizador', legenda: 'Tanque criogênico', autor: 'Toby Hudson', licenca: 'CC BY-SA 3.0', licUrl: 'https://creativecommons.org/licenses/by-sa/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Liquid_Nitrogen_Tank.JPG' },
    { src: 'img/sistemas/sis-gases-industriais-2.webp', alt: 'Cilindros de gases para soldagem', legenda: 'Cilindros', autor: 'Cjp24', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Gas_cylinders_used_in_arc_welding.jpg' },
    { src: 'img/sistemas/sis-gases-industriais-3.webp', alt: 'Bomba de vácuo de laboratório', legenda: 'Bomba de vácuo', autor: 'Cirosantilli2', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:KNF_Laboport_series_laboratory_vacuum_pump.jpg' },
  ],
  'sis-adutoras': [
    { src: 'img/materiais/mat-ferro-1.webp', alt: 'Montagem de tubo de ferro fundido dúctil em vala', legenda: 'Assentamento de adutora', autor: 'Frankemann', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Ductile_cast_iron_pipes.JPG' },
    { src: 'img/produtos/valvulas-3.webp', alt: 'Válvulas gaveta instaladas em rede de água', legenda: 'Válvulas de bloqueio', autor: 'Cmineraolesana', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Cmo_subministrament.png' },
    { src: 'img/sistemas/sis-combustiveis-2.webp', alt: 'Feixe de dutos de transporte atravessando o campo', legenda: 'Linhas de transporte', autor: 'Kevin Trahar', licenca: 'CC BY-SA 2.0', licUrl: 'https://creativecommons.org/licenses/by-sa/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:BP_oil_pipes_-_geograph.org.uk_-_461650.jpg' },
  ],
  'sis-agua': [
    { src: 'img/materiais/mat-reservatorios-1.webp', alt: 'Caixa de água azul de polietileno com tampa', legenda: 'Reservatório de água', autor: 'Fortlev', licenca: 'Divulgação', licUrl: 'https://www.fortlev.com.br/produtos/reservatorios/caixa-dagua-de-polietileno-1000l/', fonte: 'https://www.fortlev.com.br/produtos/reservatorios/caixa-dagua-de-polietileno-1000l/', fab: true },
    { src: 'img/sistemas/sis-ramais-1.webp', alt: 'Hidrômetros individuais instalados em parede', legenda: 'Hidrômetros individuais', autor: 'Nizil Shah', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Water_meters_in_india.jpg' },
    { src: 'img/materiais/mat-pvc-1.webp', alt: 'Tubo marrom de PVC soldável com bolsa', legenda: 'Tubo de PVC soldável', autor: 'Tigre', licenca: 'Divulgação', licUrl: 'https://www.tigre.com.br/produtos/obras-e-reformas/agua-fria/tubos-e-conexoes-soldaveis', fonte: 'https://www.tigre.com.br/produtos/obras-e-reformas/agua-fria/tubos-e-conexoes-soldaveis', fab: true },
  ],
  'sis-agua-quente': [
    { src: 'img/sistemas/ia-central-agua-quente.webp', alt: 'Central de água quente com dois reservatórios azuis, bombas de recirculação e tubos de cobre, PPR e CPVC na parede', legenda: 'Central de água quente', autor: 'PipeSystem', ia: true },
    { src: 'img/sistemas/sis-agua-1.webp', alt: 'Tubulação de cobre de água quente instalada na parede', legenda: 'Rede de cobre', autor: 'Tony Webster', licenca: 'CC BY 2.0', licUrl: 'https://creativecommons.org/licenses/by/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:Water_Pipes_-_Water_Heater.jpg' },
    { src: 'img/sistemas/sis-agua-2.webp', alt: 'Aquecedor de água de acumulação com as ligações de entrada e saída', legenda: 'Aquecedor de acumulação', autor: 'Infrogmation of New Orleans', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Rheem_home_gas_water_heater_tank_-_top_of_tank.jpg' },
  ],
  'sis-gas': [
    { src: 'img/sistemas/sis-gas-1.webp', alt: 'Medidor de gás com regulador e tubulação na parede externa', legenda: 'Medidor com regulador', autor: 'RadRafe', licenca: 'Public domain', licUrl: 'https://commons.wikimedia.org/wiki/Commons:Licensing#Public_domain', fonte: 'https://commons.wikimedia.org/wiki/File:Gas_meter.JPG' },
    { src: 'img/sistemas/sis-gas-2.webp', alt: 'Conjunto de medidores de gás de um edifício residencial', legenda: 'Bateria de medidores', autor: 'Downtowngal', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Individual_gas_meters.jpg' },
    { src: 'img/sistemas/sis-gas-3.webp', alt: 'Regulador de pressão e medidor de gás instalados na fachada', legenda: 'Entrada de gás', autor: 'HomeSpot HQ', licenca: 'CC BY 2.0', licUrl: 'https://creativecommons.org/licenses/by/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:Gas_Meter_(8845661187).jpg' },
  ],
  'sis-incendio': [
    { src: 'img/sistemas/ia-casa-bombas-incendio.webp', alt: 'Casa de bombas de incêndio com duas bombas sobre base de concreto, tubulação vermelha e válvulas de bloqueio', legenda: 'Casa de bombas', autor: 'PipeSystem', ia: true },
    { src: 'img/sistemas/ia-sprinkler-vga.webp', alt: 'Sprinkler na rede vermelha e válvula de governo e alarme com manômetro e chave de fluxo', legenda: 'Sprinkler e válvula de governo e alarme', autor: 'PipeSystem', ia: true },
    { src: 'img/sistemas/ia-hidrante-abrigo.webp', alt: 'Abrigo vermelho de hidrante com mangueira aduchada, esguicho e válvula angular de latão', legenda: 'Hidrante em abrigo', autor: 'PipeSystem', ia: true },
  ],
  'sis-vapor': [
    { src: 'img/sistemas/sis-vapor-1.webp', alt: 'Caldeiras industriais com tubulações de vapor e gás', legenda: 'Casa de caldeiras', autor: 'Governo da Região de Tula', licenca: 'CC BY 4.0', licUrl: 'https://creativecommons.org/licenses/by/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Boiler_room_in_Tula_Oblast.jpg' },
    { src: 'img/sistemas/sis-vapor-2.webp', alt: 'Foto histórica de sala de caldeiras com tubulações de vapor', legenda: 'Usina a vapor', autor: 'Seattle Municipal Archives from Seattle, WA', licenca: 'CC BY 2.0', licUrl: 'https://creativecommons.org/licenses/by/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:Steam_plant_boiler_room,_1920_(25119396080).jpg' },
    { src: 'img/sistemas/sis-vapor-3.webp', alt: 'Frente de caldeira com portas da fornalha e tubulações', legenda: 'Fornalha da caldeira', autor: 'Kolforn', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:-2009-09-12_Boiler_room,_Lydia_Eva_Steam_Drifter,_South_Quay,_Great_Yarmouth.JPG' },
  ],
  'sis-ar': [
    { src: 'img/sistemas/ia-sala-compressores.webp', alt: 'Sala de compressores com dois compressores de parafuso, dois reservatórios azuis, secador e bateria de filtros na rede azul', legenda: 'Sala de compressores', autor: 'PipeSystem', ia: true },
    { src: 'img/sistemas/sis-ar-2.webp', alt: 'Compressores de ar de parafuso instalados lado a lado', legenda: 'Compressores de parafuso', autor: 'Elanggroup', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Elang_Compressors_Display.jpg' },
    { src: 'img/sistemas/sis-ar-3.webp', alt: 'Unidade compressora de ar de alta pressão com filtros', legenda: 'Unidade compressora', autor: 'Peter Southwood', licenca: 'CC BY-SA 3.0', licUrl: 'https://creativecommons.org/licenses/by-sa/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Small_stationary_Bauer_HP_compressor_installation_DSC09403.JPG' },
  ],
  'sis-irrigacao': [
    { src: 'img/sistemas/sis-irrigacao-1.webp', alt: 'Torre de pivô central de irrigação em campo preparado', legenda: 'Pivô central', autor: 'Killarnee', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Center-pivot_irrigation_system_-_2.jpg' },
    { src: 'img/sistemas/sis-irrigacao-2.webp', alt: 'Emissor de baixa pressão irrigando plantas junto ao solo', legenda: 'Emissor de baixa pressão', autor: 'Nelsonirrigation', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Center_Pivot_LEPA_Irrigation_Bubbler.jpg' },
    { src: 'img/sistemas/sis-irrigacao-3.webp', alt: 'Pivô central irrigando uma lavoura', legenda: 'Pivô em operação', autor: 'Ingeniero hidr.', licenca: 'CC BY-SA 3.0', licUrl: 'https://creativecommons.org/licenses/by-sa/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Grain_field_pivot_irrigation_2181.jpg' },
  ],
  'sis-saneamento': [
    { src: 'img/sistemas/sis-saneamento-1.webp', alt: 'Tubo corrugado de esgoto sendo assentado em vala', legenda: 'Assentamento de coletor', autor: 'Tomascastelazo', licenca: 'CC BY-SA 3.0', licUrl: 'https://creativecommons.org/licenses/by-sa/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Hdpe_pipe_installation.jpg' },
    { src: 'img/sistemas/sis-saneamento-2.webp', alt: 'Tubos de grande diâmetro de drenagem pluvial em obra', legenda: 'Galeria de drenagem', autor: 'Tomas Castelazo', licenca: 'CC BY-SA 3.0', licUrl: 'https://creativecommons.org/licenses/by-sa/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:114_inch_pipe_installation.jpg' },
    { src: 'img/sistemas/sis-saneamento-3.webp', alt: 'Caixa coletora de águas pluviais em instalação', legenda: 'Boca de lobo', autor: 'Anonimski', licenca: 'CC0', licUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', fonte: 'https://commons.wikimedia.org/wiki/File:Storm_drain_pipe_(crop).JPG' },
  ],
  'sis-refrigeracao': [
    { src: 'img/sistemas/sis-refrigeracao-1.webp', alt: 'Tubulações de grande diâmetro em central de energia e água gelada', legenda: 'Central de água gelada', autor: 'Steve Jurvetson from Los Altos, USA', licenca: 'CC BY 2.0', licUrl: 'https://creativecommons.org/licenses/by/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:Big_Pipes_at_Stanford%27s_New_Central_Energy_Facility_(37851013542).jpg' },
    { src: 'img/sistemas/sis-refrigeracao-2.webp', alt: 'Técnicos montando tubulação de refrigeração', legenda: 'Montagem da tubulação', autor: 'PEO ACWA', licenca: 'CC BY 2.0', licUrl: 'https://creativecommons.org/licenses/by/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:Pueblo_Chemical_Agent-Destruction_Pilot_Plant_Utility_Building_(5981860376).jpg' },
    { src: 'img/sistemas/sis-refrigeracao-3.webp', alt: 'Unidades condensadoras com linhas frigoríficas', legenda: 'Condensadoras', autor: 'Achim Hering', licenca: 'CC BY 3.0', licUrl: 'https://creativecommons.org/licenses/by/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Air_conditioner_armaflex_insulation.jpg' },
  ],
  'sis-combustiveis': [
    { src: 'img/sistemas/sis-combustiveis-1.webp', alt: 'Tanques de armazenamento de combustível com tubulações', legenda: 'Parque de tanques', autor: 'Carl Young', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Refinery_Tanks_1.jpg' },
    { src: 'img/sistemas/sis-combustiveis-2.webp', alt: 'Feixe de oleodutos atravessando o campo', legenda: 'Faixa de dutos', autor: 'Kevin Trahar', licenca: 'CC BY-SA 2.0', licUrl: 'https://creativecommons.org/licenses/by-sa/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:BP_oil_pipes_-_geograph.org.uk_-_461650.jpg' },
    { src: 'img/sistemas/sis-combustiveis-3.webp', alt: 'Tanques de combustível com escada de acesso e tubulação', legenda: 'Tanques e escadas', autor: 'Carl Young', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Refinery_Tanks_4.jpg' },
  ],
  'sis-industrial': [
    { src: 'img/sistemas/sis-industrial-1.webp', alt: 'Interior de estação de bombeamento com grandes tubulações', legenda: 'Estação de bombeamento', autor: 'Runner1928', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Chicago_Water_Tower_pumping_station_(water_works)_interior.jpg' },
    { src: 'img/sistemas/sis-industrial-2.webp', alt: 'Tubulações flangeadas de um sistema de bombeamento de drenagem', legenda: 'Linha de recalque', autor: 'MTA New York City Transit', licenca: 'CC BY 2.0', licUrl: 'https://creativecommons.org/licenses/by/2.0', fonte: 'https://commons.wikimedia.org/wiki/File:05._Pipe_Car_of_Pump_Train_(8149552600).jpg' },
    { src: 'img/sistemas/sis-industrial-3.webp', alt: 'Barrilete com bombas e válvulas em estufa agrícola', legenda: 'Barrilete de bombas', autor: 'sgood2001', licenca: 'CC BY-SA 3.0', licUrl: 'https://creativecommons.org/licenses/by-sa/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Georgia,_Abkhasia,_Gulripshi_-_%D0%A2%D0%B5%D0%BF%D0%BB%D0%B8%D1%87%D0%BD%D1%8B%D0%B9_%D0%BA%D0%BE%D0%BC%D0%BF%D0%BB%D0%B5%D0%BA%D1%81_%D0%B2_%D0%94%D1%80%D0%B0%D0%BD%D0%B4%D0%B0%D1%85_WMID5885099.jpg' },
  ],
  'sis-ramais': [
    { src: 'img/sistemas/sis-ramais-1.webp', alt: 'Hidrômetros individuais instalados em parede', legenda: 'Hidrômetros individuais', autor: 'Nizil Shah', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Water_meters_in_india.jpg' },
    { src: 'img/sistemas/sis-ramais-2.webp', alt: 'Hidrômetro com registros dentro da caixa de proteção', legenda: 'Caixa do hidrômetro', autor: 'TeWeBs', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Madeira_Water_Meter_3D.JPG' },
    { src: 'img/sistemas/sis-ramais-3.webp', alt: 'Escavação para instalação de caixa de hidrômetro na calçada', legenda: 'Ligação na calçada', autor: 'Thomas Booker (CoderThomasB)', licenca: 'CC0', licUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', fonte: 'https://commons.wikimedia.org/wiki/File:Uncovered_meter_box_in_Avonhead,_Christchurch_2022-10-27.jpg' },
  ],
  'sis-sanitarias': [
    { src: 'img/sistemas/sis-sanitarias-1.webp', alt: 'Tubulação de esgoto de ferro fundido com ventilação', legenda: 'Tubo de queda', autor: 'Achim Hering', licenca: 'CC BY 3.0', licUrl: 'https://creativecommons.org/licenses/by/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Cast_fe_and_cu_dwv_piping.jpg' },
    { src: 'img/sistemas/sis-sanitarias-2.webp', alt: 'Sifão e ligação de esgoto sob um lavatório', legenda: 'Sifão do lavatório', autor: 'HODmsl SVUR', licenca: 'CC BY-SA 4.0', licUrl: 'https://creativecommons.org/licenses/by-sa/4.0', fonte: 'https://commons.wikimedia.org/wiki/File:HK_public_toilet_bathing_hand_sink_drain_pipes_December_2019_SS2_03.jpg' },
    { src: 'img/sistemas/sis-sanitarias-3.webp', alt: 'Tubos de esgoto de ferro fundido com juntas de chumbo', legenda: 'Tubos de ferro fundido', autor: 'UuMUfQ', licenca: 'CC BY-SA 3.0', licUrl: 'https://creativecommons.org/licenses/by-sa/3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Gusseisen_Abwasserrohre_Bleidichtung_Rohrverstopfung.png' },
  ],
};
