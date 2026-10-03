// claude---(ajustes)
// Perfis de ajuste: data/tuning/perfis/<nome>.ts (chave → valor em SI, como o tuning) e o marcador do ativo,
// data/tuning/perfis/_ativo.ts (`{ nome: 'x' }` ou `{ nome: null }`). Puro: quem grava é a rota do painel
// (src/tools/painel/perfis.ts); quem lê por cima do tuning é só a batalha (visao/canal-ajustes.ts). O Node (testes,
// replays, calibração, bancada, catálogo) e a página de determinismo NUNCA aplicam perfil: `Dados.tuning` é sempre o de disco.
import { z } from 'zod';
import type { Dados } from './carregar.ts';

/** Nome de arquivo aceito: minúsculas, dígitos e hífen; nada de `.`, `/`, `\` nem `_` (o `_ativo` é o marcador). */
export const NOME_PERFIL = /^[a-z0-9][a-z0-9-]{0,39}$/;

/** Nomes de dispositivo do Windows: `con.ts` não é arquivo. */
const RESERVADOS = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/;

/** Motivo da recusa, ou null se o nome serve para arquivo de perfil. */
export function nomeInvalido(nome: unknown): string | null {
  if (typeof nome !== 'string' || nome === '') return 'nome do perfil ausente ou não é texto';
  if (!NOME_PERFIL.test(nome)) return `nome '${nome}' inválido: só minúsculas, dígitos e hífen (até 40), começando por letra ou dígito`;
  if (RESERVADOS.test(nome)) return `nome '${nome}' é reservado pelo Windows`;
  return null;
}

export const esquemaPerfil = z.record(z.string(), z.number());
export const esquemaPerfilAtivo = z.strictObject({ nome: z.string().regex(NOME_PERFIL).nullable() });

export type Perfil = Record<string, number>;

/** Os valores do perfil ativo (vazio se não há ativo ou se o arquivo dele sumiu). */
export function perfilAtivoDe(dados: Pick<Dados, 'perfis' | 'perfilAtivo'>): Perfil {
  const nome = dados.perfilAtivo;
  return nome ? { ...(dados.perfis.get(nome) ?? {}) } : {};
}

/** O tuning de disco com o perfil por cima (o perfil ganha). */
export function tuningComPerfil(tuning: Readonly<Record<string, number>>, perfil: Readonly<Perfil>): Record<string, number> {
  return { ...tuning, ...perfil };
}

/** `Dados` novo com o perfil ativo por cima do tuning; o original não muda. Sem ativo: o mesmo tuning (cópia). */
export function comPerfil(dados: Dados): Dados {
  return { ...dados, tuning: tuningComPerfil(dados.tuning, perfilAtivoDe(dados)) };
}
