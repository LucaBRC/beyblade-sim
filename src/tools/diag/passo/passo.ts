// claude---(passo-diag)
// Por que o coice do 1º choque P × L muda com o passo (convergencia.fid.ts). Para cada semente × frequência, o
// episódio do 1º choque (episodio.ts): Σjn, o vetor J = Σ jn·n, o impulso que os corpos levaram (m·Δv na normal média
// e pela velocidade relativa, (Δv_a − Δv_b)·n̄/(1/m_a + 1/m_b), com a deriva de antes descontada), a restituição
// efetiva no centro, a energia (translação e giro) e o Σjn por ramo do preparar. O mesmo numa janela fixa em tempo.
// Uso: node src/tools/diag/passo/passo.ts [--sementes 1,2,3,5] [--hz 2000,4000,8000,16000]
//      [--variantes padrao,semManifold] [--janela 0.005] [--conferir]
// --conferir: o hash no fim do episódio tem de ser o do rodarDuelo no mesmo tick (o laço próprio é o mesmo duelo).
// --hz aceita qualquer valor: 2000,2000.002 mede a sensibilidade do 1º choque a 1e-6 no dt (caos, não convergência).
// Muitas sementes (--sementes 1,2,...,30): a linha "resumo" dá a distribuição do coice por frequência.
// Medida leve (para no fim do episódio + janela). Não muda o sim nem data/.

import { sub, scale, dot } from '../../../core/vec3.ts';
import type { Vec3 } from '../../../core/vec3.ts';
import { hashMundo } from '../../../sim/mundo.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, rodarDuelo } from '../../bancada/duelo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { rodarEpisodio, RAMOS } from './episodio.ts';
import type { Episodio, OpcoesEpisodio } from './episodio.ts';

const PEGASUS = 'storm-pegasus-105rf', LDRAGO = 'meteo-l-drago-lw105lf';
const arg = (nome: string, padrao: string): string => {
  const i = process.argv.indexOf(`--${nome}`);
  return i >= 0 ? (process.argv[i + 1] as string) : padrao;
};
const sementes = arg('sementes', '1,2,3,5').split(',').map(Number);
const frequencias = arg('hz', '2000,4000,8000,16000').split(',').map(Number);
const variantes = arg('variantes', 'padrao,semManifold').split(',');
const janela = Number(arg('janela', '0.005'));
const conferir = process.argv.includes('--conferir');

const CONTATOS: Record<string, OpcoesEpisodio['contato']> = {
  padrao: undefined,
  semManifold: { manifold: false, warmStart: false },
};

const banc = criarBancada(await carregarDadosNode());
const CARIMBO = rotulo(carimbar());
const e3 = (x: number): string => x.toExponential(3);
const f3 = (x: number): string => x.toFixed(3);
const h = (x: Vec3): number => Math.hypot(x.x, x.z);

/** Impulso que os corpos levaram, na normal média: por corpo (m·Δv·n̄) e pela velocidade relativa; com a deriva
 * (ponta, gravidade) descontada pela duração T. */
function levado(e: Episodio, depois: Episodio['depois'], T: number): { a: number; b: number; rel: number; ah: number; bh: number } {
  const [ma, mb] = e.massas, n = e.nMedia;
  const dv = (i: 0 | 1): Vec3 => sub(sub(depois[i].v, e.antes[i].v), scale(e.deriva[i], T));
  const da = dv(0), db = dv(1);
  return {
    a: ma * dot(da, n), b: -mb * dot(db, n), rel: dot(sub(da, db), n) / (1 / ma + 1 / mb),
    ah: ma * h(da), bh: mb * h(db),
  };
}

