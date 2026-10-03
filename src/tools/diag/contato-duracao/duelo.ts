// claude---(contato-duracao)
// Um duelo da bancada com opções do mundo a mais (arcade, contato com duração) e as métricas do 1º choque:
// ring out até 1,5 s depois dele, velocidade horizontal depois (máx. dos dois em 20 ms), quanto sobe (fundo da ponta
// acima do chão, máx. em 50 ms), duração, grude (fração de ticks com o par em contato nos primeiros 10 s) e o fim.
// Os comandos de lançamento são os da bancada (comandosDeLancamento), então "sem nada" é o rodarDuelo de sempre.

import type { Bancada } from '../../bancada/duelo.ts';
import { comandosDeLancamento } from '../../bancada/duelo.ts';
import { criarMundo, enfileirar, fundoDaPonta, passo } from '../../../sim/mundo.ts';
import type { OpcoesMundo } from '../../../sim/mundo.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';

export type Extras = Pick<OpcoesMundo, 'arcade' | 'contato'>;

export interface Metricas {
  readonly a: string;
  readonly b: string;
  readonly semente: number;
  /** s do 1º choque desde o lançamento; null = não houve choque */
  readonly tChoque: number | null;
  /** saiu alguém até 1,5 s depois do 1º choque */
  readonly ringOut15: boolean;
  /** m/s: maior |v horizontal| dos dois nos 20 ms depois do 1º choque */
  readonly vDepois: number | null;
  /** mm: maior altura do fundo da ponta acima do chão nos 50 ms depois do 1º choque */
  readonly sobe: number | null;
  /** s até o fim (ou o teto) */
  readonly duracao: number;
  /** fração dos ticks dos primeiros 10 s com o par em contato */
  readonly grude: number;
  readonly fim: 'saiu' | 'tombou' | 'sem-giro' | 'teto';
  /** ms de CPU do duelo e ticks */
  readonly cpu: number;
  readonly ticks: number;
}

export function dueloMedido(banc: Bancada, a: string, b: string, semente: number, extras: Extras, dt: number, teto = 300): Metricas {
  const specs = [banc.spec(a), banc.spec(b)] as [BeySpec, BeySpec];
  const m = criarMundo({ chao: banc.chao, beys: specs, semente, materiais: banc.materiais, arena: banc.arena, dt, ...extras });
  for (const c of comandosDeLancamento(banc, specs, semente)) enfileirar(m, c);
  const t0 = performance.now();
  const tetoTicks = Math.round(teto / dt), dez = Math.round(10 / dt);
  let tChoque: number | null = null, ringOut15 = false, vDepois: number | null = null, sobe: number | null = null;
  let emContato = 0, contados = 0;
  let fim: Metricas['fim'] = 'teto';
  while (m.tick < tetoTicks) {
    const fatos = passo(m);
    const t = m.tick * dt;
    if (m.tick <= dez) { contados++; if (m.emContato.size > 0) emContato++; }
    if (tChoque === null && fatos.some((f) => f.tipo === 'choque')) { tChoque = t; vDepois = 0; sobe = 0; }
    if (tChoque !== null) {
      const desde = t - tChoque;
      for (const c of m.corpos) {
        if (!c.ativo) continue;
        if (desde <= 0.02) vDepois = Math.max(vDepois as number, Math.sqrt(c.v.x * c.v.x + c.v.z * c.v.z));
        if (desde <= 0.05) {
          const f = fundoDaPonta(c);
          sobe = Math.max(sobe as number, 1000 * (f.y - banc.chao.altura(f.x, f.z)));
        }
      }
    }
    const saiu = fatos.find((f) => f.tipo === 'saiu');
    const parou = fatos.find((f) => f.tipo === 'parou');
    if (saiu) {
      fim = 'saiu';
      if (tChoque !== null && t - tChoque <= 1.5) ringOut15 = true;
      break;
    }
    if (parou && parou.tipo === 'parou') { fim = parou.motivo === 'tombou' ? 'tombou' : 'sem-giro'; break; }
  }
  return {
    a, b, semente, tChoque, ringOut15, vDepois, sobe, duracao: m.tick * dt, grude: contados ? emContato / contados : 0, fim,
    cpu: performance.now() - t0, ticks: m.tick,
  };
}
