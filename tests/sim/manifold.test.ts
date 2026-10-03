// claude---(manifold)
// Contato com vários pontos (manifold): desligado é o sim de antes bit a bit; ligado, o primeiro ponto
// continua sendo o do CCD de um ponto só, os outros são máximos locais separados por lobo (ângulo ×
// altura), e uma parede reta com geometria simétrica devolve o mesmo coice com 2 ou 3 pontos que com 1.
import { describe, it, expect } from 'vitest';
import { v, sub, norm, len, dot, UP } from '../../src/core/vec3.ts';
import type { Chao } from '../../src/sim/chao.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import type { ContatoImpulso } from '../../src/sim/impulsos.ts';
import { criarMundo, enfileirar, passo, hashMundo, DT } from '../../src/sim/mundo.ts';
import type { OpcoesMundo } from '../../src/sim/mundo.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { contatoEntreBeys } from '../../src/sim/contato-beys.ts';
import { contatosEntreBeys } from '../../src/sim/manifold-beys.ts';
import { contatosRodaChao } from '../../src/sim/manifold-roda.ts';
import { CONTATO_PADRAO } from '../../src/sim/manifold.ts';
import { contornoDeCilindros } from '../../src/content/contorno-bey.ts';
import { cenaHashDesligado } from './apoio-manifold.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

const rodar = (m: ReturnType<typeof cenaHashDesligado>, ticks: number) => { for (let i = 0; i < ticks; i++) passo(m); };

describe('manifold: desligado e determinismo', () => {
  // claude---(disco-chao) refeito com a ponta plana contra o chão de verdade (física nova de propósito); com o
  // disco antigo trocado em memória, esta cena ainda dá 2e939106 / ddb0490c, os do master 3b33e0d.
  // claude---(coice-falso) claude---(f2b-ligar) pin de regressão da integração (trilha/integra2): normal bey × bey do par
  // (coice-falso, rodada 2) + atrito em bloco (f2b-ligar). Só a coice: 5cc6a401 / ef66a603; só o atrito: 4b366543 / a87a4f44;
  // só a disco-chao: 2db63792 / 5210a87d.
  // claude---(ponta-johnson) física nova de propósito: a ponta plana com o centro de pressão de Johnson (k = (4/3)·E*·a³).
  // Antes, b9961adc / b751737f. Com a lei antiga equivalente em memória (k = a·m·g/sen 2°) a cena dá 89a1d60f / 9411f465:
  // a fórmula equivalente arredonda diferente de s/sen θt, então não volta bit a bit (medido uma vez, sem 2ª tentativa).
  // claude---(troca-trig) a trig própria (src/core/trig, ≤ 2 ulp contra o Math) muda os bits: antes 9e25661e / 4281e1d4.
  it('manifold e warm start desligados: o hash é o do sim sem manifold (master + coice-falso + atrito em bloco)', () => {
    const m = cenaHashDesligado({ manifold: false, warmStart: false });
    rodar(m, 1000);
    expect(hashMundo(m)).toBe('60ef75c6');
    rodar(m, 1000);
    expect(hashMundo(m)).toBe('a0220ec8');
  });

  it('padrão (manifold ligado, warm start desligado): duas execuções dão o mesmo hash, e o manifold muda o resultado', () => {
    expect(CONTATO_PADRAO.manifold).toBe(true);
    expect(CONTATO_PADRAO.warmStart).toBe(false);
    const a = cenaHashDesligado(), b = cenaHashDesligado();
    rodar(a, 2000);
    rodar(b, 2000);
    expect(hashMundo(a)).toBe(hashMundo(b));
    expect(hashMundo(a)).not.toBe('b751737f'); // claude---(disco-chao) claude---(coice-falso) claude---(f2b-ligar) o pin de cima
  });

  it('com warm start ligado: duas execuções dão o mesmo hash, diferente do padrão', () => {
    const quente = { manifold: true, warmStart: true };
    const a = cenaHashDesligado(quente), b = cenaHashDesligado(quente), p = cenaHashDesligado();
    rodar(a, 2000);
    rodar(b, 2000);
    rodar(p, 2000);
    expect(hashMundo(a)).toBe(hashMundo(b));
    expect(hashMundo(a)).not.toBe(hashMundo(p));
  });
});

