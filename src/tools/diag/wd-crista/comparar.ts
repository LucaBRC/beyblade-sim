// claude---(wd-crista)
// Isola a causa: o mesmo bey (Beat Lynx TH170WD) e as mesmas sementes com (1) o raio da bola trocado (só o raio: l, μ e raioGiro ficam),
// (2) o BB-10 com e sem a crista, (3) o contato exato esfera × chão no lugar do plano local no centro (exato.ts, só em memória).
// uso: node comparar.ts [--modo duelo|solo] [--fisica] [--sementes 8] [--ate 6] [--raios 3,4.6,6.5,8.625,10.35] [--sem-exato]
// O duelo usa o oponente big-bang-pegasis-f-d; a 1ª linha é a semente do dono (543457), as outras 1..N somadas.
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { correrDuelo, correrSolo } from './corrida.ts';
import type { Cenario, Medida } from './corrida.ts';
import { aplicarContatoExato, aplicarContatoIterado, aplicarTetoPenetracao, restaurarContato } from './exato.ts';

const args = process.argv.slice(2);
const opc = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const modo = opc('modo', 'duelo'), fisica = args.includes('--fisica'), N = Number(opc('sementes', '8')), ate = Number(opc('ate', '6'));
const raios = opc('raios', '3,4.6,6.5,8.625,10.35').split(',').map((x) => Number(x) / 1000);
const dados = await carregarDadosNode();
const f = (x: number, d = 1) => x.toFixed(d);
const semDono = [543457, ...Array.from({ length: N }, (_, i) => i + 1)];

function linha(rot: string, base: Omit<Cenario, 'semente'>): void {
  const correr = modo === 'solo' ? correrSolo : correrDuelo;
  const ms: Medida[] = semDono.map((semente) => correr({ ...base, semente }));
  const dono = ms[0]!, resto = ms.slice(1);
  const soma = (k: keyof Medida) => resto.reduce((a, m) => a + (m[k] as number), 0);
  console.log(`${rot.padEnd(34)} | dono: saltos ${dono.saltos} altMax ${f(dono.alturaMax)} mm inj ${f(dono.injecao, 1)} mJ Δvy ${f(dono.maiorDvy, 2)} 1º@${
    dono.primeiro ?? '-'
  } | ` +
    `${N} sementes: saltos ${soma('saltos')} (média ${f(soma('saltos') / N, 1)}) altMax méd ${f(soma('alturaMax') / N)} mm inj méd ${
      f(soma('injecao') / N, 1)
    } mJ Δvy máx ${
      f(Math.max(...resto.map((m) => m.maiorDvy)), 2)
    } m/s`);
}

function bloco(titulo: string, curto = false): void {
  console.log(`\n== ${titulo} ==`);
  const base = { dados, a: 'beat-lynx-th170wd', b: 'big-bang-pegasis-f-d', fisica, ate };
  linha('WD real (R 8,625), com crista', base);
  linha('WD real, SEM crista', { ...base, semCrista: true });
  if (curto) { linha('R 10,35 (EWD), com crista', { ...base, raio: 0.01035 }); return; }
  for (const R of raios) linha(`R ${f(R * 1000, 3)} mm, com crista`, { ...base, raio: R });
  linha('R 4,6 (WB), SEM crista', { ...base, raio: 0.0046, semCrista: true });
}

console.log(
  `${rotulo(carimbar())} modo ${modo}, ${
    fisica || modo === 'solo' ? 'física pura' : 'arcade'
  }, ${N}+1 sementes, ${ate} s; inj = Σ ΔE⁺ do contato com o chão (mJ), saltos = CM > 36 mm do chão`
);
bloco('plano local no centro (como o sim está)');
if (!args.includes('--sem-exato')) {
  aplicarContatoExato();
  bloco('CONTATO EXATO esfera × chão (contrafactual, só em memória)');
  restaurarContato();
}
// claude---(wd-crista) o toggle de verdade (fisica.contatoBolaExato = 1 no tuning em memória): tips/bola-exata.ts no lugar do contrafactual
dados.tuning['fisica.contatoBolaExato'] = 1; bloco('TOGGLE fisica.contatoBolaExato = 1 (sim real, tips/bola-exata.ts)');
dados.tuning['fisica.contatoBolaExato'] = 0;
if (args.includes('--variantes')) {
  aplicarContatoIterado(1); bloco('B1: plano no ponto de contato estimado, 1 iteração (contrafactual)', true);
  aplicarContatoIterado(2); bloco('B2: idem, 2 iterações (contrafactual)', true);
  restaurarContato();
  aplicarTetoPenetracao(0.0003); bloco('C: penetração limitada a 0,3 mm (≈ Baumgarte ≤ 0,12 m/s; contrafactual)', true);
  restaurarContato();
}
