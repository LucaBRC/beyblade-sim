// claude---(fidelidade-slice)
// Comportamentos de duelo do slice: 5 (a defesa recebe menos coice) e 15 (a altura do track decide em que
// altura a roda bate). Previsões fixadas antes da calibração: nunca alvo dela. Nunca alargar.
// Cada teste mede tudo primeiro e só depois confere, para o relatório sair completo.
import { describe, it, expect } from 'vitest';
import { rodarDuelo } from '../../src/tools/bancada/duelo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { fonte, mm } from '../../src/content/autoria.ts';
import type { BeySpec } from '../../src/sim/bey-spec.ts';
import { contatoEntreBeys } from '../../src/sim/contato-beys.ts';
import { eixo } from '../../src/sim/corpo.ts';
import { DT, fundoDaPonta } from '../../src/sim/mundo.ts';
import { dot, sub } from '../../src/core/vec3.ts';
import { banc, PEGASUS, LEONE, registrar, sementes, trilhaDeChoques } from './apoio.ts';
import type { Sequencia } from './apoio.ts';

// só as sequências de choque interessam, não o fim do duelo: 20 s bastam e cortam o custo
const TETO = 20;
const mm1 = (x: number) => (x * 1000).toFixed(2);

describe('fidelidade: slice, duelos', () => {
  // Fonte (Beywiki/WBO, confiança média): o molde de 6 cilindros da Rock tem menos coice; a Leone é o bey de
  // defesa. "O mesmo golpe": o atacante é o Pegasus no lado 0, com as mesmas sementes, contra a Leone e contra
  // outro Pegasus no lado 1 (controle de mesmo sentido de giro e sem borracha). comandosDeLancamento sorteia o
  // lado 0 primeiro, então a semente dá o mesmo lançamento do atacante nos dois duelos; só o alvo muda.
  // Métrica: Δv horizontal médio do alvo por sequência de choque (a conta do teste 3). As massas são quase
  // iguais (36,2 g e 37,4 g), então a diferença tem de vir da forma e da ponta, não da massa; m·Δv vai junto
  // no relatório para separar as duas. Limite: o Pegasus alvo leva ≥ 1,25× o coice da Leone (a convenção
  // de 1,25× a 1,3× dos testes 3 e 9 para "diferença que se vê").
  it('5. sob o mesmo atacante, o Pegasus alvo recebe ≥ 1,25× o coice por choque da Leone (30 sementes)', () => {
    const medir = (alvo: string) => {
      const qs: Sequencia[] = sementes(30).flatMap((s) => {
        const t = trilhaDeChoques();
        rodarDuelo(banc, PEGASUS, alvo, s, { tetoSegundos: TETO, aoPasso: t.aoPasso });
        return t.sequencias.filter((q) => q.depois !== null);
      });
      const dv = (q: Sequencia) => Math.hypot(q.depois!.vh[1][0] - q.antes.vh[1][0], q.depois!.vh[1][1] - q.antes.vh[1][1]);
      const media = qs.reduce((a, q) => a + dv(q), 0) / qs.length;
      return { media, impulso: media * banc.spec(alvo).massa, n: qs.length };
    };
    const leone = medir(LEONE), pegasus = medir(PEGASUS);
    registrar(5, `alvo Leone: Δv ${leone.media.toFixed(3)} m/s, m·Δv ${(leone.impulso * 1000).toFixed(2)} mN·s (${leone.n} sequências); ` +
      `alvo Pegasus: Δv ${pegasus.media.toFixed(3)} m/s, m·Δv ${(pegasus.impulso * 1000).toFixed(2)} mN·s (${pegasus.n}); ` +
      `razão ${(pegasus.media / leone.media).toFixed(2)}×`);
    expect(leone.n).toBeGreaterThan(0);
    expect(pegasus.n).toBeGreaterThan(0);
    expect(pegasus.media).toBeGreaterThanOrEqual(1.25 * leone.media);
  });

  // Fonte (Beywiki/WBO): o 105 é superado por 85, 90 e 100 porque a altura do track decide em que altura a
  // roda bate. Os dados não separam 105 de 145 (Pegasus 15,0 mm fixo; Leone 15,75 mm, meio da faixa), então
  // o Pegasus é recompilado pelo caminho real (compilarBey) com a roda a 15 e a 19 mm (+4 mm, de 105 para
  // 145): contorno, l e I1 mudam juntos. Contra a Leone fixa, a altura de cada choque é medida no quadro da
  // Leone (acima do fundo da ponta dela, ao longo do eixo), uma amostra por choque (no tick do fato), para
  // um contato longo não pesar mais. Limite (dado no pedido): a média sobe junto, com ≥ 50% da diferença de
  // altura. Só um dos dois beys sobe, então a faixa de sobreposição das rodas sobe ~metade: daí os 50%.
  it('15. Pegasus com a roda 4 mm mais alta: a altura média dos choques com a Leone sobe ≥ 2 mm (20 sementes)', async () => {
    const dados = await carregarDadosNode();
    const comAltura = (milimetros: number): BeySpec => {
      const bey = dados.beys.get(PEGASUS)!;
      const beys = new Map(dados.beys).set(PEGASUS, { ...bey, alturaDaRoda: mm(milimetros, fonte('design', 'variante do teste 15')) });
      return { ...compilarBey(PEGASUS, { ...dados, beys }), id: `${PEGASUS}-roda-${milimetros}` };
    };
    const medir = (milimetros: number) => {
      const spec = comAltura(milimetros);
      const alturas: number[] = [];
      let nulos = 0;
      for (const s of sementes(20)) {
        // o ponto do choque do tick t sai do estado do fim do tick t − 1 (o que o laço de contatos viu; a
        // gravidade só muda v): depois do passo, os beys já se afastaram além da margem e o contato some
        let antes: number | null = null;
        rodarDuelo(banc, spec, LEONE, s, {
          tetoSegundos: TETO,
          aoPasso: (m, fatos) => {
            if (fatos.some((f) => f.tipo === 'choque')) { if (antes === null) nulos++; else alturas.push(antes); }
            const [a, b] = m.corpos as [typeof m.corpos[0], typeof m.corpos[0]];
            const k = a.ativo && b.ativo ? contatoEntreBeys(a, b, m.materiais, DT) : null;
            antes = k ? dot(sub(k.contato.ponto, fundoDaPonta(b)), eixo(b)) : null;
          },
        });
      }
      return { hR: spec.roda.alturaBase, media: alturas.reduce((x, y) => x + y, 0) / alturas.length, n: alturas.length, nulos };
    };
    const baixo = medir(15), alto = medir(19);
    const subiu = alto.media - baixo.media, diferenca = alto.hR - baixo.hR;
    registrar(15, `roda a ${mm1(baixo.hR)} mm: choque a ${mm1(baixo.media)} mm (${baixo.n} choques, ${baixo.nulos} sem ponto); ` +
      `a ${mm1(alto.hR)} mm: ${mm1(alto.media)} mm (${alto.n}, ${alto.nulos} sem ponto); subiu ${mm1(subiu)} mm de ${mm1(diferenca)} mm ` +
      `(${((100 * subiu) / diferenca).toFixed(0)}%)`);
    expect(baixo.n).toBeGreaterThan(0);
    expect(alto.n).toBeGreaterThan(0);
    expect(subiu).toBeGreaterThanOrEqual(0.5 * diferenca);
  });
});