function linha(nome: string, s: number, hz: number, e: Episodio): string {
  const T = e.ticks / hz, Tj = janela;
  const l = levado(e, e.depois, T), lj = levado(e, e.janela.depois, Tj);
  const n = e.nMedia;
  const vnAntes = dot(sub(e.antes[0].v, e.antes[1].v), n), vnDepois = dot(sub(e.depois[0].v, e.depois[1].v), n);
  const ramos = RAMOS.map((r) => `${r} ${(100 * e.porRamo[r] / e.somaJn).toFixed(0)}%`).join(' ');
  const dEt = e.depois[0].Et + e.depois[1].Et - e.antes[0].Et - e.antes[1].Et;
  const dEr = e.depois[0].Er + e.depois[1].Er - e.antes[0].Er - e.antes[1].Er;
  const dEtJ = e.janela.depois[0].Et + e.janela.depois[1].Et - e.antes[0].Et - e.antes[1].Et;
  const dErJ = e.janela.depois[0].Er + e.janela.depois[1].Er - e.antes[0].Er - e.antes[1].Er;
  return [
    `${CARIMBO} ${nome} s${s} ${hz / 1000}k: t1 ${e.t1.toFixed(5)} s; ${e.ticks} ticks (${(T * 1e3).toFixed(3)} ms), pontos ≤ ${e.pontosMax}, ativos/tick ${
      e.ativosMedio.toFixed(2)
    }, recolisão ${e.requique} ticks`,
    `  Σjn ${e3(e.somaJn)} | J·n̄ ${
      e3(dot(e.J, n))
    } |J|h ${
      e3(h(e.J))
    } Jy ${
      e3(e.J.y)
    } | levado: rel ${e3(l.rel)} mΔv·n̄ a ${e3(l.a)} b ${e3(l.b)} | m|Δv|h a ${e3(l.ah)} b ${e3(l.bh)} | n̄ (${f3(n.x)}, ${f3(n.y)}, ${f3(n.z)})`,
    `  ramos: ${ramos}`,
    `  vn centro antes ${f3(vnAntes)} depois ${f3(vnDepois)} m/s, e_ef ${
      f3(-vnDepois / vnAntes)
    } | vn ponto 1º tick ${f3(e.vn0Primeiro)} -> ${f3(e.vnDepoisPrimeiro)} (e ${
      f3(-e.vnDepoisPrimeiro / e.vn0Primeiro)
    }; vn0 dos centros ${f3(e.vnCentroPrimeiro)}, giro ${
      f3(e.vn0Primeiro - e.vnCentroPrimeiro)
    }), e(v) material ${f3(e.eMaterial)}, folga ${(e.folgaPrimeiro * 1e3).toFixed(3)} mm, cos(n_h, linha) ${f3(e.cosLinha)}`,
    `  centro de P em t1 (${f3(e.antes[0].p.x)}, ${f3(e.antes[0].p.z)}) m | P no tick do choque: resto de Δp (atrito do chão) |h| ${e3(h(e.restoA))} na n̄ ${
      e3(dot(e.restoA, n))
    } y ${e3(e.restoA.y)}; chão Σjn ${e3(e.jnPontaA)} Σμ·jn ${e3(e.muPontaA)}`,
    `  ΔE trans ${e3(dEt)} J, giro ${e3(dEr)} J, soma ${e3(dEt + dEr)} J (deriva do giro × T ${e3(e.derivaEr * T)} J)`,
    `  janela ${Tj * 1e3} ms: ${e.janela.episodios} episódios, Σjn ${e3(e.janela.somaJn)} J·n̄ ${
      e3(dot(e.janela.J, n))
    } | levado rel ${e3(lj.rel)} a ${e3(lj.a)} b ${e3(lj.b)} | ΔE trans ${e3(dEtJ)} giro ${e3(dErJ)} (deriva × T ${e3(e.derivaEr * Tj)})`,
  ].join('\n');
}

/** Hash do rodarDuelo no tick em que o episódio acabou (só faz sentido com o contato padrão). */
function hashDoDuelo(s: number, hz: number, e: Episodio): string {
  const alvo = Math.round(e.t1 * hz) + e.ticks;
  let hash = '';
  rodarDuelo(banc, PEGASUS, LDRAGO, s, { dt: 1 / hz, tetoSegundos: (alvo + 1) / hz, aoPasso: (m) => { if (m.tick === alvo) hash = hashMundo(m); } });
  return hash;
}

const resumo = new Map<string, { jn: number[]; vn0: number[]; giro: number[] }>();
const med = (xs: number[]): number => {
  const o = [...xs].sort((a, b) => a - b); const k = o.length >> 1; return o.length % 2 ? o[k]! : (o[k - 1]! + o[k]!) / 2;
};
const media = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;

for (const nome of variantes) {
  if (!(nome in CONTATOS)) throw new Error(`variante ${nome}: use ${Object.keys(CONTATOS).join(', ')}`);
  for (const s of sementes) {
    for (const hz of frequencias) {
      const contato = CONTATOS[nome];
      const e = rodarEpisodio(banc, PEGASUS, LDRAGO, s, { dt: 1 / hz, janela, ...(contato ? { contato } : {}) });
      if (!e) { console.log(`${CARIMBO} ${nome} s${s} ${hz / 1000}k: sem choque antes do fim`); continue; }
      console.log(linha(nome, s, hz, e));
      const r = resumo.get(`${nome} ${hz}`) ?? { jn: [], vn0: [], giro: [] };
      r.jn.push(e.somaJn); r.vn0.push(-e.vn0Primeiro); r.giro.push(e.vnCentroPrimeiro - e.vn0Primeiro);
      resumo.set(`${nome} ${hz}`, r);
      if (conferir && nome === 'padrao') {
        const hd = hashDoDuelo(s, hz, e);
        console.log(`  conferir: hash laço ${e.hash.slice(0, 12)} × rodarDuelo ${hd.slice(0, 12)} ${hd === e.hash ? 'IGUAL' : 'DIFERENTE'}`);
      }
    }
  }
}

// resumo por variante × frequência: a distribuição do coice do 1º choque sobre as sementes
for (const [chave, r] of resumo) {
  console.log(
    `${CARIMBO} resumo ${chave} Hz (${r.jn.length} sementes): Σjn mediana ${e3(med(r.jn))} média ${e3(media(r.jn))} | −vn0 ponto média ${
      f3(media(r.vn0))
    } m/s, parte do giro média ${
      f3(media(r.giro))
    } m/s`
  );
}
