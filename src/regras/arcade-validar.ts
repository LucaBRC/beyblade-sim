// claude---(a1-colunas)
// A validação das regras arcade (saiu de arcade.ts pelo limite de 200 linhas): erro claro em vez de NaN na física.
import type { RegrasArcade } from './arcade.ts';

// claude---(arcade-regras)
const positivo = (x: number): boolean => x > 0 && Number.isFinite(x);
export function validarJogo(r: RegrasArcade): void {
  for (const k of ['hp', 'danoEscala', 'atracao'] as const) {
    const x = r[k];
    if (x !== null && !(k === 'hp' ? positivo(x) : x >= 0 && Number.isFinite(x))) throw new Error(
      `${k} ${x}: tem de ser ${k === 'hp' ? '> 0' : '≥ 0'} e finito (ou null, a física pura)`
    );
  }
  if (r.danoTeto !== null && !(r.danoTeto > 0 && r.danoTeto <= 1)) throw new Error(`danoTeto ${r.danoTeto}: tem de estar em (0, 1] (ou null, sem teto)`);
  if (
    r.danoRampa !== null && !(r.danoRampa >= 0 && Number.isFinite(r.danoRampa))
  ) throw new Error(`danoRampa ${r.danoRampa}: tem de ser ≥ 0 e finita (ou null)`);
  const ima = r.imaCentro; // claude---(ima-centro)
  if (ima !== null && !(ima.aceleracao >= 0 && Number.isFinite(ima.aceleracao) && ima.inicio >= 0 && ima.inicio < 1 && positivo(ima.vReferencia))) {
    throw new Error(`imaCentro ${JSON.stringify(ima)}: aceleracao ≥ 0 e finita, inicio em [0, 1), vReferencia > 0 e finita (ou null, sem ímã)`);
  }
  for (const a of r.corpos ?? []) {
    // claude---(arcade-status) spd, pas
    if (![a.atk, a.def, a.sta, a.spd ?? 1, a.pas ?? 1].every(positivo)) throw new Error(
      `atributos ${JSON.stringify(a)}: ATK, DEF, STA, SPD e pas têm de ser > 0 e finitos`
    );
  }
  // claude---(busca-familia)
  if (r.buscaPorCorpo && !r.buscaPorCorpo.every((w) => w >= 0 && w <= 2)) throw new Error(
    `buscaPorCorpo ${JSON.stringify(r.buscaPorCorpo)}: cada peso em [0, 2]`
  );
  const m = r.statusModelo; // claude---(arcade-status) só 0, 1 e 2 têm protótipo; 3 e 4 existem só no documento
  // claude---(balanceamento-diag)
  if (
    r.handicapMassa !== undefined && !(r.handicapMassa >= 0 && r.handicapMassa <= 4)
  ) throw new Error(`handicapMassa ${r.handicapMassa}: tem de estar em [0, 4]`);
  const q = r.equilibrio; // claude---(balanceamento-v3)
  // claude---(balanceamento-v3)
  if (
    q !== undefined && !(
      q.recuo >= 0 && q.recuo <= 4 && q.inclinacao >= 0 && q.inclinacao <= 4 && q.elastico >= 0 && q.elastico <= 50 && q.tetoElastico >= 0 && q.tetoElastico
        <= 1
    )
  ) throw new Error(`equilibrio ${JSON.stringify(q)}: recuo e inclinacao em [0, 4]; elastico em [0, 50]; tetoElastico em [0, 1]`);
  const tri = r.triangulo; // claude---(triangulo-tipos)
  if (
    tri !== undefined && !(tri.ganho >= 0 && Number.isFinite(tri.ganho) && positivo(tri.vRef))
  ) throw new Error(`triangulo ${JSON.stringify(tri)}: ganho ≥ 0 e finito, vRef > 0 e finita`);
  // claude---(triangulo-tipos-2)
  if (
    tri !== undefined && !(
      (tri.pressao ?? 0) >= 0 && (tri.desgaste ?? 0) >= 0 && Number.isFinite(tri.pressao ?? 0) && Number.isFinite(tri.desgaste ?? 0) && (
        !tri.pressao || positivo(tri.janela ?? 0)
      )
    )
  ) throw new Error(`triangulo ${JSON.stringify(tri)}: pressao e desgaste ≥ 0 e finitos; com pressao > 0, janela > 0 e finita`);
  if (m !== undefined && ![0, 1, 2].includes(m)) throw new Error(`statusModelo ${m}: só 0 (hoje), 1 e 2 (protótipos) existem`);
}
