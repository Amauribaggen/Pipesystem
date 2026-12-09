// Login do Conversor BIM (www.pipesystem.com.br/software): confere usuário e senha antes de liberar a conversão.
// O resto da página (prévia, exemplos, conectores, vídeo) continua livre.
//
// Login TEMPORÁRIO, para a fase de testes: usuário "pipe". A senha não fica aqui em texto, só o resumo (SHA-256).
// Para trocar sem mexer no código, cadastre na Vercel a variável CONVERSOR_LOGINS = "usuario:senha,outro:senha2".
// A verificação de verdade (contas e pagamento) fica para a etapa de login e pagamento.

import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const TEMPORARIOS = { pipe: '11b84b981c2a225cbfc037e8536dcf3f3ca86811b300e0f94160776402f27921' };
const VALIDADE_H = 12;

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const resumo = (senha) => createHash('sha256').update(`conversor-bim:${senha}`).digest('hex');
const iguais = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

function contas() {
  const env = process.env.CONVERSOR_LOGINS;
  if (!env) return TEMPORARIOS;
  const lista = {};
  for (const par of env.split(',')) {
    const i = par.indexOf(':');
    if (i > 0) lista[par.slice(0, i).trim().toLowerCase()] = resumo(par.slice(i + 1).trim());
  }
  return lista;
}

export async function POST(request) {
  const origem = request.headers.get('origin');
  if (origem) {
    let host = '';
    try { host = new URL(origem).hostname; } catch { /* origem inválida */ }
    if (!/(^|\.)pipesystem\.com\.br$|\.vercel\.app$|^localhost$/.test(host)) return json(403, { ok: false, erro: 'Origem não permitida.' });
  }

  let dados;
  try { dados = await request.json(); } catch { return json(400, { ok: false, erro: 'Pedido inválido.' }); }
  const usuario = String(dados?.usuario ?? '').trim().toLowerCase().slice(0, 100);
  const senha = String(dados?.senha ?? '').slice(0, 200);

  const esperado = contas()[usuario];
  if (!usuario || !senha || !esperado || !iguais(resumo(senha), esperado)) {
    await new Promise((ok) => setTimeout(ok, 700)); // atrasa tentativas repetidas
    return json(401, { ok: false, erro: 'Usuário ou senha incorretos.' });
  }

  const expira = Date.now() + VALIDADE_H * 3600 * 1000;
  const segredo = process.env.CONVERSOR_SEGREDO || process.env.RESEND_API_KEY || 'conversor-bim';
  const carga = Buffer.from(JSON.stringify({ u: usuario, e: expira })).toString('base64url');
  const assinatura = createHmac('sha256', segredo).update(carga).digest('base64url');
  return json(200, { ok: true, usuario, expira, token: `${carga}.${assinatura}` });
}
