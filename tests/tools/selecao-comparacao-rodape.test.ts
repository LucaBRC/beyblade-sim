// claude---(comparacao-rodape)
// A comparação (Tab) da seleção C terminava acima do rodapé na caixa, mas o conteúdo (14 linhas + a nota) era mais alto e vazava por baixo dele
// (TRACK/PONTA/MASSA sob Revanche e Trocar lados). Agora a caixa termina acima do rodapé e rola por dentro. Só CSS: lê as regras do arquivo
// (sem DOM no Vitest); a conferência visual foi no Portal em 700, 778 e 1080 de altura.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../src/tools/visao/selecao/c/rodape-c.css', import.meta.url), 'utf8');
/** o corpo das regras cujo seletor é exatamente `seletor`, juntas (seletores sem caractere especial além do ponto) */
const corpo = (seletor: string): string => {
  const re = new RegExp('(?:^|\\n)' + seletor.split('.').join('\\.') + '\\s*\\{([^}]*)\\}', 'g');
  return [...css.matchAll(re)].map((m) => m[1]).join(' ');
};
const px = (regra: string, prop: string): number => Number(new RegExp('(?:^|[;\\s])' + prop + ':\\s*(-?[\\d.]+)px').exec(regra)?.[1]);

describe('comparação Tab × rodapé da seleção C', () => {
  const comp = corpo('.sel-c .comp'), rodape = corpo('.sel-c .sc-rod');

  it('a caixa da comparação termina acima do rodapé, com folga', () => {
    const fim = px(comp, 'top') + px(comp, 'height');
    expect(Number.isFinite(fim)).toBe(true);
    expect(px(rodape, 'top')).toBeGreaterThan(0);
    expect(fim).toBeLessThanOrEqual(px(rodape, 'top') - 8);
  });

  it('o que não cabe na caixa rola por dentro dela (não vaza por baixo do rodapé)', () => {
    expect(comp).toMatch(/overflow-y:\s*auto/);
  });

  it('o rodapé segue por cima do resto (z-index) e a comparação não usa overflow visível', () => {
    expect(Number(/z-index:\s*(\d+)/.exec(rodape)?.[1])).toBeGreaterThanOrEqual(40);
    expect(comp).not.toMatch(/overflow(-y)?:\s*visible/);
  });
});
