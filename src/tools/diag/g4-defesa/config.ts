// claude---(g4-defesa)
// Imprime a configuração EFETIVA da base (o que entrou de verdade) e a ficha física dos 6 beys: serve de cabeçalho do relatório.
//   node src/tools/diag/g4-defesa/config.ts
import { arcadeDaRodada } from '../../../content/atributos-rodada.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { DEFESAS, STAMINAS } from './pares.ts';
import { BASE_EXE } from './variantes.ts';

const d = await carregarDadosNode();
const antes = Object.fromEntries(Object.keys(BASE_EXE).map((k) => [k, d.tuning[k] ?? 'ausente']));
Object.assign(d.tuning, BASE_EXE);
console.log(`tuning do repositório nas 8 chaves da base: ${JSON.stringify(antes)}`);
console.log('| bey | tipo | massa g | I3 g·mm² | I1 g·mm² | l mm | ponta | raio mm | atrito | ar.c | flags (fechamento, arSoNoEixo, correcaoChao) |\n|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const id of [...DEFESAS, ...STAMINAS]) {
  const s = compilarBey(id, d);
  console.log(
    `| ${id} | ${d.beys.get(id)?.tipo} | ${
      (s.massa * 1000).toFixed(1)
    } | ${(s.I3 * 1e9).toFixed(0)} | ${(s.I1 * 1e9).toFixed(0)} | ${(s.l * 1000).toFixed(1)} | ${s.ponta.forma} | ${
      (s.ponta.raio * 1000).toFixed(2)
    } | ${s.ponta.atrito} | ${s.ar.c.toExponential(2)} | ${s.fechamentoGeometrico}, ${s.arSoNoEixo}, ${s.correcaoChao} |`
  );
}
const a = compilarArcade(d);
console.log(`\nregras do arcade da base: ${JSON.stringify(a.regras, (_k, v: unknown) => (typeof v === 'number' ? Number(v.toPrecision(4)) : v))}`);
console.log(`buscaFamilia ${JSON.stringify(a.buscaFamilia)} · escalaAr ${a.escalaAr}`);

// ATK, DEF e STA de cada bey na base (a nota da camada arcade; é o que `dano extra` e a perda passiva leem)
const ids = [...DEFESAS, ...STAMINAS];
const rodada = arcadeDaRodada(d, a, ids, []);
console.log('\n| bey | ATK | DEF | STA |\n|---|---|---|---|');
ids.forEach((id, i) => { const c = rodada.regras.corpos?.[i]; console.log(`| ${id} | ${c?.atk.toFixed(2)} | ${c?.def.toFixed(2)} | ${c?.sta.toFixed(2)} |`); });
