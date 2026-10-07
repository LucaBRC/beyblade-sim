// claude---(a1-colunas)
// A partida da tela de batalha: com ?replay=<nome> busca o JSON, espera o aquecimento dos shaders e dos glb, lança a 1ª rodada e abre a seleção
// (saiu de main.ts pelo limite de 200 linhas).
import type { Dados } from '../../content/carregar.ts';
import type { InterfaceBatalha } from './interface-batalha.ts';
import type { EstadioVisao } from './estadio-visao.ts';
import type { Modelos } from './modelos-batalha.ts';
import { SessaoReplay, carregarReplay, estadioDoReplay } from './replay-visao.ts'; // claude---(replay-visao)
import type { Vfx } from './vfx/vfx.ts';
import { modelosDosLados } from './modelo-do-modo.ts'; // claude---(modos-malhas)

export interface EntradaInicio {
  readonly nomeReplay: string | null; readonly dados: Dados; readonly aquecida: Promise<void>; readonly modelos: Modelos;
  readonly idsDaRodada: () => [string, string];
  readonly definirSessao: (s: SessaoReplay | null) => void;
  readonly trocarEstadio: (e: EstadioVisao) => void;
  readonly enquadrar: () => void;
  readonly painelLab: HTMLElement;
  readonly lancar: (repetir?: boolean) => void;
  readonly ui: InterfaceBatalha;
  readonly vfx: Vfx;
  readonly quadro: (agora: number) => void;
  readonly hud: HTMLElement;
}

export function iniciarVisao(
  { nomeReplay, dados, aquecida, modelos, idsDaRodada, definirSessao, trocarEstadio, enquadrar, painelLab, lancar, ui, vfx, quadro, hud }: EntradaInicio
): void {
  // claude---(replay-visao) com ?replay=<nome>, busca o JSON (fetch, o Vite serve o arquivo cru) antes da primeira rodada
  (nomeReplay === null ? Promise.resolve(null) : carregarReplay(nomeReplay).then((r) => new SessaoReplay(nomeReplay, r, dados)))
    .then((s) => {
      definirSessao(s);
      if (s) { s.nova(); trocarEstadio(estadioDoReplay(s)); enquadrar(); painelLab.style.display = 'none'; } // sem sliders mesmo com ?estadio=lab
      // claude---(vfx-desempenho) a 1ª rodada espera os shaders da cena e os dois glb dela: sem trava de compilação no começo
      // claude---(modos-malhas) o replay gravado com modo já pede o glb do modo; a rodada ao vivo começa no padrão (nenhum glb de modo no boot)
      const ids = s ? s.replay.beys : idsDaRodada(), glbs = modelosDosLados(dados, ids, s?.replay.modos);
      return Promise.all([aquecida, ...ids.map((id, lado) => modelos.carregar(id, glbs[lado] ?? null))]);
    })
    .then(() => lancar(true)) // claude---(visao-glb) a primeira rodada usa a semente de partida (aleatória ou ?semente=N)
    .then(() => ui.iniciar()) // claude---(selecao-hud) sem ?a=&b=, abre a seleção
    // claude---(vfx-desempenho) e aquece de novo com os dois beys já na cena (este .then roda depois dos que põem os glb):
    // juntos, o passe de transmissão de um desenha o outro e pede variantes que nenhum gera sozinho (362 ms medidos no 1º quadro)
    .then(() => vfx.aquecer())
    .then(() => requestAnimationFrame(quadro))
    .catch((e: unknown) => { hud.textContent = `replay: ${e instanceof Error ? e.message : String(e)}`; });
}
