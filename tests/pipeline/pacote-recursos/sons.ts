// claude---(pacote-no-portao) Os nomes de som que o app:pacote exige no manifesto (electron/recursos.mjs), a mesma lista, sem cópia.
// O .mjs não tem declaração de tipos: a importação fica só aqui, com o tipo dito à mão.
// @ts-expect-error TS7016: electron/recursos.mjs é JavaScript sem .d.mts
import { SONS_OBRIGATORIOS as lista } from '../../../electron/recursos.mjs';

export const SONS_OBRIGATORIOS: readonly string[] = lista as readonly string[];
