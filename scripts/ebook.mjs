// Página de venda do e-book "Hidráulica Predial na Prática" (/ebook).
// O PDF completo NÃO fica no site (o repositório é público): o comprador paga o PIX, envia o comprovante
// pelo formulário (api/enviar.js, form-name "ebook") e recebe o PDF por e-mail em até 1 dia útil.
// O PIX (QR Code e copia e cola) vem de site/img/ebook/pix.json, gerado por scripts/ebook-pix.py.
// Sem esse arquivo a página não é gerada.
import { existsSync, readFileSync } from 'node:fs';

const PIX = 'site/img/ebook/pix.json';
export const EBOOK = {
  titulo: 'Hidráulica Predial na Prática',
  preco: 'R$ 56,25',
  // promoção: preço original riscado e tarja de desconto (tirar estas duas linhas encerra a promoção; o PIX é gerado com scripts/ebook-pix.py)
  precoDe: 'R$ 75,00',
  desconto: 25,
  paginas: 53,
  modulos: [
    ['A profissão, a segurança e as ferramentas', 'Frentes de trabalho, NRs 6, 10, 12, 17, 18, 33 e 35, EPIs, ferramentas e kit de urgência.'],
    ['Fundamentos de hidráulica', 'Pressão (mca, kPa, bar, psi), vazão, velocidade, perda de carga, golpe de aríete e cavitação.'],
    ['Materiais: tubos, conexões e válvulas', 'PVC, CPVC, PPR, PEX, cobre, aço e PEAD; bitolas; registros, VRP, retenção; qualidade, INMETRO e PBQP-H.'],
    ['Instalações de água fria', 'Sistemas de abastecimento, reservação, método dos pesos, velocidade e alturas dos pontos (NBR 5626).'],
    ['Instalações de água quente', 'Aquecedores, Legionella, materiais, dilatação térmica, isolamento e válvula de segurança.'],
    ['Esgoto sanitário e ventilação', 'UHC, diâmetros, declividades, fecho hídrico, ventilação, caixas e tanque séptico (NBR 8160 e NBR 17076).'],
    ['Águas pluviais e aproveitamento de chuva', 'Vazão de telhados, calhas e condutores (NBR 10844) e aproveitamento de chuva (NBR 15527).'],
    ['Execução em obra nova', 'Leitura de projeto, sequência executiva, soldagem de PVC, termofusão, PEX, roscas, cobre, suportes, ensaios e as built.'],
    ['Bombas, pressurização, incêndio e gás', 'Sucção e recalque, diagnóstico de bombas, pressurizadores, hidrantes, sprinklers e segurança com gás.'],
    ['Manutenção preventiva', 'Plano com periodicidades, limpeza de reservatórios, inspeções e relatórios (NBR 5674).'],
    ['Urgências: diagnóstico e atendimento', 'Roteiro de atendimento, caça-vazamento pelo hidrômetro, entupimentos e reparos provisórios.'],
    ['Gestão do serviço e carreira', 'Composição de preço, orçamento por escrito, garantia, relacionamento com o cliente e trilha de carreira.'],
  ],
};

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function ebookPagina() {
  if (!existsSync(PIX)) return null;
  const pix = JSON.parse(readFileSync(PIX, 'utf8'));
  const E = EBOOK;
  const body = `<style>
  .eb{--eb-t:#0e7f8f;--eb-l:#e4e7ec}
  .eb__hero{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:40px;align-items:start;margin:8px 0 40px}
  .eb__capa{width:100%;height:auto;border-radius:6px;box-shadow:0 18px 40px -18px rgba(11,18,32,.45)}
  .eb__preco{font-size:2.4rem;font-weight:800;color:#0b1220;letter-spacing:-.03em;margin:18px 0 2px;display:flex;align-items:center;flex-wrap:wrap;gap:12px}
  .eb__de{margin:18px 0 -14px;color:#8a94a3;font-size:1.15rem;font-weight:600}
  .eb__de s{text-decoration-thickness:2px}
  .eb__off{background:#14a44d;color:#fff;font-size:1.05rem;font-weight:800;letter-spacing:0;border-radius:6px;padding:4px 10px;line-height:1.2}
  .eb__fatos{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 22px;padding:0;list-style:none}
  .eb__fatos li{background:#e8f8fa;color:#0b1220;border-radius:999px;padding:5px 12px;font-size:.88rem;font-weight:600}
  .eb__mods{counter-reset:m;list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;margin:0 0 36px}
  .eb__mods li{counter-increment:m;background:#fff;border:1px solid var(--eb-l);border-radius:12px;padding:14px 16px}
  .eb__mods li::before{content:"Módulo " counter(m);display:block;color:var(--eb-t);font-size:.75rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
  .eb__mods b{display:block;color:#0b1220;margin:2px 0 4px}
  .eb__mods span{font-size:.9rem;color:#3a4556}
  .eb__amostras{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:0 0 36px}
  .eb__amostras figure{margin:0}.eb__amostras img{width:100%;height:auto;border:1px solid var(--eb-l);border-radius:6px}
  .eb__amostras figcaption{font-size:.85rem;color:#5f6b7a;margin-top:6px}
  .eb__passos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:0 0 24px;padding:0;list-style:none;counter-reset:p}
  .eb__passos li{counter-increment:p;background:#fff;border:1px solid var(--eb-l);border-radius:12px;padding:16px}
  .eb__passos li::before{content:counter(p);display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#0b1220;color:#fff;font-weight:800;margin-bottom:8px}
  .eb__pix{display:grid;grid-template-columns:220px minmax(0,1fr);gap:28px;align-items:start;background:#fff;border:1px solid var(--eb-l);border-radius:14px;padding:22px;margin:0 0 28px}
  .eb__pix img{width:100%;height:auto;background:#fff}
  .eb__cc{display:flex;gap:8px;margin:10px 0}.eb__cc input{flex:1;min-width:0;font:inherit;font-size:.8rem;padding:10px;border:1px solid var(--eb-l);border-radius:8px;background:#f6f7f9}
  .eb__form{display:grid;grid-template-columns:1fr 1fr;gap:14px;background:#fff;border:1px solid var(--eb-l);border-radius:14px;padding:22px;margin:0 0 36px}
  .eb__form label{display:grid;gap:4px;font-weight:600;font-size:.92rem;color:#0b1220}
  .eb__form input[type=text],.eb__form input[type=email],.eb__form input[type=tel],.eb__form input[type=file]{font:inherit;padding:10px;border:1px solid #c9d0da;border-radius:8px;background:#fff}
  .eb__form .full{grid-column:1/-1}.eb__form .chk{display:flex;gap:8px;align-items:flex-start;font-weight:400}
  .eb__msg{grid-column:1/-1;margin:0;font-weight:600}.eb__msg.ok{color:#157f3b}.eb__msg.erro{color:#b42318}
  .eb__faq details{border-bottom:1px solid var(--eb-l);padding:12px 0}.eb__faq summary{font-weight:700;color:#0b1220;cursor:pointer}
  .eb__faq p{margin:8px 0 0}
  @media (max-width:760px){.eb__hero,.eb__pix{grid-template-columns:1fr}.eb__hero{gap:20px}.eb__capa{max-width:260px}.eb__amostras,.eb__passos{grid-template-columns:1fr}.eb__form{grid-template-columns:1fr}.eb__pix img{max-width:240px}}
</style>
<div class="eb">
  <div class="eb__hero">
    <img class="eb__capa" src="/img/ebook/capa.jpg" alt="Capa do e-book ${esc(E.titulo)}" width="720" height="1018">
    <div>
      <p class="eyebrow">E-book · Formação profissional</p>
      <h1 class="page__title">${esc(E.titulo)}</h1>
      <p class="sheet__desc page__lead">Guia prático para <b>encanadores</b> e <b>técnicos hidráulicos</b>: 12 módulos, normas ABNT e NRs, exemplos de obra e 50 questões com gabarito comentado.</p>
      <ul class="eb__fatos"><li>${E.paginas} páginas em PDF</li><li>12 módulos</li><li>50 questões + gabarito comentado</li><li>32 h de estudo</li><li>Certificado para quem acerta 38+</li></ul>
      ${E.precoDe ? `<p class="eb__de">de <s>${esc(E.precoDe)}</s></p>` : ''}
      <p class="eb__preco">${E.precoDe ? 'por ' : ''}${esc(E.preco)}${E.desconto ? `<span class="eb__off">${E.desconto}% OFF</span>` : ''}</p>
      <p style="margin:0 0 18px;color:#5f6b7a">Pagamento único por PIX. PDF enviado por e-mail em até 1 dia útil.</p>
      <a class="btn" href="#comprar">Comprar com PIX</a>
    </div>
  </div>

  <h2 class="page__h">O que você vai aprender</h2>
  <ol class="eb__mods">${E.modulos.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>

  <h2 class="page__h">Avaliação com gabarito: saiba o seu nível</h2>
  <p>50 questões com gabarito comentado e tabela de níveis. Acertou 38 ou mais? Peça o certificado digital.</p>

  <h2 class="page__h">Veja algumas páginas</h2>
  <div class="eb__amostras">
    <figure><img src="/img/ebook/sumario.jpg" alt="Sumário do e-book" loading="lazy" width="720" height="1018"><figcaption>Sumário</figcaption></figure>
    <figure><img src="/img/ebook/amostra-agua-fria.jpg" alt="Página do módulo de água fria" loading="lazy" width="720" height="1018"><figcaption>Módulo 4: água fria</figcaption></figure>
    <figure><img src="/img/ebook/amostra-urgencias.jpg" alt="Página do módulo de urgências" loading="lazy" width="720" height="1018"><figcaption>Módulo 11: urgências</figcaption></figure>
  </div>

  <h2 class="page__h">Para quem é</h2>
  <ul><li>Quem está começando como ajudante ou encanador e quer entender o porquê de cada etapa.</li><li>Alunos de cursos técnicos e de qualificação em instalações hidrossanitárias.</li><li>Encanadores experientes que querem se atualizar em normas e materiais novos.</li><li>Zeladores, gestores de manutenção e síndicos que contratam e fiscalizam serviços hidráulicos.</li></ul>

  <h2 class="page__h" id="comprar">Como comprar</h2>
  <ol class="eb__passos">
    <li><b>Pague ${esc(E.preco)} por PIX</b><br>Leia o QR Code no app do seu banco ou use o "copia e cola".</li>
    <li><b>Envie o comprovante</b><br>Preencha o formulário abaixo com seu nome, e-mail e o comprovante.</li>
    <li><b>Receba o PDF</b><br>Conferido o pagamento, o e-book chega no seu e-mail em até 1 dia útil.</li>
  </ol>
  <div class="eb__pix">
    <img src="/img/ebook/pix.svg" alt="QR Code PIX de ${esc(E.preco)} para o e-book" width="220" height="220">
    <div>
      <p style="margin:0"><b>Valor:</b> ${esc(E.preco)} &nbsp;·&nbsp; <b>Recebedor:</b> ${esc(pix.recebedor)}</p>
      <p style="margin:8px 0 0">PIX copia e cola:</p>
      <div class="eb__cc"><input id="ebCc" type="text" readonly value="${esc(pix.copiaecola)}" aria-label="Código PIX copia e cola"><button class="btn btn--sm" type="button" id="ebCopia">Copiar</button></div>
      <p style="font-size:.88rem;color:#5f6b7a;margin:0">Confira o nome do recebedor no app do banco antes de confirmar. Depois de pagar, salve o comprovante (imagem ou PDF).</p>
    </div>
  </div>
  <form class="eb__form" id="ebForm" action="/api/enviar" method="post" enctype="multipart/form-data">
    <input type="hidden" name="form-name" value="ebook"><input type="hidden" name="origem" id="ebOrigem" value="direto"><input type="hidden" name="assunto" value="Compra do e-book ${esc(E.titulo)}">
    <p hidden><label>Não preencha: <input name="bot-field"></label></p>
    <label>Nome completo<input type="text" name="nome" required autocomplete="name"></label>
    <label>E-mail para receber o PDF<input type="email" name="email" required autocomplete="email"></label>
    <label>WhatsApp (opcional)<input type="tel" name="telefone" autocomplete="tel"></label>
    <label>Comprovante do PIX (imagem ou PDF, até 4 MB)<input type="file" name="arquivo" required accept=".pdf,.jpg,.jpeg,.png,.webp"></label>
    <label class="full chk"><input type="checkbox" name="privacidade" value="sim" required> <span>Li e concordo com a <a href="/privacidade" target="_blank" rel="noopener">Política de Privacidade</a> e os <a href="/termos" target="_blank" rel="noopener">Termos de Uso</a>. Entendo que o e-book é de uso individual e não pode ser repassado.</span></label>
    <div class="full"><button class="btn" type="submit">Enviar comprovante</button></div>
    <p class="eb__msg" id="ebMsg" role="status" aria-live="polite"></p>
  </form>

  <h2 class="page__h">Perguntas frequentes</h2>
  <div class="eb__faq">
    <details><summary>Em que formato vem o e-book?</summary><p>PDF em tamanho A4, com ${E.paginas} páginas. Abre no celular, tablet ou computador e pode ser impresso para uso pessoal.</p></details>
    <details><summary>Quanto tempo demora para receber?</summary><p>Até 1 dia útil depois do envio do comprovante, no e-mail informado. Se não chegar, confira a caixa de spam ou escreva para info@pipesystem.com.br.</p></details>
    <details><summary>O conteúdo segue as normas atuais?</summary><p>Sim. O e-book usa as edições vigentes em dezembro de 2026, como a NBR 5626:2020 (água fria e quente), a NBR 8160 (esgoto) e a NBR 17076:2024 (tanques sépticos), e indica sempre conferir a edição vigente antes de aplicar valores.</p></details>
    <details><summary>Como funciona o certificado?</summary><p>Quem acertar 38 ou mais das 50 questões pode enviar a folha de respostas preenchida para info@pipesystem.com.br e recebe o certificado digital de conclusão (32 horas de estudo).</p></details>
    <details><summary>Posso comprar para a minha equipe ou turma?</summary><p>A licença é individual. Para empresas, escolas e turmas, fale com a gente pelo e-mail info@pipesystem.com.br para condições de licença coletiva.</p></details>
  </div>
</div>
<script>
(() => {
  // De onde o visitante veio: ?de=<banner> (fica guardado na visita), senão o site de origem, senão "direto"
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };   // mesma fila do Vercel Web Analytics (o script dele vem no fim da página)
  const ev = (name, data) => window.va('event', { name, data });
  let origem = new URLSearchParams(location.search).get('de');
  try { if (origem) sessionStorage.setItem('ebOrigem', origem); else origem = sessionStorage.getItem('ebOrigem'); } catch {}
  if (!origem) { try { const r = document.referrer && new URL(document.referrer); origem = r && r.hostname !== location.hostname ? 'externo-' + r.hostname.replace(/^www[.]/, '') : 'direto'; } catch { origem = 'direto'; } }
  origem = String(origem).replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 60) || 'direto';
  document.getElementById('ebOrigem').value = origem;
  ev('ebook_visita', { origem });
  if (location.search) history.replaceState(null, '', location.pathname + location.hash);
  document.querySelectorAll('a[href="#comprar"]').forEach(a => a.addEventListener('click', () => ev('ebook_comprar_clique', { origem })));
  const cc = document.getElementById('ebCc'), bt = document.getElementById('ebCopia');
  bt.addEventListener('click', async () => {
    ev('ebook_pix_copiado', { origem });
    try { await navigator.clipboard.writeText(cc.value); } catch { cc.select(); document.execCommand('copy'); }
    bt.textContent = 'Copiado!'; setTimeout(() => { bt.textContent = 'Copiar'; }, 2500);
  });
  const f = document.getElementById('ebForm'), msg = document.getElementById('ebMsg');
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const b = f.querySelector('button[type=submit]'); b.disabled = true; msg.className = 'eb__msg'; msg.textContent = 'Enviando…';
    try {
      const r = await fetch(f.action, { method: 'POST', body: new FormData(f) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.erro || 'Não foi possível enviar agora.');
      f.reset(); document.getElementById('ebOrigem').value = origem; ev('ebook_comprovante', { origem }); msg.className = 'eb__msg ok';
      msg.textContent = 'Comprovante recebido! Você vai receber uma confirmação por e-mail agora e o PDF em até 1 dia útil.';
    } catch (err) { msg.className = 'eb__msg erro'; msg.textContent = err.message + ' Se preferir, envie o comprovante para info@pipesystem.com.br.'; }
    b.disabled = false;
  });
})();
</script>`;
  return {
    url: '/ebook',
    title: 'E-book Hidráulica Predial na Prática: formação de encanadores | PipeSystem',
    description: `E-book de ${E.paginas} páginas para encanadores e técnicos hidráulicos: 12 módulos (água fria e quente, esgoto, pluvial, obra nova, manutenção e urgências) e 50 questões com gabarito. ${E.preco} no PIX.`,
    image: 'https://www.pipesystem.com.br/img/ebook/capa.jpg',
    body,
  };
}

