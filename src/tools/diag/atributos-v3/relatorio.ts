// claude---(atributos-v3)
import type { Dados } from '../../../content/carregar.ts';
import { atributosEfetivos } from '../../../content/atributos-rodada.ts';
import { ranking } from '../confrontos/resumo.ts';
import { dadosDaVersao, DESCRICOES, VERSOES } from './variantes.ts';
import type { LinhaV3 } from './trabalhador.ts';

export function relatorio(dados: Dados, linhas: LinhaV3[], carimbo: string, cpu: number, segundos: number, duelos: number): string {
  const n = linhas.length / 4, total = n * 24;
  const texto = ['<!-- claude---(atributos-v3) -->', '# Atributos v3 — implementação e medida', '',
    `Carimbo: ${carimbo}. Comando: \`node src/tools/diag/atributos-v3/medir.ts\`.`, '',
    `CPU medida por process.cpuUsage(): ${cpu.toFixed(1)} s; relógio: ${segundos.toFixed(1)} s; 4 trabalhadores.`,
    `Escopo planejado: os mesmos 261 pares de referência, seis sementes (7919 × 1…6), lados alternados, BB-10, Arcade, modo padrão, sem CPU de golpes.`,
    `Concluídos nas quatro versões: **${n}/261 pares**, ${total} duelos comparáveis; ${duelos} duelos concluídos ao todo.`,
    n === 261 ? 'Matriz completa.' : '**MEDIDA PARCIAL pelo orçamento de 30 min de CPU/580 s de relógio.** Só pares completos nas quatro versões entram nas tabelas; nenhum duelo cortado vira empate. Não extrapolar para os 261 pares.', '',
    'A ordem dos pares é embaralhada com PRNG fixo antes da divisão, para não medir só os primeiros beys em ordem alfabética.',
    'Taxa = (vitórias + ½ empates)/duelos, sem espelhos. A cobertura de adversários continua desigual; esta taxa não é força global.', '',
    '| versão | pares 100–0 (sem espelhos) | duração média (s) | ring-out | sleep-out | empate/teto/tempo |', '|---|---:|---:|---:|---:|---:|'];
  for (const v of VERSOES) {
    const ls = linhas.filter((l) => l.versao === v), duelos = ls.length * 6;
    const soma = (f: (l: LinhaV3) => number) => ls.reduce((s, l) => s + f(l), 0);
    const cem = ls.filter((l) => l.a !== l.b && (l.vitoriasA === 6 || l.vitoriasB === 6)).length;
    texto.push(
      `| (${v}) ${DESCRICOES[v]} | ${cem}/${ls.filter((l) => l.a !== l.b).length} | ${
        (soma((l) => l.duracaoMedia) / ls.length).toFixed(2)
      } | ${soma((l) => l.fins['ring-out'])}/${duelos} | ${soma((l) => l.fins['sleep-out'])}/${duelos} | ${
        soma((l) => l.fins.empate + l.fins.teto + l.fins.tempo)
      }/${duelos} |`
    );
  }
  for (const v of VERSOES) {
    const r = ranking(linhas.filter((l) => l.versao === v));
    texto.push('', `## (${v}) ${DESCRICOES[v]} — topo e fundo`, '', '| posição | bey | taxa | V–D–E |', '|---|---|---:|---:|');
    for (const [nome, itens] of [['topo', r.slice(0, 5)], ['fundo', r.slice(-5).reverse()]] as const)
      for (const x of itens) texto.push(`| ${nome} | ${x.id} | ${(100 * x.taxa).toFixed(1)}% | ${x.v}–${x.d}–${x.e} |`);
  }
  texto.push(
    '', '## Notas dos 46 beys', '', 'Calculadas das peças com tuning carregado, modo padrão, sem ajustes individuais; k = 0,1 só afeta a conversão para o sim.',
    '', '| bey | ATK | DEF | STA |', '|---|---:|---:|---:|'
  );
  const d = dadosDaVersao(dados, 'd');
  for (const b of [...d.beys.values()].sort((a, b) => a.tipo.localeCompare(b.tipo) || a.id.localeCompare(b.id))) {
    const a = atributosEfetivos(d, b.id);
    texto.push(`| ${b.nome} | ${a.atk.toFixed(2)} | ${a.def.toFixed(2)} | ${a.sta.toFixed(2)} |`);
  }
  texto.push('', '## Decisões e limites', '',
    '- Toggle desligado por padrão; v3 prevalece sobre formulaTipo/status.modelo. SPD neutro e recuo físico (sem introduzir outro canal ATK/DEF).',
    '- k ajustável em [0; 0,18], padrão 0,1: mantém multiplicadores positivos inclusive nas notas manuais 0 e 10.',
    '- Ajustes separados no localStorage (`beyblade.ajuste-atributos-v3`), sem migrar silenciosamente multiplicadores antigos para notas. Passo manual preservado em 0,05.',
    '- Perda passiva usa vida/(33,0682 × multSTA), a referência congelada existente. É aproximação instantânea, não garantia de duração solo proporcional; não calibrei tolerâncias nem resultados.',
    '- Execução local restrita à worktree: não usa a fila que escreveria no repositório principal. Limites de CPU e relógio são aplicados pelo próprio script.',
    '');
  return texto.join('\n');
}
