// claude---(atributos-v3)
// Um par completo = quatro versões × seis sementes. Orçamento compartilhado; nunca inventa fim para duelo interrompido.
import { parentPort, workerData } from 'node:worker_threads';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { contexto, TETO_S, type Fim } from '../confrontos/duelo.ts';
import { avancar, novaRodada } from '../../visao/batalha.ts';
import { DT } from '../../../sim/mundo.ts';
import { dadosDaVersao, rodadaDaVersao, VERSOES, type Versao } from './variantes.ts';
import type { Linha } from '../confrontos/trabalhador.ts';

export interface LinhaV3 extends Linha { versao: Versao }
const { pares, parar } = workerData as { pares: [string, string][]; parar: SharedArrayBuffer };
const sinal = new Int32Array(parar);
const dados = await carregarDadosNode();
const fontes = VERSOES.map((v) => dadosDaVersao(dados, v));
const contextos = fontes.map((d) => contexto(d));
const zero = (): Record<Fim, number> => ({ 'ring-out': 0, 'sleep-out': 0, empate: 0, teto: 0, burst: 0, tempo: 0 });
let duelos = 0;
pares: for (const [a, b] of pares) {
  const linhas: LinhaV3[] = [];
  for (const [vi, versao] of VERSOES.entries()) {
    const d = fontes[vi]!, ctx = contextos[vi]!;
    const l: LinhaV3 = { versao, preset: 'arcade', a, b, sementes: 6, vitoriasA: 0, vitoriasB: 0, empates: 0,
      fins: zero(), finsVitoriaA: zero(), finsVitoriaB: zero(), duracaoMedia: 0 };
    const normal = rodadaDaVersao(d, versao, [a, b]), invertida = rodadaDaVersao(d, versao, [b, a]);
    for (let s = 1; s <= 6; s++) {
      if (Atomics.load(sinal, 0)) break pares;
      const trocar = s % 2 === 0;
      const r = novaRodada(ctx, trocar ? b : a, trocar ? a : b, s * 7919, trocar ? invertida : normal);
      while (!r.resultado && r.mundo.tick < TETO_S / DT) {
        if (r.mundo.tick % 1000 === 0 && Atomics.load(sinal, 0)) break pares;
        avancar(r, ctx);
      }
      const fim = r.resultado?.finalizacao ?? 'teto', vencedor = r.resultado?.vencedor ?? null;
      l.fins[fim]++; l.duracaoMedia += (r.resultado?.tick ?? r.mundo.tick) * DT / 6;
      const ganhouA = vencedor === null ? null : (vencedor === 0) !== trocar;
      if (ganhouA === null) l.empates++;
      else if (ganhouA) { l.vitoriasA++; l.finsVitoriaA[fim]++; } else { l.vitoriasB++; l.finsVitoriaB[fim]++; }
      duelos++;
    }
    linhas.push(l);
  }
  parentPort!.postMessage({ linhas });
}
parentPort!.postMessage({ duelos });
