// claude---(oraculo-mujoco)
// As tabelas nosso × MuJoCo × analítico de cada cenário (roda o nosso lado na hora).

import { nossoPrecessao } from './nosso-precessao.ts';
import { nossoContensou } from './nosso-contensou.ts';
import { nossoChoque } from './nosso-choque.ts';
import { CENARIOS } from './parametros.ts';
import type { CorpoDoOraculo } from './parametros.ts';
import { erroPct } from './resultados.ts';
import type { ResultadoChoqueMj, ResultadoContensouMj, ResultadoPrecessaoMj } from './resultados.ts';

type Linha = Record<string, string | number | null>;
const n = (x: number | null | undefined, p = 5): number | null => (x === null || x === undefined || !Number.isFinite(x) ? null : Number(x.toPrecision(p)));
const pct = (a: number | null | undefined, b: number | null | undefined): number | null =>
  a === null || a === undefined || b === null || b === undefined || b === 0 ? null : n(erroPct(a, b), 3);

/** Linha padrão: nosso, MuJoCo, analítico e os três erros em %. */
function linha(grandeza: string, nosso: number | null, mj: number | null, an: number | null): Linha {
  return {
    grandeza, nosso: n(nosso), MuJoCo: n(mj), analitico: n(an),
    'nosso×MuJoCo %': pct(nosso, mj), 'nosso×anal. %': pct(nosso, an), 'MuJoCo×anal. %': pct(mj, an),
  };
}

const grau = 180 / Math.PI;

export function tabelaPrecessao(corpo: CorpoDoOraculo, r: ResultadoPrecessaoMj): Linha[] {
  const linhas: Linha[] = [];
  for (const raio of CENARIOS.precessao.raios) {
    const nosso = nossoPrecessao(corpo, raio);
    const doRaio = r.linhas.filter((x) => x.raio === raio);
    const ref = doRaio.find((x) => x.integrador === r.referencia.integrador && x.dt === r.referencia.dt)!;
    const mm = `R=${raio * 1000} mm`;
    for (const x of doRaio) {
      linhas.push(linha(`${mm} Ω rad/s (MuJoCo ${x.integrador} ${x.dt * 1000} ms)`, nosso.precessao, x.precessao, x.analitico.lenta));
    }
    const an = ref.analitico;
    linhas.push(linha(`${mm} Ω exata (movimento uniforme)`, nosso.precessao, ref.precessao, an.exata));
    linhas.push(linha(`${mm} nutação freq rad/s (I3ω3/I1')`, nosso.nutacao.frequencia, ref.nutacao.frequencia, an.nutacaoFrequencia));
    linhas.push(linha(`${mm} nutação 1º mínimo ° (pivô fixo: não vale)`, nosso.nutacao.excursao * grau, ref.nutacao.excursao * grau, null));
    linhas.push(linha(`${mm} deriva da ponta mm`, nosso.deriva * 1000, ref.deriva * 1000, null));
  }
  return linhas;
}

export function tabelaContensou(corpo: CorpoDoOraculo, r: ResultadoContensouMj): Linha[] {
  const nossos = nossoContensou(corpo);
  const suave = r.sensibilidadeImpratio['0.001'] ?? [];
  return r.pontos.flatMap((p, i) => {
    const o = nossos[i]!;
    const u = p.u === null ? '∞' : String(p.u);
    const s = suave[i];
    return (['forca', 'torque'] as const).map((k) => ({
      u, grandeza: k === 'forca' ? 'F/(μN)' : 'M/(μN·a)',
      nosso: n(o[k], 4), MuJoCo: n(p[k], 4), 'MuJoCo impratio 0,001': n(s ? s[k === 'forca' ? 1 : 2] : null, 4),
      integral: n(p.integral[k], 4), 'elipse ideal': n(p.elipse[k], 4),
      'nosso×integral': n(o[k] - p.integral[k], 3), 'MuJoCo×integral': n(p[k] - p.integral[k], 3),
    }));
  });
}

export function tabelaChoque(corpo: CorpoDoOraculo, r: ResultadoChoqueMj): Linha[] {
  const linhas: Linha[] = [{ grandeza: `MuJoCo: dampratio ${n(r.calibracao.dampratio, 4)} dá e = ${n(r.calibracao.eSemAtrito, 4)} sem atrito` }];
  for (const c of r.casos) {
    const caso = CENARIOS.choque.casos.find((k) => k.nome === c.nome)!;
    const o = nossoChoque(corpo, caso);
    const { mujoco: mj, analitico: an } = c;
    const jtjn = (vx: number, vlat: number) => Math.abs(vlat) / (CENARIOS.choque.velocidade - vx);
    // o lateral do MuJoCo é y; no nosso, z = −y
    linhas.push(
      linha(`${c.nome}: restituição`, o.e, mj.e, CENARIOS.choque.restituicao),
      linha(`${c.nome}: vx A depois m/s`, o.vxA, mj.vxA, an.vxA),
      linha(`${c.nome}: coice lateral A m/s`, o.vzA, -mj.vyA, -an.vyA),
      linha(`${c.nome}: ω A depois rad/s`, o.wA, mj.wA, an.wA),
      linha(`${c.nome}: ω B depois rad/s`, o.wB, mj.wB, an.wB),
      linha(`${c.nome}: Jt/Jn (${an.gruda ? 'gruda' : 'desliza'})`, jtjn(o.vxA, o.vzA), jtjn(mj.vxA, mj.vyA), jtjn(an.vxA, an.vyA)),
    );
  }
  return linhas;
}
