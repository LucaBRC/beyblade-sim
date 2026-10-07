// claude---(slot-teste)
// A RAM livre mínima de uma rodada do portão, amostrada a cada 5 s, que ele grava em .portao/ultimo.json (`ramMinMB`): o piso de RAM da trava de slot
// (slot.ts, RAM_MIN_MB) sai de um número medido em 2 ou 3 portões, não de chute. O portão roda tsc e vitest com spawnSync, que trava o laço de eventos
// dele; por isso a amostra é um processo à parte (ram-amostra.ts), que escreve o menor valor visto no arquivo e some sozinho quando o portão morre.
import { spawn } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { freemem } from 'node:os';
import { fileURLToPath } from 'node:url';

export const INTERVALO_AMOSTRA_MS = 5000;

/** O menor valor amostrado, em MB inteiros; null se não há amostra válida (NaN e infinito não valem). */
export const menorRam = (amostrasMB: readonly number[]): number | null => {
  const validas = amostrasMB.filter((x) => Number.isFinite(x));
  return validas.length === 0 ? null : Math.round(Math.min(...validas));
};

export interface Amostrador { parar(): number | null }

/** Começa a amostrar a RAM livre (MB) e guarda o menor valor em `arquivo`; `parar()` encerra o processo, lê o arquivo, o apaga e devolve o menor. */
export function amostrarRam(arquivo: string, intervaloMs = INTERVALO_AMOSTRA_MS): Amostrador {
  const filho = spawn(
    process.execPath, [fileURLToPath(new URL('./ram-amostra.ts', import.meta.url)), arquivo, String(process.pid), String(intervaloMs)], { stdio: 'ignore' },
  );
  return {
    parar(): number | null {
      filho.kill();
      let lido: number[] = [];
      // sem arquivo (o processo não chegou a escrever) ou vazio (NaN), a amostra do próprio portão vale sozinha: menorRam ignora o que não é número
      try { lido = [Number.parseFloat(readFileSync(arquivo, 'utf8'))]; } catch { /* sem arquivo */ }
      rmSync(arquivo, { force: true });
      return menorRam([...lido, freemem() / (1024 * 1024)]);
    },
  };
}
