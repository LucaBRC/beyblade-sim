// claude---(sistema-4d) o Big Bang Pegasis F:D com os dados reais: fundo 4D (sem track) e a troca SF → borracha do F:D.
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const prontas = existsSync(join(raiz, 'data', 'geometria', 'bo-f-d.gerado.ts'));
const rpm = (w: number) => (w * 60) / (2 * Math.PI);

describe.skipIf(!prontas)('Big Bang Pegasis F:D (dados reais)', () => {
  it('compila sem track, com a soma das massas da Fandom e a SF que vira borracha abaixo de 2500 rpm', async () => {
    const dados = await carregarDadosNode(raiz);
    expect(dados.erros).toEqual([]);
    expect(dados.beys.get('big-bang-pegasis-f-d')!.pecas.track).toBeUndefined();
    const s = compilarBey('big-bang-pegasis-f-d', dados);
    expect(s.massa * 1000).toBeCloseTo(1.0 + 3.2 + 41.8 + 5.9, 9);
    expect(s.ponta.forma).toBe('flat');
    expect(s.ponta.raio * 1000).toBeCloseTo(1.075, 9); // claude---(integra-modelos) SF da malha do Blender (fd-sf.stl)
    expect(rpm(s.ponta.troca!.abaixoDe)).toBeCloseTo(2500, 6); // claude---(fd-2500)
    expect(s.ponta.troca!.ponta.forma).toBe('borracha');
    expect(s.ponta.troca!.ponta.raio * 1000).toBeCloseTo(4.425, 9); // claude---(integra-modelos) anel da borracha (fd-borracha.stl)
    expect(s.ponta.troca!.ponta.troca).toBeUndefined();
  });
});
