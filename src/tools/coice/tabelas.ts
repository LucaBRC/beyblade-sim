// claude---(coice-falso)
// Tabelas do diagnóstico do coice (coletar.ts): tudo ponderado pelo impulso normal jn de cada ponto.

import type { Registro } from './analise.ts';

const pct = (x: number, total: number): string => (total !== 0 ? `${((100 * x) / Math.abs(total)).toFixed(0)}%` : '—');
const f2 = (x: number): string => x.toFixed(2);
const soma = (rs: readonly Registro[], g: (r: Registro) => number): number => rs.reduce((s, r) => s + r.jn * g(r), 0);
const giro = (r: Registro): number => r.vnGiroAlvo + r.vnGiroPen;

/** Uma linha por recorte: vn0 e as partes (média ponderada por jn, m/s). */
export function linhaDecomposicao(nome: string, rs: readonly Registro[]): string {
  const J = soma(rs, () => 1);
  const m = (g: (r: Registro) => number): string => f2(soma(rs, g) / (J || 1));
  const dominaGiro = soma(rs, (r) => (Math.abs(giro(r)) > Math.abs(r.vnCentros) ? 1 : 0));
  return `| ${nome} | ${rs.length} | ${(J * 1000).toFixed(1)} | ${m((r) => r.vn0)} | ${m((r) => r.vnCentros)} | ${m((r) => r.vnGiroAlvo)} | ` +
    `${m((r) => r.vnGiroPen)} | ${pct(dominaGiro, J)} |`;
}
export const CAB_DECOMPOSICAO =
  '| recorte | pontos | Σjn (mN·s) | vn0 | centros | giro do alvo | giro do penetrante | jn com |giro|>|centros| |\n|---|---|---|---|---|---|---|---|';

const FAIXAS_ANGULO = [0, 30, 60, 80, 100, 120, 150, 181];
export function linhaAngulo(nome: string, rs: readonly Registro[]): string {
  const J = soma(rs, () => 1);
  const cels = FAIXAS_ANGULO.slice(0, -1).map((lo, x) => pct(soma(rs, (r) => (r.anguloVertical >= lo && r.anguloVertical < FAIXAS_ANGULO[x + 1]! ? 1 : 0)), J));
  return `| ${nome} | ${cels.join(' | ')} | ${pct(soma(rs, (r) => (r.dyTeto ? 1 : 0)), J)} |`;
}
export const CAB_ANGULO =
  '| recorte | 0–30° | 30–60° | 60–80° | 80–100° | 100–120° | 120–150° | 150–180° | no teto de 60° |\n|---|---|---|---|---|---|---|---|---|';

const ETIQUETAS: [string, (r: Registro) => boolean][] = [
  ['setor vazio na rampa do alvo', (r) => r.setorVazio],
  ['quina do alvo', (r) => r.quina],
  ['especulativo', (r) => r.especulativo],
  ['P circular', (r) => r.penCircular],
  ['dy no teto', (r) => r.dyTeto],
  ['dy com vizinho fora do contorno', (r) => r.foraContorno],
  ['dy no teto sem vizinho fora (degrau com as duas vizinhas)', (r) => r.dyTeto && !r.foraContorno], // claude---(coice-falso)
  ['normal da face de P (quina de A)', (r) => r.faceDeP], // claude---(coice-falso)
  ['nenhuma (face de lobo sem etiqueta)', (r) => !r.setorVazio && !r.quina && !r.especulativo && !r.penCircular],
];
/** Por etiqueta: parte do jn, de Σ jn·|vn de giro|, de Σ jn·|vn de giro do penetrante| e de Σ jn·|n_y|. */
export function tabelaEtiquetas(rs: readonly Registro[]): string {
  const J = soma(rs, () => 1), G = soma(rs, (r) => Math.abs(giro(r))), GP = soma(rs, (r) => Math.abs(r.vnGiroPen)), Y = soma(rs, (r) => Math.abs(r.n.y));
  const linhas = ETIQUETAS.map(([nome, e]) => `| ${nome} | ${pct(soma(rs, (r) => (e(r) ? 1 : 0)), J)} | ${
    pct(soma(rs, (r) => (e(r) ? Math.abs(giro(r)) : 0)), G)
  } | ` +
    `${pct(soma(rs, (r) => (e(r) ? Math.abs(r.vnGiroPen) : 0)), GP)} | ${pct(soma(rs, (r) => (e(r) ? Math.abs(r.n.y) : 0)), Y)} |`);
  // claude---(coice-falso) os totais absolutos: a parcela relativa pode subir com o absoluto caindo
  const totais = `Σjn ${(J * 1000).toFixed(1)} mN·s · Σjn·|n_y| ${(Y * 1000).toFixed(1)} mN·s`;
  return [totais, '', '| etiqueta | jn | jn·|vn giro| | jn·|vn giro P| | jn·|n_y| |', '|---|---|---|---|---|', ...linhas].join('\n');
}

/** Referências: quanto do vn de giro some com a normal ⊥ θ̂_P (só onde P é circular) e com a rampa central. */
export function tabelaReferencias(nome: string, rs: readonly Registro[]): string {
  const circ = rs.filter((r) => r.penCircular);
  const G = soma(rs, giro), Gc = soma(circ, giro);
  const perp = soma(circ, (r) => r.vnGiroPerpP), central = soma(rs, (r) => r.vnGiroCentral);
  const J = soma(rs, () => 1) || 1, Jc = soma(circ, () => 1) || 1;
  return `| ${nome} | ${f2(G / J)} | ${
    pct(soma(circ, () => 1), J)
  } | ${f2(Gc / Jc)} | ${f2(perp / Jc)} | ${pct(Gc - perp, G)} | ${f2(central / J)} | ${pct(G - central, G)} |`;
}
export const CAB_REFERENCIAS = '| recorte | vn giro (média) | jn com P circular | vn giro (P circ.) | com n ⊥ θ̂_P | parte do total que some | com rampa central | parte que some |\n|---|---|---|---|---|---|---|---|';

const FAIXAS_ERRO = [0, 5, 15, 30, 60, 181];
export function linhaErroNormal(nome: string, rs: readonly Registro[]): string {
  const J = soma(rs, () => 1);
  const cels = FAIXAS_ERRO.slice(0, -1).map((lo, x) => pct(soma(rs, (r) => (r.erroNormalP >= lo && r.erroNormalP < FAIXAS_ERRO[x + 1]! ? 1 : 0)), J));
  return `| ${nome} | ${cels.join(' | ')} |`;
}
export const CAB_ERRO = '| recorte | < 5° | 5–15° | 15–30° | 30–60° | > 60° |\n|---|---|---|---|---|---|';
