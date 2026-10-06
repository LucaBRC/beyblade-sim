// claude---(teto-primeiro-choque)
// Antes × depois do toggle `arcade.choque.soPrimeiro` na BATALHA (novaRodada + avancar, preset Arcade = data/tuning), por par.
//   npm run medir -- diag:teto-primeiro -- [--sementes 20] [--teto 30]
// Colunas: duração média (rodadas sem resultado contam o teto), ring outs, ring outs < 5 s e quantos pares tiveram o 1º choque fechado.
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { avancar, criarContexto, novaRodada } from '../../visao/batalha.ts';
import { DT } from '../../../sim/mundo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const PARES: readonly (readonly [string, string])[] = [
  ['storm-pegasus-105rf', 'rock-leone-145wb'], ['meteo-l-drago-lw105lf', 'flame-libra-t125es'], ['l-drago-destroy-f-s', 'fusion-hades-ad145swd'],
];
const args = process.argv.slice(2);
const opcao = (nome: string, padrao: number): number => { const i = args.indexOf(`--${nome}`); return i >= 0 ? Number(args[i + 1]) : padrao; };
const SEMENTES = opcao('sementes', 20), TETO = opcao('teto', 30);
const dados = await carregarDadosNode();
const ctx = criarContexto(dados);

function medir(a: string, b: string, ligado: boolean) {
  const arcade = compilarArcade({ ...dados, tuning: { ...dados.tuning, 'arcade.choque.soPrimeiro': ligado ? 1 : 0 } });
  let soma = 0, saidas = 0, cedo = 0, feitos = 0;
  for (let s = 1; s <= SEMENTES; s++) {
    const r = novaRodada(ctx, a, b, s * 7919, arcade);
    while (!r.resultado && r.mundo.tick < TETO / DT) avancar(r, ctx);
    const t = (r.resultado?.tick ?? r.mundo.tick) * DT;
    soma += r.resultado ? t : TETO;
    if (r.resultado?.finalizacao === 'ring-out') { saidas++; if (t < 5) cedo++; }
    feitos += r.mundo.estadoArcade.choqueFeito.length;
  }
  return `duração média ${(soma / SEMENTES).toFixed(2)} s · ring outs ${saidas}/${SEMENTES} (${
    ((100 * saidas) / SEMENTES).toFixed(0)
  }%) · < 5 s ${cedo}/${SEMENTES} · 1ºs choques fechados ${feitos}`;
}
console.log(`[medida] ${rotulo(carimbar())} ${SEMENTES} sementes, teto ${TETO} s, forca ${dados.tuning['arcade.choque.forca']} N`);
for (const [a, b] of PARES) {
  console.log(`\n${a} × ${b}`);
  console.log(`  desligado: ${medir(a, b, false)}`);
  console.log(`  ligado:    ${medir(a, b, true)}`);
}
