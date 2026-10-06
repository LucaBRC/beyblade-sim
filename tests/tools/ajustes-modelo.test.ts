// claude---(ajustes)
// O modelo da janela de ajustes (F2), sem DOM: abas, nomes, etiquetas, selos, busca, filtros, os três restaurar e perfis.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { ABAS } from '../../src/tools/ajustes/abas.ts';
import { SEM_FILTRO, buscar, contagens, itensDaAba } from '../../src/tools/ajustes/busca.ts';
import { PURO, arquivosDoTuning, formatar, montarItens, siDe } from '../../src/tools/ajustes/itens.ts';
import type { Item } from '../../src/tools/ajustes/itens.ts';
import { compararComSalvo, diferencasDoSalvo, exportar, importar, valoresParaCarregar } from '../../src/tools/ajustes/perfis.ts';
import { alvo, restaurarVarios } from '../../src/tools/ajustes/restaurar.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados);
const pasta = new URL('../../data/tuning/', import.meta.url);
const modulos: Record<string, unknown> = {};
for (const f of readdirSync(pasta).filter((x) => x.endsWith('.ts'))) modulos[`/data/tuning/${f}`] = await import(new URL(f, pasta).href);
const nomes = (tipo: string, id: string): string | undefined =>
  tipo === 'bey' ? dados.beys.get(id)?.nome : tipo === 'ponta' ? dados.tips.get(id)?.nome : tipo === 'lab' ? dados.laboratorios.get(id)?.nome : undefined;
const itens = montarItens(catalogo, nomes, arquivosDoTuning(modulos));
const item = (k: string): Item => itens.find((i) => i.chave === k)!;
const nenhum = (): boolean => false;

describe('agrupamento por aba', () => {
  it('toda chave do catálogo vira um item com aba; o Catálogo cru tem todas', () => {
    expect(itens.length).toBe(catalogo.length);
    expect(itensDaAba(itens, 'avancado', SEM_FILTRO, nenhum).length).toBe(catalogo.length);
    const c = contagens(itens, nenhum);
    const somaDeCasa = ABAS.filter((a) => a.id !== 'avancado').reduce((s, a) => s + c.get(a.id)!.total, 0);
    expect(somaDeCasa + itens.filter((i) => i.aba === 'avancado').length).toBe(catalogo.length);
  });
  it('cada aba pega o que o dono espera', () => {
    expect(['fisica.lancadorRpm', 'arcade.jogo.velocidade', 'regras.pontosParaVencer'].map((k) => item(k).aba)).toEqual(['partida', 'partida', 'partida']);
    expect(item('arcade.choque.forca').aba).toBe('arcade');
    expect(item('tips.rf.atrito').aba).toBe('beys');
    expect(item('storm-pegasus-105rf.alturaDaRoda').aba).toBe('beys');
    expect(item('estadios.bb10.crista.altura').aba).toBe('estadios');
    expect(item('fisica.materiais.metal-metal.atrito').aba).toBe('fisica');
    expect(item('fisica.arFormato').aba).toBe('fisica');
    expect(item('vfx.impulsoBeyBey.forte').aba).toBe('avancado');
  });
  it('as abas da etapa 2 não têm item (as constantes ainda estão no código)', () => {
    for (const a of ABAS.filter((x) => x.etapa2)) expect(itens.filter((i) => i.aba === a.id)).toEqual([]);
  });
  it('nome legível com o contexto, e a descrição revisada da J quando existe', () => {
    expect([item('tips.rf.atrito').contexto, item('tips.rf.atrito').nome]).toEqual([`Ponta ${dados.tips.get('rf')!.nome}`, 'Atrito']);
    expect(item('estadios.bb10.crista.altura')).toMatchObject({ contexto: 'BB-10', nome: 'Crista · altura' });
    expect(item('storm-pegasus-105rf.alturaDaRoda')).toMatchObject({ contexto: 'Altura da roda', nome: 'Storm Pegasus 105RF' });
    expect(item('diablo-nemesis-x-d.modos.ub.frameLivre')).toMatchObject({ contexto: 'Modos (tecla K)', nome: 'Diablo Nemesis X:D · UB · frame livre' });
    expect(item('arcade.choque.forca').nome).toBe('Porrada do choque');
    expect(item('fisica.materiais.metal-plastico.restituicao').nome).toBe('Metal × plástico · restituição');
    expect(itens.filter((i) => i.nome.includes('undefined') || i.contexto.includes('undefined'))).toEqual([]);
  });
});

