// claude---(ponta-cs)
// Diagnóstico da queixa "a ponta do Ray Striker (CS) trava o bey no chão". Variantes da ponta SÓ EM MEMÓRIA, todas no mesmo corpo (o Ray):
// 2×2 de μ × raioGiro (A–D), a ponta da RF no Ray e, só como referência, a Storm RF e o Flame S com o corpo deles. Por variante, a mediana
// e o mín–máx de N sementes; ao fim de cada cenário, os critérios 0–3 do plano (rascunhos/relatorios/ponta-cs-plano.md §3).
//   node src/tools/diag/ponta-cs/medir.ts [--sementes 10] [--segundos 5] [--oponente rock-leone-145wb] [--limiares 8,13]
//                                         [--so solo|duelo|arcade] [--sem-refs] [--lanc0]
// --lanc0: lança em pé (inclinação 0; o resto da perturbação igual), para ver se a ponta afiada se inclina sozinha ou só herda os 10° do lançamento.
// Cenários: solo e duelo (física pura, bancada) e arcade (solo e duelo com as regras e o ar da batalha, como em arcade-feel/inclinacao.ts).
// A velocidade horizontal e o resto contam de 0,5 s em diante. Pela fila de medição (comFila).
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada } from '../../bancada/duelo.ts';
import { criarContexto } from '../../visao/batalha.ts';
import { comFila } from '../saida/fila-diag.ts';
import { criterios } from './criterios.ts';
import type { Medidas } from './criterios.ts';
import { rodar } from './rodar.ts';
import type { Cena, Medida, Opcoes } from './rodar.ts';
import { tabela } from './tabela.ts';
import type { Grupo } from './tabela.ts';
import { variantes } from './variantes.ts';

const args = process.argv.slice(2);
const opcao = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? (args[i + 1] as string) : p; };
const SEMENTES = Number(opcao('sementes', '10')), SEGUNDOS = Number(opcao('segundos', '5')), OPONENTE = opcao('oponente', 'rock-leone-145wb');
const LIMIARES = opcao('limiares', '8,13').split(',').map(Number);
const SO = opcao('so', 'todos');
const COM_REFS = !args.includes('--sem-refs');
const EM_PE = args.includes('--lanc0');
const REF_RF = 'storm-pegasus-105rf', REF_S = 'flame-sagittario-c145s', RAY = 'ray-unicorno-d125cs';

if (![SEMENTES, SEGUNDOS, ...LIMIARES].every((x) => Number.isFinite(x) && x > 0)) throw new Error('sementes, segundos e limiares: números > 0');
if (!['todos', 'solo', 'duelo', 'arcade'].includes(SO)) throw new Error(`--so ${SO}: use solo, duelo ou arcade`);

await comFila(`ponta-cs medir ${args.join(' ')}`, async () => {
  const c = carimbar();
  console.log(`[ponta-cs] ${rotulo(c)} · ${c.ramo} · ${c.quando} · medir ${args.join(' ')}`);
  if (c.sujo) console.log('[ponta-cs] AVISO: há mudança sem commit; esta medida não vale como evidência de um commit');
  const dados = await carregarDadosNode();
  const banc = criarBancada(dados);
  const ctx = criarContexto(dados);
  const arcade = compilarArcade(dados);
  console.log(`regras arcade: ${JSON.stringify(arcade.regras)} · escalaAr ${arcade.escalaAr}`);
  const vars = variantes(banc.spec(RAY), { rf: banc.spec(REF_RF).ponta, s: banc.spec(REF_S).ponta });

  const cenarios: { nome: string; cena: Cena; op: Opcoes; duelo: boolean; so: string }[] = [];
  const fisica: Opcoes = { segundos: SEGUNDOS, limiares: LIMIARES, ...(EM_PE ? { emPe: true } : {}) }, comRegras: Opcoes = { ...fisica, arcade };
  for (const duelo of [false, true]) {
    const par = duelo ? `duelo (oponente ${OPONENTE}, lado 0 = o bey medido)` : 'solo';
    cenarios.push({ nome: `${par} · física pura`, cena: banc, op: fisica, duelo, so: duelo ? 'duelo' : 'solo' });
    cenarios.push({ nome: `${par} · arcade`, cena: ctx, op: comRegras, duelo, so: 'arcade' });
  }
  for (const cen of cenarios) {
    if (SO !== 'todos' && SO !== cen.so) continue;
    const rodarTodas = (corpo: BeySpec): Medida[] => {
      const out: Medida[] = [];
      for (let s = 1; s <= SEMENTES; s++) out.push(rodar(cen.cena, cen.duelo ? [corpo, banc.spec(OPONENTE)] : [corpo], s, cen.op));
      return out;
    };
    console.log(`\n## ${cen.nome} · ${SEMENTES} sementes · ${SEGUNDOS} s${EM_PE ? ' · LANÇADA EM PÉ (inclinação 0)' : ''} · mediana [mín–máx]\n`);
    const grupos: Grupo[] = vars.map((v) => ({ id: v.id, nome: v.nome, medidas: rodarTodas(v.spec) }));
    const refs = COM_REFS
      ? [REF_RF, REF_S].map((id): Grupo => ({ id, nome: `ref. ${id} (outro corpo, fora do critério)`, medidas: rodarTodas(banc.spec(id)) }))
      : [];
    console.log(tabela([...grupos, ...refs], LIMIARES).join('\n'));
    const por = Object.fromEntries(grupos.map((g) => [g.id, g.medidas])) as unknown as Medidas;
    console.log(`\n${criterios(por, LIMIARES).map((l) => `- ${l}`).join('\n')}`);
  }
});