/** O primeiro ponto do manifold é o do contato de um ponto só, com o ponto de aplicação no meio da folga
 * (ao longo da normal, metade da profundidade; colisao-folga.test.ts). */
function mesmoPontoDoCcd(novo: ContatoImpulso, velho: ContatoImpulso): void {
  expect({ ...novo, ponto: null }).toEqual({ ...velho, ponto: null });
  const d = sub(novo.ponto, velho.ponto);
  expect(len(d)).toBeCloseTo(Math.abs(velho.profundidade) / 2, 12);
  if (len(d) > 1e-9) expect(Math.abs(dot(d, velho.normal)) / len(d)).toBeCloseTo(1, 9);
}

describe('manifold bey × bey', () => {
  it('o primeiro ponto é o do CCD de um ponto só (se passa pela janela); no máximo 3, separados por ângulo ou por altura', () => {
    const m = cenaHashDesligado({ manifold: false, warmStart: false });
    let tocou = 0, filtrado = 0;
    for (let t = 0; t < 2000; t++) {
      passo(m);
      const [a, b] = m.corpos as [Corpo, Corpo];
      if (!a.ativo || !b.ativo) continue;
      const um = contatoEntreBeys(a, b, m.materiais, DT);
      const pontos = contatosEntreBeys(a, b, m.materiais, DT, CONTATO_PADRAO);
      expect(pontos.length > 0).toBe(um !== null);
      if (!um) continue;
      tocou++;
      expect(pontos.length).toBeLessThanOrEqual(CONTATO_PADRAO.maxPontos);
      // claude---(manifold) o ponto do CCD passa pela janela (com a varrida): se saiu, era especulativo e mais de
      // janelaProfundidade abaixo do mais fundo (o mais fundo é o primeiro que ficou)
      const p0 = pontos[0]!.contato;
      if (p0.profundidade === um.contato.profundidade && p0.normal.x === um.contato.normal.x) {
        mesmoPontoDoCcd(p0, um.contato);
        expect(pontos[0]!.materiais).toEqual(um.materiais);
      } else {
        filtrado++;
        expect(um.contato.profundidade).toBeLessThan(p0.profundidade - CONTATO_PADRAO.janelaProfundidade);
      }
      for (let i = 0; i < pontos.length; i++) {
        expect(len(pontos[i]!.contato.normal)).toBeCloseTo(1, 12);
        for (let j = 0; j < i; j++) {
          const pi = pontos[i]!.lobo, pj = pontos[j]!.lobo;
          let d = Math.abs(pi.ang - pj.ang);
          d = Math.min(d, 2 * Math.PI - d);
          const separados = d >= CONTATO_PADRAO.separacaoAngular - 1e-9 || Math.abs(pi.y - pj.y) >= CONTATO_PADRAO.separacaoAltura - 1e-9;
          expect(separados).toBe(true);
        }
      }
    }
    expect(tocou).toBeGreaterThan(10);
    expect(filtrado).toBeLessThan(tocou);
  });

  it('perfil com cintura (duas bordas, 15–17 e 21–23 mm): os dois encostam e dão um ponto em cada borda', () => {
    const cintura = contornoDeCilindros([
      { raio: 0.022, y0: 0.015, y1: 0.017, material: 'metal' },
      { raio: 0.02, y0: 0.017, y1: 0.021, material: 'plastico' },
      { raio: 0.022, y0: 0.021, y1: 0.023, material: 'borracha' },
    ]).flatMap((f) => Array.from({ length: Math.round((f.y1 - f.y0) / 0.001) }, (_, k) => ({ ...f, y0: f.y0 + k * 0.001, y1: f.y0 + (k + 1) * 0.001 })));
    const m = criarMundo({
      chao: criarChaoPlano(-1), beys: [specTeste({ contorno: cintura }), specTeste({ contorno: cintura, sentido: -1 })], semente: 1,
      materiais: tabelaUniforme({ atrito: 0.3, restituicao: 0.5 }), contato: { manifold: false, warmStart: false },
    });
    const base = { ...lancamentoParado(0), alturaQueda: 1, velocidade: 0.5 };
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.025, direcao: 0, omega: 300 } });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.025, direcao: Math.PI, omega: 300 } });
    passo(m);
    let varios = 0;
    for (let t = 0; t < 40; t++) {
      const [a, b] = m.corpos as [Corpo, Corpo];
      const um = contatoEntreBeys(a, b, m.materiais, DT);
      const pontos = contatosEntreBeys(a, b, m.materiais, DT, CONTATO_PADRAO);
      if (um) mesmoPontoDoCcd(pontos[0]!.contato, um.contato);
      if (pontos.length >= 2) {
        varios++;
        const alturas = pontos.map((p) => p.lobo.y).sort((x, y) => x - y);
        expect(alturas[0]).toBeLessThan(0.017);
        expect(alturas.at(-1)).toBeGreaterThan(0.021);
        expect(pontos.some((p) => p.materiais.includes('borracha'))).toBe(true);
      }
      passo(m);
    }
    expect(varios).toBeGreaterThan(0);
  });
});

