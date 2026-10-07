// claude---(j-dom)
// Fixture pequena dos testes da costura da J (j-dom-costura, estado-janela-salvar): as 4 linhas do catálogo que eles exercitam (os 3 interruptores de golpe
// e o lançador), copiadas de `listarParametros(dados)` em 06-10-2026 (valor, faixa, unidade, arquivo). Evita carregar os dados do jogo inteiro (centenas de
// arquivos e todas as compilações) só para montar poucas chaves; o resto é o de produção: EstadoJanela, protocolo, CanalArcade e EstadoPainel.
// aproximação: se o catálogo mudar de valor ou faixa destas chaves, a fixture não acompanha; o que o teste prova (o protocolo, o Salvar, a marca) não depende
// do número, só de a chave existir como interruptor 0/1 do bloco arcade.
import type { Dados } from '../../src/content/carregar.ts';
import type { Parametro } from '../../src/content/parametros.ts';

const design = { tipo: 'design', ref: 'data/controles.ts' } as const;
const golpe = (chave: string): Parametro => ({
  chave, aliases: [], bloco: 'arcade', valor: 0, unidade: '0/1', faixa: { min: 0, max: 1 }, fonte: design, arquivo: 'data/controles.ts',
  calibravel: true, tuning: true, usada: true,
});

export const CATALOGO_MINI: readonly Parametro[] = [
  golpe('controles.investida.ligado'), golpe('controles.bloqueio.ligado'), golpe('controles.cpu.ligado'),
  {
    chave: 'fisica.lancadorRpm', aliases: ['arcade.lancador.rpmMax'], bloco: 'arcade', valor: 497.4188368183839, unidade: 'rad/s',
    faixa: { min: 418.87902047863906, max: 575.9586531581288 }, fonte: { tipo: 'wbo', ref: 'data/arcade.ts' }, arquivo: 'data/arcade.ts',
    calibravel: true, tuning: false, usada: true,
  },
];
/** os blocos do catálogo (a exportação `BLOCOS` de src/content/parametros.ts, que o mock dos testes substitui junto com `listarParametros`) */
export const BLOCOS_MINI = ['beys', 'materiais', 'estadio', 'fisica', 'regras', 'vfx', 'arcade'] as const;
/** Só o que o CanalArcade lê no preset Arcade, sem perfil guardado: o tuning de disco (vazio) e os presets (nenhum). */
export const DADOS_MINI = { tuning: {}, presetsArcade: new Map(), erros: [] } as unknown as Dados;
export const IDS_MINI = ['bey-a', 'bey-b'] as const;
