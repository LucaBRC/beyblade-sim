// claude---(restituicao-rapier)
// Teto de 0,9 na restituição de par (src/content/esquema-restituicao.ts): 0,9 passa, 0,91 falha, em cada lugar do
// esquema onde há restituição (ponta × estádio, bey × bey, contorno × estádio, piso e parede do laboratório), tanto
// em medida quanto em faixa. Motivo: o solver não compensa a gravidade no quique (Jolt, ContactConstraintManager.cpp
// @9ef6ce6, l. 94–118); com e ≥ 0,91 o quique se sustenta.
import { describe, it, expect } from 'vitest';
import { faixa, fonte, num } from '../../src/content/autoria.ts';
import type { Valor } from '../../src/content/autoria.ts';
import { esquemaEstadio, esquemaFisica } from '../../src/content/esquemas.ts';
import { esquemaEstadioLab } from '../../src/content/esquema-lab.ts';
import { resolver, validarModulos } from '../../src/content/carregar.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { modulosMinimos } from './fixtures.ts';
import lab from '../../data/estadios/lab-padrao.ts';

const F = fonte('estimativa', 'teste');
/** o mesmo teto escrito como faixa [0,3; e] ou como medida e */
const FORMAS: Array<[string, (e: number) => Valor]> = [['faixa', (e) => faixa(0.3, e, F)], ['medida', (e) => num(e, fonte('medicao', 'teste'))]];
const MATERIAIS = ['metal', 'plastico', 'borracha'] as const;
const PARES = ['metal-metal', 'metal-plastico', 'metal-borracha', 'plastico-plastico', 'plastico-borracha', 'borracha-borracha'] as const;
const modulo = (m: Record<string, unknown>, caminho: string) => (m[caminho] as { default: Record<string, any> }).default;
const mensagens = (r: { success: boolean; error?: { issues: Array<{ message: string }> } }) => r.error?.issues.map((i) => i.message) ?? [];

/** Aceita 0,9 e recusa 0,91 (com a mensagem do teto) pondo `e` em `aplicar(e)`. */
function confere(aplicar: (e: Valor) => { success: boolean; error?: { issues: Array<{ message: string }> } }) {
  for (const [, forma] of FORMAS) {
    expect(aplicar(forma(0.9)).success).toBe(true);
    const ruim = aplicar(forma(0.91));
    expect(ruim.success).toBe(false);
    expect(mensagens(ruim)[0]).toMatch(/restituição deve ser ≤ 0,9, mas o (valor|máximo da faixa) é 0,91 \(numa faixa quem conta é o máximo/);
  }
}

describe('teto de 0,9 na restituição', () => {
  const fis = () => modulo(modulosMinimos(), '/data/fisica.ts');
  const est = () => modulo(modulosMinimos(), '/data/estadios/e1.ts');

  it('ponta × estádio: fisica.restituicao', () => {
    confere((e) => esquemaFisica.safeParse({ ...fis(), restituicao: e }));
  });

  for (const par of PARES) {
    it(`bey × bey: fisica.materiais.${par}.restituicao`, () => {
      const f = fis();
      confere((e) => esquemaFisica.safeParse({ ...f, materiais: { ...f.materiais, [par]: { ...f.materiais[par], restituicao: e } } }));
    });
  }

  for (const mat of MATERIAIS) {
    it(`contorno × estádio: estadio.contato.${mat}.restituicao`, () => {
      const s = est();
      confere((e) => esquemaEstadio.safeParse({ ...s, contato: { ...s.contato, [mat]: { ...s.contato[mat], restituicao: e } } }));
    });

    it(`laboratório: piso e parede, contato.${mat}.restituicao`, () => {
      confere((e) => esquemaEstadioLab.safeParse({ ...lab, contato: { ...lab.contato, [mat]: { ...lab.contato[mat], restituicao: e } } }));
      expect(lab.parede).not.toBeNull();
      const p = lab.parede!;
      confere((e) => esquemaEstadioLab.safeParse({ ...lab, parede: { ...p, contato: { ...p.contato, [mat]: { ...p.contato[mat], restituicao: e } } } }));
    });
  }

  it('pelo carregador, o erro cita o arquivo e o campo', () => {
    const m = modulosMinimos();
    m['/data/fisica.ts'] = { default: { ...fis(), restituicao: faixa(0.3, 0.91, F) } };
    const d = validarModulos(m);
    expect(d.fisica).toBeNull();
    expect(d.erros[0]).toMatch(/^data\/fisica\.ts → restituicao: restituição deve ser ≤ 0,9, mas o máximo da faixa é 0,91/);
  });

  it('um tuning de 0,95 numa faixa de restituição é recusado pelo carregador (a faixa não passa de 0,9)', async () => {
    const d = await carregarDadosNode();
    const chave = 'fisica.restituicao', par = 'fisica.materiais.metal-metal.restituicao';
    expect(() => resolver(d.fisica!.restituicao, chave, { [chave]: 0.95 })).toThrow(/tuning 'fisica\.restituicao' = 0\.95 fora da faixa/);
    expect(() => resolver(d.fisica!.materiais['metal-metal'].restituicao, par, { [par]: 0.95 })).toThrow(/fora da faixa/);
    expect(resolver(d.fisica!.restituicao, chave, { [chave]: 0.4 })).toBe(0.4); // dentro da faixa continua valendo
  });

  it('os dados atuais carregam sem erro e nenhum passa de 0,9 (o teto não muda o hash)', async () => {
    const d = await carregarDadosNode();
    expect(d.erros).toEqual([]);
    const maximo = (v: Valor) => ('si' in v ? v.si : v.max);
    const todos: Valor[] = [d.fisica!.restituicao, ...Object.values(d.fisica!.materiais).map((p) => p.restituicao)];
    for (const e of [...d.estadios.values(), ...d.laboratorios.values()]) {
      todos.push(...Object.values(e.contato).map((p) => p.restituicao));
      const parede = 'parede' in e ? e.parede : null;
      if (parede) todos.push(...Object.values(parede.contato).map((p) => p.restituicao));
    }
    expect(todos.length).toBeGreaterThanOrEqual(1 + 6 + 3 + 3 + 3);
    expect(Math.max(...todos.map(maximo))).toBeLessThanOrEqual(0.9);
  });
});
