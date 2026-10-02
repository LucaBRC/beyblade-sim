// claude---(coice-falso)
// Roda um duelo e registra cada ponto bey × bey com impulso (analise.ts), com o estado de antes do passo:
// o fim do passo anterior, com a gravidade do tick (o passo a aplica antes de coletar os contatos).
// Confere bit a bit: as amostras de manifold-beys.ts refeitas sobre a cópia do estado têm de dar o mesmo
// ponto, normal e profundidade do passo real; senão o tick conta em `divergencias` e fica de fora.

import { v } from '../../core/vec3.ts';
import type { Corpo } from '../../sim/corpo.ts';
import { amostrasEntreBeys, contatosEntreBeys } from '../../sim/manifold-beys.ts';
import { DT, GRAVIDADE, fundoDaPonta } from '../../sim/mundo.ts';
import type { Bancada } from '../bancada/duelo.ts';
import { rodarDuelo } from '../bancada/duelo.ts';
import { analisar } from './analise.ts';
import type { Registro } from './analise.ts';

export interface RegistroDuelo extends Registro {
  readonly tick: number;
  /** 1º tick de impulso do par (o fato 'choque') */
  readonly primeiro: boolean;
}

export interface ResultadoDuelo {
  readonly semente: number;
  /** tick do 'saiu' (null: não saiu) */
  readonly saiu: number | null;
  readonly ticks: number;
  /** maior vy até 50 ms depois de um impulso bey × bey e maior altura do fundo da ponta acima do chão depois
   * do 1º choque, m/s e m */
  readonly vyMax: number;
  readonly alturaMax: number;
  readonly registros: RegistroDuelo[];
  readonly divergencias: number;
}

/** janela do vy máximo depois de um impulso bey × bey, ticks (50 ms) */
const DEPOIS = 100;
const copia = (c: Corpo): Corpo => ({ ...c, v: c.ativo ? v(c.v.x, c.v.y - GRAVIDADE * DT, c.v.z) : c.v });

export function coletarDuelo(banc: Bancada, a: string, b: string, semente: number, teto: number): ResultadoDuelo {
  let antes: Corpo[] = [];
  let emContato = false, ultimo = -Infinity;
  const registros: RegistroDuelo[] = [];
  let divergencias = 0, vyMax = 0, alturaMax = 0;
  const d = rodarDuelo(banc, a, b, semente, {
    tetoSegundos: teto,
    aoPasso: (m) => {
      const { coleta, impulsos } = m.ultimoPasso!;
      let agora = false;
      for (const par of coleta.pares) {
        let jnPar = 0;
        for (let k = par.inicio; k < par.fim; k++) jnPar += impulsos[k] as number;
        if (jnPar <= 0) continue;
        agora = true;
        const ca = antes[par.i] as Corpo, cb = antes[par.j] as Corpo;
        const refeitos = contatosEntreBeys(ca, cb, m.materiais, DT, m.contato);
        const amostras = amostrasEntreBeys(ca, cb, DT, m.contato);
        const iguais = refeitos.length === par.fim - par.inicio && refeitos.every((p, x) => {
          const k = coleta.contatos[par.inicio + x]!;
          return p.contato.ponto.x === k.ponto.x && p.contato.ponto.y === k.ponto.y && p.contato.ponto.z === k.ponto.z &&
            p.contato.normal.x === k.normal.x && p.contato.normal.y === k.normal.y && p.contato.normal.z === k.normal.z &&
            p.contato.profundidade === k.profundidade;
        });
        if (!iguais) { divergencias++; continue; }
        amostras.forEach((am, x) => {
          const jn = impulsos[par.inicio + x] as number;
          if (jn <= 0) return;
          const k = coleta.contatos[par.inicio + x]!;
          registros.push({ ...analisar(am, k.ponto, k.normal, jn, ca, cb), tick: m.tick - 1, primeiro: !emContato });
        });
      }
      emContato = agora;
      if (agora) ultimo = m.tick;
      for (const c of m.corpos) {
        if (!c.ativo || ultimo < 0) continue;
        if (m.tick - ultimo <= DEPOIS) vyMax = Math.max(vyMax, c.v.y);
        const f = fundoDaPonta(c);
        alturaMax = Math.max(alturaMax, f.y - m.chao.altura(f.x, f.z));
      }
      antes = m.corpos.map(copia);
    },
  });
  const saiu = d.fatos.find((f) => f.tipo === 'saiu');
  return { semente, saiu: saiu ? saiu.tick : null, ticks: d.ticks, vyMax, alturaMax, registros, divergencias };
}
