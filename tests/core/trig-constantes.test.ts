// claude---(trig)
// Cada coeficiente do porte tem o padrão de bits que o comentário do msun/fdlibm dá em hex: um dígito errado no
// literal decimal é o erro silencioso mais caro de um porte (o resultado continua "quase certo").
import { describe, it, expect } from 'vitest';
import { hex } from './trig-apoio.ts';
import { CONSTANTES_REDUCAO as R } from '../../src/core/trig/reducao.ts';
import { CONSTANTES_KERNELS as K } from '../../src/core/trig/kernels.ts';
import { CONSTANTES_ATAN as A } from '../../src/core/trig/atan.ts';
import { CONSTANTES_ASEN_ACOS as S } from '../../src/core/trig/asen-acos.ts';

const ESPERADO: [string, number, string][] = [
  ['INV_PIO2', R.INV_PIO2, '3FE45F306DC9C883'], ['PIO2_1', R.PIO2_1, '3FF921FB54400000'],
  ['PIO2_1T', R.PIO2_1T, '3DD0B4611A626331'], ['PIO2_2', R.PIO2_2, '3DD0B4611A600000'],
  ['PIO2_2T', R.PIO2_2T, '3BA3198A2E037073'], ['PIO2_3', R.PIO2_3, '3BA3198A2E000000'],
  ['PIO2_3T', R.PIO2_3T, '397B839A252049C1'],
  ['S1', K.S1, 'BFC5555555555549'], ['S2', K.S2, '3F8111111110F8A6'], ['S3', K.S3, 'BF2A01A019C161D5'],
  ['S4', K.S4, '3EC71DE357B1FE7D'], ['S5', K.S5, 'BE5AE5E68A2B9CEB'], ['S6', K.S6, '3DE5D93A5ACFD57C'],
  ['C1', K.C1, '3FA555555555554C'], ['C2', K.C2, 'BF56C16C16C15177'], ['C3', K.C3, '3EFA01A019CB1590'],
  ['C4', K.C4, 'BE927E4F809C52AD'], ['C5', K.C5, '3E21EE9EBDB4B1C4'], ['C6', K.C6, 'BDA8FAE9BE8838D4'],
  ...(['3FD5555555555563', '3FC111111110FE7A', '3FABA1BA1BB341FE', '3F9664F48406D637', '3F8226E3E96E8493',
    '3F6D6D22C9560328', '3F57DBC8FEE08315', '3F4344D8F2F26501', '3F3026F71A8D1068', '3F147E88A03792A6',
    '3F12B80F32F0A7E9', 'BEF375CBDB605373', '3EFB2A7074BF7AD4'].map((h, i): [string, number, string] => [`T[${i}]`, K.T[i]!, h])),
  ['PIO4', K.PIO4, '3FE921FB54442D18'], ['PIO4LO', K.PIO4LO, '3C81A62633145C07'],
  ...(['3FDDAC670561BB4F', '3FE921FB54442D18', '3FEF730BD281F69B', '3FF921FB54442D18']
    .map((h, i): [string, number, string] => [`ATANHI[${i}]`, A.ATANHI[i]!, h])),
  ...(['3C7A2B7F222F65E2', '3C81A62633145C07', '3C7007887AF0CBBD', '3C91A62633145C07']
    .map((h, i): [string, number, string] => [`ATANLO[${i}]`, A.ATANLO[i]!, h])),
  ...(['3FD555555555550D', 'BFC999999998EBC4', '3FC24924920083FF', 'BFBC71C6FE231671', '3FB745CDC54C206E',
    'BFB3B0F2AF749A6D', '3FB10D66A0D03D51', 'BFADDE2D52DEFD9A', '3FA97B4B24760DEB', 'BFA2B4442C6A6C2F',
    '3F90AD3AE322DA11'].map((h, i): [string, number, string] => [`aT[${i}]`, A.AT[i]!, h])),
  ['pi_o_4', A.PI_O_4, '3FE921FB54442D18'], ['pi_o_2', A.PI_O_2, '3FF921FB54442D18'],
  ['pi', A.PI, '400921FB54442D18'], ['pi_lo', A.PI_LO, '3CA1A62633145C07'],
  ['pi (acos)', S.PI, '400921FB54442D18'], ['pio2_hi', S.PIO2_HI, '3FF921FB54442D18'],
  ['pio2_lo', S.PIO2_LO, '3C91A62633145C07'], ['pio4_hi', S.PIO4_HI, '3FE921FB54442D18'],
  ['pS0', S.PS0, '3FC5555555555555'], ['pS1', S.PS1, 'BFD4D61203EB6F7D'], ['pS2', S.PS2, '3FC9C1550E884455'],
  ['pS3', S.PS3, 'BFA48228B5688F3B'], ['pS4', S.PS4, '3F49EFE07501B288'], ['pS5', S.PS5, '3F023DE10DFDF709'],
  ['qS1', S.QS1, 'C0033A271C8A2D4B'], ['qS2', S.QS2, '40002AE59C598AC8'], ['qS3', S.QS3, 'BFE6066C1B8D0159'],
  ['qS4', S.QS4, '3FB3B8C5B12E9282'],
];

describe('constantes do porte msun', () => {
  it.each(ESPERADO)('%s tem o padrão de bits do msun', (_nome, valor, esperado) => {
    expect(hex(valor)).toBe(esperado);
  });
});
