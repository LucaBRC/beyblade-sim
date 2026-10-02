// claude---(content-dados-navegador)
// Carrega data/**/*.ts no navegador (Vite) e valida. No Node, usar tools/node/carregar-dados.ts.
import { validarModulos } from './carregar.ts';
import type { Dados } from './carregar.ts';

export function carregarDadosNavegador(): Dados {
  return validarModulos(import.meta.glob('/data/**/*.ts', { eager: true }));
}
