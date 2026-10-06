// claude---(fidelidade-apoio)
// Apoio dos testes de fidelidade (npm run fidelidade): a bancada com os dados reais, o relatório das
// medidas, e as contas das métricas (pétalas, voltas, sequências de choque, variantes sintéticas).
import { appendFileSync, mkdirSync } from 'node:fs';
import { carimbar, rotulo } from '../../src/tools/carimbo/carimbo.ts'; // claude---(infra-agentes)
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada } from '../../src/tools/bancada/duelo.ts';
import type { BeySpec, Material } from '../../src/sim/bey-spec.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { giro } from '../../src/sim/corpo.ts';
import type { Mundo } from '../../src/sim/mundo.ts';

export const banc = criarBancada(await carregarDadosNode());
export const PEGASUS = 'storm-pegasus-105rf';
export const LDRAGO = 'meteo-l-drago-lw105lf';
export const LEONE = 'rock-leone-145wb';
export const LIBRA = 'flame-libra-t125es';
export const sementes = (n: number, de = 1): number[] => Array.from({ length: n }, (_, i) => de + i);

// claude---(infra-agentes) carimbo do commit da medida (docs/agentes/LEIA-ME.md, "Medir")
const CARIMBO = rotulo(carimbar());

/** Grava a medida em .fidelidade/relatorio.txt e na saída (o vitest esconde o console). */
export function registrar(comportamento: number | string, texto: string): void { // claude---(fidelidade-honesta) "10a" e "10b": o 10 tem um teste solo e um de duelo
  const linha = `${CARIMBO} [${comportamento}] ${texto}\n`; // claude---(infra-agentes) cada linha diz de que commit veio
  mkdirSync('.fidelidade', { recursive: true });
  appendFileSync('.fidelidade/relatorio.txt', linha);
  process.stdout.write(linha);
}

export const mediana = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? (s[(s.length - 1) / 2] as number) : ((s[s.length / 2 - 1] as number) + (s[s.length / 2] as number)) / 2;
};

/** Máximos de uma série com relevo ≥ `relevo` dos dois lados (zigue-zague com histerese). */
export function picos(serie: readonly number[], relevo: number): number {
  let n = 0, subindo = true, extremo = serie[0] ?? 0;
  for (const x of serie) {
    if (subindo) {
      if (x > extremo) extremo = x;
      else if (extremo - x >= relevo) { n++; subindo = false; extremo = x; }
    } else if (x < extremo) extremo = x;
    else if (x - extremo >= relevo) { subindo = true; extremo = x; }
  }
  return n;
}

/** Voltas em torno do centro do estádio; + = anti-horário visto de cima (giro em +Y). */
export function contadorDeVoltas(): { somar(x: number, z: number): void; readonly voltas: number } {
  let angulo: number | null = null, voltas = 0;
  return {
    somar(x, z) {
      const a = Math.atan2(z, x);
      if (angulo !== null) {
        let d = a - angulo;
        d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
        voltas -= d / (2 * Math.PI); // girar em +Y diminui atan2(z, x)
      }
      angulo = a;
    },
    get voltas() { return voltas; },
  };
}

interface Estado { readonly giro: readonly [number, number]; readonly vh: readonly [[number, number], [number, number]] }
export interface Sequencia { readonly materiais: readonly [Material, Material]; readonly antes: Estado; depois: Estado | null }

/** Sequências de contato do par (0, 1): estado do tick antes do primeiro choque e logo depois do fim. */
export function trilhaDeChoques(): { aoPasso(m: Mundo, fatos: readonly Fato[]): void; readonly sequencias: Sequencia[] } {
  const sequencias: Sequencia[] = [];
  let anterior: Estado | null = null, aberta: Sequencia | null = null;
  const estado = (m: Mundo): Estado => {
    const [a, b] = m.corpos as [Mundo['corpos'][0], Mundo['corpos'][0]];
    return { giro: [Math.abs(giro(a)), Math.abs(giro(b))], vh: [[a.v.x, a.v.z], [b.v.x, b.v.z]] };
  };
  return {
    sequencias,
    aoPasso(m, fatos) {
      const agora = estado(m);
      const fim = !m.emContato.has(1) || !m.corpos[0]!.ativo || !m.corpos[1]!.ativo;
      if (aberta && fim) { aberta.depois = agora; aberta = null; }
      const choque = fatos.find((f) => f.tipo === 'choque');
      if (choque && choque.tipo === 'choque' && anterior && !aberta) {
        aberta = { materiais: choque.materiais, antes: anterior, depois: null };
        sequencias.push(aberta);
        if (fim) { aberta.depois = agora; aberta = null; }
      }
      anterior = agora;
    },
  };
}

/** O mesmo bey girando para o outro lado: sentido trocado e contorno espelhado (θ → −θ). */
export function espelhado(s: BeySpec): BeySpec {
  const inverte = <T>(xs: readonly T[]): T[] => xs.map((_, k) => xs[(xs.length - k) % xs.length] as T);
  return {
    ...s, id: `${s.id}-espelhado`, sentido: s.sentido === 1 ? -1 : 1,
    contorno: s.contorno.map((f) => ({ ...f, raios: inverte(f.raios), materiais: inverte(f.materiais) })),
  };
}

/** O mesmo bey sem borracha (controle do comportamento 2). */
export function semBorracha(s: BeySpec): BeySpec {
  return {
    ...s, id: `${s.id}-metal`,
    contorno: s.contorno.map((f) => ({ ...f, materiais: f.materiais.map((m) => (m === 'borracha' ? 'metal' : m)) })),
  };
}
