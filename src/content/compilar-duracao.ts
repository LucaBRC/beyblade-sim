// claude---(contato-duracao)
// E* por par de materiais, para o contato bey × bey com duração (src/sim/subpassos-beys.ts, ConfigContato.duracao):
// E* = 1/((1 − ν₁²)/E₁ + (1 − ν₂²)/E₂) (Johnson 1985, eq. 4.22), com E e ν de data/fisica.ts → elasticidade (zamak,
// ABS/POM, borracha), resolvidos com o tuning. Não muda dado nem faixa: só lê.
import type { Material } from '../sim/bey-spec.ts';
import type { ChavePar } from '../sim/materiais.ts';
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

const PARES: readonly ChavePar[] = ['metal-metal', 'metal-plastico', 'metal-borracha', 'plastico-plastico', 'plastico-borracha', 'borracha-borracha'];

export function modulosEfetivos(dados: Dados): Record<ChavePar, number> {
  const el = dados.fisica?.elasticidade;
  if (!el) throw new Error('data/fisica.ts sem elasticidade: o contato com duração precisa de E e ν');
  const lado = (m: Material): number => {
    const nu = resolver(el[m].nu, `fisica.elasticidade.${m}.nu`, dados.tuning);
    return (1 - nu * nu) / resolver(el[m].E, `fisica.elasticidade.${m}.E`, dados.tuning);
  };
  return Object.fromEntries(PARES.map((par) => {
    const [a, b] = par.split('-') as [Material, Material];
    return [par, 1 / (lado(a) + lado(b))];
  })) as Record<ChavePar, number>;
}
