// claude---(replay-tela)
// F9 na batalha: salva esta rodada como replay (o estado inicial resolvido, os comandos com o tick e os hashes; rodada-replay.ts).
// No app desktop o main grava em D:\beyblade\app\replays\ (POST /__replays/salvar); no navegador, baixa o JSON. O arquivo abre com
// `?replay=` se for posto em tests/replays/ e roda no Node com `rodarReplay`. A rodada que acabou de começar (tick 0) não salva.
import type { Replay } from '../replay.ts';
import type { Rodada } from './batalha.ts';
import { nomeDoReplay, replayDaRodada } from './rodada-replay.ts';

export const TECLA_SALVAR_RODADA = 'F9';

export interface DestinoReplay {
  /** no app: manda para o main gravar; devolve o caminho do arquivo ou lança com o motivo */
  gravar(nome: string, replay: Replay): Promise<string>;
}

/** Salva e devolve a mensagem para a tela. Nunca lança: o erro vira texto. */
export async function salvarRodada(r: Rodada | undefined, destino: DestinoReplay): Promise<string> {
  const replay = r ? replayDaRodada(r) : null;
  if (!replay) return 'replay: esta rodada não tem gravação (é um replay aberto)';
  if (replay.ticks === 0) return 'replay: a rodada ainda não andou';
  try { return `replay salvo: ${await destino.gravar(nomeDoReplay(replay), replay)} (${replay.ticks} ticks)`; }
  catch (e) { return `replay NÃO salvo: ${e instanceof Error ? e.message : String(e)}`; }
}

/** O destino do app (rota do main) ou, fora dele, o download do navegador. */
export function destinoDoAmbiente(): DestinoReplay {
  return {
    async gravar(nome, replay) {
      if (location.protocol === 'app:') {
        const j = (
          await (
            await fetch('/__replays/salvar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nome, replay }) })
          ).json()
        ) as { ok: boolean; arquivo?: string; erro?: string };
        if (!j.ok) throw new Error(j.erro ?? 'o app recusou');
        return j.arquivo ?? nome;
      }
      const url = URL.createObjectURL(new Blob([JSON.stringify(replay)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url; a.download = nome; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      return `${nome} (na pasta de downloads)`;
    },
  };
}

/** Liga a tecla. `digitando`: o painel está com um campo em foco (a tecla não vale). O aviso fica 4 s no canto da tela. */
export function instalarSalvarRodada(
  o: { rodada: () => Rodada | undefined; digitando: (e: KeyboardEvent) => boolean }, destino: DestinoReplay = destinoDoAmbiente()
): void {
  const aviso = document.createElement('div');
  aviso.style.cssText = 'position:fixed;left:12px;bottom:44px;z-index:30;padding:6px 10px;background:#000c;color:#fff;font:12px monospace;border-radius:4px;display:none;pointer-events:none';
  document.body.append(aviso);
  let relogio: ReturnType<typeof setTimeout> | undefined;
  window.addEventListener('keydown', (e) => {
    if (e.code !== TECLA_SALVAR_RODADA || o.digitando(e)) return;
    e.preventDefault();
    void salvarRodada(o.rodada(), destino).then((msg) => {
      aviso.textContent = msg; aviso.style.display = 'block';
      clearTimeout(relogio); relogio = setTimeout(() => { aviso.style.display = 'none'; }, 4000);
    });
  });
}
