// claude---(sfx-bonitos)
// O banco de sons CC0 (opção `arcade.som.banco`, desligada): todo som que o mapa.ts pode pedir tem o do banco (e esse está no manifesto), com as
// variações; com a opção em 0 toca exatamente o de hoje (o mesmo objeto); o 3DS ganha do banco; sem as chaves `cc0_` no manifesto cai nos sons de hoje; a
// chave e o hash estão em sfx-banco-chave.test.ts. Puro: o que lê o acervo está em sfx-banco.pesado.test.ts.
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import * as pipeline from '../../pipeline/sfx-banco.ts';
import { PASTA_BANCO_CC0, gerarBancoCc0, manifestoBanco } from '../../pipeline/sfx-banco.ts';
import { PREFIXO_3DS } from '../../pipeline/sfx-3ds.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { NOMES_BANCO, PREFIXO_BANCO, VARIANTES_BANCO, disparoDoBanco, disparosFinais, uiFinal } from '../../src/tools/visao/sfx/banco.ts';
import { lerBancoSom } from '../../src/tools/visao/sfx/banco-estado.ts';
import { SEQUENCIA_CONTAGEM, SFX_BORRACHA, SFX_CHOQUE } from '../../src/tools/visao/sfx/config.ts';
import type { Origem } from '../../src/tools/visao/sfx/extras-3ds.ts';
import { disparosDaParede, disparosDoChoque, disparosDoFato } from '../../src/tools/visao/sfx/mapa.ts';
import type { Disparo } from '../../src/tools/visao/sfx/mapa.ts';

const LIM = { leve: 0.01, medio: 0.02, forte: 0.03, fortissimo: 0.04 };
const tudo = (): boolean => true, nada = (): boolean => false;
const DESLIGADO = { sons3ds: false, cc0: false }, BANCO = { sons3ds: false, cc0: true }, DOS_DOIS = { sons3ds: true, cc0: true };

/** todo disparo que o mapa.ts sabe produzir, com a origem de cada um (o mesmo que o `Sfx` passa ao `tocar`) */
function todosOsDisparos(): Array<readonly [Disparo, Origem]> {
  const r: Array<readonly [Disparo, Origem]> = [];
  for (const materiais of [['aco', 'aco'], ['borracha', 'aco']] as const) {
    for (const mag of [0.03, 0.06, 0.13, 0.2]) for (let rod = 0; rod < 6; rod++) for (const d of disparosDoChoque(mag, materiais, rod)) r.push([d, 'choque']);
  }
  for (const forca of [0.035, 0.05]) for (let rod = 0; rod < 6; rod++) for (const d of disparosDaParede(forca, LIM, rod)) r.push([d, 'parede']);
  const fatos = [
    { tick: 0, tipo: 'lancou', corpo: 0 }, { tick: 9, tipo: 'saiu', corpo: 1, saida: null }, { tick: 9, tipo: 'parou', corpo: 1, motivo: 'sem-giro' },
  ];
  for (const f of fatos as Fato[]) for (const primeiro of [true, false]) for (const d of disparosDoFato(f, primeiro)) r.push([d, 'fato']);
  return r;
}

