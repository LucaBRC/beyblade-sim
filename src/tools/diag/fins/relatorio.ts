// claude---(diag-fins)
// O relatório em português (tabelas em markdown) a partir dos registros de um modo (arcade ou física pura).
import { causasPorConfronto, orcamentoPorGrupo, CAUSAS, type P3 } from './agregar.ts';
import { cadeiaPorCausa, distribuicaoEventos, finsDetalhe } from './agregar-eventos.ts';
import { FONTES, ROTULO_FONTE, REFERENCIA, type Registro } from './tipos.ts';

const n = (x: number, d = 1): string => (Number.isFinite(x) ? x.toFixed(d) : '—');
const trio = (p: P3, d = 1): string => (p.n ? `${n(p.p10, d)} / ${n(p.p50, d)} / ${n(p.p90, d)}` : '—');
const pct = (x: number, d = 0): string => (Number.isFinite(x) ? `${(100 * x).toFixed(d)}%` : '—');
const tabela = (cab: string[], linhas: string[][]): string => [
  `| ${cab.join(' | ')} |`, `|${cab.map(() => '---').join('|')}|`, ...linhas.map((l) => `| ${l.join(' | ')} |`)
].join('\n');

export function secaoRelatorio(regs: readonly Registro[], titulo: string): string {
  const out: string[] = [`## ${titulo} (${regs.length} batalhas)`, ''];
  const causas = causasPorConfronto(regs);
  out.push('### Causa do fim por confronto e estádio', '', '_Tempo em s, p10 / p50 / p90. "< 5 s" é a fatia decidida antes de 5 s (alvo da spec: < 10%)._', '');
  out.push(tabela(['estádio', 'confronto', 'n', ...CAUSAS, 'tempo p10 / p50 / p90', '< 2 s', '< 5 s'],
    causas.sort((a, b) => a.estadio.localeCompare(b.estadio) || (a.confronto === 'todos' ? 1 : b.confronto === 'todos' ? -1 : 0)).map((c) =>
      [c.estadio, c.confronto, String(c.n), ...CAUSAS.map((k) => String(c.causas[k])), trio(c.tempo), pct(c.antes2s), pct(c.antes5s)])), '');
  out.push('### Tempo por causa (todos os confrontos), p10 / p50 / p90 em s', '');
  out.push(tabela(['estádio', ...CAUSAS], ['lab-padrao', 'bb10'].map((e) => {
    const l = causas.find((c) => c.estadio === e && c.confronto === 'todos');
    return [e, ...CAUSAS.map((k) => (l?.tempoPorCausa[k] ? `${trio(l.tempoPorCausa[k]!)} (n ${l.causas[k]})` : '—'))];
  })), '');

  const fins = finsDetalhe(regs), s = fins.saidas;
  out.push('### Ring-out: o que havia na saída', '');
  out.push(
    `${s.n} ring-outs; ${s.antes1s5DoChoque} (${
      pct(s.n ? s.antes1s5DoChoque / s.n : NaN)
    }) a ≤ 1,5 s do 1º choque, ${s.semChoque} sem choque nenhum; ${s.porSaida} pela abertura e ${s.porCima} por cima da parede.`,
    ''
  );
  out.push(tabela(['grandeza', 'p10 / p50 / p90'], [
    ['velocidade na saída (m/s)', trio(s.velocidade, 2)], ['velocidade horizontal (m/s)', trio(s.velHoriz, 2)], ['J do último evento (N·s)', trio(s.J, 3)],
    ['tempo desde o último evento (s)', trio(s.desde, 2)], ['raio da saída (m)', trio(s.raio, 3)]]), '');
  out.push('### Tombo e sleep-out: o estado na hora', '');
  out.push(tabela(['causa', 'n', 'inclinação do eixo (°)', 'giro (rad/s)', 'giro / giro de lançamento'],
    fins.paradas.map((p) => [p.causa, String(p.n), trio(p.inclinacaoGraus), trio(p.giro), trio(p.giroFracao, 2)])), '');

  out.push('### Cadeia: os 3 últimos eventos bey × bey antes do fim', '', '_Posição 1 = o último. v = aproximação normal máxima na compressão (m/s): no ponto de contato (inclui a rotação do contorno) e dos centros. Raio = o maior dos dois beys ao centro (m)._', '');
  out.push(tabela(['causa', 'posição', 'n', 'J (N·s)', 'v ponto (m/s)', 'v centros (m/s)', 'antes do fim (s)', 'raio (m)'],
    cadeiaPorCausa(regs).flatMap(
      (c) => c.eventos.map(
        (e) => [c.causa, String(e.posicao), String(e.n), trio(e.J, 3), trio(e.vAprox, 1), trio(e.vCentros, 2), trio(e.antesDoFim, 2), trio(e.raioMax, 3)]
      )
    )),
    '');

  const tipos = REFERENCIA.map(([t]) => `tipo:${t}`);
  const orc = orcamentoPorGrupo(regs), col = [...tipos, ...['estadio:lab-padrao', 'estadio:bb10'], 'todos'].filter((g) => orc.some((o) => o.grupo === g));
  out.push('### Orçamento de perda de giro, % da perda total de cada bey', '', '_Soma das fontes = giro inicial − giro final (fecha em 100%; ganho aparece negativo). Bruto = o que o solver deu ao giro antes da devolução das regras arcade._', '');
  out.push(tabela(['fonte', ...col.map((g) => g.replace('tipo:', '').replace('estadio:', ''))], [
    ['**perda total, % do giro inicial**', ...col.map((g) => `**${n(orc.find((o) => o.grupo === g)!.perdaPct)}%**`)],
    ...FONTES.map((f) => [ROTULO_FONTE[f], ...col.map((g) => `${n(orc.find((o) => o.grupo === g)!.fontesPct[f])}%`)]),
    ['_memo: o ar a mais que a física teria (fora da soma)_', ...col.map((g) => `${n(orc.find((o) => o.grupo === g)!.arEconomizadoPct)}%`)]]), '');

  out.push(
    '### Eventos de impacto (150 ms sem contato fecham o evento)', '',
    '_p10 / p50 / p90. Perda = giro que um lado perde no evento (bruto − roubo − devolução + dano extra), em % do giro inicial dele._', ''
  );
  const ev = distribuicaoEventos(regs);
  out.push(tabela(['grandeza', ...ev.map((e) => `${e.grupo} (${e.eventos} eventos)`)], [
    ['J total do evento (N·s)', ...ev.map((e) => trio(e.J, 3))], ['J da compressão (N·s)', ...ev.map((e) => trio(e.Jcomp, 3))],
    ['v de aproximação, ponto (m/s)', ...ev.map((e) => trio(e.vAprox, 1))], ['v de aproximação, centros (m/s)', ...ev.map((e) => trio(e.vCentros, 2))],
    ['duração (ms)', ...ev.map((e) => trio(e.duracaoMs, 1))], ['eventos de 1 tick só', ...ev.map((e) => pct(e.umTick))],
    ['perda por evento (% do giro inicial)', ...ev.map((e) => trio(e.perdaPct, 1))], ['eventos por s de batalha', ...ev.map((e) => trio(e.porSegundo, 2))]]),
    '');
  return out.join('\n');
}
