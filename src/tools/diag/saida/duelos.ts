// claude---(diag-saida)
// Lista os duelos de várias sementes (quem saiu, por onde, quando), para escolher um ring-out a rastrear.
//   node src/tools/diag/saida/duelos.ts <beyA> <beyB> [--sementes 20] [--teto 30] [--variante nome] (variantes.ts)

import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, rodarDuelo } from '../../bancada/duelo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { comFila } from './fila-diag.ts';
import { prepararVariante } from './variantes.ts';

const args = process.argv.slice(2);
const opcao = (nome: string, padrao: number): number => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? Number(args[i + 1]) : padrao;
};

await comFila(`diag-saida duelos ${args.join(' ')}`, async () => {
  const c = carimbar();
  console.log(`[diag-saida] ${rotulo(c)} · ${c.ramo} · ${c.quando} · duelos ${args.join(' ')}`);
  const dados = await carregarDadosNode();
  const nomes = args.includes('--variante') ? args[args.indexOf('--variante') + 1]!.split(',') : ['base'];
  const n = opcao('sementes', 20), teto = opcao('teto', 30);
  const lista = args.includes('--lista');
  for (const nome of nomes) {
    const { banc, spec, desfazer } = prepararVariante(dados, criarBancada(dados), nome);
    const a = spec(banc.spec(args[0]!)), b = spec(banc.spec(args[1]!));
    let saidas = 0, soma = 0;
    const lados = [0, 0];
    for (let s = 1; s <= n; s++) {
      const d = rodarDuelo(banc, a, b, s, { tetoSegundos: teto });
      const fim = d.fatos.find((f) => f.tipo === 'saiu' || f.tipo === 'parou');
      const choques = d.fatos.filter((f) => f.tipo === 'choque').length;
      soma += d.ticks / 2000;
      let txt = 'teto';
      if (fim?.tipo === 'saiu') {
        saidas++; lados[fim.corpo]!++; txt = `SAIU lado ${fim.corpo} ${fim.saida === null ? 'por cima da parede' : `pela saída ${fim.saida}`}`;
      }
      else if (fim?.tipo === 'parou') txt = `parou lado ${fim.corpo} (${fim.motivo})`;
      if (lista || nomes.length === 1) console.log(`${String(s).padStart(2)} ${(d.ticks / 2000).toFixed(2).padStart(6)} s  ${txt} · choques ${choques}`);
    }
    desfazer();
    console.log(`[${nome}] ring-outs ${saidas}/${n} (lado 0: ${lados[0]}, lado 1: ${lados[1]}) · duração média ${(soma / n).toFixed(1)} s`);
  }
});