describe('banco CC0: cobertura do que o jogo toca', () => {
  it('o mapa produz todos os 3 tipos de disparo (a conta abaixo não é vazia) e todos têm som no banco, com prefixo, volume e taxa do padrão', () => {
    const lista = todosOsDisparos();
    expect(new Set(lista.map(([, o]) => o))).toEqual(new Set(['choque', 'parede', 'fato']));
    expect(lista.length).toBeGreaterThan(60);
    for (const [d, origem] of lista) for (let n = 0; n < 6; n++) {
      const x = disparoDoBanco(d, origem, n);
      expect(x.nome.startsWith(PREFIXO_BANCO), `${d.nome} (${origem})`).toBe(true);
      expect(NOMES_BANCO, `${d.nome} (${origem}, n=${n})`).toContain(x.nome.slice(PREFIXO_BANCO.length));
      expect([x.volume, x.taxa]).toEqual([d.volume, d.taxa]);
    }
  });

  it('o banco cobre todos os nomes do conjunto padrão (choque, borracha, contagem, lançamento, ring out, parou) e não repete nome', () => {
    const padrao = [
      ...Object.values(SFX_CHOQUE).flat(), ...Object.values(SFX_BORRACHA).flat(), SEQUENCIA_CONTAGEM.preLancamento, SEQUENCIA_CONTAGEM.lancamento,
    ];
    for (const n of padrao) expect(NOMES_BANCO, n).toContain(n);
    for (const n of ['lancamento', 'ringout', 'parou']) expect(NOMES_BANCO.filter((x) => x.startsWith(`${n}_`)).length, n).toBeGreaterThanOrEqual(2);
    expect(new Set(NOMES_BANCO).size).toBe(NOMES_BANCO.length);
    expect(NOMES_BANCO).toHaveLength(33);
  });

  it('2 a 3 variações em cada evento (o brief): choque e borracha pelo rodízio, parede pela mesma variação do padrão, o resto pela conta de usos', () => {
    const d = (nome: string): Disparo => ({ nome, volume: 0.9, taxa: 1 });
    for (const [nome, qtd] of Object.entries(VARIANTES_BANCO)) {
      const nomes = new Set(Array.from({ length: 12 }, (_, n) => disparoDoBanco(d(nome), 'fato', n).nome));
      expect(nomes.size, nome).toBe(qtd);
    }
    expect(disparoDoBanco(d('choque_fortissimo_2'), 'parede', 0).nome).toBe('cc0_parede_2'); // a parede segue a variação do fortíssimo que o padrão sorteou
    expect(disparoDoBanco(d('choque_forte_3'), 'choque', 7).nome).toBe('cc0_choque_forte_3'); // a conta de usos não mexe no que o rodízio já escolheu
    expect(disparoDoBanco(d('contagem_go'), 'fato', 5).nome).toBe('cc0_contagem_go');
  });

  it('nada do que o dono cortou (03-10-2026): zumbido do giro, raspão e música de vitória não estão no banco', () => {
    for (const n of NOMES_BANCO) expect(n, n).not.toMatch(/giro|raspao|musica|vitoria|strm/);
    for (const c of ['Space', 'KeyS', 'KeyV', 'KeyR', 'KeyQ']) for (const x of uiFinal(c, tudo, BANCO)) expect(x.nome).not.toMatch(/giro|raspao|musica/);
  });
});

describe('banco CC0: a opção em 0 toca exatamente o de hoje', () => {
  it('as duas opções desligadas: o próprio disparo (o mesmo objeto), mesmo com o manifesto cheio de cc0_; e nenhuma tecla toca nada', () => {
    for (const [d, origem] of todosOsDisparos()) {
      const l = disparosFinais(d, origem, 3, tudo, DESLIGADO);
      expect(l).toHaveLength(1);
      expect(l[0], `${d.nome} (${origem})`).toBe(d);
    }
    for (const c of ['Space', 'KeyS', 'KeyV', 'KeyR']) expect(uiFinal(c, tudo, DESLIGADO)).toEqual([]);
  });

  it('o valor do painel: 0 (ou ausente) = nos sons de hoje; 1 = banco; a URL ?bancosom=1 também liga', () => {
    const lido = (v: number | undefined, busca = ''): boolean => {
      const a = { cc0: false };
      lerBancoSom(() => v, new URLSearchParams(busca), a);
      return a.cc0;
    };
    expect([lido(0), lido(undefined), lido(0.4)]).toEqual([false, false, false]);
    expect([lido(1), lido(0.5), lido(undefined, 'bancosom=1'), lido(0, 'bancosom=1')]).toEqual([true, true, true, true]);
    expect(lido(0, 'bancosom=0')).toBe(false);
  });

  it('ligado, toca o do banco; o Sons do 3DS (ds3_) ganha do banco quando os dois estão ligados', () => {
    const d: Disparo = { nome: 'choque_medio_2', volume: 0.85, taxa: 1.02 };
    expect(disparosFinais(d, 'choque', 0, tudo, BANCO)).toEqual([{ nome: 'cc0_choque_medio_2', volume: 0.85, taxa: 1.02 }]);
    const dos3ds = disparosFinais(d, 'choque', 0, tudo, DOS_DOIS);
    expect(dos3ds.every((x) => x.nome.startsWith(PREFIXO_3DS))).toBe(true);
    expect(uiFinal('Space', tudo, BANCO).map((x) => x.nome)).toEqual(['cc0_ui_pausa']);
    expect(uiFinal('KeyS', tudo, BANCO).map((x) => x.nome)).toEqual(['cc0_ui_confirma']);
    expect(uiFinal('KeyV', tudo, BANCO).map((x) => x.nome)).toEqual(['cc0_ui_cursor']);
    expect(uiFinal('Space', tudo, DOS_DOIS).map((x) => x.nome)).toEqual(['ds3_ui_pausa']);
    expect(uiFinal('KeyQ', tudo, BANCO)).toEqual([]);
  });

  it('manifesto velho (sem as chaves cc0_, npm run sfx não rodou de novo): toca os de hoje em vez de ficar mudo, também na UI', () => {
    for (const [d, origem] of todosOsDisparos()) expect(disparosFinais(d, origem, 1, nada, BANCO), `${d.nome} (${origem})`).toEqual([d]);
    expect(uiFinal('Space', nada, BANCO)).toEqual([]);
  });
});

