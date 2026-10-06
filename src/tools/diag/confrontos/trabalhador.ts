// claude---(confrontos)
// Um processo-filho do confrontos.ts: recebe uma fatia dos duelos (pares i<=j, por índice em beys ordenados por id) e imprime
// um JSON de contagens por (preset, par). Lado alternado: a semente par põe o bey i no vermelho, a ímpar no azul.
// Uso interno: node trabalhador.ts <fatia> <de-fatias> <sementes> <preset|todos> <referencia|todos>
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { arcadeDoPresetNome, contexto, duelar, PRESETS, type Fim, type Preset } from './duelo.ts';
import { paresDoEscopo } from './pares.ts';

export interface Linha {
  preset: Preset; a: string; b: string; sementes: number;
  vitoriasA: number; vitoriasB: number; empates: number;
  fins: Record<Fim, number>; duracaoMedia: number;
  /** fins só das vitórias de cada lado (de que jeito A ganhou / B ganhou) */
  finsVitoriaA: Record<Fim, number>; finsVitoriaB: Record<Fim, number>;
}
const zero = (): Record<Fim, number> => ({ 'ring-out': 0, 'sleep-out': 0, empate: 0, teto: 0, burst: 0, tempo: 0 }); // claude---(batalha-serie-relogio)

const [fatia, fatias, sementes, escolhaPreset, escopo] = [
  Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4]), process.argv[5]!, process.argv[6]!
];
const dados = await carregarDadosNode();
const ctx = contexto(dados);
const presets = escolhaPreset === 'todos' ? PRESETS : [escolhaPreset as Preset];
const pares = paresDoEscopo(dados, escopo).filter((_, k) => k % fatias === fatia);
const linhas: Linha[] = [];
for (const preset of presets) {
  const arcade = arcadeDoPresetNome(dados, preset);
  for (const [a, b] of pares) {
    const l: Linha = {
      preset, a, b, sementes, vitoriasA: 0, vitoriasB: 0, empates: 0, fins: zero(), duracaoMedia: 0, finsVitoriaA: zero(), finsVitoriaB: zero()
    };
    let soma = 0;
    for (let s = 1; s <= sementes; s++) {
      const trocar = s % 2 === 0; // lados alternados: o vermelho não ganha de graça
      const r = duelar(ctx, arcade, trocar ? b : a, trocar ? a : b, s * 7919);
      const ganhouA = r.vencedor === null ? null : (r.vencedor === 0) !== trocar;
      l.fins[r.fim]++; soma += r.duracao;
      if (ganhouA === null) l.empates++;
      else if (ganhouA) { l.vitoriasA++; l.finsVitoriaA[r.fim]++; } else { l.vitoriasB++; l.finsVitoriaB[r.fim]++; }
    }
    l.duracaoMedia = soma / sementes;
    linhas.push(l);
  }
}
process.stdout.write(JSON.stringify(linhas));
