// claude---(oraculo-mujoco)
// Oráculo MuJoCo: roda os cenários no nosso sim e imprime nosso × MuJoCo × analítico, com o erro.
// uso: npm run oraculo                  (lê oraculo/resultados/*.json, que o Python grava)
//      npm run oraculo -- --parametros  (grava oraculo/parametros.json para o Python)
// Ver oraculo/LEIA-ME.md.

import { writeFileSync } from 'node:fs';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { corpoDoOraculo, parametrosDoOraculo } from './parametros.ts';
import { ARQUIVO_PARAMETROS, conferirParametros, lerResultado } from './resultados.ts';
import { tabelaChoque, tabelaContensou, tabelaPrecessao } from './tabelas.ts';

const dados = await carregarDadosNode();
if (process.argv.includes('--parametros')) {
  writeFileSync(ARQUIVO_PARAMETROS, JSON.stringify(parametrosDoOraculo(dados), null, 1) + '\n');
  console.log(`gravado ${ARQUIVO_PARAMETROS}`);
  process.exit(0);
}

const corpo = corpoDoOraculo(dados);
for (const [nome, tabela] of [['precessao', tabelaPrecessao], ['contensou', tabelaContensou], ['choque', tabelaChoque]] as const) {
  const r = lerResultado(nome);
  if (!r) {
    console.log(`\n== ${nome}: sem oraculo/resultados/${nome}.json (rode o Python; ver oraculo/LEIA-ME.md)`);
    continue;
  }
  const aviso = conferirParametros(r, corpo, nome);
  console.log(`\n== ${nome} (MuJoCo ${r.mujoco})${aviso ? `\n   AVISO: ${aviso}` : ''}`);
  console.table(tabela(corpo, r as never));
}
