// claude---(leva-efeitos-sons)
// Os sons do 3DS (opção `arcade.ds3.sons`, desligada): o manifesto do conjunto só aponta para WAV que existem, cobre todos os nomes
// do conjunto padrão, nenhum gatilho chama o zumbido do giro nem a música (cortados pelo dono em 03-10-2026), o roteamento é o do
// mapa.ts com o prefixo `ds3_` e as chaves do catálogo (desligadas, no Em teste, indo ao F1 em qualquer preset) estão em dia.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ARQUIVOS_3DS, CONJUNTO_3DS, DIR_JOGO_3DS, PREFIXO_3DS, manifesto3ds } from '../../pipeline/sfx-3ds.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { efeitosDs3Ligados, sonsDs3Ligados } from '../../src/content/ds3-ligado.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';
import { SEQUENCIA_CONTAGEM, SFX_BORRACHA, SFX_CHOQUE } from '../../src/tools/visao/sfx/config.ts';
import { comFallback, disparosDo3ds, uiDaTecla } from '../../src/tools/visao/sfx/extras-3ds.ts';
import { EXIGE_ASSETS, ausentes, itAssets } from '../pipeline/exige-assets.ts'; // claude---(slot-teste)

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados); // claude---(testes-camadas) o catálogo uma vez por arquivo (compilar os beys custa ~3 s)
const temAcervo = existsSync(`${DIR_JOGO_3DS}\\indice.csv`);
// claude---(slot-teste) o manifesto de sons é exigido pelo pacote (electron/politica.cjs): com PORTAO_EXIGE_ASSETS=1 a falta FALHA;
// sem a variável, o teste pula e o motivo sai impresso
const MANIFESTO = fileURLToPath(new URL('../../public/sfx/manifesto.json', import.meta.url));
const faltaManifesto = ausentes(MANIFESTO);
if (faltaManifesto.exigidas.length > 0 && !EXIGE_ASSETS) {
  console.warn(`[ds3-sons] pulo o teste do manifesto gerado: falta ${MANIFESTO} (npm run sfx); com PORTAO_EXIGE_ASSETS=1 (o portão e o pacote) a falta falha`);
}
const nomesDoPadrao = [
  ...Object.values(SFX_CHOQUE).flat(), ...Object.values(SFX_BORRACHA).flat(), SEQUENCIA_CONTAGEM.preLancamento, SEQUENCIA_CONTAGEM.lancamento, 'lancamento',
  'parou', 'ringout'
];

describe('sons do 3DS: o conjunto', () => {
  it('cobre todos os nomes do conjunto padrão (o mapa.ts não muda: só ganha o prefixo)', () => {
    const nomes = CONJUNTO_3DS.map((e) => e.nome);
    for (const n of nomesDoPadrao) expect(nomes, n).toContain(n);
    expect(new Set(nomes).size).toBe(nomes.length);
  });

  it.skipIf(!temAcervo)('o manifesto só aponta para WAV que existem no acervo (RIFF/WAVE), com o pitch do indice.csv', () => {
    const m = manifesto3ds(readFileSync(`${DIR_JOGO_3DS}\\indice.csv`, 'utf8'));
    expect(Object.keys(m)).toHaveLength(CONJUNTO_3DS.length);
    for (const [chave, som] of Object.entries(m)) {
      expect(chave.startsWith(PREFIXO_3DS), chave).toBe(true);
      expect(som.url, chave).toMatch(/^\/sfx\/3ds\/[a-z0-9_]+\.wav$/);
      expect(som.pitch, chave).toBeGreaterThan(0.5);
      expect(som.pitch, chave).toBeLessThan(2);
    }
    for (const a of ARQUIVOS_3DS) {
      const b = readFileSync(`${DIR_JOGO_3DS}\\${a}.wav`);
      expect(b.toString('ascii', 0, 4), a).toBe('RIFF');
      expect(b.toString('ascii', 8, 12), a).toBe('WAVE');
    }
    expect(m['ds3_ringout']?.url).toBe('/sfx/3ds/bey_out_long.wav');
    expect(m['ds3_giro_loop']?.loop).toBe(true); // disponível, mas nada o chama (abaixo)
  });

  itAssets('o manifesto gerado em public/sfx (npm run sfx) existe e aponta para arquivos que existem', faltaManifesto, () => {
    const m = JSON.parse(readFileSync(MANIFESTO, 'utf8')) as Record<string, { url: string }>;
    const dos3ds = Object.entries(m).filter(([k]) => k.startsWith(PREFIXO_3DS));
    for (const [k, s] of dos3ds) expect(existsSync(new URL(`../../public${s.url}`, import.meta.url)), k).toBe(true);
    // o conjunto padrão segue o dele
    for (const [k, s] of Object.entries(m)) if (!k.startsWith(PREFIXO_3DS)) expect(s.url.startsWith('/sfx/3ds/'), k).toBe(false);
  });
});

