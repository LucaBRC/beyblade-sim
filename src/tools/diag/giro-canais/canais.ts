// claude---(giro-ldrago)
// Observador do giro de UM bey, com a perda quebrada por canal do contato: ponta no piso, contorno (roda, anel, aletas) no piso
// por material, contorno na parede por material, ar, eixo (redistribuição) e resíduo. Só lê (Coletor + o contato que o observador entrega).
// O rótulo e o material vêm de coleta.rotulos (o mundo precisa de fatosContato { cada: 1 }); piso × parede, pela normal do contato.
import { Coletor } from '../fins/coletor.ts';
import type { ContatosDoPasso } from '../../../sim/contatos-passo.ts';
import type { ContatoGiro } from '../../../sim/observador-giro.ts';
import { giro } from '../../../sim/corpo.ts';
import type { Mundo } from '../../../sim/mundo.ts';

/** normal.y acima disto = piso (o fundo do BB-10 chega a ~30° na borda); abaixo = parede */
const NORMAL_PISO = 0.7;

export const CANAIS = [
  'ponta', 'rodaPisoMetal', 'rodaPisoBorracha', 'rodaPisoPlastico', 'paredeMetal', 'paredeBorracha', 'paredePlastico', 'ar', 'eixo', 'residuo',
] as const;
export type Canal = typeof CANAIS[number];
export type PerdaPorCanal = Record<Canal, number>;
export const novaPerda = (): PerdaPorCanal => Object.fromEntries(CANAIS.map((c) => [c, 0])) as PerdaPorCanal;

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export class ColetorCanais extends Coletor {
  /** perda por canal, rad/s (positivo = perdeu), bruto + devolução das regras, com o sinal do giro de lançamento */
  readonly canal = novaPerda();
  /** ticks com a roda (contorno) no piso por material, e na parede; ticks totais */
  readonly ticksRoda: Record<string, number> = { metal: 0, borracha: 0, plastico: 0, parede: 0 };
  ticks = 0;
  private coleta: ContatosDoPasso | null = null;
  private jaContou = new Set<string>();

  override pre(m: Mundo, coleta: ContatosDoPasso): void {
    super.pre(m, coleta);
    if (!this.sentido) { const g = giro(m.corpos[0]!); if (g) this.sentido = g < 0 ? -1 : 1; }
    this.coleta = coleta; this.jaContou.clear(); this.ticks++;
  }

  override contato(c: ContatoGiro): void {
    super.contato(c);
    const co = this.coleta!, idx = co.contatos.indexOf(c.k), rot = co.rotulos[idx];
    if (c.b >= 0 || !rot) return;
    const s = this.sentido || 1, perda = -s * (c.brutoA + c.devA);
    if (rot.par === 'ponta-chao') { this.canal.ponta += perda; return; }
    const mat = rot.materiais[0], parede = c.k.normal.y < NORMAL_PISO;
    this.canal[`${parede ? 'parede' : 'rodaPiso'}${cap(mat)}` as Canal] += perda;
    const chave = parede ? 'parede' : mat;
    if (!this.jaContou.has(chave)) { this.jaContou.add(chave); this.ticksRoda[chave] = (this.ticksRoda[chave] ?? 0) + 1; }
  }

  /** sinal do giro de lançamento (o do 1º tick com giro) */
  private sentido = 0;

  /** fecha o orçamento: ponta e contornos vêm dos canais; ar, eixo e resíduo, do Coletor */
  fechar(): PerdaPorCanal {
    const o = this.orc[0]!;
    return { ...this.canal, ar: o.ar, eixo: o.eixo, residuo: o.residuo + o.devolucaoPancada };
  }
}
