// Modelo neutro: a representação interna por onde toda conversão passa.
//   Formato A -> leitor -> Biblioteca (modelo neutro) -> gravador -> Formato B
// Unidade interna: metros. Eixo Z para cima (como IFC, Revit e CAD).

export class Conector {
  constructor(origem, direcao, diametro, fonte = 'geometria') {
    this.origem = origem;     // [x, y, z] centro da boca, em metros
    this.direcao = direcao;   // vetor unitário apontando para fora da peça
    this.diametro = diametro; // metros
    this.fonte = fonte;       // 'IFC' (do fabricante) ou 'geometria' (detectado)
  }

  comoDict() {
    const r = (x) => Math.round(x * 1e6) / 1e6;
    return { origem: this.origem.map(r), direcao: this.direcao.map(r), diametro: r(this.diametro), fonte: this.fonte };
  }
}

export class Peca {
  constructor(nome, vertices, faces, propriedades = {}, classe = 'IfcBuildingElementProxy', conectores = []) {
    this.nome = nome;
    this.vertices = vertices instanceof Float64Array ? vertices : Float64Array.from(vertices); // x,y,z,x,y,z... (m)
    this.faces = faces instanceof Uint32Array ? faces : Uint32Array.from(faces);                // triângulos a,b,c...
    this.propriedades = propriedades; // { grupo: { nome: valor } }
    this.classe = classe;             // classe IFC equivalente
    this.conectores = conectores;
  }

  get nVertices() { return this.vertices.length / 3; }
  get nTriangulos() { return this.faces.length / 3; }

  caixa() {
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < this.vertices.length; i += 3)
      for (let k = 0; k < 3; k++) {
        const v = this.vertices[i + k];
        if (v < min[k]) min[k] = v;
        if (v > max[k]) max[k] = v;
      }
    return this.vertices.length ? [min, max] : [[0, 0, 0], [0, 0, 0]];
  }
}

export class Biblioteca {
  constructor(nome, formatoOrigem) {
    this.nome = nome;
    this.formatoOrigem = formatoOrigem;
    this.pecas = [];
    this.avisos = [];
    this.familias = []; // ver agrupamento.js
  }

  resumo() {
    return {
      nome: this.nome,
      formato_origem: this.formatoOrigem,
      total_pecas: this.pecas.length,
      total_triangulos: this.pecas.reduce((s, p) => s + p.nTriangulos, 0),
      pecas: this.pecas.map((p) => {
        const [mn, mx] = p.caixa();
        return {
          nome: p.nome,
          classe: p.classe,
          triangulos: p.nTriangulos,
          dimensoes_mm: mn.map((a, i) => Math.round((mx[i] - a) * 10000) / 10),
          propriedades: p.propriedades,
          conectores: p.conectores.map((c) => ({ ...c.comoDict(), diametro_mm: Math.round(c.diametro * 10000) / 10 })),
        };
      }),
      familias: this.familias.map((f) => ({
        nome: f.nome, tipo: f.tipo,
        diametros_mm: f.tamanhos.map((t) => Math.round(t.diametro * 10000) / 10),
        pecas: f.tamanhos.map((t) => t.peca),
      })),
      avisos: this.avisos,
    };
  }
}

export function valorSimples(v) {
  if (v === null || v === undefined) return v;
  if (['string', 'number', 'boolean'].includes(typeof v)) return v;
  if (Array.isArray(v)) return v.join(', ');
  return String(v);
}

export const UNIDADES = { mm: 0.001, cm: 0.01, m: 1, pol: 0.0254, pe: 0.3048 };
