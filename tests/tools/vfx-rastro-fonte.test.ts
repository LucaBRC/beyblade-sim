// claude---(rastro-visao)
// Média da amostragem do rastro: a oscilação de 80–150 Hz do fundo da ponta não pode virar dente de serra.
import { describe, it, expect } from 'vitest';
import { AnelDePoses } from '../../src/tools/visao/vfx/poses.ts';
import { CADA_PONTO, FOLGA_CM, JANELA, fonteDaUrl, outraFonte, pontoDoRastro } from '../../src/tools/visao/vfx/rastro-fonte.ts';

const FS = 2000;
const chaoPlano = (): number => 0.01;

/** Anel com `n` ticks: o CM anda em x a 0,5 m/s e o fundo da ponta oscila `a` em x e z na frequência `f`. */
function anel(n: number, f: number, a: number): AnelDePoses {
  const r = new AnelDePoses(4096, 1);
  for (let t = 0; t < n; t++) {
    r.ultimo = t; // antes do indice(): ele prende o tick a [primeiro, ultimo]
    const k = r.indice(t, 0), x = 0.5 * t / FS, w = a * Math.sin(2 * Math.PI * f * t / FS);
    r.d.set([x, 0.03, 0, 0, 0, 0, 1, x + w, 0, w, 1], k);
  }
  return r;
}

/** Amplitude pico a pico do desvio em z (a trajetória real é z = 0) dos pontos do rastro. */
function ondulacao(r: AnelDePoses, fonte: 'cm' | 'ponta', cru: boolean): number {
  let mn = Infinity, mx = -Infinity;
  for (let t = 64; t <= r.ultimo; t += CADA_PONTO) {
    const z = cru ? (r.d[r.indice(t, 0) + 9] as number) : (pontoDoRastro(r, t, 0, fonte, chaoPlano) as { z: number }).z;
    mn = Math.min(mn, z); mx = Math.max(mx, z);
  }
  return mx - mn;
}

describe('rastro: amostragem sem serrilhado', () => {
  it('a média da janela derruba a oscilação de 80 a 150 Hz (amostra crua: dente de serra cheio)', () => {
    for (const f of [80, 100, 120, 137, 150]) {
      const r = anel(1200, f, 0.001);
      const crua = ondulacao(r, 'ponta', true), media = ondulacao(r, 'ponta', false);
      expect(crua).toBeGreaterThan(0.0008); // o cru mostra quase a amplitude inteira (2 mm pico a pico no pior caso)
      expect(media).toBeLessThan(0.3 * crua); // ganho teórico da janela de 24 ticks <= 0,22
    }
  });

  it('centro de massa: x e z do CM, y no chão; oscilação do fundo não entra', () => {
    const r = anel(300, 110, 0.002), p = pontoDoRastro(r, 240, 0, 'cm', chaoPlano)!;
    const centro = (0.5 * (240 - 3.5)) / FS; // média de x nos ticks 233..240
    expect(p.x).toBeCloseTo(centro, 12);
    expect(p.z).toBe(0);
    expect(p.y).toBeCloseTo(0.01 + FOLGA_CM, 12);
  });

  it('só conta os ticks ativos da janela e devolve null se o corpo está inativo no tick', () => {
    const r = anel(100, 100, 0), fim = r.indice(80, 0);
    for (let t = 73; t <= 76; t++) r.d[r.indice(t, 0) + 10] = 0;
    const p = pontoDoRastro(r, 80, 0, 'cm', chaoPlano)!;
    expect(p.x).toBeCloseTo((0.5 * (77 + 78 + 79 + 80)) / 4 / FS, 12); // 73..76 inativos ficam fora
    r.d[fim + 10] = 0;
    expect(pontoDoRastro(r, 80, 0, 'cm', chaoPlano)).toBeNull();
  });

  it('nos primeiros ticks usa só o que existe; janelas: cm = passo, ponta mais larga', () => {
    const r = anel(10, 100, 0);
    expect(pontoDoRastro(r, 8, 0, 'ponta', chaoPlano)!.x).toBeCloseTo((0.5 * 4) / FS, 12); // média de 0..8
    expect(JANELA.cm).toBe(CADA_PONTO);
    expect(JANELA.ponta).toBeGreaterThan(CADA_PONTO);
  });

  it('url e alternância', () => {
    expect(fonteDaUrl('')).toBe('cm');
    expect(fonteDaUrl('?semente=1&rastro=ponta')).toBe('ponta');
    expect(fonteDaUrl('?rastro=cm')).toBe('cm');
    expect(outraFonte('cm')).toBe('ponta');
    expect(outraFonte('ponta')).toBe('cm');
  });
});
