// claude---(ajustes)
// Perfis: a rota de data/ os acha, o tuning nunca os mistura, e um perfil inativo não muda hash nem replay.
// Controle positivo: o mesmo perfil, aplicado, muda o hash (senão o "não muda" não provaria nada).
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validarModulos } from '../../src/content/carregar.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { comPerfil, nomeInvalido, perfilAtivoDe, tuningComPerfil } from '../../src/content/perfis.ts';
import { hashMundo, passo } from '../../src/sim/mundo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { HASH_A_CADA, montarMundoDoReplay } from '../../src/tools/replay.ts';
import type { Replay } from '../../src/tools/replay.ts';

const dados = await carregarDadosNode();
const replay = JSON.parse(readFileSync(new URL('../replays/duelo-pegasus-ldrago.json', import.meta.url), 'utf8')) as Replay;
// o Storm Pegasus do replay anda numa RF: mexer no atrito dela muda a física
const PERFIL = { 'tips.rf.atrito': 0.95, 'arcade.giro.ar': 0.3 };

function hashNoPrimeiroMarco(d: Dados): string {
  const mundo = montarMundoDoReplay(replay, d);
  while (mundo.tick < HASH_A_CADA) passo(mundo);
  return hashMundo(mundo);
}
const gravado = replay.hashes.find((h) => h.tick === HASH_A_CADA)!.hash;
const comPerfis = (ativo: string | null): Dados => ({ ...dados, perfis: new Map([['teste', PERFIL]]), perfilAtivo: ativo });

describe('perfis em data/tuning/perfis/', () => {
  it('validarModulos acha o perfil e o marcador, e o tuning continua só o de data/tuning/*.ts', () => {
    const d = validarModulos({
      'data/tuning/a.ts': { default: { 'tips.rf.atrito': 0.7 } },
      'data/tuning/perfis/teste.ts': { default: PERFIL },
      'data/tuning/perfis/_ativo.ts': { default: { nome: 'teste' } },
    });
    expect(d.erros).toEqual([]);
    expect(d.tuning).toEqual({ 'tips.rf.atrito': 0.7 });
    expect(d.perfis.get('teste')).toEqual(PERFIL);
    expect(d.perfilAtivo).toBe('teste');
  });

  it('sem marcador: nenhum ativo; arquivo estranho na pasta de perfis é erro, não tuning', () => {
    const d = validarModulos({ 'data/tuning/perfis/teste.ts': { default: PERFIL }, 'data/tuning/perfis/Mau.ts': { default: {} } });
    expect(d.perfilAtivo).toBeNull();
    expect(d.tuning).toEqual({});
    expect(d.erros.join('\n')).toContain('data/tuning/perfis/Mau.ts → caminho');
  });

  it('o carregador do Node (testes, replays, calibração) lê o perfil ATIVO do disco e mesmo assim devolve o tuning sem ele', async () => {
    const raiz = mkdtempSync(join(tmpdir(), 'perfis-'));
    try {
      mkdirSync(join(raiz, 'data', 'tuning', 'perfis'), { recursive: true });
      writeFileSync(join(raiz, 'data', 'tuning', 'a.ts'), "export default { 'tips.rf.atrito': 0.7 };");
      writeFileSync(join(raiz, 'data', 'tuning', 'perfis', 'teste.ts'), `export default ${JSON.stringify(PERFIL)};`);
      writeFileSync(join(raiz, 'data', 'tuning', 'perfis', '_ativo.ts'), "export default { nome: 'teste' };");
      const d = await carregarDadosNode(raiz);
      expect(d.perfilAtivo).toBe('teste');
      expect(perfilAtivoDe(d)).toEqual(PERFIL);
      expect(d.tuning).toEqual({ 'tips.rf.atrito': 0.7 });
    } finally { rmSync(raiz, { recursive: true, force: true }); }
  });

  it('comPerfil põe o ativo por cima; sem ativo devolve o mesmo tuning; o original não muda', () => {
    expect(comPerfil(comPerfis(null)).tuning).toEqual(dados.tuning);
    const ativo = comPerfil(comPerfis('teste'));
    expect(ativo.tuning).toEqual({ ...dados.tuning, ...PERFIL });
    expect(dados.tuning['arcade.giro.ar']).not.toBe(0.3);
    expect(comPerfil({ ...comPerfis('sumiu') }).tuning).toEqual(dados.tuning); // marcador de perfil apagado: nada
  });

  it('perfil INATIVO não muda o hash do replay; ATIVO muda (controle positivo)', () => {
    expect(hashNoPrimeiroMarco(dados)).toBe(gravado);
    expect(hashNoPrimeiroMarco(comPerfil(comPerfis(null)))).toBe(gravado);
    expect(hashNoPrimeiroMarco(comPerfis('teste'))).toBe(gravado); // ativo no marcador, mas Dados.tuning não o aplica
    expect(hashNoPrimeiroMarco(comPerfil(comPerfis('teste')))).not.toBe(gravado);
  });

  it('nome de arquivo: recusa ponto, barra, contrabarra, maiúscula, vazio, longo e nome de dispositivo do Windows', () => {
    for (const ruim of ['', '..', '../x', 'a/b', 'a\\b', 'a.b', 'Torneio', '_ativo', 'nul', 'con', 'com1', 'x'.repeat(41), 7, null]) {
      expect(nomeInvalido(ruim), String(ruim)).not.toBeNull();
    }
    for (const bom of ['torneio-wbo', 'teste2', 'a', 'x'.repeat(40), 'console']) expect(nomeInvalido(bom), bom).toBeNull();
  });
});
