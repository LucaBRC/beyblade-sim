// claude---(batalha-ativa)
// Proposta C, Inclinar (arcade-ativo-resultado.md §2C), com `orbita.ligado`: segurar a tecla empurra o bey para o CENTRO (-1) ou para a BORDA (+1),
// na direção radial a partir do centro do estádio, com `aceleracao` m/s². Sem barra e sem janela: não é golpe, é o controle entre os golpes.
// Um impulso a cada `cadaS` s enquanto segura (a fila é o replay; o limite de taxa mantém o arquivo pequeno). Soma com o ímã do centro, nunca o anula
// (o ímã é da física; isto é um impulso a mais). Com o status por golpe ligado, a força escala com o SPD. Só + − × ÷ e raiz.
import { v } from '../core/vec3.ts';
import type { ComandoImpulso } from '../sim/comandos.ts';
import type { Foto, Lado, ParamsControles } from './controles-tipos.ts';
import { escalaDaOrbita } from './investida-status.ts';

export type Sentido = -1 | 0 | 1;
export const orbitaLigada = (p: ParamsControles): boolean => p.orbita.ligado >= 0.5;

/** O impulso do Inclinar do `lado` neste tick, ou null (desligado, sem sentido, fora da cadência, bey parado no centro ou fora de jogo). */
export function impulsoDeOrbita(lado: Lado, sentido: Sentido, foto: Foto, p: ParamsControles): ComandoImpulso | null {
  if (!orbitaLigada(p) || sentido === 0) return null;
  const n = Math.max(1, Math.round(p.orbita.cadaS / foto.dt));
  if (foto.tick % n !== 0) return null;
  const me = foto.corpos[lado], r = Math.sqrt(me.x * me.x + me.z * me.z);
  if (!me.ativo || r < 1e-6) return null;
  const dv = p.orbita.aceleracao * n * foto.dt * escalaDaOrbita(me, p.investida), J = me.massa * dv * sentido;
  return { tick: foto.tick, tipo: 'impulso', corpo: lado, impulso: v((me.x / r) * J, 0, (me.z / r) * J), custoGiro: 0 };
}
