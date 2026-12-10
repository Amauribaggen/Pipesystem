// Página do conversor: tudo roda no navegador (os arquivos não saem do computador).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import JSZip from 'jszip';
import { lerVarios, converter, propriedadesJson, ACEITOS, SAIDA } from './conversor/index.js';

const $ = (id) => document.getElementById(id);
const AQUI = new URL('./', import.meta.url);
const AMOSTRAS = [
  ['conexoes_ppr.ifc', 'Conexões PPR', 'IFC'],
  ['valvulas.step', 'Válvulas', 'STEP'],
  ['biblioteca_fabricante_exemplo.zip', 'Biblioteca inteira', '.zip, 13 arquivos'],
  ['conexoes_ppr.dxf', 'Conexões', 'DXF'],
  ['conexoes_ppr.obj', 'Conexões', 'OBJ'],
];
const NOME_TIPO = { luva: 'Luva', joelho: 'Joelho', te: 'Tê', cruzeta: 'Cruzeta', tampao: 'Tampão', valvula: 'Válvula', bomba: 'Bomba', medidor: 'Medidor', outro: 'Peça' };
const TAMANHO_MAXIMO = 300 * 1024 * 1024;
let atual = null; // Biblioteca carregada

// ---------------------------------------------------------------- escolha dos arquivos
const area = $('area-envio');
$('arquivo').addEventListener('change', (e) => e.target.files.length && abrir([...e.target.files]));
['dragenter', 'dragover'].forEach((ev) => area.addEventListener(ev, (e) => { e.preventDefault(); area.classList.add('arrastando'); }));
['dragleave', 'drop'].forEach((ev) => area.addEventListener(ev, (e) => { e.preventDefault(); area.classList.remove('arrastando'); }));
area.addEventListener('drop', (e) => e.dataTransfer.files.length && abrir([...e.dataTransfer.files]));
$('aceitos').textContent = 'Formatos: ' + ACEITOS.map((e) => e.toUpperCase()).join(', ');

async function abrirAmostra(nome) {
  document.getElementById('converter').scrollIntoView({ behavior: 'smooth' });
  estado($('estado-envio'), `Baixando o exemplo ${nome}…`);
  const r = await fetch(new URL(`amostras/${nome}`, AQUI));
  abrir([new File([await r.blob()], nome)]);
}
for (const [nome, titulo, formato] of AMOSTRAS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.title = nome;
  b.innerHTML = `${titulo} <small>(${formato})</small>`;
  b.addEventListener('click', () => abrirAmostra(nome));
  $('lista-amostras').append(b);
}
document.querySelectorAll('[data-amostra]').forEach((b) => b.addEventListener('click', () => abrirAmostra(b.dataset.amostra)));

function estado(el, texto, tipo = '') {
  el.textContent = texto;
  el.className = `estado ${tipo}`;
}

const espera = () => new Promise((r) => setTimeout(r, 30)); // deixa a tela atualizar antes do trabalho pesado

// formatos fechados: em vez de "não suportado", explica o caminho que funciona
const ORIENTACAO = {
  rfa: 'Arquivos do Revit (.rfa) são lidos pelo conector gratuito: no Revit, use Conversor BIM → Exportar famílias e envie aqui o pacote gerado (.json). Veja a seção Revit nesta página.',
  rvt: 'Projetos do Revit (.rvt) não são bibliotecas. Abra as famílias (.rfa) e use Conversor BIM → Exportar famílias no Revit.',
  skp: 'Arquivos do SketchUp (.skp) são lidos pela extensão gratuita: abra o arquivo no SketchUp e use Extensões → Conversor BIM → Exportar para pacote neutro. Veja a seção SketchUp nesta página.',
  x_t: 'Parasolid (.x_t) ainda não é lido. Peça o STEP ao fabricante (quase todos oferecem) ou abra o .x_t no Solid Edge Community Edition (gratuito) e salve em STEP.',
  x_b: 'Parasolid (.x_b) ainda não é lido. Peça o STEP ao fabricante ou abra o arquivo no Solid Edge Community Edition (gratuito) e salve em STEP.',
  sat: 'ACIS (.sat) ainda não é lido. Peça o STEP ou o IFC ao fabricante.',
};

