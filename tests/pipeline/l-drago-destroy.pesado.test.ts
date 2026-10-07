// claude---(testes-camadas) L2 (pesada): lê o acervo; roda por npm run testes:pesados e pelo portão, não no vitest comum (vite.config.ts).
// claude---(integra-stl) As malhas do L-Drago Destroy F:S contra o acervo: o modo Absorção (o STL do frame girado) é o frame do
// Ataque girado 180° (o que o content faz com o contorno), a borracha do core fica dentro do core, e o glb desmontado em
// frame e core põe os dois a ~1,8 mm um do outro, como a pilha da física.
import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { contornoDe } from '../../pipeline/contorno.ts';
import { ACERVO, FONTES, carregarBorracha, carregarTriangulos } from '../../pipeline/fontes.ts';
import { lerStl } from '../../pipeline/malha.ts';
import { faixaY, lerGlb } from '../../pipeline/glb.ts';
import { manifestoDoBey } from '../../pipeline/manifesto-bey.ts';
import { MODELOS_PRONTOS } from '../../pipeline/modelos-prontos.ts';
import { ausentes, describeAssets, itAssets } from './exige-assets.ts'; // claude---(testes-camadas)

const mm = 1e-3;
const PASTA = join(ACERVO, 'modelagem/fisica/l-drago-destroy-f-s');
const emMetros = (t: Float64Array): Float64Array => t.map((x) => x * mm);

describeAssets('L-Drago Destroy F:S (acervo)', ausentes(PASTA), () => {
  it('o frame da Absorção é o do Ataque girado 180° no eixo (64 das 128 amostras)', () => {
    const ataque = contornoDe(emMetros(carregarTriangulos(FONTES.find((f) => f.id === 'mw-l-drago-destroy')!)), { n: 128, alturaFaixa: mm });
    const tri = lerStl(readFileSync(join(PASTA, 'mw-l-drago-destroy-frame-absorcao--metal.stl'))).triangulos;
    const absorcao = contornoDe(emMetros(tri), { n: 128, alturaFaixa: mm });
    expect(absorcao).toHaveLength(ataque.length);
    // as duas malhas foram exportadas à parte (a do Absorção é a girada e refeita, não uma cópia): erro médio pequeno, e as
    // poucas amostras que fogem são de borda de setor ou da fatia de cima (yMax 9,400 contra 9,398 mm)
    const d = ataque.flatMap((f, i) => f.raios.map((r, k) => Math.abs(absorcao[i]!.raios[(k + 64) % 128]! - r)));
    expect(d.reduce((a, b) => a + b, 0) / d.length / mm).toBeLessThan(0.1);
    expect(d.filter((x) => x > 0.1 * mm).length / d.length).toBeLessThan(0.02);
  });

  it('a borracha do core (STL à parte, subida 0,127 mm) fica dentro do core e é o de fora em parte da volta', () => {
    const f = FONTES.find((x) => x.id === 'cw-l-drago-destroy')!;
    const todo = contornoDe(emMetros(carregarTriangulos(f)), { n: 128, alturaFaixa: mm });
    const borracha = contornoDe(emMetros(carregarBorracha(f)!), { n: 128, alturaFaixa: mm, extensao: [todo[0]!.y0, todo.at(-1)!.y1] });
    // as duas malhas foram fechadas à parte: das 483 amostras com borracha, 2 passam do core mais que 0,05 mm (no máximo
    // 0,136); sem a subida de 0,127 mm (ou com 0,10 / 0,15) a borracha sai do core em até 12–22 mm, então o registro é esse
    const fora = borracha.flatMap((b, i) => b.raios.map((r, k) => (r > 0 ? r - todo[i]!.raios[k]! : -Infinity)));
    expect(Math.max(...fora) / mm).toBeLessThan(0.15);
    expect(fora.filter((x) => x > 0.05 * mm).length).toBeLessThanOrEqual(2);
    let deFora = 0;
    for (let k = 0; k < 128; k++) {
      const fora = Math.max(...todo.map((x) => x.raios[k]!));
      if (Math.max(...borracha.map((x) => x.raios[k]!)) >= fora - 0.05 * mm) deFora++;
    }
    expect(deFora / 128).toBeGreaterThan(0.3);
    expect(deFora / 128).toBeLessThan(0.6);
  });

  const glb = join(ACERVO, MODELOS_PRONTOS['l-drago-destroy-f-s']!);
  itAssets('no glb, o frame fica a 1,8 mm do core, como na pilha (diferença ≤ 0,05 mm)', ausentes(glb), () => {
    const { json } = lerGlb(readFileSync(glb));
    const no = (nome: string) => json.nodes.find((n) => n.name === nome)!;
    const glbMm = (faixaY(json, no('mw-l-drago-destroy-frame'))[0] - faixaY(json, no('mw-l-drago-destroy-core'))[0]) / mm;
    const p = manifestoDoBey('l-drago-destroy-f-s').pecas;
    const dy = (id: string) => p.find((x) => x.id === id)!.dyM / mm;
    const pilhaMm = dy('mw-l-drago-destroy') - dy('cw-l-drago-destroy');
    expect(pilhaMm).toBeCloseTo(1.823, 6);
    expect(Math.abs(glbMm - pilhaMm)).toBeLessThan(0.05);
  });
});
