// Página do conversor: tudo roda no navegador (os arquivos não saem do computador).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import JSZip from 'jszip';
import { ler, converter, propriedadesJson, ENTRADA, SAIDA } from './conversor/index.js';

const $ = (id) => document.getElementById(id);
const AQUI = new URL('./', import.meta.url);
const AMOSTRAS = ['conexoes_ppr.ifc', 'conexoes_ppr.step', 'conexoes_ppr.dxf', 'conexoes_ppr.obj'];
const NOME_TIPO = { luva: 'Luva', joelho: 'Joelho', te: 'Tê', cruzeta: 'Cruzeta', tampao: 'Tampão', outro: 'Peça' };
const TAMANHO_MAXIMO = 200 * 1024 * 1024;
let atual = null; // Biblioteca carregada

// ---------------------------------------------------------------- escolha do arquivo
const area = $('area-envio');
$('arquivo').addEventListener('change', (e) => e.target.files[0] && abrir(e.target.files[0]));
['dragenter', 'dragover'].forEach((ev) => area.addEventListener(ev, (e) => { e.preventDefault(); area.classList.add('arrastando'); }));
['dragleave', 'drop'].forEach((ev) => area.addEventListener(ev, (e) => { e.preventDefault(); area.classList.remove('arrastando'); }));
area.addEventListener('drop', (e) => e.dataTransfer.files[0] && abrir(e.dataTransfer.files[0]));
$('aceitos').textContent = ENTRADA.map((e) => e.toUpperCase()).join(', ');

for (const nome of AMOSTRAS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = nome.split('.').pop().toUpperCase();
  b.title = nome;
  b.addEventListener('click', async () => {
    estado($('estado-envio'), `Baixando a amostra ${nome}…`);
    const r = await fetch(new URL(`amostras/${nome}`, AQUI));
    abrir(new File([await r.blob()], nome));
  });
  $('lista-amostras').append(b);
}

function estado(el, texto, tipo = '') {
  el.textContent = texto;
  el.className = `estado ${tipo}`;
}

const espera = () => new Promise((r) => setTimeout(r, 30)); // deixa a tela atualizar antes do trabalho pesado

async function abrir(arquivo) {
  if (arquivo.size > TAMANHO_MAXIMO) return estado($('estado-envio'), 'Arquivo maior que 200 MB.', 'erro');
  const ext = arquivo.name.split('.').pop().toLowerCase();
  if (!ENTRADA.includes(ext)) return estado($('estado-envio'), `Formato .${ext} não suportado. Aceitos: ${ENTRADA.join(', ')}`, 'erro');
  estado($('estado-envio'), ['ifc', 'step', 'stp', 'iges', 'igs', 'brep'].includes(ext)
    ? `Lendo ${arquivo.name}… (na primeira vez o leitor ${ext.toUpperCase()} é baixado, pode levar alguns segundos)`
    : `Lendo ${arquivo.name}…`);
  $('passo-previa').classList.add('oculto');
  $('passo-conversao').classList.add('oculto');
  await espera();
  try {
    atual = await ler(new Uint8Array(await arquivo.arrayBuffer()), arquivo.name,
      { unidade: $('unidade').value, qualidade: $('qualidade').value });
    estado($('estado-envio'), `${arquivo.name} lido com sucesso.`, 'ok');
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
renderizador.setAnimationLoop(() => { controles.update(); renderizador.render(cena, camera); });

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
  camera.position.copy(centro).add(new THREE.Vector3(raio * 1.2, raio * 1.0, raio * 1.6));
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

$('baixar').addEventListener('click', async () => {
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
      '', 'Convertido no navegador pelo Conversor BIM PipeSystem (versão de testes).',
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
});