describe('etiquetas e selos', () => {
  it('FÍS, ARC e VIS; o lançador e o raioGiro são física', () => {
    expect(item('arcade.giro.ar').etiqueta).toBe('ARC');
    expect(item('fisica.lancadorRpm').etiqueta).toBe('FÍS');
    expect(item('tips.rf.raioGiro').etiqueta).toBe('FÍS');
    expect(item('vfx.impulsoBeyBey.forte').etiqueta).toBe('VIS');
  });
  it('salva = tem linha em data/tuning/; sem arquivo = não salvável hoje; medida e faixa sem folga = fixo; sem consumidor = sem efeito', () => {
    expect(item('arcade.giro.ar')).toMatchObject({ selo: 'salva', arquivoTuning: 'data/tuning/arcade.ts' });
    expect(item('tips.rf.atrito')).toMatchObject({ selo: 'salva', arquivoTuning: 'data/tuning/calibracao.ts' });
    expect(item('estadios.bb10.crista.altura').arquivoTuning).toBe('data/tuning/crista-bb10.ts');
    expect(item('fisica.lancadorRpm').selo).toBe('nao-salvavel');
    expect(item('fisica.restituicao').selo).toBe('nao-salvavel');
    expect(item('tips.f-d.troca.abaixoDe').selo).toBe('fixo'); // 2500–2500, decisão do dono
    expect(itens.find((i) => i.chave.startsWith('faces.') && i.chave.endsWith('.massa'))!.selo).toBe('fixo'); // medida publicada
    expect(item('regras.pontosParaVencer').selo).toBe('fixo');
    // claude---(lancamento-forca) agora tem consumidor (atrás do toggle), mas não tem linha no tuning
    expect(item('arcade.lancador.forcaMin').selo).toBe('nao-salvavel');
    expect(item('arcade.lancador.forcaJogador')).toMatchObject({ selo: 'salva', arquivoTuning: 'data/tuning/arcade.ts' });
  });
  it('as 23 chaves salváveis de hoje são exatamente as de data/tuning/*.ts', () => {
    expect(itens.filter((i) => i.selo === 'salva').map((i) => i.chave).sort()).toEqual(Object.keys(dados.tuning).sort());
  });
  it('valor na unidade humana, com vírgula; humano → SI encaixa nas pontas da faixa', () => {
    expect(formatar(item('fisica.lancadorRpm'), item('fisica.lancadorRpm').salvoSi)).toBe('4750 rpm');
    expect(formatar(item('estadios.bb10.crista.altura'), 0.00212)).toBe('2,12 mm');
    const i = item('arcade.giro.ar');
    expect(siDe(i, i.faixa!.min - 1)).toBe(i.faixa!.minSi);
    expect(siDe(i, i.faixa!.max)).toBe(i.faixa!.maxSi);
  });
});

describe('busca e filtros', () => {
  it('"atrito" acha ponta, estádio e material, agrupado na ordem das abas', () => {
    const g = buscar(itens, 'atrito', SEM_FILTRO, nenhum);
    expect(g.map((x) => x.aba)).toEqual(['arcade', 'beys', 'estadios', 'fisica']);
    expect(g.find((x) => x.aba === 'beys')!.itens.map((i) => i.chave)).toContain('tips.rf.atrito');
  });
  it('sem acento e sem caixa; várias palavras = todas; casa a chave e o arquivo também', () => {
    expect(buscar(itens, 'RESTITUICAO metal', SEM_FILTRO, nenhum).flatMap((x) => x.itens).every((i) => i.chave.includes('restituicao'))).toBe(true);
    expect(buscar(itens, 'crista-bb10.ts', SEM_FILTRO, nenhum).flatMap((x) => x.itens).length).toBe(3);
    expect(buscar(itens, 'nada-disso-existe', SEM_FILTRO, nenhum)).toEqual([]);
  });
  it('filtros: só física, só visual, só alterados, só salváveis', () => {
    const fis = buscar(itens, '', { ...SEM_FILTRO, etiquetas: new Set(['FÍS'] as const) }, nenhum).flatMap((g) => g.itens);
    expect(fis.every((i) => i.etiqueta === 'FÍS') && fis.length > 300).toBe(true);
    expect(
      buscar(itens, '', { ...SEM_FILTRO, etiquetas: new Set(['VIS'] as const) }, nenhum).flatMap((g) => g.itens).every((i) => i.chave.startsWith('vfx.'))
    ).toBe(true);
    expect(
      buscar(itens, '', { ...SEM_FILTRO, soAlterados: true }, (k) => k === 'tips.rf.atrito').flatMap((g) => g.itens).map((i) => i.chave)
    ).toEqual(['tips.rf.atrito']);
    expect(buscar(itens, '', { ...SEM_FILTRO, soSalvaveis: true }, nenhum).flatMap((g) => g.itens).length).toBe(Object.keys(dados.tuning).length);
  });
});

