// Recebe os formulários do site (contato/cotação e envio de artigo) e envia por e-mail para info@,
// com o arquivo anexado, pelo Resend (https://resend.com). A chave fica na Vercel: RESEND_API_KEY.
// Os dados não são guardados aqui: a função só repassa a mensagem para o e-mail da PipeSystem.

const DESTINO = 'info@pipesystem.com.br';
const REMETENTE = 'Site PipeSystem <site@pipesystem.com.br>';
const MAX_ARQUIVO = 4 * 1024 * 1024;   // a Vercel aceita até 4,5 MB por envio
const TIPOS = /\.(pdf|docx?|xlsx?|csv|txt|jpe?g|png|webp|dwg|dxf|ifc|rvt|zip)$/i;
const ROTULOS = {
  nome: 'Nome', email: 'E-mail', empresa: 'Empresa', perfil: 'Perfil', telefone: 'Telefone', assunto: 'Assunto', mensagem: 'Mensagem',
  titulo: 'Título do artigo', autores: 'Autor(es)', link: 'Link', resumo: 'Resumo',
  cep: 'CEP de entrega', prazo: 'Prazo desejado', referencia: 'Melhor proposta que já tem',
  autorizacao: 'Autorização de divulgação', origem: 'Origem (banner ou link de onde veio)', privacidade: 'Aceite da Política de Privacidade',
};

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const limpa = (s, max = 5000) => String(s ?? '').replace(/\r/g, '').trim().slice(0, max);

export async function POST(request) {
  const chave = process.env.RESEND_API_KEY;
  if (!chave) return json(500, { ok: false, erro: 'Envio não configurado.' });

  // Só aceita envios feitos a partir do próprio site (navegadores sempre mandam Origin em POST)
  const origem = request.headers.get('origin');
  if (origem) {
    let host = '';
    try { host = new URL(origem).hostname; } catch { /* origem inválida */ }
    if (!/(^|\.)pipesystem\.com\.br$|\.vercel\.app$|^localhost$/.test(host)) return json(403, { ok: false, erro: 'Origem não permitida.' });
  }

  let dados;
  try { dados = await request.formData(); } catch { return json(400, { ok: false, erro: 'Formulário inválido.' }); }

  // Robôs preenchem o campo escondido: finge que deu certo e não envia nada
  if (limpa(dados.get('bot-field'))) return json(200, { ok: true });

  const fn = limpa(dados.get('form-name'), 40);
  const tipo = fn === 'artigo' ? 'artigo' : fn === 'ebook' ? 'ebook' : fn === 'cotar' ? 'cotar' : 'contato';
  const nome = limpa(dados.get('nome'), 200), email = limpa(dados.get('email'), 200);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), zap = limpa(dados.get('telefone'), 40).replace(/\D/g, '');
  // Cotação-desafio (/cotar): basta e-mail OU WhatsApp com DDD; os outros formulários exigem e-mail
  if (!nome || !(emailOk || (tipo === 'cotar' && zap.length >= 10))) return json(400, { ok: false, erro: tipo === 'cotar' ? 'Informe nome e um e-mail ou WhatsApp com DDD.' : 'Informe nome e um e-mail válido.' });
  if (limpa(dados.get('privacidade')) !== 'sim') return json(400, { ok: false, erro: 'É preciso aceitar a Política de Privacidade.' });

  // Campos do texto do e-mail (tudo, menos o arquivo e os campos técnicos)
  const campos = [];
  for (const [k, v] of dados.entries()) {
    if (['arquivo', 'bot-field', 'form-name'].includes(k) || typeof v !== 'string') continue;
    const valor = limpa(v); if (!valor) continue;
    campos.push([ROTULOS[k] || k, valor]);
  }

  // Anexo (opcional)
  const attachments = [];
  const arq = dados.get('arquivo');
  if (arq && typeof arq === 'object' && arq.size > 0) {
    if (arq.size > MAX_ARQUIVO) return json(413, { ok: false, erro: 'O arquivo passa de 4 MB.' });
    if (!TIPOS.test(arq.name || '')) return json(415, { ok: false, erro: 'Tipo de arquivo não aceito.' });
    attachments.push({ filename: arq.name.replace(/[^\w.\- ()]/g, '_'), content: Buffer.from(await arq.arrayBuffer()).toString('base64') });
  }

  const assunto = (tipo === 'artigo'
    ? `[Site] Artigo técnico: ${limpa(dados.get('titulo'), 150) || 'sem título'}`
    : tipo === 'ebook' ? `[Site] Compra do e-book (PIX): conferir o valor e enviar o PDF — ${nome}`
    : tipo === 'cotar' ? `[Site] Cotação-desafio (48 h) — ${nome}${limpa(dados.get('empresa'), 80) ? ` (${limpa(dados.get('empresa'), 80)})` : ''}`
    : `[Site] ${limpa(dados.get('assunto'), 150) || 'Contato'} — ${nome}${limpa(dados.get('perfil'), 60) ? ` (${limpa(dados.get('perfil'), 60)})` : ''}`).replace(/\s+/g, ' ');
  const texto = campos.map(([k, v]) => `${k}: ${v}`).join('\n') + (attachments.length ? `\n\nArquivo anexado: ${attachments[0].filename}` : '');
  const html = `<h2 style="font-family:Arial,sans-serif;color:#0a2240">${esc(tipo === 'artigo' ? 'Novo artigo enviado pelo site' : tipo === 'ebook' ? 'Compra do e-book: confira o PIX no banco e responda com o PDF anexado' : 'Nova mensagem pelo site')}</h2>
<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${campos.map(([k, v]) =>
    `<tr><th style="text-align:left;vertical-align:top;padding:6px 12px 6px 0;color:#5b6b80">${esc(k)}</th><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>
