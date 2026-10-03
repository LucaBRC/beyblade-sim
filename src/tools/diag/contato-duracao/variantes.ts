// claude---(contato-duracao)
// As colunas da medida: sem nada (a física pura), o botão arcade a 75 N e o contato com duração (e as variações dele
// para a convergência no subpasso e a sensibilidade ao raio da quina).
import type { Dados } from '../../../content/carregar.ts';
import { modulosEfetivos } from '../../../content/compilar-duracao.ts';
import type { ConfigDuracao } from '../../../sim/manifold.ts';
import type { Extras } from './duelo.ts';

/** subpasso padrão, s (31,25 µs: 16 por tick a 2 kHz) e raio da quina padrão, m */
export const PASSO_PADRAO = 1 / 32000;
export const RAIO_PADRAO = 0.001;

export const configDuracao = (dados: Dados, passo = PASSO_PADRAO, raio = RAIO_PADRAO): ConfigDuracao =>
  ({ passo, raio, modulos: modulosEfetivos(dados) });

export function variantes(dados: Dados): Record<string, Extras> {
  const com = (passo?: number, raio?: number): Extras => ({ contato: { duracao: configDuracao(dados, passo, raio) } });
  return {
    nada: {},
    arcade75: { arcade: { forcaChoque: 75 } },
    duracao: com(),
    'duracao-h2': com(PASSO_PADRAO / 2),
    'duracao-h4': com(PASSO_PADRAO / 4),
    'duracao-r3': com(PASSO_PADRAO, 0.003),
  };
}
