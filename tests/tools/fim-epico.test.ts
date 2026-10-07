// claude---(fim-epico) o fim de rodada encenado, sem texto na tela: a faixa do resultado só depois que o render mostra o fim e um respiro.
// claude---(ux-efeitos) o replay do golpe decisivo e a câmera lenta saíram em 07-10-2026; ficam o blackout e a espera da faixa (?fimEpico=0 desliga a espera)
import { describe, it, expect } from 'vitest';
import { EsperaFim, RESPIRO, fimEpicoNaUrl } from '../../src/tools/visao/impacto/fim-epico.ts';

describe('fim épico', () => {
  it('claude---(decisoes-dono) ligado por padrão; só ?fimEpico=0 desliga (e ?epico=1 liga mesmo assim)', () => {
    expect(fimEpicoNaUrl('')).toBe(true);
    expect(fimEpicoNaUrl('?fimEpico=0')).toBe(false);
    expect(fimEpicoNaUrl('?fimEpico=0&epico=1')).toBe(true);
    expect(fimEpicoNaUrl('?fimEpico=1&semente=3')).toBe(true);
    expect(fimEpicoNaUrl('?epico=1')).toBe(true);
  });
  it('a faixa do resultado espera: armada, só libera RESPIRO s depois que o render chega no tick do fim', () => {
    const e = new EsperaFim();
    expect(e.liberado).toBe(true); // desarmada (opção desligada): como antes
    e.armar(500);
    e.passo(0.5, 400); // o render ainda no replay
    expect(e.liberado).toBe(false);
    e.passo(0.1, 500); // chegou no fim
    expect(e.liberado).toBe(false);
    e.passo(RESPIRO, 520);
    expect(e.liberado).toBe(true);
    e.limpar();
    expect(e.liberado).toBe(true);
  });
});
