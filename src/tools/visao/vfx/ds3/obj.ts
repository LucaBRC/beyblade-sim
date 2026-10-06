// claude---(leva-efeitos-sons)
// Leitor de OBJ + MTL do bcres2obj.py (public/vfx/3ds/modelos/). Puro: devolve um bloco de geometria por TEXTURA (os grupos que
// dividem a textura entram juntos), sem as malhas de material sem textura (DummyMaterial: pontos de referência do .bcres).

export interface BlocoMalha {
  /** nome do PNG (public/vfx/3ds/) */
  readonly textura: string;
  /** xyz por vértice */
  readonly pos: number[];
  /** uv por vértice */
  readonly uv: number[];
  readonly idx: number[];
}

/** material → arquivo da textura (linhas `newmtl` e `map_Kd`). */
export function lerMtl(texto: string): Map<string, string> {
  const mapa = new Map<string, string>();
  let atual = '';
  for (const linha of texto.split(/\r?\n/)) {
    const t = linha.trim().split(/\s+/);
    if (t[0] === 'newmtl' && t[1]) atual = t[1];
    else if (t[0] === 'map_Kd' && t[1] && atual) mapa.set(atual, t[1]);
  }
  return mapa;
}

/** Lê o OBJ: triângulos (ou leques de n lados) por textura. Vértice repetido (mesmo v e vt) entra uma vez. */
export function lerObj(texto: string, materiais: ReadonlyMap<string, string>): BlocoMalha[] {
  const v: number[][] = [], vt: number[][] = [];
  const blocos = new Map<string, { b: BlocoMalha; vistos: Map<string, number> }>();
  let textura: string | undefined;
  for (const linha of texto.split(/\r?\n/)) {
    const t = linha.trim().split(/\s+/);
    const k = t[0];
    if (k === 'v') v.push([Number(t[1]), Number(t[2]), Number(t[3])]);
    else if (k === 'vt') vt.push([Number(t[1]), Number(t[2])]);
    else if (k === 'usemtl') textura = materiais.get(t[1] ?? '');
    else if (k === 'f' && textura !== undefined) {
      let alvo = blocos.get(textura);
      if (!alvo) { alvo = { b: { textura, pos: [], uv: [], idx: [] }, vistos: new Map() }; blocos.set(textura, alvo); }
      const ids = t.slice(1).map((p) => {
        const a = p.split('/');
        const chave = `${a[0]}/${a[1] ?? ''}`;
        let i = alvo.vistos.get(chave);
        if (i === undefined) {
          const p3 = v[Number(a[0]) - 1] ?? [0, 0, 0], p2 = vt[Number(a[1]) - 1] ?? [0, 0];
          i = alvo.b.pos.length / 3;
          alvo.b.pos.push(p3[0]!, p3[1]!, p3[2]!);
          alvo.b.uv.push(p2[0]!, p2[1]!);
          alvo.vistos.set(chave, i);
        }
        return i;
      });
      for (let j = 1; j + 1 < ids.length; j++) alvo.b.idx.push(ids[0]!, ids[j]!, ids[j + 1]!);
    }
  }
  return [...blocos.values()].map((x) => x.b);
}
