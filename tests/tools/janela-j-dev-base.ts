// claude---(janela-j)
// O que os testes da aba Dev dividem (modelo/canal e ações): as pastas do F1, os controles, um canal de mentira e uma ação montada sobre ele.
import { vi } from 'vitest';
import * as A from '../../src/tools/ajustes/protocolo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import { DevAcoes } from '../../src/tools/painel-arcade/nova/dev-acoes.ts';
import { DevCanal } from '../../src/tools/painel-arcade/nova/dev-canal.ts';
import { pastasDoDev } from '../../src/tools/painel-arcade/nova/dev-modelo.ts';
import type { Controle } from '../../src/tools/painel-arcade/nova/dev-modelo.ts';
import { canalFalso, catalogo, doArcade, novoEstado } from './janela-j-base.ts';

export const pastas = pastasDoDev(catalogo);
export const controles = pastas.flatMap((p) => p.grupos.flatMap((g) => g.controles));
export const estadoF1 = (valores: Record<string, number>, pendentes: string[], replay = false): unknown => (
  A.estado({ valores, pendentes, perfil: null, replay })
);

export function montar() {
  const canal = canalFalso(), aoMudar = vi.fn(), dev = new DevCanal(canal, aoMudar), e = novoEstado(), enviadasJ: Mensagem[][] = [];
  const acoes = new DevAcoes(e, dev, (ms) => { enviadasJ.push(ms); }, controles);
  return { canal, aoMudar, dev, e, enviadasJ, acoes };
}
export const meio = (c: Controle): number => (c.faixa!.min + c.faixa!.max) / 2;
/** um valor da tela (unidade humana) diferente do padrão do catálogo e dentro da faixa: o meio da faixa pode ser o próprio padrão */
export const outro = (c: Controle): number => {
  const quarto = (c.faixa!.max - c.faixa!.min) / 4, acima = c.valorHumano + quarto;
  return acima <= c.faixa!.max ? acima : c.valorHumano - quarto;
};
export const daJ = controles.find((c) => c.faixa && c.chave === 'arcade.giro.ar')!;
export const doF1 = controles.find((c) => c.faixa && c.faixa.max > c.faixa.min && c.faixa.minSi >= 0 && !(c.chave in doArcade))!;
