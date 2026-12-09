// Folder de apresentação do portal (para patrocinadores e divulgação): /apresentacao
// Conta os números direto dos dados do site, monta o folder em HTML (estudos/apresentacao/folder.html),
// imprime o PDF com o Chrome sem janela (site/apresentacao/PipeSystem-apresentacao.pdf, até 5 páginas A4)
// e grava a página de download (site/apresentacao.html), fora do Google (noindex e fora do sitemap).
// Uso: node scripts/apresentacao.mjs   (depois: npm run build e publicar)
// Revisão a cada 20 dias pela tarefa agendada "pipesystem-folder-apresentacao".
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import { loadData } from './pages.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'site');
const D = loadData(src);
const trecho = (arq, ini, fim, nome) => {
  const s = readFileSync(join(src, arq), 'utf8'), i = s.indexOf(ini);
  return vm.runInNewContext(s.slice(i, s.indexOf(fim, i) + fim.length) + ';' + nome);
};
const json = f => JSON.parse(readFileSync(join(src, f), 'utf8'));

// ---------- números (mesma conta do script.js da página inicial) ----------
const CALCS = trecho('calcfichas.js', 'const CALCS', '\n];', 'CALCS');
const GUIAS = trecho('guias.js', 'const GUIAS', '\n];', 'GUIAS');
const VIDEOS = trecho('guias.js', 'const VIDEOS', '\n};', 'VIDEOS');
const logos = readFileSync(join(src, 'logos.js'), 'utf8');
const PAIS_FAB = vm.runInNewContext('(' + logos.match(/const PAIS_FAB = (\{.*?\});/)[1] + ')');
const N = {
  fichas: D.CATALOG.length,
  fabricantes: new Set(Object.values(D.MANUFACTURERS).flat().map(f => f[0].replace(/ \(.*/, ''))).size,
  paises: new Set(Object.values(PAIS_FAB)).size,
  sistemas: D.SYSTEMS.length,
  calculadoras: CALCS.length,
  areasCalc: new Set(CALCS.map(c => c[2])).size,
  guias: GUIAS.length,
  videos: Object.keys(VIDEOS).length,
  normas: new Set(D.NORM_GROUPS.flatMap(g => g.normas.map(n => n.code))).size,
  glossario: D.GLOSSARIO.length,
  comparativos: D.CMPS.length,
  bim: D.BIM_LIBS.length,
  ferramentas: D.WEB_TOOLS.length,
  noticias: json('noticias.json').itens.length,
  vagas: json('vagas.json').itens.length,
  cursos: json('cursos.json').itens.length,
};
const cat = c => D.CATALOG.filter(m => m.cat === c).length;
const hoje = new Date();
const DATA = hoje.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
const MES = hoje.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' });
const f = n => n.toLocaleString('pt-BR');

// Logomarca do site (a mesma do cabeçalho), com o texto na cor do fundo
const logo = (txt, sub = '#f2a03d') => `<svg viewBox="0 0 300 86" aria-label="PipeSystem"><path d="M26 6c9 12 16 21 16 30a16 16 0 0 1-32 0c0-9 7-18 16-30z" fill="#1fb6c9"/><path d="M16 38c4 3 8 3 10 0s6-3 10 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><text x="56" y="40" textLength="230" lengthAdjust="spacingAndGlyphs" font-family="Montserrat, 'Arial Black', sans-serif" font-weight="800" font-size="28" fill="${txt}">PIPESYSTEM</text><rect x="56" y="50" width="236" height="6" rx="3" fill="#1fb6c9"/><rect x="128" y="47" width="6" height="12" rx="1.5" fill="#0a2240" stroke="#7ee7f2" stroke-width="1.5"/><rect x="212" y="47" width="6" height="12" rx="1.5" fill="#0a2240" stroke="#7ee7f2" stroke-width="1.5"/><path d="M286 46l8 7-8 7" fill="none" stroke="#f2a03d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><text x="57" y="80" textLength="235" lengthAdjust="spacing" font-family="Montserrat, Arial, sans-serif" font-weight="500" font-size="14" fill="${sub}">conduzindo soluções</text></svg>`;

const fontes = pathToFileURL(join(src, 'fonts')).href;
const img = pathToFileURL(join(src, 'img')).href;
const rodape = (n) => `<footer class="rod"><span>PipeSystem · Apresentação do portal · atualizada em ${DATA}</span><span>${n} / 5</span></footer>`;

const secoes = [
  ['Produtos e fichas técnicas', `${f(N.fichas)} fichas de tubos (${cat('Tubos')}), conexões (${cat('Conexões')}), válvulas (${cat('Válvulas')}), acessórios (${cat('Acessórios')}), equipamentos (${cat('Equipamentos')}) e ferramentas (${cat('Ferramentas')}), com fotos, tipos, como escolher, normas e a lista de ${f(N.fabricantes)} fabricantes.`],
  ['Sistemas hidráulicos', `${N.sistemas} sistemas de aplicação (água fria e quente, esgoto, pluvial, incêndio, gás, industrial e mais), com esquema de funcionamento, normas e produtos envolvidos.`],
  ['Dimensionamento e calculadoras', `${N.calculadoras} calculadoras em ${N.areasCalc} áreas, baseadas nas normas NBR (5626, 8160, 10844, 15526, 13714 e outras), e o Dimensionamento Inteligente: descreva o prédio e receba a lista de materiais com quantidades, em corte e em 3D.`],
  ['Guias práticos', `${N.guias} guias passo a passo de instalação, teste e manutenção, ${N.comparativos} comparativos de materiais, ${N.videos} vídeos dos fabricantes, checklists de obra, patologias com solução e a tabela de resistência química.`],
  ['Normas, glossário e BIM/CAD', `${N.normas} normas técnicas resumidas (ABNT, NFPA, ASME e outras), ${N.glossario} termos no glossário e ${N.bim} bibliotecas BIM e CAD dos fabricantes.`],
  ['PipeSystem Pro', 'Aplicativo gratuito para celular: calculadoras, normas, tabelas, checklists, diário de obra, nível digital e preços SINAPI, até sem internet.'],
  ['E-book de formação', '“Hidráulica Predial na Prática”: 53 páginas, 12 módulos e 50 questões com gabarito para encanadores e técnicos. R$ 56,25 no PIX.'],
  ['Estatísticas e Radar', 'Painéis gratuitos com dados oficiais: importações de materiais hidráulicos, compras públicas federais (quem compra, quem vende e a que preço) e investimentos anunciados.'],
  ['Notícias, vagas e cursos', `${f(N.noticias)} notícias do setor selecionadas toda semana, ${N.vagas} vagas e ${N.cursos} cursos e eventos atualizados aos domingos, além do calendário de feiras.`],
  ['Cotações e fornecedores', 'Pedidos de cotação de materiais repassados aos fornecedores e guia de fornecedores por categoria de produto e por estado.'],
];

const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>PipeSystem — Apresentação do portal (${DATA})</title>
<style>
@font-face { font-family: Inter; src: url('${fontes}/inter-latin.woff2') format('woff2'); font-weight: 100 900; }
@font-face { font-family: Montserrat; src: url('${fontes}/montserrat-logo.woff2') format('woff2'); font-weight: 100 900; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --ink: #0b1220; --graphite: #3a4556; --muted: #5f6b7a; --line: #e4e7ec; --bg: #f6f7f9; --teal: #1fb6c9; --teal-d: #0e7f8f; --teal-l: #8ff0f8; --accent: #f2a03d; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: Inter, system-ui, sans-serif; color: var(--graphite); font-size: 10.5pt; line-height: 1.5; }
.pg { width: 210mm; height: 297mm; padding: 18mm 18mm 16mm; position: relative; overflow: hidden; page-break-after: always; background: #fff; }
.pg:last-child { page-break-after: auto; }
h1, h2, h3 { font-weight: 800; color: var(--ink); letter-spacing: -.03em; line-height: 1.08; }
h2 { font-size: 24pt; margin-bottom: 4mm; }
h3 { font-size: 11.5pt; letter-spacing: -.01em; margin-bottom: 1.2mm; }
.eyebrow { font-size: 7.5pt; letter-spacing: .18em; font-weight: 700; text-transform: uppercase; color: var(--teal-d); margin-bottom: 3mm; display: block; }
.lead { font-size: 12pt; color: var(--graphite); max-width: 160mm; margin-bottom: 7mm; }
b, strong { color: var(--ink); }
.rod { position: absolute; left: 18mm; right: 18mm; bottom: 9mm; display: flex; justify-content: space-between; font-size: 7.5pt; color: var(--muted); border-top: 1px solid var(--line); padding-top: 2.5mm; }
.barra { position: absolute; top: 0; left: 0; right: 0; height: 3mm; background: var(--teal); }
/* capa */
.capa { background: var(--ink); color: #c9d3df; padding: 22mm 20mm; }
.capa .logo svg { width: 92mm; }
.capa h1 { color: #fff; font-size: 38pt; margin: 30mm 0 7mm; max-width: 160mm; }
.capa h1 em { font-style: normal; color: var(--teal-l); }
.capa .sub { font-size: 13.5pt; max-width: 150mm; color: #c9d3df; }
.capa .nums { position: absolute; left: 20mm; right: 20mm; bottom: 42mm; display: grid; grid-template-columns: repeat(4, 1fr); gap: 5mm; }
.capa .nums div { border-top: 2px solid var(--teal); padding-top: 3mm; }
.capa .nums strong { display: block; color: #fff; font-size: 26pt; font-weight: 800; letter-spacing: -.03em; line-height: 1; }
.capa .nums span { font-size: 9pt; color: #aab6c4; }
.capa .pe { position: absolute; left: 20mm; right: 20mm; bottom: 16mm; display: flex; justify-content: space-between; align-items: flex-end; font-size: 9pt; color: #aab6c4; }
.capa .pe b { color: #fff; font-size: 13pt; }
/* grades */
.grid { display: grid; gap: 4mm; }
.g2 { grid-template-columns: 1fr 1fr; } .g3 { grid-template-columns: repeat(3, 1fr); } .g4 { grid-template-columns: repeat(4, 1fr); }
.card { background: var(--bg); border: 1px solid var(--line); border-radius: 3mm; padding: 4mm 4.5mm; }
.card p { font-size: 9.3pt; line-height: 1.45; }
.num { background: #fff; border: 1px solid var(--line); border-top: 2px solid var(--teal); border-radius: 2mm; padding: 3mm 3.5mm; }
.num strong { display: block; font-size: 19pt; font-weight: 800; letter-spacing: -.03em; line-height: 1.05; color: var(--ink); }
.num span { font-size: 8.3pt; color: var(--muted); line-height: 1.3; display: block; }
.tags { display: flex; flex-wrap: wrap; gap: 2mm; margin: 2mm 0 6mm; }
.tags span { font-size: 8.6pt; background: #e6f6f8; color: #0b5560; border-radius: 99px; padding: 1mm 3mm; }
ul.check { list-style: none; } ul.check li { padding-left: 6mm; position: relative; margin-bottom: 2.4mm; font-size: 10pt; }
ul.check li::before { content: ""; position: absolute; left: 0; top: 1.6mm; width: 2.6mm; height: 2.6mm; border-radius: 50%; background: var(--teal); }
.escuro { background: var(--ink); color: #c9d3df; border-radius: 3mm; padding: 6mm 7mm; }
.escuro h3 { color: #fff; } .escuro b { color: #fff; }
.plano { border: 1px solid var(--line); border-radius: 3mm; padding: 4mm 4.5mm; background: #fff; }
.plano .tit { margin-bottom: 1.5mm; }
.plano .tit small { display: block; margin-bottom: 1mm; font-size: 7pt; font-weight: 700; color: var(--teal-d); text-transform: uppercase; letter-spacing: .1em; }
.plano p { font-size: 9.2pt; line-height: 1.42; }
.plano.dest { border: 2px solid var(--teal); }
.sec { margin-top: 7mm; }
.pro { display: grid; grid-template-columns: 1fr 1.15fr; gap: 6mm; align-items: center; }
.pro img { width: 100%; border-radius: 3mm; border: 1px solid var(--line); }
.passos > div { border-top: 2px solid var(--teal); padding-top: 2.5mm; }
.passos b { display: block; font-size: 18pt; font-weight: 800; color: var(--teal-d); line-height: 1; margin-bottom: 1.5mm; }
.passos p { font-size: 9pt; line-height: 1.42; }
.contato { display: grid; grid-template-columns: 1fr auto; gap: 6mm; align-items: center; }
.contato .logo svg { width: 62mm; }
</style></head><body>

<section class="pg capa">
  <div class="logo">${logo('#fff')}</div>
  <h1>O portal brasileiro da <em>hidráulica</em> e da condução de fluidos</h1>
  <p class="sub">Informação técnica, ferramentas de cálculo, dados de mercado e negócios num só lugar, gratuito para quem projeta, instala, compra e vende tubos, conexões, válvulas e equipamentos.</p>
  <div class="nums">
    <div><strong>${f(N.fichas)}</strong><span>fichas técnicas de produtos</span></div>
    <div><strong>${f(N.fabricantes)}</strong><span>fabricantes citados</span></div>
    <div><strong>${N.calculadoras}</strong><span>calculadoras com normas NBR</span></div>
    <div><strong>${N.normas}</strong><span>normas técnicas resumidas</span></div>
  </div>
  <div class="pe"><div><b>www.pipesystem.com.br</b><br>Apresentação para parceiros e patrocinadores</div><div style="text-align:right">Atualizada em ${DATA}<br>PipeSystem Serviços de Consultoria Ltda.</div></div>
</section>

<section class="pg">
  <div class="barra"></div>
  <span class="eyebrow">O que é o portal</span>
  <h2>Tudo o que o profissional de hidráulica procura, sem precisar garimpar a internet</h2>
  <p class="lead">O PipeSystem reúne, num só endereço, o catálogo técnico de produtos, as normas, os cálculos de dimensionamento, os guias de instalação e os dados do mercado de tubulações. Nasceu em Joinville (SC) para resolver um problema simples: quem buscava “hidráulica” na internet recebia milhares de respostas sem filtro.</p>
  <span class="eyebrow">Para quem</span>
  <div class="tags">
    <span>Projetistas e escritórios de projeto</span><span>Construtoras e incorporadoras</span><span>Instaladoras e empreiteiras</span><span>Engenheiros e arquitetos</span><span>Encanadores e técnicos</span><span>Indústria e manutenção</span><span>Saneamento e irrigação</span><span>Compras e suprimentos</span><span>Órgãos públicos</span><span>Fabricantes, importadores e distribuidores</span><span>Revendas</span><span>Estudantes e professores</span>
  </div>
  <span class="eyebrow">O portal em números</span>
  <div class="grid g4">
    <div class="num"><strong>${f(N.fichas)}</strong><span>fichas técnicas de produtos</span></div>
    <div class="num"><strong>${f(N.fabricantes)}</strong><span>fabricantes nacionais e estrangeiros nas fichas</span></div>
    <div class="num"><strong>${N.sistemas}</strong><span>sistemas hidráulicos explicados</span></div>
    <div class="num"><strong>${N.calculadoras}</strong><span>calculadoras de dimensionamento</span></div>
    <div class="num"><strong>${N.guias}</strong><span>guias práticos passo a passo</span></div>
    <div class="num"><strong>${N.normas}</strong><span>normas técnicas resumidas</span></div>
    <div class="num"><strong>${N.comparativos}</strong><span>comparativos de materiais</span></div>
    <div class="num"><strong>${N.glossario}</strong><span>termos no glossário técnico</span></div>
    <div class="num"><strong>${N.bim}</strong><span>bibliotecas BIM e CAD</span></div>
    <div class="num"><strong>${N.videos}</strong><span>vídeos dos fabricantes</span></div>
    <div class="num"><strong>${f(N.noticias)}</strong><span>notícias do setor publicadas</span></div>
    <div class="num"><strong>${N.vagas + N.cursos}</strong><span>vagas, cursos e eventos divulgados</span></div>
  </div>
  <p style="font-size:8pt;color:var(--muted);margin-top:4mm">Números contados no conteúdo publicado em ${DATA}. O portal é atualizado toda semana.</p>
  <div class="escuro sec">
    <span class="eyebrow" style="color:var(--teal-l)">Nossa missão</span>
    <p style="font-size:12.5pt;color:#fff;line-height:1.45">Ser o primeiro portal de negócios e de soluções técnicas para a hidráulica e a condução de fluidos na América Latina: uma fonte rápida e confiável para profissionais, empresas e estudantes comprometidos com qualidade e produtividade.</p>
  </div>
  ${rodape(2)}
</section>

<section class="pg">
  <div class="barra"></div>
  <span class="eyebrow">Seções do portal</span>
  <h2>Do catálogo à obra: uma ferramenta para cada etapa do trabalho</h2>
  <div class="grid g2" style="margin-top:5mm">
    ${secoes.map(([t, d]) => `<div class="card"><h3>${t}</h3><p>${d}</p></div>`).join('\n    ')}
  </div>
  ${rodape(3)}
</section>

<section class="pg">
  <div class="barra"></div>
  <span class="eyebrow">Diferenciais</span>
  <h2>Por que o PipeSystem é o lugar certo para a sua marca</h2>
  <div class="grid g2" style="margin-top:4mm">
    <div class="card"><h3>Público técnico e qualificado</h3><p>Quem chega ao portal está projetando, especificando, instalando ou comprando. Não é audiência genérica: é o profissional na hora da decisão.</p></div>
    <div class="card"><h3>Sua marca no momento da escolha</h3><p>O banner aparece dentro da ficha técnica, logo antes da lista de fabricantes: o ponto em que o comprador está escolhendo de quem comprar.</p></div>
    <div class="card"><h3>Conteúdo independente e confiável</h3><p>Fichas com normas citadas e revisão técnica. Anúncio sempre com o rótulo “Patrocinado”, sem mudar o conteúdo nem a ordem dos fabricantes.</p></div>
    <div class="card"><h3>Gratuito e sempre atualizado</h3><p>Notícias, vagas e cursos toda semana; preços SINAPI e dados oficiais de importações e compras públicas atualizados com a fonte.</p></div>
    <div class="card"><h3>Ferramentas que trazem o usuário de volta</h3><p>Calculadoras, Dimensionamento Inteligente, checklists e o aplicativo Pro fazem parte da rotina de quem projeta e instala.</p></div>
    <div class="card"><h3>Exclusividade por local</h3><p>Cada espaço é de uma empresa só. Sem disputa com o concorrente na mesma página.</p></div>
  </div>
  <div class="pro sec">
    <div>
      <span class="eyebrow">PipeSystem Pro</span>
      <h3 style="font-size:14pt;margin-bottom:2mm">O portal no bolso do profissional</h3>
      <p style="font-size:9.5pt">Aplicativo gratuito com calculadoras, normas, tabelas, checklists, diário de obra e preços SINAPI, que funciona até sem internet. Leva as fichas, o glossário e o guia de fornecedores para o canteiro de obra.</p>
    </div>
    <img src="${img}/divulgacao/pro-banner-4-telas.jpg" alt="">
  </div>
  <span class="eyebrow sec">Como funciona o patrocínio</span>
  <div class="grid g4 passos">
    <div><b>1</b><h3>Escolha o local</h3><p>No mapa dos espaços em pipesystem.com.br/anuncie: uma ficha, uma categoria, uma seção ou a página inicial.</p></div>
    <div><b>2</b><h3>Peça a reserva</h3><p>Pelo e-mail ou WhatsApp. Respondemos com a proposta e a disponibilidade do local.</p></div>
    <div><b>3</b><h3>Entre no ar</h3><p>Com a primeira mensalidade paga, o banner é publicado com o link para o seu site.</p></div>
    <div><b>4</b><h3>Fique enquanto valer</h3><p>O local é seu enquanto renovar. Para sair, basta não renovar.</p></div>
  </div>
  ${rodape(4)}
</section>

<section class="pg">
  <div class="barra"></div>
  <span class="eyebrow">Formas de patrocínio e visibilidade</span>
  <h2>Escolha onde a sua empresa aparece</h2>
  <div class="grid g3" style="margin-top:4mm">
    <div class="plano"><div class="tit"><h3>Banner Básico</h3><small>Compacto</small></div><p>Patrocinador de uma categoria de fichas, das calculadoras de Dimensionamento ou cartão no catálogo de materiais.</p></div>
    <div class="plano dest"><div class="tit"><h3>Banner Padrão</h3><small>Mais procurado</small></div><p>Cotações, Sistemas, Normas, Feiras, BIM/CAD ou o patrocínio principal do Catálogo, com divulgação de lançamentos nos boletins por e-mail.</p></div>
    <div class="plano"><div class="tit"><h3>Banner Premium</h3><small>Página inicial</small></div><p>Faixa de destaque da página inicial, a mais vista do portal, com boletins e a opção de patrocinador PipeSystem.</p></div>
    <div class="plano"><div class="tit"><h3>Patrocínio de ficha</h3><small>Produto</small></div><p>Uma ficha à sua escolha entre as ${f(N.fichas)} do catálogo, com o banner antes da lista de fabricantes.</p></div>
    <div class="plano"><div class="tit"><h3>Patrocínio de categoria</h3><small>Linha inteira</small></div><p>Todas as fichas de Tubos, Conexões, Válvulas (${cat('Válvulas')}), Acessórios, Equipamentos ou Ferramentas.</p></div>
    <div class="plano"><div class="tit"><h3>Guia de fornecedores</h3><small>Básico e Destaque</small></div><p>Página própria com logo, contato e categorias; no Destaque, fotos, catálogos, botão “Pedir orçamento” e quadro nas fichas.</p></div>
  </div>
  <ul class="check sec">
    <li>Cada local é <b>exclusivo de uma empresa</b>; com o local ocupado, a sua entra na lista de espera, por ordem de pedido.</li>
    <li><b>Mensalidade antecipada</b>: o banner entra no ar com o primeiro pagamento e sai quando não for renovado, sem fidelidade.</li>
    <li>Banners animados são aceitos e podem levar ao endereço que você escolher. Todo anúncio leva o rótulo <b>Patrocinado</b>.</li>
    <li>Valores e propostas sob medida pelo contato abaixo. Veja o mapa dos espaços em <b>pipesystem.com.br/anuncie</b>.</li>
  </ul>
  <div class="escuro sec contato">
    <div>
      <h3 style="font-size:15pt;margin-bottom:2mm">Vamos conversar?</h3>
      <p style="font-size:10pt;line-height:1.6">Amauri Baggenstoss · Diretor<br>E-mail: <b>info@pipesystem.com.br</b><br>WhatsApp: <b>+55 (47) 98802-7372</b><br>Site: <b>www.pipesystem.com.br</b></p>
      <p style="font-size:8pt;color:#aab6c4;margin-top:2mm">PipeSystem Serviços de Consultoria Ltda.<br>CNPJ 66.598.446/0001-78 · Itajaí/SC</p>
    </div>
    <div class="logo">${logo('#fff')}</div>
  </div>
  ${rodape(5)}
</section>
</body></html>
`;

const dirEst = join(root, 'estudos', 'apresentacao');
mkdirSync(dirEst, { recursive: true });
const folder = join(dirEst, 'folder.html');
writeFileSync(folder, html);

// ---------- PDF ----------
const dirPdf = join(src, 'apresentacao');
mkdirSync(dirPdf, { recursive: true });
const pdf = join(dirPdf, 'PipeSystem-apresentacao.pdf');
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (!chrome) throw new Error('Chrome ou Edge não encontrado para imprimir o PDF');
execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files', `--print-to-pdf=${pdf}`, pathToFileURL(folder).href], { stdio: 'ignore' });
const paginas = (readFileSync(pdf, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
if (paginas > 5) throw new Error(`O folder ficou com ${paginas} páginas (máximo 5)`);
const kb = Math.round(statSync(pdf).size / 1024);

// ---------- página de download ----------
const iso = hoje.toISOString().slice(0, 10);
const pagina = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Apresentação do portal PipeSystem (PDF)</title>
  <meta name="robots" content="noindex, nofollow">
  <meta name="description" content="Folder de apresentação do PipeSystem para parceiros e patrocinadores.">
  <link rel="icon" href="/img/icons/favicon-32.png" type="image/png">
  <style>
    @font-face { font-family: Inter; src: url('/fonts/inter-latin.woff2') format('woff2'); font-weight: 100 900; font-display: swap; }
    @font-face { font-family: Montserrat; src: url('/fonts/montserrat-logo.woff2') format('woff2'); font-weight: 100 900; font-display: swap; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Inter, system-ui, sans-serif; background: #f6f7f9; color: #3a4556; line-height: 1.55; }
    header { background: #0b1220; padding: 20px 24px; }
    header a { display: inline-block; } header svg { width: 190px; display: block; }
    main { max-width: 760px; margin: 0 auto; padding: 48px 24px 64px; }
    .eyebrow { font-size: .74rem; letter-spacing: .18em; font-weight: 700; text-transform: uppercase; color: #0e7f8f; }
    h1 { font-weight: 800; letter-spacing: -.035em; color: #0b1220; font-size: clamp(2rem, 5vw, 2.8rem); line-height: 1.08; margin: 8px 0 16px; }
    .card { background: #fff; border: 1px solid #e4e7ec; border-radius: 12px; padding: 24px; margin-top: 28px; box-shadow: 0 1px 2px rgba(11,18,32,.06), 0 8px 24px -12px rgba(11,18,32,.18); }
    .card ul { padding-left: 20px; margin: 8px 0 0; }
    .acoes { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
    .btn { display: inline-flex; align-items: center; min-height: 44px; padding: 0 20px; border-radius: 10px; background: #0b1220; color: #fff; font-weight: 700; text-decoration: none; border: 0; font: inherit; font-weight: 700; cursor: pointer; }
    .btn:hover { background: #24324a; }
    .btn--sec { background: #fff; color: #0b1220; border: 1px solid #c9d0da; }
    .btn--sec:hover { background: #eef1f5; }
    .btn--wa { background: #1fa855; } .btn--wa:hover { background: #178a45; }
    .data { font-size: .88rem; color: #5f6b7a; margin-top: 16px; }
    a { color: #0e7f8f; }
    .btn:focus-visible, a:focus-visible { outline: 3px solid #1fb6c9; outline-offset: 2px; }
    footer { text-align: center; font-size: .85rem; color: #5f6b7a; padding: 0 24px 40px; }
  </style>
</head>
<body>
  <header><a href="/" aria-label="PipeSystem — início">${logo('#fff')}</a></header>
  <main>
    <span class="eyebrow">Para parceiros e patrocinadores</span>
    <h1>Apresentação do portal PipeSystem</h1>
    <p>Um resumo em 5 páginas do que é o portal, para quem ele é, o que ele oferece e como a sua empresa pode aparecer para o público técnico de hidráulica e condução de fluidos.</p>
    <div class="acoes">
      <a class="btn" href="/apresentacao/PipeSystem-apresentacao.pdf" download>Baixar o PDF (${kb} KB)</a>
      <a class="btn btn--sec" href="/apresentacao/PipeSystem-apresentacao.pdf" target="_blank" rel="noopener">Abrir no navegador</a>
      <button class="btn btn--sec" type="button" id="copiar">Compartilhar o link</button>
      <a class="btn btn--wa" href="https://wa.me/?text=${encodeURIComponent('Apresentação do portal PipeSystem: https://www.pipesystem.com.br/apresentacao')}" target="_blank" rel="noopener">Enviar pelo WhatsApp</a>
    </div>
    <p class="data">Atualizada em <time datetime="${iso}">${DATA}</time>, com os números do portal nessa data.</p>
    <div class="card">
      <strong style="color:#0b1220">No folder</strong>
      <ul>
        <li>O que é o PipeSystem e para quem ele foi feito</li>
        <li>O portal em números: ${f(N.fichas)} fichas, ${f(N.fabricantes)} fabricantes, ${N.calculadoras} calculadoras, ${N.normas} normas</li>
        <li>As seções: produtos, sistemas, dimensionamento, guias, Pro, e-book, estatísticas, notícias e vagas</li>
        <li>Formas de patrocínio e visibilidade, e o contato comercial</li>
      </ul>
    </div>
    <p style="margin-top:28px">Quer ver os espaços disponíveis? <a href="/anuncie">Mapa dos banners e planos</a> · Fale com a gente: <a href="mailto:info@pipesystem.com.br">info@pipesystem.com.br</a> · <a href="https://wa.me/5547988027372" target="_blank" rel="noopener">WhatsApp +55 (47) 98802-7372</a></p>
  </main>
  <footer>© PipeSystem Serviços de Consultoria Ltda. · CNPJ 66.598.446/0001-78 · Itajaí/SC</footer>
  <script>
    document.getElementById('copiar').addEventListener('click', e => {
      const b = e.currentTarget, url = 'https://www.pipesystem.com.br/apresentacao';
      (navigator.share ? navigator.share({ title: 'Apresentação do portal PipeSystem', url }) : navigator.clipboard.writeText(url).then(() => { b.textContent = 'Link copiado'; setTimeout(() => b.textContent = 'Compartilhar o link', 2500); })).catch(() => {});
    });
  </script>
</body>
</html>
`;
writeFileSync(join(src, 'apresentacao.html'), pagina);
console.log(`Folder: ${paginas} páginas, ${kb} KB · ${MES}`);
console.log(N);