describe('sons do 3DS: o roteamento', () => {
  const d = (nome: string) => ({ nome, volume: 0.9, taxa: 1.01 });
  const nomes = (l: { nome: string }[]) => l.map((x) => x.nome);

  it('o choque troca para a chave ds3_ e o fortíssimo ganha o impacto do especial; parede, lançamento, ring out e parou têm extras próprios', () => {
    expect(nomes(disparosDo3ds(d('choque_leve_2'), 'choque'))).toEqual(['ds3_choque_leve_2']);
    expect(disparosDo3ds(d('choque_leve_2'), 'choque')[0]).toMatchObject({ volume: 0.9, taxa: 1.01 });
    expect(nomes(disparosDo3ds(d('choque_fortissimo_1'), 'choque'))).toEqual(['ds3_choque_fortissimo_1', 'ds3_especial_impacto']);
    expect(nomes(disparosDo3ds(d('choque_fortissimo_3'), 'parede'))).toEqual(['ds3_parede']); // a parede usa os nomes do fortíssimo no padrão
    expect(nomes(disparosDo3ds(d('lancamento'), 'fato'))).toEqual(['ds3_lancamento', 'ds3_lancador']);
    expect(nomes(disparosDo3ds(d('ringout'), 'fato'))).toEqual(['ds3_ringout', 'ds3_torcida']);
    expect(nomes(disparosDo3ds(d('parou'), 'fato'))).toEqual(['ds3_parou', 'ds3_multidao']);
  });

  it('o zumbido do giro e a música ficam de fora: nenhum disparo chama ds3_giro_* e não há som de música no conjunto', () => {
    for (const origem of ['choque', 'parede', 'fato'] as const) for (const n of nomesDoPadrao) { // os nomes que o mapa.ts pode produzir
      for (const x of disparosDo3ds(d(n), origem)) expect(x.nome.includes('giro'), x.nome).toBe(false);
    }
    for (const c of ['Space', 'KeyS', 'KeyV', 'KeyQ', 'KeyR']) for (const x of uiDaTecla(c)) expect(x.nome.includes('giro')).toBe(false);
    expect(CONJUNTO_3DS.some((e) => e.arquivo.startsWith('strm_'))).toBe(false);
    expect(nomes(uiDaTecla('Space'))).toEqual(['ds3_ui_pausa']);
    expect(uiDaTecla('KeyQ')).toEqual([]);
  });
});

describe('sons do 3DS: manifesto velho', () => {
  const d = { nome: 'choque_fortissimo_2', volume: 0.9, taxa: 1 };
  it('sem as chaves ds3_ no manifesto (npm run sfx não rodou de novo), toca o conjunto padrão em vez de ficar mudo', () => {
    expect(comFallback(d, 'choque', () => false)).toEqual([d]);
    expect(comFallback(d, 'parede', () => false)).toEqual([d]);
  });
  it('com as chaves, toca o do 3DS e os extras que existem (os que faltam são pulados)', () => {
    const todos = (n: string) => n.startsWith('ds3_');
    expect(comFallback(d, 'choque', todos).map((x) => x.nome)).toEqual(['ds3_choque_fortissimo_2', 'ds3_especial_impacto']);
    expect(comFallback(d, 'choque', (n) => n === 'ds3_choque_fortissimo_2').map((x) => x.nome)).toEqual(['ds3_choque_fortissimo_2']);
  });
  it('o R não tem som de UI (relança a rodada e o pararTudo cortaria); o S (seleção) tem', () => {
    expect(uiDaTecla('KeyR')).toEqual([]);
    expect(uiDaTecla('KeyS').map((x) => x.nome)).toEqual(['ds3_ui_confirma']);
  });
});

describe('sons do 3DS: a opção', () => {
  it('as duas chaves estão no catálogo, desligadas, no Em teste, e ligam com 1', () => {
    expect(efeitosDs3Ligados(dados)).toBe(false);
    expect(sonsDs3Ligados(dados)).toBe(false);
    expect(sonsDs3Ligados({ ...dados, tuning: { ...dados.tuning, 'arcade.ds3.sons': 1 } })).toBe(true);
    expect(efeitosDs3Ligados({ ...dados, tuning: { ...dados.tuning, 'arcade.ds3.efeitos': 1 } })).toBe(true);
    expect(efeitosDs3Ligados({ ...dados, arcade: null })).toBe(false);
    const cat = listarParametros(dados);
    for (const chave of ['arcade.ds3.efeitos', 'arcade.ds3.sons']) {
      expect(cat.find((p) => p.chave === chave), chave).toMatchObject({ bloco: 'arcade', valor: 0, usada: true });
      expect(EM_TESTE.find((i) => i.chave === chave), chave).toMatchObject({ grupo: 'ds3', ligar: 1 });
    }
  });

  it('a janela J liga pelo F1 na Física pura e no Realista (sem trava)', async () => {
    const noF1 = new Map<string, number>();
    const painel: PainelDoCanal = {
      mudar: (k, v) => { noF1.set(k, v); return true; }, valorDe: (k) => noF1.get(k) ?? 0, alterada: (k) => noF1.has(k), salvar: async () => '',
      digitando: () => false
    };
    const enviadas: unknown[] = [];
    const c = new CanalArcade({ painel, ids: [...dados.beys.keys()].sort(), indices: [0, 1], lancar: () => {}, semente: () => 1, replay: () => false },
      dados, { postMessage: (m) => enviadas.push(m), onmessage: null }, null, catalogo);
    for (const preset of ['pura', 'realista'] as const) for (const chave of ['arcade.ds3.efeitos', 'arcade.ds3.sons']) {
      noF1.clear();
      await c.tratar(P.preset(preset));
      await c.tratar(P.mudar(chave, 1));
      expect(noF1.get(chave), `${preset} ${chave}`).toBe(1);
      const e = P.lerMensagem(enviadas.at(-1));
      if (e?.tipo === 'estado') expect(e.desligados).not.toContain(chave);
    }
  });
});