async function abrir(arquivos) {
  const total = arquivos.reduce((s, a) => s + a.size, 0);
  if (total > TAMANHO_MAXIMO) return estado($('estado-envio'), 'Arquivos somam mais de 300 MB.', 'erro');
  const validos = arquivos.filter((a) => ACEITOS.includes(a.name.split('.').pop().toLowerCase()));
  const orientacoes = [...new Set(arquivos.map((a) => ORIENTACAO[a.name.split('.').pop().toLowerCase()]).filter(Boolean))];
  if (!validos.length) {
    return estado($('estado-envio'), orientacoes.length ? orientacoes.join(' ') : `Nenhum arquivo de formato aceito. Aceitos: ${ACEITOS.join(', ')}`, 'erro');
  }
  const titulo = validos.length === 1 ? validos[0].name : `${validos.length} arquivos`;
  estado($('estado-envio'), `Lendo ${titulo}… (na primeira leitura de IFC ou STEP o navegador baixa o leitor do formato)`);
  $('passo-previa').classList.add('oculto');
  $('passo-conversao').classList.add('oculto');
  await espera();
  try {
    const dados = await Promise.all(validos.map(async (a) => ({ nome: a.name, bytes: new Uint8Array(await a.arrayBuffer()) })));
    atual = await lerVarios(dados, { unidade: $('unidade').value, qualidade: $('qualidade').value },
      (texto) => estado($('estado-envio'), texto));
    if (validos.length > 1 && atual.nome === 'biblioteca') atual.nome = 'biblioteca_convertida';
    atual.avisos.push(...orientacoes);
    estado($('estado-envio'), `${titulo}: ${atual.pecas.length} peça(s) lida(s).`, 'ok');
    const r = atual.resumo();
    mostrarResumo(r);
    mostrarPrevia(r.pecas);
    $('baixar').disabled = !document.querySelector('input[name=formato]:checked');
  } catch (erro) {
    console.error(erro);
    estado($('estado-envio'), `Não foi possível ler o arquivo: ${erro.message}`, 'erro');
  }
}

// ---------------------------------------------------------------- resumo e peças
function escapar(t) {
  return String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function mostrarResumo(r) {
  $('resumo').innerHTML = `<strong>${escapar(r.nome)}</strong> · origem ${escapar(r.formato_origem)} · ` +
    `${r.total_pecas} peça(s) · ${r.total_triangulos.toLocaleString('pt-BR')} triângulos`;
  $('avisos').innerHTML = r.avisos.map((a) => `<li>${escapar(a)}</li>`).join('');
  $('familias').innerHTML = r.familias.length
    ? '<strong>Famílias com vários diâmetros</strong> (no Revit, cada uma vira uma única família que muda de tamanho):' +
      '<ul>' + r.familias.map((f) =>
        `<li><b>${escapar(f.nome)}</b> · ${NOME_TIPO[f.tipo] || ''} · Ø ${f.diametros_mm.join(', ')} mm</li>`).join('') + '</ul>'
    : '';
  $('familias').classList.toggle('oculto', !r.familias.length);
  $('pecas').innerHTML = r.pecas.map((p, i) => {
    const linhas = Object.entries(p.propriedades).map(([grupo, props]) =>
      `<tr><th colspan="2">${escapar(grupo)}</th></tr>` +
      Object.entries(props).map(([k, v]) => `<tr><td>${escapar(k)}</td><td>${escapar(v)}</td></tr>`).join('')).join('');
    const con = p.conectores.length
      ? `<span class="tag-conector">${p.conectores.length} conector(es) · ${[...new Set(p.conectores.map((c) => `Ø${c.diametro_mm}`))].join(', ')} mm`
        + ` · ${p.conectores[0].fonte === 'IFC' ? 'do fabricante' : 'detectados'}</span>`
      : '<span class="tag-conector sem">sem conectores</span>';
    return `<div class="peca" data-indice="${i}">
      <strong>${escapar(p.nome)}</strong>
      <small>${escapar(p.classe)} · ${p.dimensoes_mm.join(' × ')} mm</small>
      ${con}
      <table>${linhas}</table></div>`;
  }).join('');
  document.querySelectorAll('.peca').forEach((el) => el.addEventListener('click', () => selecionar(el)));
  $('passo-previa').classList.remove('oculto');
  $('passo-conversao').classList.remove('oculto');
}

function selecionar(el) {
  const ativa = !el.classList.contains('ativa');
  document.querySelectorAll('.peca').forEach((p) => p.classList.remove('ativa'));
  if (ativa) el.classList.add('ativa');
  destacar(ativa ? Number(el.dataset.indice) : null);
}

// ---------------------------------------------------------------- prévia 3D
const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.001, 1000);
const renderizador = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderizador.setPixelRatio(window.devicePixelRatio);
$('visualizador').prepend(renderizador.domElement);
const controles = new OrbitControls(camera, renderizador.domElement);
controles.enableDamping = true;
cena.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 2.2));
const luz = new THREE.DirectionalLight(0xffffff, 1.6);
luz.position.set(1, 2, 3);
cena.add(luz);
const COR = 0x9aa9bd, COR_ATIVA = 0x1f6feb;
let modelo = null, malhas = [];

