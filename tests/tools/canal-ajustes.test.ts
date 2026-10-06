// claude---(ajustes)
// O lado da batalha da janela de ajustes (F2), com painel e canal de mentira; e o protocolo (puro).
import { describe, expect, it } from 'vitest';
import type { Dados } from '../../src/content/carregar.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import * as P from '../../src/tools/ajustes/protocolo.ts';
import type { Mensagem } from '../../src/tools/ajustes/protocolo.ts';
import { CanalAjustes } from '../../src/tools/visao/canal-ajustes.ts';
import type { PainelDoAjustes } from '../../src/tools/visao/canal-ajustes.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados); // claude---(testes-camadas) o catálogo uma vez por arquivo (compilar os beys custa ~3 s)

function montar(d: Dados = dados) {
  const valores = new Map<string, number>();
  let perfil: { nome: string | null; valores: Record<string, number> } = { nome: null, valores: {} };
  const salvos: string[][] = [];
  const painel: PainelDoAjustes = {
    mudarVarios: (v) => { for (const [k, x] of Object.entries(v)) valores.set(k, x); return Object.keys(v).length; },
    valorDe: (k) => valores.get(k) ?? perfil.valores[k] ?? 0.5,
    pendentes: () => [...valores.keys()],
    salvar: async (filtro = () => true) => { const s = [...valores.keys()].filter((k) => filtro(k)); salvos.push(s); return `salvo ${s.join(', ')}`; },
    digitando: () => false,
    definirPerfil: (nome, v) => { perfil = { nome, valores: { ...v } }; },
    perfilAtivo: () => perfil.nome,
  };
  const enviadas: Mensagem[] = [];
  const canal = { postMessage: (m: unknown) => { enviadas.push(P.lerMensagem(m)!); }, onmessage: null as ((e: { data: unknown }) => void) | null };
  const teclas: string[] = [];
  const c = new CanalAjustes(painel, d, () => false, canal, (code) => teclas.push(code), catalogo);
  return { c, enviadas, valores, salvos, teclas, perfil: () => perfil };
}

describe('canal da janela de ajustes, lado da batalha', () => {
  it('pedir-estado: o valor de toda chave calibrável (não só as arcade), pendentes e perfil', async () => {
    const t = montar();
    await t.c.tratar(P.pedirEstado());
    const e = t.enviadas.at(-1)!;
    if (e.tipo !== 'estado') throw new Error(e.tipo);
    expect(Object.keys(e.valores)).toContain('tips.rf.atrito');
    expect(Object.keys(e.valores)).toContain('estadios.bb10.crista.altura');
    expect(Object.keys(e.valores)).not.toContain('regras.pontosParaVencer'); // número cru: não é calibrável
    expect(e.perfil).toBeNull();
  });

  it('mudar várias de uma vez: só as calibráveis passam; responde com o estado', async () => {
    const t = montar();
    await t.c.tratar(P.mudar({ 'tips.rf.atrito': 0.9, 'arcade.giro.ar': 0.4, 'regras.pontosParaVencer': 5, inventada: 1 }));
    expect([...t.valores.keys()].sort()).toEqual(['arcade.giro.ar', 'tips.rf.atrito']);
    expect(t.enviadas.at(-1)!.tipo).toBe('estado');
  });

  it('perfil ativo de data/ entra como camada já ao construir; trocar e tirar pela janela', async () => {
    const t = montar({ ...dados, perfis: new Map([['wbo', { 'arcade.giro.ar': 0.3, inventada: 2 }]]), perfilAtivo: 'wbo' });
    expect(t.perfil()).toEqual({ nome: 'wbo', valores: { 'arcade.giro.ar': 0.3, inventada: 2 } }); // o painel de verdade filtra (EstadoPainel)
    await t.c.tratar(P.perfil('outro', { 'tips.rf.atrito': 0.9, inventada: 1 }));
    expect(t.perfil()).toEqual({ nome: 'outro', valores: { 'tips.rf.atrito': 0.9 } });
    await t.c.tratar(P.perfil(null, {}));
    expect(t.perfil().nome).toBeNull();
  });

  it('sem perfil ativo em data/: nenhuma camada', () => {
    expect(montar({ ...dados, perfis: new Map([['wbo', { 'arcade.giro.ar': 0.3 }]]), perfilAtivo: null }).perfil().nome).toBeNull();
  });

  it('salvar: só as chaves pedidas e calibráveis; devolve o texto do Salvar', async () => {
    const t = montar();
    await t.c.tratar(P.mudar({ 'tips.rf.atrito': 0.9, 'arcade.giro.ar': 0.4 }));
    await t.c.tratar(P.salvar(['arcade.giro.ar']));
    expect(t.salvos).toEqual([['arcade.giro.ar']]);
    expect(t.enviadas.some((m) => m.tipo === 'salvou' && m.texto === 'salvo arcade.giro.ar')).toBe(true);
  });

  it('tecla: aperta só as da lista (look, qualidade, volume...), nunca F1, F2, J, R ou números', async () => {
    const t = montar();
    for (const code of ['KeyV', 'KeyQ', 'KeyG', 'Minus']) await t.c.tratar(P.tecla(code));
    for (const code of ['F1', 'F2', 'KeyJ', 'KeyR', 'Digit1']) {
      expect(P.lerMensagem(P.tecla(code))).toBeNull(); // o leitor já recusa
      await t.c.tratar({ tipo: 'tecla', code }); // e o canal também
    }
    expect(t.teclas).toEqual(['KeyV', 'KeyQ', 'KeyG', 'Minus']);
  });
});

describe('protocolo da janela de ajustes', () => {
  it('ida e volta de cada mensagem', () => {
    const ms: Mensagem[] = [P.pedirEstado(), P.mudar({ a: 1 }), P.perfil('x', { a: 1 }), P.perfil(null, {}), P.tecla('KeyV'), P.salvar(['a']), P.salvou('ok'),
      P.estado({ valores: { a: 1 }, pendentes: ['a'], perfil: null, replay: false })];
    for (const m of ms) expect(P.lerMensagem(JSON.parse(JSON.stringify(m)))).toEqual(m);
  });
  it('recusa o que não reconhece ou tem valor não finito', () => {
    for (const x of [null, 1, 'x', { tipo: 'nada' }, { tipo: 'mudar', valores: { a: Number.NaN } }, { tipo: 'mudar', valores: { a: '1' } },
      { tipo: 'perfil', nome: '', valores: {} }, { tipo: 'salvar', chaves: [1] }, { tipo: 'estado', valores: {}, pendentes: [], perfil: 3, replay: false }]) {
      expect(P.lerMensagem(x)).toBeNull();
    }
  });
});
