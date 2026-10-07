// claude---(variacoes-grade)
// "Variações na grade" (`arcade.selecao.variacoes`): 0 = Soltas (cada bey no seu cartão, sem dropdown; o PADRÃO, porque o dono não gostou do dropdown) e
// 1 = Agrupadas (um cartão por besta com o dropdown de hoje). Escolha na J (Em teste), lida ao vivo; a URL ganha. O Vitest não tem DOM: a conta dos
// grupos é pura e a fiação é lida do código; o navegador (Portal) confere os dois modos.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHAVE_VARIACOES, variacoesAgrupadas } from '../../src/content/selecao-ligada.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { vaiAoF1 } from '../../src/tools/visao/canal-arcade-tipos.ts';
import { agruparPorLinhagem, rostoDoGrupo, soltas } from '../../src/tools/visao/selecao/c/grupos-c.ts';
import { variacoesAgrupadasDaSelecao } from '../../src/tools/visao/selecao/criar-tela.ts';

const dados = await carregarDadosNode();
const fonte = (rel: string): string => readFileSync(new URL('../../src/tools/visao/selecao/' + rel, import.meta.url), 'utf8');

describe('opção arcade.selecao.variacoes', () => {
  it('soltas (0) por padrão em data/; agrupadas (1) liga; sem o grupo em data/, soltas', () => {
    expect(variacoesAgrupadas(dados)).toBe(false);
    expect(variacoesAgrupadas({ ...dados, tuning: { ...dados.tuning, [CHAVE_VARIACOES]: 1 } })).toBe(true);
    expect(variacoesAgrupadas({ ...dados, arcade: null })).toBe(false);
  });

  it('está no catálogo (valor 0, usada), no Em teste com as opções Soltas e Agrupadas, e vai ao F1', () => {
    expect(listarParametros(dados).find((p) => p.chave === CHAVE_VARIACOES)).toMatchObject({ bloco: 'arcade', valor: 0, usada: true });
    const item = EM_TESTE.find((i) => i.chave === CHAVE_VARIACOES)!;
    expect(item).toMatchObject({ nome: 'Variações na grade', grupo: 'partida', ligar: 1 });
    expect(item.opcoes!.map((o) => [o.valor, o.nome])).toEqual([[0, 'Soltas'], [1, 'Agrupadas']]);
    expect(vaiAoF1(CHAVE_VARIACOES)).toBe(true);
  });

  it('a seleção lê o F1/J (1 = agrupadas) e a URL ganha (?variacoes=agrupadas | soltas); sem nada, soltas', () => {
    const sem = new URLSearchParams('');
    expect(variacoesAgrupadasDaSelecao(() => undefined, sem)).toBe(false);
    expect(variacoesAgrupadasDaSelecao(() => 0, sem)).toBe(false);
    expect(variacoesAgrupadasDaSelecao(() => 1, sem)).toBe(true);
    expect(variacoesAgrupadasDaSelecao(() => 0, new URLSearchParams('variacoes=agrupadas'))).toBe(true);
    expect(variacoesAgrupadasDaSelecao(() => 1, new URLSearchParams('variacoes=soltas'))).toBe(false);
  });
});

describe('soltas × agrupadas (a conta dos cartões)', () => {
  const ids = [...dados.beys.keys()].sort();
  const dado = (id: string) => ({ face: dados.beys.get(id)?.pecas.face, nome: id });
  const grupos = agruparPorLinhagem(ids, dado);

  it('soltas: um cartão por bey, nenhum repetido, e todos os beys da grade agrupada', () => {
    const s = soltas(grupos);
    expect(s.length).toBe(ids.length);
    expect(s.every((g) => g.ids.length === 1)).toBe(true);
    expect(new Set(s.map((g) => g.chave)).size).toBe(s.length);
    expect(s.flatMap((g) => g.ids).sort()).toEqual(ids);
  });

  it('a ordem é a da grade agrupada (besta, representante primeiro, depois o id) e o rosto de cada cartão é o próprio bey', () => {
    expect(soltas(grupos).flatMap((g) => g.ids)).toEqual(grupos.flatMap((g) => g.ids));
    for (const g of soltas(grupos).slice(0, 40)) expect(rostoDoGrupo(g, new Set(g.ids), [])).toBe(g.ids[0]);
  });

  it('com filtro ou busca, o cartão solto some se o bey não passa (e fica se passa)', () => {
    const [um, outro] = [grupos[0]!.ids[0]!, grupos[1]!.ids[0]!];
    const [a, b] = soltas(grupos).filter((g) => g.ids[0] === um || g.ids[0] === outro);
    expect(rostoDoGrupo(a!, new Set([outro]), [])).toBeUndefined();
    expect(rostoDoGrupo(b!, new Set([outro]), [])).toBe(outro);
  });
});

describe('fiação (lida do código: sem DOM no Vitest)', () => {
  it('a grade nasce solta, refaz os cartões ao trocar e fecha o dropdown; a tela confere a opção ao abrir, a cada desenho e ao voltar o mouse/foco', () => {
    const g = fonte('c/grade-c.ts');
    expect(g).toMatch(/agrupadas = false\) \{/); // o padrão do construtor
    expect(g).toMatch(/\(this\.agrupadas \? this\.grupos : soltas\(this\.grupos\)\)/);
    expect(g).toMatch(/usarAgrupadas\(on: boolean\): void \{\s*if \(on === this\.agrupadas\) return;/);
    expect(g).toMatch(/this\.variacoes\.fechar\(\);\s*this\.montar\(\);\s*this\.atualizar\(\);/);
    const t = fonte('tela-c.ts');
    expect(t).toMatch(/l\.variacoesAgrupadas\?\.\(\) \?\? false\); \/\/ claude---\(variacoes-grade\)/);
    expect(t).toMatch(/private redesenhar\(\): void \{\s*this\.aplicarVariacoes\(\);/);
    expect(t).toContain("this.raiz.addEventListener('pointerenter', () => this.aplicarVariacoes())");
  });

  it('em soltas nenhum cartão tem mais de um bey: o clique escolhe direto e a tecla V não abre nada', () => {
    const g = fonte('c/grade-c.ts');
    expect(g).toMatch(/if \(c && c\.passam\.length > 1\) this\.abrirGrupo/); // V só abre grupo com mais de um bey passando
    expect(g).toMatch(/if \(c\.passam\.length > 1\) this\.abrirGrupo\(c, l,[^\n]*\n\s*else this\.aoEscolher\(l, c\.rosto\)/);
  });
});
