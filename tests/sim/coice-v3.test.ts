// claude---(coice-v3) empurrão por ATK e DEF com o v3: desligado (k = 0) é o hash e o recuo de hoje; ligado, o ataque empurra mais e a defesa segura
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { numerosArcade, regrasArcade } from '../../src/regras/arcade.ts';
import { coiceStatus } from '../../src/regras/arcade-status.ts';

const dados = await carregarDadosNode();
const com = (t: Record<string, number>) => compilarArcade({ ...dados, tuning: { ...dados.tuning, ...t } }).regras;

describe('empurrão por ATK e DEF (v3)', () => {
  it('desligado (padrão 0): fora do objeto das regras, sem marcador −16 e recuo 1', () => {
    expect(dados.tuning['arcade.atributos.coice']).toBe(0);
    const r = compilarArcade(dados).regras;
    expect(r.atributosV3).toBe(true);
    expect(r.coiceAtributos).toBeUndefined();
    expect(numerosArcade(r)).not.toContain(-16);
    expect(numerosArcade(regrasArcade({ ...r, coiceAtributos: 0 }))).toEqual(numerosArcade(r));
    expect(coiceStatus(r, 2, 0.5)).toBe(1);
    expect(coiceStatus(r, 0.5, 2)).toBe(1);
  });
  it('ligado: entra no hash com −16 seguido de k; ATK alto contra DEF baixa > 1 e o inverso < 1', () => {
    const r = com({ 'arcade.atributos.coice': 1 });
    expect(r.coiceAtributos).toBe(1);
    const n = numerosArcade(r);
    expect(n.slice(n.indexOf(-16))).toEqual([-16, 1]);
    expect(coiceStatus(r, 1.4, 0.8)).toBeGreaterThan(1);
    expect(coiceStatus(r, 0.8, 1.4)).toBeLessThan(1);
    expect(coiceStatus(r, 1, 1)).toBe(1);
  });
  it('k escala o desvio de 1 e o resultado fica preso em [0,5; 1,8]', () => {
    const k1 = com({ 'arcade.atributos.coice': 1 }), k2 = com({ 'arcade.atributos.coice': 2 });
    const rho = (2 * 1.4) / (1.4 + 0.8);
    expect(coiceStatus(k1, 1.4, 0.8)).toBeCloseTo(rho, 12);
    expect(coiceStatus(k2, 1.4, 0.8)).toBeCloseTo(1 + 2 * (rho - 1), 12);
    expect(coiceStatus(k2, 3, 0.1)).toBe(1.8);
    expect(coiceStatus(k2, 0.1, 3)).toBe(0.5);
  });
});
