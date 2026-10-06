// claude---(diag-saida)
// Diagnóstico das saídas (trilha diag-saida). Sem tela, sobre o master; não muda o sim.
//   node src/tools/diag/saida/saida.ts solo <bey> <sementes,...> [--teto 30] [--janela 0.5] [--desde s]
//   node src/tools/diag/saida/saida.ts duelo <beyA> <beyB> <semente> [--teto 30] [--janela 0.5]
// Imprime o carimbo, o fim, o resumo (alturas, energia do laço, Baumgarte, normal) e as janelas de 10 ms
// dos últimos --janela segundos (ou a partir de --desde segundos).

import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, comandosDeLancamento } from '../../bancada/duelo.ts';
import type { Bancada } from '../../bancada/duelo.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';
import { criarPrng } from '../../../core/prng.ts';
import type { Comando } from '../../../sim/comandos.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { rastrear } from './rastro.ts';
import type { Rastro } from './rastro.ts';
import { descreverFim, janelas, resumo } from './relatorio.ts';

const args = process.argv.slice(2);
const opcao = (nome: string, padrao: number): number => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? Number(args[i + 1]) : padrao;
};

export function comandosSolo(banc: Bancada, id: string, semente: number): Comando[] {
  const spec = banc.spec(id);
  return [{ tick: 0, tipo: 'lancar', corpo: 0, params: perturbar(lancamento(spec, 0, 'normal', banc.omegaLancador), criarPrng(semente)) }];
}

function imprimir(r: Rastro, corpos: number[]): void {
  console.log(`  fim: ${descreverFim(r)} · divergências sombra × real: ${r.divergencias} · ticks ${r.ticks.length}`);
  const ultimo = r.ticks.at(-1)!.tick;
  const desde = args.includes('--desde') ? opcao('desde', 0) * 2000 : ultimo - opcao('janela', 0.5) * 2000;
  for (const i of corpos) {
    console.log(`  corpo ${i}:`);
    for (const l of resumo(r, i)) console.log(l);
    for (const l of janelas(r, i, desde, opcao('largura', 20))) console.log('    ' + l);
  }
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('/diag/saida/saida.ts')) {
  const c = carimbar();
  console.log(`[diag-saida] ${rotulo(c)} · ${c.ramo} · ${c.quando} · ${args.join(' ')}`);
  const dados = await carregarDadosNode();
  const banc = criarBancada(dados);
  const teto = opcao('teto', 30);
  const modo = args[0];
  if (modo === 'solo') {
    const id = args[1]!;
    for (const s of args[2]!.split(',').map(Number)) {
      console.log(`\n== ${id} semente ${s} ==`);
      const r = rastrear(
        {
          chao: banc.chao, arena: banc.arena, materiais: banc.materiais, specs: [banc.spec(id)], comandos: comandosSolo(banc, id, s), semente: s,
          tetoSegundos: teto
        }
      );
      imprimir(r, [0]);
    }
  } else if (modo === 'duelo') {
    const specs = [banc.spec(args[1]!), banc.spec(args[2]!)] as const;
    const s = Number(args[3]);
    console.log(`\n== duelo ${args[1]} × ${args[2]} semente ${s} ==`);
    const r = rastrear(
      { chao: banc.chao, arena: banc.arena, materiais: banc.materiais, specs, comandos: comandosDeLancamento(banc, specs, s), semente: s, tetoSegundos: teto }
    );
    imprimir(r, [0, 1]);
  } else {
    console.error('uso: node src/tools/diag/saida/saida.ts solo <bey> <sementes> | duelo <a> <b> <semente>');
    process.exit(2);
  }
}