function ajustarTamanho() {
  const caixa = $('visualizador'), w = caixa.clientWidth, h = caixa.clientHeight;
  if (!w || !h) return;
  renderizador.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(ajustarTamanho).observe($('visualizador'));
// só desenha enquanto a prévia está visível na tela (economiza processador e bateria)
const desenhar = () => { controles.update(); renderizador.render(cena, camera); };
new IntersectionObserver(([e]) => renderizador.setAnimationLoop(e.isIntersecting ? desenhar : null)).observe($('visualizador'));

function mostrarPrevia(resumoPecas) {
  if (modelo) { cena.remove(modelo); modelo.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
  modelo = new THREE.Group();
  malhas = atual.pecas.map((p) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(p.vertices), 3));
    g.setIndex(new THREE.BufferAttribute(p.faces, 1));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: COR, metalness: 0.1, roughness: 0.6, side: THREE.DoubleSide }));
    modelo.add(m);
    return m;
  });
  // setas laranja: posição e direção de cada conector de tubulação
  for (const p of resumoPecas) for (const c of p.conectores) {
    const d = c.diametro;
    const seta = new THREE.ArrowHelper(new THREE.Vector3(...c.direcao).normalize(), new THREE.Vector3(...c.origem),
      Math.max(d * 1.6, 0.01), 0xf97316, d * 0.6, d * 0.45);
    seta.line.material.depthTest = false;
    seta.cone.material.depthTest = false;
    seta.renderOrder = 10;
    modelo.add(seta);
  }
  modelo.rotation.x = -Math.PI / 2; // CAD/BIM usa Z para cima; o three.js usa Y
  cena.add(modelo);
  ajustarTamanho();
  const caixa = new THREE.Box3().setFromObject(modelo);
  const centro = caixa.getCenter(new THREE.Vector3()), raio = caixa.getSize(new THREE.Vector3()).length() / 2 || 1;
  camera.near = raio / 100;
  camera.far = raio * 100;
  // distância para o modelo ocupar quase toda a tela
  const distancia = (raio / Math.sin((camera.fov * Math.PI) / 360)) * 0.82;
  camera.position.copy(centro).add(new THREE.Vector3(1.2, 1.0, 1.6).normalize().multiplyScalar(distancia));
  camera.updateProjectionMatrix();
  controles.target.copy(centro);
}

function destacar(indice) {
  malhas.forEach((m, i) => {
    m.material.color.setHex(indice !== null && i === indice ? COR_ATIVA : COR);
    m.material.transparent = indice !== null && i !== indice;
    m.material.opacity = m.material.transparent ? 0.25 : 1;
  });
}

// ---------------------------------------------------------------- formatos e download
$('formatos').innerHTML = SAIDA.map((f) => `<label class="formato"><input type="radio" name="formato" value="${f.id}">
  <span><strong>${escapar(f.titulo)}</strong><small>${escapar(f.detalhe)}</small></span></label>`).join('');
document.querySelectorAll('input[name=formato]').forEach((i) => i.addEventListener('change', () => { $('baixar').disabled = !atual; }));

const nomeSeguro = (s) => (s.replace(/[^\p{L}\p{N}\- _]/gu, '_').trim() || 'biblioteca');

// ---------------------------------------------------------------- login (só para converter; o resto é livre)
// Acesso de testes: a senha é conferida no servidor (/api/conversor-login) e a sessão fica guardada neste navegador.
const CHAVE_SESSAO = 'conversor-bim-sessao';
const janelaLogin = $('janela-login'), formLogin = $('form-login');

