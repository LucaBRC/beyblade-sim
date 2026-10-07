// claude---(atributos-v4)
// O duelar do confrontos/duelo.ts (as mesmas chamadas, o mesmo resultado) contando, por impacto bey × bey (a definição do arcade-coice: segmentar.ts),
// se o g do T3 bateu no teto gMax no 1º tick (Crivo, 2ª rodada da janela 2: a fração no teto ≤ 5% também na B final, com o elenco todo). Só lê o mundo.
// E as entradas cruas do g no 1º tick (|L| de antes do solver e a DEF dos 2 corpos), para a grade offline do β_I (grade-beta.ts; REGRA-BETA.md).
import type { ArcadeDaBatalha } from '../../../content/compilar-arcade.ts';
import { DT } from '../../../sim/mundo.ts';
import type { Vec3 } from '../../../core/vec3.ts';
import { avancar, novaRodada, type Contexto } from '../../visao/batalha.ts';
import { COICE_REARME } from '../../../regras/arcade-coice.ts';
import { TETO_S, type Resultado } from '../confrontos/duelo.ts';
import { segmentar } from '../choque-v4/segmentar.ts';
import { gDoTick } from '../choque-v4/abertura-tombo.ts';
import type { EntradaG } from './grade-beta.ts';

export interface ResultadoComTeto extends Resultado { readonly impactos: number; readonly noTeto: number; readonly entradas: EntradaG[] }

const norma = (L: Vec3): number => Math.sqrt(L.x * L.x + L.y * L.y + L.z * L.z);

export function duelarContandoTeto(ctx: Contexto, arcade: ArcadeDaBatalha, vermelho: string, azul: string, semente: number): ResultadoComTeto {
  const r = novaRodada(ctx, vermelho, azul, semente, arcade), m = r.mundo, teto = TETO_S / DT;
  const jns: number[] = [], bateu: boolean[] = [], ent: (EntradaG | null)[] = [];
  while (!r.resultado && m.tick < teto) {
    const L0: Vec3[] = m.corpos.map((c) => c.L);
    avancar(r, ctx);
    let jn = 0;
    const up = m.ultimoPasso;
    if (up) for (const p of up.coleta.pares) for (let k = p.inicio; k < p.fim; k++) jn += up.impulsos[k] as number;
    jns.push(jn); bateu.push(jn > 0 && gDoTick(m.arcade, m.estadoArcade.instantaneo.L, L0).noTeto);
    const f = m.estadoArcade.instantaneo.L, d = m.arcade.corpos;
    ent.push(jn > 0 ? { La: norma(f[0] ?? L0[0]!), Lb: norma(f[1] ?? L0[1]!), Da: d?.[0]?.def ?? 1, Db: d?.[1]?.def ?? 1 } : null);
  }
  const segs = segmentar(jns, COICE_REARME), contagem = { impactos: segs.length, noTeto: segs.filter((s) => bateu[s.inicio]).length,
    entradas: segs.flatMap((s) => (ent[s.inicio] ? [ent[s.inicio]!] : [])) };
  const res = r.resultado;
  if (!res) return { vencedor: null, fim: 'teto', duracao: TETO_S, ...contagem };
  return { vencedor: res.vencedor, fim: res.finalizacao, duracao: res.tick * DT, ...contagem };
}
