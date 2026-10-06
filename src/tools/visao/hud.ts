// claude---(visao-batalha)
// Texto do HUD da batalha: nomes, rpm, placar da rodada e o fato que a encerrou.

import type { Regras } from '../../game/placar.ts';
import type { Fato } from '../../sim/comandos.ts';
import { giro } from '../../sim/corpo.ts';
import type { Corpo } from '../../sim/corpo.ts'; // claude---(fd-hud)
import { pontaAtiva } from '../../sim/ponta-ativa.ts'; // claude---(fd-hud)
import { DT } from '../../sim/mundo.ts';
import type { Rodada } from './batalha.ts';

const LADO = ['vermelho', 'azul'] as const;

/** O fato de eliminação que encerrou a rodada, em palavras. */
function descreverFato(f: Fato | undefined): string {
  if (!f) return '—';
  if (f.tipo === 'saiu') return `${LADO[f.corpo]} saiu do estádio${f.saida === null ? ' por cima da parede' : ` (saída ${f.saida})`}`;
  if (f.tipo === 'parou') return `${LADO[f.corpo]} parou (${f.motivo})`;
  return f.tipo;
}

/** claude---(fd-hud) ponta que troca pelo giro (F:D, X:D no UB): a forma que toca o chão agora e o rpm da próxima troca */
export function linhaDaPonta(c: Corpo): string {
  if (!c.spec.ponta.troca) return '';
  const p = pontaAtiva(c), rpm = (w: number): string => ((w * 60) / (2 * Math.PI)).toFixed(0);
  return `  · ponta ${NOME_FORMA[p.forma] ?? p.forma}${p.troca ? ` (troca abaixo de ${rpm(p.troca.abaixoDe)} rpm)` : ''}`;
}
// claude---(selecao-hud) exportado: a barra do HUD novo usa o mesmo nome
export const NOME_FORMA: Readonly<Record<string, string>> = { flat: 'plana', afiada: 'afiada', bola: 'bola', borracha: 'BORRACHA' };

function linhaDoFim(r: Rodada, regras: Regras | null): string {
  if (!regras) return 'sem regras: a rodada não termina sozinha';
  const res = r.resultado;
  if (!res) return 'rodada em andamento';
  const fato = r.fatos.find((f) => f.tick === res.tick && (f.tipo === 'saiu' || f.tipo === 'parou'));
  const quem = res.vencedor === null ? 'EMPATE' : `${LADO[res.vencedor].toUpperCase()} VENCE`;
  const [p0, p1] = [res.vencedor === 0 ? res.pontos : 0, res.vencedor === 1 ? res.pontos : 0];
  return `placar da rodada ${p0} × ${p1} · ${quem} · ${res.finalizacao} · tick ${res.tick} (${(res.tick * DT).toFixed(2)} s)\n` +
    `encerrou: ${descreverFato(fato)}\nR recomeça`;
}

export function textoHud(r: Rodada, regras: Regras | null, estado: {
  pausado: boolean; lento: boolean; indices: readonly [number, number]; total: number; vfx?: string; visual?: string;
  /** claude---(sistema-4d) nome do modo de cada lado ('' = o bey não tem modos) */
  modos?: readonly [string, string];
}): string {
  const linha = (lado: 0 | 1): string => {
    const c = r.mundo.corpos[lado]!;
    const rpm = c.ativo ? (Math.abs(giro(c)) * 60) / (2 * Math.PI) : 0;
    const modo = estado.modos?.[lado] ? `  · modo ${estado.modos[lado]} (${lado === 0 ? 'K' : 'Shift+K'})` : ''; // claude---(sistema-4d)
    return `${LADO[lado].padEnd(8)} [${estado.indices[lado] + 1}] ${c.spec.nome}  ${rpm.toFixed(0)} rpm${
      c.ativo ? '' : '  (eliminado)'
    }${modo}${linhaDaPonta(c)}`;
  };
  return [
    linha(0),
    linha(1),
    // claude---(batalha-semente)
    `t ${(r.mundo.tick * DT).toFixed(2)} s · tick ${r.mundo.tick} · semente ${r.semente}${estado.pausado ? ' · PAUSA' : ''}${estado.lento ? ' · ×0,1' : ''}`,
    linhaDoFim(r, regras),
    ...(estado.vfx ? [estado.vfx] : []), // claude---(vfx) look, qualidade, partículas, hitstop
    ...(estado.visual ? [`visual: ${estado.visual === 'modelo' ? 'modelo (.glb)' : 'contorno da física'} (M)`] : []), // claude---(visao-glb)
    // claude---(replay-visao) . e Shift+. avançam 1 e 10 ticks com a pausa
    `Espaço pausa · . avança 1 tick (pausado) · Shift+. avança 10 · R relança (semente nova) · Shift+R repete · 1–${
      estado.total
    } vermelho · Shift+1–${
      estado.total
    } azul · L lento · M modelo/contorno · V look · Q qualidade · I impacto de teste · C depuração (choques, vetores, rastro)`,
  ].join('\n');
}