describe('banco CC0: o manifesto e o pipeline', () => {
  const nomesDe = (m: Record<string, unknown>): string[] => Object.keys(m).sort();

  it('o pipeline (que não importa de src/tools) tem a mesma lista de sons e o mesmo prefixo que o motor', () => {
    expect([...pipeline.NOMES_BANCO]).toEqual([...NOMES_BANCO]);
    expect(pipeline.PREFIXO_BANCO).toBe(PREFIXO_BANCO);
  });

  it('manifestoBanco: uma chave cc0_ por som que tem arquivo, url /sfx/cc0/<nome>.wav, pitch 1, sem loop; sem arquivo, nada', () => {
    const m = manifestoBanco(new Set(NOMES_BANCO));
    expect(nomesDe(m)).toEqual(NOMES_BANCO.map((n) => PREFIXO_BANCO + n).sort());
    for (const [chave, s] of Object.entries(m)) {
      expect(s.url, chave).toBe(`/sfx/${PASTA_BANCO_CC0}/${chave.slice(PREFIXO_BANCO.length)}.wav`);
      expect([s.pitch, s.loop], chave).toEqual([1, false]);
    }
    expect(manifestoBanco(new Set())).toEqual({});
    expect(nomesDe(manifestoBanco(new Set(['choque_leve_1', 'fora_da_lista'])))).toEqual(['cc0_choque_leve_1']);
  });

  const pastas: string[] = [];
  afterAll(() => { for (const p of pastas) rmSync(p, { recursive: true, force: true }); });
  const temporaria = (): string => { const p = mkdtempSync(join(tmpdir(), 'sfx-banco-')); pastas.push(p); return p; };

  it('gerarBancoCc0 copia os WAV para <destino>/cc0 e devolve só o que copiou; incompleto avisa; sem a pasta, vazio', () => {
    const origem = temporaria(), destino = temporaria();
    for (const n of NOMES_BANCO.slice(0, -2)) writeFileSync(join(origem, `${n}.wav`), `RIFF....WAVE ${n}`);
    writeFileSync(join(origem, 'sobra.wav'), 'x'); // fora da lista: não entra
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const m = gerarBancoCc0(origem, destino);
    expect(Object.keys(m)).toHaveLength(NOMES_BANCO.length - 2);
    expect(aviso).toHaveBeenCalledTimes(1);
    expect(readdirSync(join(destino, PASTA_BANCO_CC0)).sort()).toEqual(NOMES_BANCO.slice(0, -2).map((n) => `${n}.wav`).sort());
    for (const chave of Object.keys(m)) {
      expect(readFileSync(join(destino, PASTA_BANCO_CC0, `${chave.slice(PREFIXO_BANCO.length)}.wav`), 'utf8')).toContain('RIFF');
    }
    expect(gerarBancoCc0(join(origem, 'nao-existe'), temporaria())).toEqual({});
    expect(aviso).toHaveBeenCalledTimes(2);
    aviso.mockRestore();
  });
});
