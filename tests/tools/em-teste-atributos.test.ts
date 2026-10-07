// claude---(atributos-v4) passo 0a: as linhas de atributos saíram do em-teste.ts para em-teste-atributos.ts sem mudar a J
import { describe, it, expect } from 'vitest';
import { EM_TESTE, anuladaPeloV3 } from '../../src/tools/painel-arcade/em-teste.ts';
import { ITENS_ATRIBUTOS } from '../../src/tools/painel-arcade/em-teste-atributos.ts';

// a ordem das linhas da J no master 887aa7b8, antes da extração
const ANTES = [
  'investida', 'teleguiada', 'duas-fases', 'status-golpe', 'especial', 'inclinar', 'bloqueio', 'desvio', 'barra-vazia', 'cpu', 'serie', 'relogio',
  'oficina', 'paleta-selecao', 'variacoes-grade', 'comparacao-3d', 'efeitos-3ds', 'sons-3ds', 'lancador-forca', 'lancador-3d', 'cenario-3ds',
  'giro-parede', 'teto-devolucao', 'ima-centro', 'triangulo', 'atributos-v3', 'coice-base', 'equilibrio-massa', 'firmeza-cone',
];

// claude---(ux-efeitos) linhas acrescentadas depois da extração: a conta é a das linhas que já existiam
const NOVAS = ['efeito-visual', 'camera-orbital', 'banco-som']; // claude---(sfx-bonitos)

describe('passo 0a: a J igual depois da extração', () => {
  it('as linhas da J na mesma ordem', () => { expect(EM_TESTE.map((i) => i.id).filter((id) => !NOVAS.includes(id))).toEqual(ANTES); });
  it('as de atributos são os mesmos objetos, no grupo Atributos', () => {
    expect(ITENS_ATRIBUTOS.map((i) => i.id)).toEqual(['triangulo', 'atributos-v3', 'coice-base', 'equilibrio-massa']);
    for (const i of ITENS_ATRIBUTOS) { expect(EM_TESTE).toContain(i); expect(i.grupo).toBe('atributos'); }
  });
  it('anuladaPeloV3 responde igual pelo em-teste.ts', () => {
    expect(anuladaPeloV3('arcade.atributos.pisoAtributo', { 'arcade.atributos.modelo': 1 })).toBe(true);
    expect(anuladaPeloV3('arcade.atributos.pisoAtributo', { 'arcade.atributos.modelo': 0 })).toBe(false);
    expect(anuladaPeloV3('arcade.equilibrio.recuo', { 'arcade.atributos.modelo': 1 })).toBe(false);
  });
});