function sessao() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE_SESSAO) || 'null');
    if (s && s.token && s.expira > Date.now()) return s;
  } catch { /* sessão corrompida */ }
  localStorage.removeItem(CHAVE_SESSAO);
  return null;
}

function mostrarSessao() {
  const s = sessao();
  $('sessao').hidden = !s;
  if (s) $('sessao-usuario').textContent = s.usuario;
}

$('sair').addEventListener('click', (e) => {
  e.preventDefault();
  localStorage.removeItem(CHAVE_SESSAO);
  mostrarSessao();
  estado($('estado-conversao'), 'Você saiu. Para converter de novo, entre com usuário e senha.');
});

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  const aviso = $('estado-login');
  const usuario = formLogin.usuario.value.trim(), senha = formLogin.senha.value;
  if (!usuario || !senha) return estado(aviso, 'Informe usuário e senha.', 'erro');
  const botao = formLogin.querySelector('button[type=submit]');
  botao.disabled = true;
  estado(aviso, 'Entrando…');
  try {
    const r = await fetch('/api/conversor-login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ usuario, senha }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.erro || 'Não foi possível entrar agora. Tente de novo em instantes.');
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify({ usuario: j.usuario, token: j.token, expira: j.expira }));
    formLogin.senha.value = '';
    estado(aviso, '');
    janelaLogin.close();
    mostrarSessao();
    if (depoisDoLogin === 'converter') converterEBaixar();
    else $('converter').scrollIntoView({ behavior: 'smooth' });
  } catch (erro) {
    estado(aviso, erro.message, 'erro');
    formLogin.senha.select();
  } finally {
    botao.disabled = false;
  }
});

$('pedir-acesso').addEventListener('click', (e) => {
  e.preventDefault();
  janelaLogin.close();
  formRetorno.querySelector('input[name=tipo][value="Sugestão"]').checked = true;
  formRetorno.mensagem.value = 'Gostaria de um acesso para converter bibliotecas no Conversor BIM.';
  estado($('estado-retorno'), '');
  janelaRetorno.showModal();
  formRetorno.nome.focus();
});

mostrarSessao();

// O que fazer depois de entrar: converter (botão "Converter e baixar") ou ir para a área de conversão (menu e topo)
let depoisDoLogin = 'rolar';
function pedirLogin(depois) {
  depoisDoLogin = depois;
  estado($('estado-login'), '');
  janelaLogin.showModal();
  (formLogin.usuario.value ? formLogin.senha : formLogin.usuario).focus();
}

document.querySelectorAll('[data-pedir-login]').forEach((a) => a.addEventListener('click', (e) => {
  if (sessao()) return; // já entrou: o link só leva até a área de conversão
  e.preventDefault();
  pedirLogin('rolar');
}));

$('baixar').addEventListener('click', () => {
  if (!document.querySelector('input[name=formato]:checked') || !atual) return;
  if (sessao()) return converterEBaixar();
  pedirLogin('converter');
});

async function converterEBaixar() {
  const formato = document.querySelector('input[name=formato]:checked')?.value;
  if (!formato || !atual) return;
  estado($('estado-conversao'), 'Convertendo…');
  $('baixar').disabled = true;
  await espera();
  try {
    const base = nomeSeguro(atual.nome);
    const { nome, dados } = converter(atual, formato, base);
    const s = SAIDA.find((x) => x.id === formato);
    const zip = new JSZip();
    zip.file(nome, dados);
    zip.file(`${base}.propriedades.json`, propriedadesJson(atual));
    zip.file('LEIA-ME.txt', [
      `Biblioteca: ${atual.nome}`,
      `Origem: ${atual.formatoOrigem}  ->  Destino: ${s.titulo} (${s.detalhe})`,
      `Peças: ${atual.pecas.length}`,
      '',
      'propriedades.json traz todos os dados de cada peça (fabricante, código, material, conectores...).',
      'OBJ, STL e PLY não guardam esses dados dentro do arquivo. Unidade de OBJ/STL/PLY/DXF: milímetros.',
      ...(atual.avisos.length ? ['', 'Avisos da conversão:', ...atual.avisos.map((a) => `- ${a}`)] : []),
      '', 'Convertido no navegador pelo Conversor BIM PipeSystem (em construção).',
      'Encontrou um erro ou tem uma sugestão? Use o botão "Relatar erro ou sugerir melhoria" na página do conversor.',
    ].join('\r\n'));
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
    const nomeZip = `${base}_${formato}.zip`;
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement('a'), { href: url, download: nomeZip }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    estado($('estado-conversao'), `Pronto: ${nomeZip}`, 'ok');
  } catch (erro) {
    console.error(erro);
    estado($('estado-conversao'), `Erro na conversão: ${erro.message}`, 'erro');
  } finally {
    $('baixar').disabled = false;
  }
}