${attachments.length ? `<p style="font-family:Arial,sans-serif;font-size:14px">📎 Arquivo anexado: <b>${esc(attachments[0].filename)}</b></p>` : ''}
<p style="font-family:Arial,sans-serif;font-size:12px;color:#8a97a8">${emailOk ? `Responda este e-mail para falar direto com ${esc(nome)}.` : `Sem e-mail: responder pelo WhatsApp ${esc(zap)}.`}</p>`;

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: REMETENTE, to: [DESTINO], ...(emailOk ? { reply_to: email } : {}), subject: assunto, text: texto, html, attachments }),
  });
  if (!r.ok) {
    console.error('Resend', r.status, await r.text().catch(() => ''));
    return json(502, { ok: false, erro: 'Não foi possível enviar agora.' });
  }

  // Pedido de cotação: confirmação automática ao comprador (texto fixo, sem repetir o que foi digitado,
  // para o formulário não servir de meio para mandar mensagens a terceiros). Se falhar, o pedido já chegou.
  // Pedido de modelo BIM/CAD: mesma ideia, com o texto próprio do repasse aos fabricantes.
  const asn = limpa(dados.get('assunto'), 60);
  const conf = !emailOk ? null
    : tipo === 'ebook' ? ['Recebemos seu comprovante do e-book | PipeSystem', CONFIRMA_EBOOK_TXT, CONFIRMA_EBOOK_HTML]
    : tipo === 'cotar' ? ['Recebi sua lista de materiais', CONFIRMA_DESAFIO_TXT, CONFIRMA_DESAFIO_HTML, 'Amauri Baggenstoss | PipeSystem <site@pipesystem.com.br>']
    : tipo !== 'contato' ? null
    : /^cota[cç][aã]o/i.test(asn) ? ['Recebemos seu pedido de cotação | PipeSystem', CONFIRMA_TXT, CONFIRMA_HTML]
    : /^pedido de modelo bim/i.test(asn) ? ['Recebemos seu pedido de modelo BIM/CAD | PipeSystem', CONFIRMA_BIM_TXT, CONFIRMA_BIM_HTML] : null;
  if (conf) {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: conf[3] || 'PIPESYSTEM <site@pipesystem.com.br>', to: [email], reply_to: DESTINO, subject: conf[0], text: conf[1], html: conf[2] }),
    }).then(x => { if (!x.ok) console.error('Confirmação', x.status); }).catch(e => console.error('Confirmação', e));
  }
  return json(200, { ok: true });
}

// Confirmação da cotação-desafio em tom de mensagem pessoal (texto simples, sem negrito, imagens ou vários links),
// para cair na caixa principal do Gmail e não na aba Promoções.
const CONFIRMA_DESAFIO_TXT = `Olá,

Recebi sua lista de materiais pelo site, obrigado por mandar.

Vou conferir os itens e enviar para os fornecedores do segmento. A primeira proposta deve chegar em até 24 horas, e em até 48 horas (dias úteis) te mando o mapa comparativo com pelo menos 3 fornecedores e o preço de referência do SINAPI do seu estado.

Se faltar alguma informação, como diâmetro, quantidade, norma, CEP de entrega ou prazo, é só responder este e-mail. Se preferir, me chame no WhatsApp: (47) 98802-7372.

Para quem compra, o serviço é sempre gratuito.