// ---------- Banner do e-book (divulgação interna; não ocupa os espaços publicitários pagos) ----------
// Aparece nas fichas de sistemas prediais (com o módulo correspondente), no glossário, nos comparativos,
// em Cursos e em Vagas da página de notícias. O mesmo HTML está na página inicial (site/index.html).
const CONTEXTO_SISTEMA = {
  'sis-agua': ['Módulo 4: instalações de água fria', 'Reservação, método dos pesos, velocidade, alturas dos pontos e ensaio de estanqueidade (NBR 5626).'],
  'sis-ramais': ['Módulo 4: instalações de água fria', 'Do cavalete ao ponto de uso: sistemas direto e indireto, reservatórios e dimensionamento.'],
  'sis-solar': ['Módulo 5: instalações de água quente', 'Aquecedores, solar, Legionella, dilatação térmica e válvula de segurança.'],
  'sis-piso-radiante': ['Módulo 5: instalações de água quente', 'Materiais para água quente, dilatação térmica, isolamento e recirculação.'],
  'sis-sanitarias': ['Módulo 6: esgoto sanitário e ventilação', 'UHC, declividades, fecho hídrico, ventilação, caixas e ensaios (NBR 8160).'],
  'sis-elevatorias': ['Módulo 6: esgoto sanitário e ventilação', 'Como o esgoto predial funciona por gravidade, e como diagnosticar retorno e entupimento.'],
  'sis-reuso': ['Módulo 7: aproveitamento de chuva', 'Descarte da primeira chuva, reservatório, rede separada e separação atmosférica (NBR 15527).'],
  'sis-pluviais': ['Módulo 7: águas pluviais e aproveitamento de chuva', 'Vazão de telhados, calhas, condutores e aproveitamento de chuva (NBR 10844 e NBR 15527).'],
  'sis-incendio': ['Módulo 9: bombas, incêndio e gás', 'Hidrantes, sprinklers, bombas jockey e o que o encanador pode e não pode fazer na rede de incêndio.'],
  'sis-gas': ['Módulo 9: bombas, incêndio e gás', 'Materiais aprovados, teste de estanqueidade e o procedimento correto ao sentir cheiro de gás.'],
  'sis-industrial': ['Módulo 9: bombas e pressurização', 'Sucção e recalque corretos, diagnóstico de bombas e pressurizadores.'],
  'sis-pocos': ['Módulo 9: bombas e pressurização', 'Escorva, cavitação, válvula de pé e diagnóstico rápido de bombas.'],
};
// origem: etiqueta de onde veio o clique (/ebook?de=...), medida no Vercel Web Analytics e enviada junto com o comprovante
export function ebookBanner(tag, titulo, sub, origem) {
  return `<a class="ebk" href="/ebook?de=${origem}" data-ebk="${origem}">
        <img class="ebk__capa" src="/img/ebook/capa.jpg" alt="" width="72" height="102" loading="lazy">
        <span class="ebk__txt"><span class="ebk__tag">${tag}</span><b class="ebk__tit">${titulo}</b><span class="ebk__sub">${sub}</span></span>
        <span class="ebk__cta">Conheça o e-book<small>53 páginas · <s>R$ 75</s> R$ 56,25 no PIX (25% OFF)</small></span></a>`;
}
export const ebookBannerSistema = id => CONTEXTO_SISTEMA[id]
  ? ebookBanner('E-book · ' + CONTEXTO_SISTEMA[id][0], 'Aprenda a instalar e manter este sistema', CONTEXTO_SISTEMA[id][1], 'sistema-' + id.replace(/^sis-/, '')) : '';
export const ebookBannerGlossario = () => ebookBanner('E-book de formação', 'Do conceito à obra: Hidráulica Predial na Prática',
  '12 módulos para encanadores e técnicos: água fria e quente, esgoto, pluvial, obra nova, manutenção e urgências, com 50 questões e gabarito.', 'glossario');
export const ebookBannerComparativo = () => ebookBanner('E-book de formação', 'Escolheu o material? Aprenda a executar certo',
  'Passo a passo de soldagem de PVC, termofusão de PPR, PEX, roscas e cobre, suportes e ensaio de estanqueidade.', 'comparativo');
export const ebookBannerCursos = () => ebookBanner('Curso a distância · PipeSystem', 'Hidráulica Predial na Prática: estude no seu ritmo',
  'E-book de 32 horas de estudo com avaliação de 50 questões, gabarito comentado e certificado de conclusão para quem acerta 38 ou mais.', 'cursos');
export const ebookBannerVagas = () => ebookBanner('Prepare-se para a vaga', 'Chegue à entrevista sabendo o que o mercado cobra',
  'Normas, materiais, leitura de projeto, manutenção preventiva e atendimento de urgência: o e-book para encanadores e técnicos hidráulicos.', 'vagas');