describe('restaurar nos três sentidos', () => {
  it('salvo = o disco; meio = o meio da faixa; puro = o neutro das chaves arcade', () => {
    const ar = item('arcade.giro.ar');
    expect(alvo(ar, 'salvo')).toEqual({ si: 0.6 });
    expect(alvo(ar, 'meio')).toEqual({ si: (ar.faixa!.minSi + ar.faixa!.maxSi) / 2 });
    expect(alvo(ar, 'puro')).toEqual({ si: 1 });
    expect(alvo(item('arcade.estabilidade.firmeza'), 'puro')).toEqual({ si: 0 });
  });
  it('a força do choque pura é sem teto; física (até o raioGiro) não tem puro; fixo não restaura', () => {
    expect(alvo(item('arcade.choque.forca'), 'puro')).toEqual({ motivo: 'sem teto: use o botão Física pura' });
    expect('motivo' in alvo(item('tips.rf.raioGiro'), 'puro')).toBe(true);
    expect('motivo' in alvo(item('regras.pontosParaVencer'), 'salvo')).toBe(true);
  });
  it('todo valor puro numérico cabe na faixa da chave', () => {
    for (const [k, v] of Object.entries(PURO)) if (typeof v === 'number') expect(v >= item(k).faixa!.minSi && v <= item(k).faixa!.maxSi, k).toBe(true);
  });
  it('por aba: só as chaves que mudam', () => {
    const arcade = itensDaAba(itens, 'arcade', SEM_FILTRO, nenhum);
    const atual = (k: string): number | undefined => (k === 'arcade.giro.ar' ? 0.3 : item(k).salvoSi);
    expect(restaurarVarios(arcade, 'salvo', atual)).toEqual({ 'arcade.giro.ar': 0.6 });
    const puro = restaurarVarios(arcade, 'puro', atual);
    expect(puro['arcade.giro.ar']).toBe(1);
    expect(puro['arcade.choque.forca']).toBeUndefined();
  });
});

describe('perfis do lado da janela', () => {
  const atual = (k: string): number | undefined => ({ 'arcade.giro.ar': 0.45, 'tips.rf.atrito': 0.95 } as Record<string, number>)[k] ?? item(k).salvoSi;
  it('o perfil guarda só o que difere do disco; a comparação lista perfil × salvo', () => {
    const p = diferencasDoSalvo(itens, atual);
    expect(p).toEqual({ 'arcade.giro.ar': 0.45, 'tips.rf.atrito': 0.95 });
    const d = compararComSalvo(itens, { ...p, 'arcade.giro.pancada': item('arcade.giro.pancada').salvoSi }); // igual ao salvo: não aparece
    expect(new Map(d.map((x) => [x.item.chave, [x.salvoSi, x.perfilSi]]))).toEqual(
      new Map([['tips.rf.atrito', [item('tips.rf.atrito').salvoSi, 0.95]], ['arcade.giro.ar', [0.6, 0.45]]])
    );
  });
  it('carregar outro perfil volta ao salvo o que ele não tem', () => {
    expect(valoresParaCarregar(itens, { 'arcade.giro.pancada': 0.2 }, atual)).toEqual(
      { 'arcade.giro.ar': 0.6, 'tips.rf.atrito': item('tips.rf.atrito').salvoSi, 'arcade.giro.pancada': 0.2 }
    );
  });
  it('exportar e importar voltam iguais; importar recusa formato, nome e faixa e ignora chave fixa ou desconhecida', () => {
    const texto = exportar('teste', { 'arcade.giro.ar': 0.45 });
    expect(importar(texto, itens)).toEqual({ ok: true, nome: 'teste', valores: { 'arcade.giro.ar': 0.45 }, ignoradas: [] });
    expect(importar('{', itens).ok).toBe(false);
    expect(importar(JSON.stringify({ formato: 'outro', nome: 'x', valores: {} }), itens).ok).toBe(false);
    expect(importar(exportar('../x', {}), itens).ok).toBe(false);
    expect(importar(exportar('x', { 'arcade.giro.ar': 9 }), itens).ok).toBe(false);
    expect(
      importar(exportar('x', { 'regras.pontosParaVencer': 5, inventada: 1 }), itens)
    ).toMatchObject({ ok: true, valores: {}, ignoradas: ['inventada', 'regras.pontosParaVencer'] });
  });
});

describe('calibração continua dona só de calibracao.ts', () => {
  it('o único writeFileSync de src/tools/calibrar/ grava a saída, que por padrão é data/tuning/calibracao.ts; e lê data/ pelo Node (sem perfil)', () => {
    const dir = new URL('../../src/tools/calibrar/', import.meta.url);
    const fontes = readdirSync(dir).filter((f) => f.endsWith('.ts')).map((f) => [f, readFileSync(new URL(f, dir), 'utf8')] as const);
    const escritas = fontes.flatMap(([f, t]) => [...t.matchAll(/writeFileSync\(([^,]+),/g)].map((m) => `${f}:${m[1]}`));
    expect(escritas).toEqual(['calibrar.ts:saida']);
    const calibrar = fontes.find(([f]) => f === 'calibrar.ts')![1];
    expect(calibrar).toContain("'data', 'tuning', 'calibracao.ts'");
    expect(fontes.some(([, t]) => t.includes('carregarDadosNode'))).toBe(true);
    expect(fontes.some(([, t]) => /perfis|comPerfil/.test(t))).toBe(false);
  });
});