Um abraço,
Amauri Baggenstoss
PipeSystem
www.pipesystem.com.br`;

const CONFIRMA_DESAFIO_HTML = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#222">
<p>Olá,</p>
<p>Recebi sua lista de materiais pelo site, obrigado por mandar.</p>
<p>Vou conferir os itens e enviar para os fornecedores do segmento. A primeira proposta deve chegar em até 24 horas, e em até 48 horas (dias úteis) te mando o mapa comparativo com pelo menos 3 fornecedores e o preço de referência do SINAPI do seu estado.</p>
<p>Se faltar alguma informação, como diâmetro, quantidade, norma, CEP de entrega ou prazo, é só responder este e-mail. Se preferir, me chame no WhatsApp: (47) 98802-7372.</p>
<p>Para quem compra, o serviço é sempre gratuito.</p>
<p>Um abraço,<br>Amauri Baggenstoss<br>PipeSystem<br>www.pipesystem.com.br</p></div>`;

const CONFIRMA_TXT = `Olá,

Recebemos seu pedido de cotação pelo site da PipeSystem.

Em até 1 dia útil ele será repassado aos fabricantes e distribuidores do segmento, e as propostas chegam diretamente para você, por e-mail ou telefone.

Se precisar completar a lista (diâmetros, quantidades, normas ou local de entrega), basta responder este e-mail.

O serviço é gratuito para quem pede a cotação.

Atenciosamente,
PIPESYSTEM – Portal de hidráulica e condução de fluidos
www.pipesystem.com.br`;

const CONFIRMA_HTML = `<div style="max-width:600px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1f2933">
<p>Olá,</p>
<p>Recebemos seu <strong>pedido de cotação</strong> pelo site da PipeSystem.</p>
<p>Em até <strong>1 dia útil</strong> ele será repassado aos fabricantes e distribuidores do segmento, e as propostas chegam diretamente para você, por e-mail ou telefone.</p>
<p>Se precisar completar a lista (diâmetros, quantidades, normas ou local de entrega), basta responder este e-mail.</p>
<p>O serviço é gratuito para quem pede a cotação.</p>
<p>Atenciosamente,<br>PIPESYSTEM – Portal de hidráulica e condução de fluidos<br><a href="https://www.pipesystem.com.br">www.pipesystem.com.br</a></p></div>`;

const CONFIRMA_BIM_TXT = `Olá,

Recebemos seu pedido de modelo BIM/CAD pelo site da PipeSystem.

Em até 1 dia útil ele será repassado aos fabricantes do produto, e a resposta chega diretamente para você, por e-mail.

Se precisar completar o pedido (modelo, diâmetros, formato ou fabricante preferido), basta responder este e-mail.

O serviço é gratuito.

Atenciosamente,
PIPESYSTEM – Portal de hidráulica e condução de fluidos
www.pipesystem.com.br`;

const CONFIRMA_BIM_HTML = `<div style="max-width:600px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1f2933">
<p>Olá,</p>
<p>Recebemos seu <strong>pedido de modelo BIM/CAD</strong> pelo site da PipeSystem.</p>
<p>Em até <strong>1 dia útil</strong> ele será repassado aos fabricantes do produto, e a resposta chega diretamente para você, por e-mail.</p>
<p>Se precisar completar o pedido (modelo, diâmetros, formato ou fabricante preferido), basta responder este e-mail.</p>
<p>O serviço é gratuito.</p>
<p>Atenciosamente,<br>PIPESYSTEM – Portal de hidráulica e condução de fluidos<br><a href="https://www.pipesystem.com.br/bim-cad">www.pipesystem.com.br</a></p></div>`;

const CONFIRMA_EBOOK_TXT = `Olá,

Recebemos o comprovante de pagamento do e-book "Hidráulica Predial na Prática".

Assim que o PIX for conferido, o PDF será enviado para este e-mail em até 1 dia útil.

Se não chegar, confira a caixa de spam ou responda este e-mail.

Atenciosamente,
PIPESYSTEM – Portal de hidráulica e condução de fluidos
www.pipesystem.com.br`;

const CONFIRMA_EBOOK_HTML = `<div style="max-width:600px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1f2933">
<p>Olá,</p>
<p>Recebemos o comprovante de pagamento do e-book <strong>Hidráulica Predial na Prática</strong>.</p>
<p>Assim que o PIX for conferido, o PDF será enviado para este e-mail em até <strong>1 dia útil</strong>.</p>
<p>Se não chegar, confira a caixa de spam ou responda este e-mail.</p>
<p>Atenciosamente,<br>PIPESYSTEM – Portal de hidráulica e condução de fluidos<br><a href="https://www.pipesystem.com.br/ebook">www.pipesystem.com.br</a></p></div>`;
