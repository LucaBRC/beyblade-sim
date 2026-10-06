// claude---(wd-crista) por que W2D e EWD ainda "saltam" com o contato exato ligado. Para cada salto (CM > ALTO acima do chão
// sob o CM, o critério de corrida.ts) imprime onde e como: raio no estádio, giro, inclinação do eixo, altura da ponta sobre o chão
// sob ela e a energia do corpo antes × no pico (sem bey × bey: se a energia não sobe, o chão não injetou nada).
// uso: node src/tools/diag/wd-crista/sobra.ts [--sementes 8] [--ate 4]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { criarContexto } from '../../visao/batalha.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';
import { criarPrng } from '../../../core/prng.ts';
import { enfileirar, passo, DT, GRAVIDADE } from '../../../sim/mundo.ts';
import { criarMundoDeJogo } from '../../../regras/mundo.ts'; // claude---(a2-ganchos)
import { energiaCinetica, giro } from '../../../sim/corpo.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import { v, add } from '../../../core/vec3.ts';
import { rotate } from '../../../core/quat.ts';
import { semCrista, ALTO } from './corrida.ts';

const args = process.argv.slice(2);
const opc = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const N = Number(opc('sementes', '8')), ate = Number(opc('ate', '4'));
const base = await carregarDadosNode();
base.tuning['fisica.contatoBolaExato'] = 1;
const f = (x: number, d = 1) => x.toFixed(d);
const energia = (c: Corpo): number => energiaCinetica(c) + c.spec.massa * GRAVIDADE * c.p.y;
console.log(`${rotulo(carimbar())} solo, física pura, BB-10, contato exato LIGADO, salto = CM a mais de ${ALTO * 1000} mm do chão sob o CM`);
for (const id of ['fang-leone-130w2d', 'evil-befall-uw145ewd']) {
  for (const sem of [false, true]) {
    const dados = sem ? semCrista(base) : base;
    const ctx = criarContexto(dados, 'bb10');
    for (const semente of [543457, ...Array.from({ length: N }, (_, i) => i + 1)]) {
      const spec = compilarBey(id, dados);
      const mundo = criarMundoDeJogo({ chao: ctx.chao, beys: [spec], semente, materiais: ctx.materiais, arena: ctx.arena });
      enfileirar(mundo, { tick: 0, tipo: 'lancar', corpo: 0, params: perturbar(lancamento(spec, 0, 'normal', ctx.omegaLancador), criarPrng(semente)) });
      const c = mundo.corpos[0]!;
      let no = true, e0 = 0, pico = 0, tPico = 0, linha = '';
      for (let t = 1; t < ate / DT; t++) {
        const eAntes = energia(c);
        passo(mundo);
        const alt = c.p.y - ctx.chao.altura(c.p.x, c.p.z);
        if (!no && alt > ALTO) { no = true; e0 = eAntes; pico = alt; tPico = t;
          const eixo = rotate(c.q, v(0, 1, 0)), ponta = add(c.p, rotate(c.q, v(0, -spec.l, 0)));
          linha = `tick ${t} (${f(t * DT, 2)} s) r ${f(Math.hypot(c.p.x, c.p.z) * 1000, 0)} mm, giro ${f(Math.abs(giro(c)) * 60 / (2 * Math.PI), 0)} rpm, ` +
            `inclinação ${f(Math.acos(Math.min(1, eixo.y)) * 180 / Math.PI)}°, ponta ${
              f((ponta.y - ctx.chao.altura(ponta.x, ponta.z)) * 1000)
            } mm sobre o chão sob ela, v radial ${
              f((c.v.x * c.p.x + c.v.z * c.p.z) / Math.hypot(c.p.x, c.p.z), 2)
            } m/s, v horizontal ${f(Math.hypot(c.v.x, c.v.z), 2)} m/s, vy ${f(c.v.y, 2)} m/s`;
        } else if (no && alt < ALTO - 0.002) {
          if (linha) {
            console.log(
              `${id} ${sem ? 'SEM' : 'COM'} crista, semente ${semente}: ${linha}; pico do CM ${f(pico * 1000)} mm; energia ${f(e0 * 1000, 2)} → ${
                f(energia(c) * 1000, 2)
              } mJ`
            );
            linha = '';
          } no = false;
        }
        if (no && linha && alt > pico) { pico = alt; tPico = t; }
        if (!c.ativo || Math.hypot(c.p.x, c.p.z) > 0.19) break;
      }
      if (linha) console.log(
        `${id} ${sem ? 'SEM' : 'COM'} crista, semente ${semente}: ${linha}; pico ${f(pico * 1000)} mm no tick ${tPico} (não pousou até o fim)`
      );
    }
  }
}
