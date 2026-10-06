// claude---(replays-familia)
// M5 da revisão total: os 7 replays de referência só cobrem as pontas rf, lf, wb e es e nunca chegam ao fim de vida. Estes cobrem uma
// ponta de cada família até o bey PARAR, uma rodada pelo caminho da tela (preset Arcade, CPU, mesa e pós-rodada) e outro dt.
// Roda no Node (usa a bancada e a rodada da tela); `npm run replays:regerar` grava os JSON em tests/replays/.
import type { Dados } from '../content/carregar.ts';
import { criarPrng } from '../core/prng.ts';
import type { LaunchParams } from '../sim/comandos.ts';
import type { Replay } from './replay.ts';
import { comandosDeLancamento, criarBancada, rodarSolo, type Bancada } from './bancada/duelo.ts';
import { lancamento, perturbar, type Estilo } from './bancada/lancamentos.ts';
import { avancar, criarContexto, novaRodada } from './visao/batalha.ts';
import { replayDaRodada } from './visao/rodada-replay.ts';

type Entrada = Omit<Replay, 'hashes'>;

/** Depois do fim de vida o replay segue 1000 ticks (0,5 s): o estado parado também entra nos hashes. */
export const FOLGA_APOS_O_FIM = 1000;
/** Depois do resultado da rodada o replay segue 4000 ticks (2 s): a mesa e o bey que continua ativo (pós-rodada). */
export const FOLGA_POS_RODADA = 4000;

/** Uma ponta de cada família, todas no lançamento `fraco` da bancada com o giro multiplicado por `fator` (sem perturbação). O giro cheio
 * levaria a WD a 103 s e o B:D, o S e o EWD a mais de 200 s sem parar; com o fator o bey pára (esgota o giro e tomba) em 12 a 40 s de sim,
 * e o teste de replays (que roda todos) fica curto. Abaixo de ~0,15 o bey nem chega a girar de pé: seria um replay de tombo, não de vida. */
export const FAMILIAS: readonly { readonly nome: string; readonly bey: string; readonly estilo: Estilo; readonly fator?: number }[] = [
  { nome: 'familia-solo-bola-wd', bey: 'earth-eagle-145wd', estilo: 'fraco', fator: 0.3 }, // bola larga (WD), plástico, pára aos 39 s
  { nome: 'familia-solo-bola-bd', bey: 'phantom-orion-b-d', estilo: 'fraco', fator: 0.2 }, // fundo 4D B:D (bola com rolamento), 12 s
  { nome: 'familia-solo-afiada-s', bey: 'flame-sagittario-c145s', estilo: 'fraco', fator: 0.6 }, // afiada (S), 26 s
  { nome: 'familia-solo-plana-hf', bey: 'thermal-lacerta-wa130hf', estilo: 'fraco', fator: 0.5 }, // plana de plástico (HF), 16 s
  { nome: 'familia-solo-semiplana-rsf', bey: 'blitz-striker-100rsf', estilo: 'fraco', fator: 0.5 }, // borracha semi-plana (RSF), 14 s
  // EWD (bola larga; o espigão em rolamento não é modelado, claude---(tirar-ponta-solta)), 17 s
  { nome: 'familia-solo-solta-ewd', bey: 'evil-befall-uw145ewd', estilo: 'fraco', fator: 0.2 },
];

/** O lançamento da bancada (lado 0): com `fator`, o giro escalado e sem perturbação; sem, o estilo perturbado pela semente 1. */
function lancamentoDaFamilia(banc: Bancada, bey: string, estilo: Estilo, fator?: number): LaunchParams {
  const p = lancamento(banc.spec(bey), 0, estilo, banc.omegaLancador);
  return fator === undefined ? perturbar(p, criarPrng(1)) : { ...p, omega: p.omega * fator };
}

/** Um bey sozinho no BB-10 até parar (+ FOLGA_APOS_O_FIM). Se não parar em 150 s é erro: o replay perderia o ponto dele. */
function soloAteOFim(banc: Bancada, f: (typeof FAMILIAS)[number]): Entrada {
  const params = lancamentoDaFamilia(banc, f.bey, f.estilo, f.fator);
  const s = rodarSolo(banc, f.bey, 1, { params, tetoSegundos: 150 });
  if (s.fim?.tipo !== 'parou') throw new Error(`${f.nome}: esperava o fim de vida (parou), veio ${s.fim?.tipo ?? 'o teto de 150 s'}`);
  return {
    beys: [f.bey], estadio: 'bb10', semente: 1, ticks: s.ticks + FOLGA_APOS_O_FIM,
    comandos: [{ tick: 0, tipo: 'lancar', corpo: 0, params }],
  };
}

/** A rodada pelo caminho da tela (criarContexto + novaRodada, preset Arcade padrão, CPU com a Investida), até o resultado + a pós-rodada. */
export function rodadaDaTela(dados: Dados, a: string, b: string, semente: number, folga = FOLGA_POS_RODADA): Replay {
  const ctx = criarContexto(dados), r = novaRodada(ctx, a, b, semente, undefined, [], undefined, [true, true], true, { investida: true, cpu: true });
  let fimDaRodada = -1;
  while (r.mundo.tick < 60000) {
    avancar(r, ctx);
    if (r.resultado && fimDaRodada < 0) fimDaRodada = r.mundo.tick;
    if (fimDaRodada >= 0 && r.mundo.tick >= fimDaRodada + folga) break;
  }
  if (fimDaRodada < 0) throw new Error(`rodada ${a} x ${b} (semente ${semente}) sem resultado em 30 s`);
  return JSON.parse(JSON.stringify(replayDaRodada(r))) as Replay; // o que o arquivo guarda
}

/** Duelo no BB-10 a 4 kHz (dt = 1/4000), 5 s: os comandos dos lançamentos são os mesmos de qualquer duelo. */
function dueloA4kHz(a: string, b: string, dados: Dados): Entrada {
  const banc = criarBancada(dados, 'bb10');
  return { beys: [a, b], estadio: 'bb10', semente: 1, ticks: 20000, dt: 1 / 4000, comandos: comandosDeLancamento(banc, [banc.spec(a), banc.spec(b)], 1) };
}

/** Os replays novos (nome → entrada); `regerar-replays.ts` calcula os hashes e grava. */
export function referenciasFamilia(dados: Dados): Record<string, Entrada> {
  const banc = criarBancada(dados, 'bb10');
  const saida: Record<string, Entrada> = {};
  for (const f of FAMILIAS) saida[f.nome] = soloAteOFim(banc, f);
  const { hashes: _h, ...tela } = rodadaDaTela(dados, 'earth-eagle-145wd', 'flame-sagittario-c145s', 3);
  saida['familia-rodada-arcade-tela'] = tela; // WD x S, semente 3: ring-out aos 3,3 s e 2 s de mesa
  saida['familia-dt4000-duelo'] = dueloA4kHz('storm-pegasus-105rf', 'rock-leone-145wb', dados);
  return saida;
}