// ---------------------------------------------------------------- erro ou sugestão
const janelaRetorno = $('janela-retorno'), formRetorno = $('form-retorno');
document.querySelectorAll('[data-abrir-retorno]').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.tipo) formRetorno.querySelector(`input[name=tipo][value="${b.dataset.tipo}"]`).checked = true;
  estado($('estado-retorno'), '');
  janelaRetorno.showModal();
  formRetorno.querySelector('textarea').focus();
}));
document.querySelectorAll('dialog [data-fechar]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

formRetorno.addEventListener('submit', async (e) => {
  e.preventDefault();
  const aviso = $('estado-retorno');
  if (!formRetorno.mensagem.value.trim()) return estado(aviso, 'Escreva o que aconteceu ou a sua sugestão.', 'erro');
  if (!formRetorno.nome.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formRetorno.email.value)) return estado(aviso, 'Informe seu nome e um e-mail válido.', 'erro');
  if (!formRetorno.privacidade.checked) return estado(aviso, 'É preciso aceitar a Política de Privacidade.', 'erro');
  const arq = formRetorno.arquivo.files[0];
  if (arq && arq.size > 4 * 1024 * 1024) return estado(aviso, 'O arquivo passa de 4 MB.', 'erro');
  const tipo = formRetorno.tipo.value;
  formRetorno.assunto.value = `Conversor BIM: ${tipo}`;
  // contexto técnico ajuda a reproduzir o problema (sem o arquivo convertido, que não sai do computador)
  formRetorno.contexto.value = [
    atual ? `Biblioteca aberta: ${atual.nome} (${atual.formatoOrigem}, ${atual.pecas.length} peças)` : 'Nenhuma biblioteca aberta',
    `Navegador: ${navigator.userAgent}`, `Tela: ${innerWidth}x${innerHeight}`,
  ].join(' | ');
  const botao = formRetorno.querySelector('button[type=submit]');
  botao.disabled = true;
  estado(aviso, 'Enviando…');
  try {
    const r = await fetch('/api/enviar', { method: 'POST', body: new FormData(formRetorno) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.erro || 'Não foi possível enviar agora.');
    estado(aviso, 'Recebido, obrigado! Vamos analisar e responder por e-mail.', 'ok');
    formRetorno.mensagem.value = '';
    formRetorno.arquivo.value = '';
    setTimeout(() => janelaRetorno.close(), 2500);
  } catch (erro) {
    estado(aviso, `${erro.message} Se preferir, escreva para info@pipesystem.com.br.`, 'erro');
  } finally {
    botao.disabled = false;
  }
});

// ---------------------------------------------------------------- compartilhar o link
const linkPagina = location.origin + location.pathname.replace(/\/$/, '');
const textoConvite = 'Conversor gratuito de bibliotecas BIM/CAD de fabricantes (IFC, STEP, DWG/DXF, Revit, SketchUp), da PipeSystem:';
$('link-pagina').value = linkPagina;
$('compartilhar-whatsapp').href = `https://wa.me/?text=${encodeURIComponent(`${textoConvite} ${linkPagina}`)}`;
$('compartilhar-email').href = `mailto:?subject=${encodeURIComponent('Conversor de bibliotecas BIM/CAD')}&body=${encodeURIComponent(`${textoConvite}\n${linkPagina}`)}`;
$('compartilhar-linkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(linkPagina)}`;
document.querySelectorAll('[data-compartilhar]').forEach((b) => b.addEventListener('click', async () => {
  // no celular, usa a janela de compartilhar do próprio aparelho
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ title: 'Conversor BIM/CAD PipeSystem', text: textoConvite, url: linkPagina }); return; } catch { /* cancelado */ }
  }
  estado($('estado-compartilhar'), '');
  $('janela-compartilhar').showModal();
}));
$('copiar-link').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(linkPagina); } catch { $('link-pagina').select(); document.execCommand('copy'); }
  estado($('estado-compartilhar'), 'Link copiado.', 'ok');
});
