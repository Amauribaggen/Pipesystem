// DAE (COLLADA 1.4.1): formato aberto que todas as versões do SketchUp importam sem plugin
// (Arquivo → Importar → COLLADA). Cada peça vira um nó/componente com nome; os dados do
// fabricante vão num bloco <extra> (o SketchUp ignora; o conversor recupera ao ler de volta).
// Unidade: milímetros, eixo Z para cima.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
const id = (s, i) => `p${i}_${String(s).normalize('NFKD').replace(/[^A-Za-z0-9]/g, '_').slice(0, 40)}`;
const f6 = (x) => (Math.round(x * 1e6) / 1e6).toString();

export function gravarDae(bib) {
  const geoms = [], nos = [];
  bib.pecas.forEach((p, i) => {
    const gid = id(p.nome, i);
    const pos = [];
    for (let k = 0; k < p.vertices.length; k++) pos.push(f6(p.vertices[k] * 1000));
    const idx = Array.from(p.faces).join(' ');
    geoms.push(`    <geometry id="${gid}-geo" name="${esc(p.nome)}">
      <mesh>
        <source id="${gid}-pos">
          <float_array id="${gid}-pos-arr" count="${pos.length}">${pos.join(' ')}</float_array>
          <technique_common><accessor source="#${gid}-pos-arr" count="${p.nVertices}" stride="3">
            <param name="X" type="float"/><param name="Y" type="float"/><param name="Z" type="float"/>
          </accessor></technique_common>
        </source>
        <vertices id="${gid}-vtx"><input semantic="POSITION" source="#${gid}-pos"/></vertices>
        <triangles count="${p.nTriangulos}" material="material">
          <input semantic="VERTEX" source="#${gid}-vtx" offset="0"/>
          <p>${idx}</p>
        </triangles>
      </mesh>
    </geometry>`);
    const dados = JSON.stringify({ nome: p.nome, classe: p.classe, propriedades: p.propriedades, conectores: p.conectores.map((c) => c.comoDict()) });
    nos.push(`      <node id="${gid}" name="${esc(p.nome)}" type="NODE">
        <instance_geometry url="#${gid}-geo">
          <bind_material><technique_common><instance_material symbol="material" target="#cinza"/></technique_common></bind_material>
        </instance_geometry>
        <extra><technique profile="ConversorBIM"><dados>${esc(dados)}</dados></technique></extra>
      </node>`);
  });
  const agora = new Date().toISOString().slice(0, 19);
  return `<?xml version="1.0" encoding="utf-8"?>
<COLLADA xmlns="http://www.collada.org/2005/11/COLLADASchema" version="1.4.1">
  <asset>
    <contributor><authoring_tool>Conversor BIM PipeSystem</authoring_tool></contributor>
    <created>${agora}</created><modified>${agora}</modified>
    <unit name="millimeter" meter="0.001"/>
    <up_axis>Z_UP</up_axis>
  </asset>
  <library_effects>
    <effect id="cinza-fx"><profile_COMMON><technique sid="common"><lambert>
      <diffuse><color>0.62 0.66 0.72 1</color></diffuse>
    </lambert></technique></profile_COMMON></effect>
  </library_effects>
  <library_materials><material id="cinza" name="Conversor_BIM"><instance_effect url="#cinza-fx"/></material></library_materials>
  <library_geometries>
${geoms.join('\n')}
  </library_geometries>
  <library_visual_scenes>
    <visual_scene id="cena" name="${esc(bib.nome)}">
${nos.join('\n')}
    </visual_scene>
  </library_visual_scenes>
  <scene><instance_visual_scene url="#cena"/></scene>
</COLLADA>
`;
}

/** Recupera os dados gravados pelo conversor no <extra> de cada nó (nome do nó -> dados). */
export function dadosDoDae(texto) {
  const mapa = new Map();
  for (const m of texto.matchAll(/<node\b[^>]*\bname="([^"]*)"[\s\S]*?<dados>([\s\S]*?)<\/dados>/g)) {
    const des = (s) => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    try { mapa.set(des(m[1]), JSON.parse(des(m[2]))); } catch { /* bloco de outro programa */ }
  }
  return mapa;
}