describe('manifold roda × estádio', () => {
  // canaleta em V (35°): a borda de baixo da roda, em pé no meio, encosta nas duas rampas
  const s = 0.7;
  const canaleta: Chao = {
    altura: (x) => s * Math.abs(x),
    normal: (x) => (x >= 0 ? norm(v(-s, 1, 0)) : norm(v(s, 1, 0))),
  };

  it('um círculo que toca duas rampas dá dois pontos, cada um com a normal da sua rampa', () => {
    const c = criarCorpo(specTeste());
    c.p = v(0, c.spec.l - 0.0003, 0); // círculo de baixo (15 mm, raio 22 mm) ~0,6 mm dentro das rampas
    const pontos = contatosRodaChao(c, canaleta, CONTATO_PADRAO);
    expect(pontos).toHaveLength(2);
    const [p0, p1] = pontos as [(typeof pontos)[0], (typeof pontos)[0]];
    expect(p0.ponto.x * p1.ponto.x).toBeLessThan(0); // um de cada lado
    expect(p0.profundidade).toBeCloseTo(p1.profundidade, 9);
    for (const p of pontos) expect(dot(p.normal, canaleta.normal(p.ponto.x, p.ponto.z))).toBeCloseTo(1, 9);
    const desligado = contatosRodaChao(c, canaleta, { ...CONTATO_PADRAO, maxPontos: 1 });
    expect(desligado).toHaveLength(1);
  });

  // claude---(manifold) parede quase vertical (89,4°) e piso plano; a roda tem a borda mais larga
  // entre 19 e 21 mm, simétrica em torno do centro de massa (l = 20 mm): os dois círculos encostam juntos
  const Z0 = 0.06, INCLINE = 100;
  const parede: Chao = {
    altura: (_x, z) => Math.max(0, INCLINE * (z - Z0)),
    normal: (_x, z) => (z > Z0 ? norm(v(0, 1, -INCLINE)) : UP),
  };
  const roda = contornoDeCilindros([
    { raio: 0.02, y0: 0.015, y1: 0.019, material: 'plastico' },
    { raio: 0.022, y0: 0.019, y1: 0.021, material: 'metal' },
    { raio: 0.02, y0: 0.021, y1: 0.025, material: 'plastico' },
  ]);

  function coice(contato: OpcoesMundo['contato']): { vz: number; maxPontos: number } {
    const m = criarMundo({
      chao: parede, beys: [specTeste({ contorno: roda, ponta: { atrito: 0 } })], semente: 1,
      materiais: tabelaUniforme({ atrito: 0, restituicao: 0.5 }), contato,
    });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lancamentoParado(300), direcao: Math.PI / 2, velocidade: 1 } });
    let maxPontos = 0;
    for (let t = 0; t < 0.15 / DT; t++) {
      passo(m);
      maxPontos = Math.max(maxPontos, contatosRodaChao(m.corpos[0]!, m.chao, m.contato).length);
    }
    return { vz: m.corpos[0]!.v.z, maxPontos };
  }

  it('parede reta, geometria simétrica: o coice com o manifold é o de um ponto só ±2%', () => {
    const um = coice({ manifold: false, warmStart: false });
    const varios = coice({ separacaoAltura: 0.0015 });
    expect(um.vz).toBeLessThan(-0.3); // voltou
    expect(varios.maxPontos).toBeGreaterThanOrEqual(2);
    expect(Math.abs(varios.vz - um.vz) / Math.abs(um.vz)).toBeLessThan(0.02);
  });
});
