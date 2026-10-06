// claude---(testes-sim)
// Portão analítico 3: pião pesado na ponta afiada com atrito alto (≈ pivô fixo).
// A ponta tem R = 0,1 mm porque a teoria supõe pivô fixo: com atrito alto a esfera rola sem
// deslizar e um pião inclinado anda (0,5 mm já desvia 3,4%; 2 mm, 13%). Isso é física, não erro.
//  - precessão lenta Ω = m·g·ℓ / (I3·ω3), com ℓ = l − R (do centro de massa ao centro da esfera);
//  - critério do pião dormindo: (I3·ω3)² > 4·m·g·ℓ·I1p, com I1p = I1 + m·ℓ² (em torno do pivô).
// Se um destes falhar, PARE e relate: não alargue a tolerância.
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { eixo, giro } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, inclinacao, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

const grau = Math.PI / 180;
const spec = specTeste({ ponta: { raio: 0.0001 } });
const braco = spec.l - spec.ponta.raio;
const I1p = spec.I1 + spec.massa * braco * braco;
const omegaCritico = Math.sqrt(4 * spec.massa * GRAVIDADE * braco * I1p) / spec.I3;

function rodar(omega: number, inclinacao0: number, segundos: number, porPasso: (m: ReturnType<typeof criarMundo>) => void, s = spec) { // claude---(f6-baixos)
  const m = criarMundo({ chao: criarChaoPlano(), beys: [s], semente: 1 });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(omega, inclinacao0) });
  for (let i = 0; i < segundos / DT; i++) {
    passo(m);
    porPasso(m);
  }
  return m;
}

describe('pião pesado', () => {
  // claude---(f6-baixos) confere o SENTIDO: Ω_p = m·g·ℓ/(I3·ω3) com ω3 = ω·eixo COM sinal, em torno de +Y. Com o azimute
  // a = atan2(z, x), uma rotação de +θ em torno de +Y faz a diminuir θ: da/dt = −Ω_p. O sentido +1 gira horário visto de cima
  // (ω3 < 0), então a precessão vai no mesmo sentido do giro (da/dt > 0); o sentido −1 inverte os dois sinais.
  for (const sentido of [1, -1] as const) {
    it(`precessiona a m·g·ℓ/(I3·ω3) (±1%), no sentido do giro (sentido ${sentido})`, () => {
      const s = specTeste({ ponta: { raio: 0.0001 }, sentido });
      let azimute = 0, anterior = NaN, w3 = 0, contagem = 0, i = 0;
      rodar(600, 10 * grau, 1.1, (m) => {
        const c = m.corpos[0]!;
        i++;
        if (i <= 200) return; // deixa assentar 0,1 s
        const u = eixo(c);
        const a = Math.atan2(u.z, u.x);
        if (!Number.isNaN(anterior)) {
          let d = a - anterior;
          if (d > Math.PI) d -= 2 * Math.PI;
          if (d < -Math.PI) d += 2 * Math.PI;
          azimute += d;
        }
        anterior = a;
        w3 += giro(c); // com sinal
        contagem++;
      }, s);
      const w3medio = w3 / contagem;
      expect(Math.sign(w3medio)).toBe(-sentido); // o sentido +1 é horário visto de cima
      const medido = azimute / ((contagem - 1) * DT); // rad/s, com sinal
      const esperado = -(s.massa * GRAVIDADE * braco) / (s.I3 * w3medio);
      expect(Math.sign(medido)).toBe(sentido); // da/dt = −Ω_p e Ω_p tem o sinal de ω3: precessão no mesmo sentido do giro
      expect(Math.abs(medido / esperado - 1)).toBeLessThan(0.01);
    });
  }

  it(`acima do giro crítico (1,5×) a inclinação fica limitada`, () => {
    let maxima = 0;
    rodar(1.5 * omegaCritico, 3 * grau, 1, (m) => { maxima = Math.max(maxima, inclinacao(m.corpos[0]!)); });
    expect(maxima).toBeLessThan(6 * grau);
  });

  it(`abaixo do giro crítico (0,5×) ele cai`, () => {
    let maxima = 0, tombou = false;
    rodar(0.5 * omegaCritico, 3 * grau, 1, (m) => {
      const c = m.corpos[0]!;
      if (c.ativo) maxima = Math.max(maxima, inclinacao(c));
      else tombou = true;
    });
    expect(tombou || maxima > 20 * grau).toBe(true);
  });
});
