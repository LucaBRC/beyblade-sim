// claude---(integra-stl) o L-Drago Destroy F:S com os dados reais: giro esquerdo, massas da Fandom, a roda 4D em frame (roda)
// + core (no lugar da clear wheel, com borracha), os modos Ataque e Absorção (o frame girado 180°) e a troca HF → S do F:S.
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { fatiasDaPeca } from '../../src/content/contorno-peca.ts';
import type { BeySpec, Material } from '../../src/sim/bey-spec.ts';

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const prontas = existsSync(join(raiz, 'data', 'geometria', 'bo-f-s.gerado.ts'));
const rpm = (w: number) => (w * 60) / (2 * Math.PI);
const ID = 'l-drago-destroy-f-s';

/** Em cada ângulo, o material da amostra de maior raio (o que o adversário encontra primeiro de fora). */
function deForaPorAngulo(s: BeySpec): Record<Material, number> {
  const n = s.contorno[0]!.raios.length;
  const conta: Record<Material, number> = { metal: 0, plastico: 0, borracha: 0 };
  for (let k = 0; k < n; k++) {
    let r = 0, mat: Material = 'plastico';
    for (const f of s.contorno) if (f.raios[k]! > r) { r = f.raios[k]!; mat = f.materiais[k]!; }
    conta[mat]++;
  }
  return conta;
}

describe.skipIf(!prontas)('L-Drago Destroy F:S (dados reais)', () => {
  it('gira para a esquerda nos dois modos, com a massa da Fandom (1,0 + 37,9 + 5,8 + 5,7 = 50,4 g)', async () => {
    const dados = await carregarDadosNode(raiz);
    expect(dados.erros).toEqual([]);
    const bey = dados.beys.get(ID)!;
    expect(bey.pecas.track).toBeUndefined();
    expect(bey.modos!.map((m) => m.id)).toEqual(['ataque', 'absorcao']);
    // a roda 4D inteira (frame + core) é a da infobox da Fandom: 43,7 g
    expect((dados.metalWheels.get(bey.pecas.metalWheel)!.massa.si + dados.clearWheels.get(bey.pecas.clearWheel)!.massa.si) * 1000).toBeCloseTo(43.7, 9);
    for (const modo of ['ataque', 'absorcao']) {
      const s = compilarBey(ID, dados, modo);
      expect(s.sentido).toBe(-1);
      expect(s.massa * 1000).toBeCloseTo(50.4, 9);
    }
    // o giro do frame no eixo não muda massa nem inércia (o sim trata o bey como corpo de revolução)
    const a = compilarBey(ID, dados, 'ataque'), b = compilarBey(ID, dados, 'absorcao');
    expect(b.I3).toBe(a.I3);
    expect(b.l).toBe(a.l);
  });

  it('Ataque: o metal e os ressaltos de PC por fora; Absorção: as aletas de borracha nos 3 vãos do frame', async () => {
    const dados = await carregarDadosNode(raiz);
    const ataque = deForaPorAngulo(compilarBey(ID, dados, 'ataque'));
    const absorcao = deForaPorAngulo(compilarBey(ID, dados, 'absorcao'));
    // acervo/modelagem/l-drago-destroy/materiais.json: no Ataque o PC é o mais de fora em 35% dos graus e a borracha fica
    // atrás do metal; na Absorção o metal é o de fora em 74,2% e a borracha passa do metal em 3 faixas de ~19° (16%)
    expect(ataque.borracha).toBe(0);
    expect(ataque.plastico / 128).toBeGreaterThan(0.3);
    expect(ataque.plastico / 128).toBeLessThan(0.42);
    expect(absorcao.borracha / 128).toBeGreaterThan(0.12);
    expect(absorcao.borracha / 128).toBeLessThan(0.22);
    expect(absorcao.metal / 128).toBeGreaterThan(0.66);
  });

  it('F:S: anel HF (flat) com o giro alto e a ponta S (afiada) abaixo de 1000 rpm (decisão do dono, 03-10-2026 noite); contorno do fundo acima de 4 mm',
    async () => {
    const dados = await carregarDadosNode(raiz);
    const s = compilarBey(ID, dados);
    expect(s.ponta.forma).toBe('flat');
    expect(s.ponta.raio * 1000).toBeCloseTo(2.765, 9);
    expect(rpm(s.ponta.troca!.abaixoDe)).toBeCloseTo(1000, 6); // claude---(debug-c) era 2500
    expect(s.ponta.troca!.ponta.forma).toBe('afiada');
    expect(s.ponta.troca!.ponta.troca).toBeUndefined();
    expect(Math.min(...s.contorno.map((f) => f.y0)) * 1000).toBeCloseTo(4, 9);
  });

  it('giro que não cai numa amostra do contorno é erro', async () => {
    const dados = await carregarDadosNode(raiz);
    const peca = { id: 'mw-l-drago-destroy', geo: dados.geometrias.get('mw-l-drago-destroy')! };
    const n = dados.contornos.get('mw-l-drago-destroy')!.n;
    expect(() => fatiasDaPeca({ ...peca, giro: Math.PI / 180 }, 0, 'metal', dados.contornos, n)).toThrow(/não cai numa das 128 amostras/);
    const girada = fatiasDaPeca({ ...peca, giro: Math.PI / 2 }, 0, 'metal', dados.contornos, n);
    const pose = fatiasDaPeca(peca, 0, 'metal', dados.contornos, n);
    expect(girada[3]!.raios[32 + 5]).toBe(pose[3]!.raios[5]); // 90° = 32 amostras, no sentido de θ
  });
});
