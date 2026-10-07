// claude---(testes-camadas) As fontes que têm contorno (rodas de metal, clear wheels, tracks e o fundo 4D): a do contorno.test.ts (inventário) e a do pesado.
import { FONTES } from '../../pipeline/fontes.ts';

export const RODAS = FONTES.filter((f) => /^(mw|cw|tr)-/.test(f.id) || f.fundo4d === true); // claude---(sistema-4d) e o fundo 4D
