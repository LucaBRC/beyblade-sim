// claude---(a2-ganchos)
// Registra as regras de jogo nos ganchos do sim (ganchos.ts). A ordem dentro de cada gancho é a do passo de antes da trilha
// a2-ganchos, e é parte do contrato: a crista age DEPOIS da atração e do ímã e ANTES dos retratos do v e do L (o retrato lê o v que
// ela mexeu). Os ganchos leem `m.arcade` e `m.estadoArcade` a cada chamada (os diagnósticos reatribuem `arcade` com o mundo vivo).
import type { Ganchos } from '../sim/ganchos.ts';
import { limitarChoque, tracionarPonta, ganchosDeGiro } from './arcade-contatos.ts';
import { firmarEixos } from './arcade-estabilidade.ts';
import { fotografar } from './arcade-equilibrio.ts';
import { imaDoCentro } from './arcade-ima.ts';
import { aplicarDano, atrair, fecharPrimeiroChoque, numerosEstadoArcade } from './arcade-jogo.ts';
import { fatoresDe, iniciarGolpe, prepararGolpes, validarGolpe } from './arcade-golpes.ts';
import { numerosArcade } from './arcade.ts';
import { numerosCrista, segurarNaCrista } from './crista-segura.ts';
import type { MundoDeJogo } from './mundo.ts';

export function ganchosDeJogo(m: MundoDeJogo): Ganchos {
  return {
    validarComando: (c) => { if (c.tipo === 'golpe') validarGolpe(c, m.arcade); },
    aplicarComando: (c) => { if (c.tipo === 'golpe') iniciarGolpe(m.estadoArcade.golpes, c, m.tick); },
    antesDoSolver: () => {
      atrair(m.corpos, m.arcade, m.fora, m.dt); imaDoCentro(m.corpos, m.arcade, m.arena, m.fora, m.dt);
      segurarNaCrista(m.corpos, m.arena?.cristaSegura, m.fora, m.dt);
      prepararGolpes(m.estadoArcade.golpes, m.corpos, m.tick); fotografar(m.arcade, m.corpos, m.estadoArcade.instantaneo);
    },
    ponta: (k, corpo) => { const g = m.estadoArcade.golpes; return tracionarPonta(k, m.arcade, g.usou ? fatoresDe(g, corpo, m.tick).atrito : 1); },
    parBeys: (contatos, inicio, i, j, n) => {
      const g = m.estadoArcade.golpes; // a estocada da Investida passa do teto (o maior dos dois lados)
      const tetoGolpe = g.usou ? Math.max(fatoresDe(g, i, m.tick).teto, fatoresDe(g, j, m.tick).teto) : 1;
      limitarChoque(contatos, inicio, m.arcade, m.dt, tetoGolpe, m.estadoArcade.choqueFeito.includes(i * n + j));
    },
    ganchoDoSolver: () => ({ livres: m.arcade.forcaChoque !== null, ...ganchosDeGiro(m.arcade, m.corpos, m.estadoArcade.golpes, m.tick) }),
    depoisDoSolver: ({ antes, agora, pares, impulsos }) => {
      fecharPrimeiroChoque(m.estadoArcade, m.arcade, antes, agora);
      aplicarDano(m.corpos, m.arcade, m.estadoArcade, pares, impulsos, m.tick, m.dt);
    },
    depoisDosCorpos: () => firmarEixos(m.corpos, m.arcade, m.dt),
    numerosDoEstado: () => [...numerosArcade(m.arcade), ...numerosEstadoArcade(m.arcade, m.estadoArcade)],
    numerosDoCenario: () => numerosCrista(m.arena?.cristaSegura),
  };
}
