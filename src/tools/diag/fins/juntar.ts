// claude---(diag-fins)
// Junta as fatias de D:\beyblade\renders\diag-fins\partes\ em relatorio.md e dados.json (npm run diag:fins:relatorio).
// Recusa fatias de commits diferentes ou com mudança sem commit (carimbo da medida: docs/agentes/LEIA-ME.md), a menos que
// --aceitar-misto. Fatias repetidas (mesmo estádio, confronto e semente) entram uma vez. Física pura (--fisica) vai numa seção à parte.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { orcamentoPorGrupo, causasPorConfronto } from './agregar.ts';
import { cadeiaPorCausa, distribuicaoEventos, finsDetalhe } from './agregar-eventos.ts';
import { secaoRelatorio } from './relatorio.ts';
import type { Registro } from './tipos.ts';
import type { Carimbo } from '../../carimbo/carimbo.ts';

const PASTA = 'D:\\beyblade\\renders\\diag-fins';
const pasta = process.argv.includes('--saida') ? process.argv[process.argv.indexOf('--saida') + 1]! : PASTA;
const misto = process.argv.includes('--aceitar-misto');

interface Fatia { carimbo: Carimbo; fisica: boolean; estadio: string; impactoMs: number; tetoS: number; registros: Registro[] }
const arquivos = readdirSync(join(pasta, 'partes')).filter((a) => a.endsWith('.json')).sort();
const fatias = arquivos.map((a) => ({ a, ...(JSON.parse(readFileSync(join(pasta, 'partes', a), 'utf8')) as Fatia) }));
if (!fatias.length) { console.error(`nenhuma fatia em ${join(pasta, 'partes')}`); process.exit(2); }

const carimbos = new Set(fatias.map((f) => `${f.carimbo.commit}${f.carimbo.sujo ? '*' : ''}`));
if (carimbos.size > 1 && !misto) {
  console.error(`fatias de carimbos diferentes (${[...carimbos].join(', ')}): rode de novo no mesmo commit ou passe --aceitar-misto`); process.exit(3);
}
if ([...carimbos].some((c) => c.endsWith('*')) && !misto) {
  console.error(`fatia medida com mudança sem commit (${[...carimbos].join(', ')}): não vale como evidência`); process.exit(3);
}

const juntar = (fisica: boolean): Registro[] => {
  const vistos = new Map<string, Registro>();
  for (const f of fatias.filter((x) => x.fisica === fisica)) for (const r of f.registros) vistos.set(`${r.estadio}|${r.confronto}|${r.semente}`, r);
  return [...vistos.values()];
};
const arcade = juntar(false), fisica = juntar(true);
const impacto = fatias[0]!.impactoMs, carimbo = [...carimbos].join(', ');

const md = [
  '# Diagnóstico de fins de partida (diag-fins)', '',
  `Carimbo: **${carimbo}** · ${fatias[0]!.carimbo.ramo} · ${new Date().toISOString()}`, '',
  `Beys de referência: ${
    ['storm-pegasus-105rf', 'rock-leone-145wb', 'flame-libra-t125es', 'dark-wolf-df145fs'].join(', ')
  }. 10 confrontos (6 pares + 4 espelhos), lados alternados, teto ${
    fatias[0]!.tetoS
  } s; as batalhas seguem o caminho da batalha ao vivo (preset Arcade de hoje). Evento de impacto: contatos do par até 150 ms sem contato; "impacto" = os primeiros ${impacto} ms do evento, "contínuo" = o resto.`,
  '',
  arcade.length ? secaoRelatorio(arcade, 'Arcade (o preset de hoje)') : '', fisica.length ? secaoRelatorio(fisica, 'Física pura (para comparar)') : '',
].join('\n');
writeFileSync(join(pasta, 'relatorio.md'), md);
const resumo = (r: Registro[]) => (
  {
    batalhas: r.length, causas: causasPorConfronto(r), orcamento: orcamentoPorGrupo(r), eventos: distribuicaoEventos(r), cadeia: cadeiaPorCausa(r),
    fins: finsDetalhe(r)
  }
);
writeFileSync(
  join(pasta, 'dados.json'),
  JSON.stringify({ carimbo, impactoMs: impacto, arcade: resumo(arcade), fisica: fisica.length ? resumo(fisica) : null, registros: { arcade, fisica } })
);
console.log(`relatorio.md e dados.json em ${pasta}: ${arcade.length} batalhas arcade, ${fisica.length} de física pura (${carimbo})`);
