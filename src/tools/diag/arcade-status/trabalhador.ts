// claude---(arcade-status)
// Um processo-filho da medida dos status: uma fatia dos pares do subconjunto, no preset Arcade, com o modelo e os ajustes de tuning
// dados. Imprime um JSON de contagens por par (o mesmo formato do confrontos, mais o tipo de cada bey).
// Uso interno: node trabalhador.ts <fatia> <de-fatias> <sementes> <modelo> <chave=valor,chave=valor|-> <semente-inicial> [def1|atk1|todos|-]
// O último (opcional) fixa DEF (ou ATK) = 1 em todos os beys pelo ajuste do dono: a pergunta "e se esse status não diferenciasse ninguém?"
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { arcadeDoPresetNome, contexto, type Fim } from '../confrontos/duelo.ts';
import { duelarComAjuste } from './duelo.ts';
import { paresDoSubconjunto } from './subconjunto.ts';

export interface Linha {
  a: string; b: string; tipoA: string; tipoB: string; sementes: number; vitoriasA: number; vitoriasB: number; empates: number;
  fins: Record<Fim, number>; duracaoMedia: number;
}
const [fatia, fatias, sementes, modelo, extras, primeira] = [
  Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4]), Number(process.argv[5]), process.argv[6]!, Number(process.argv[7])
];
// claude---(balanceamento-diag) `todos`: ATK = DEF = STA = 1
const neutro = process.argv[8] === 'def1' ? ['def'] : process.argv[8] === 'atk1' ? ['atk'] : process.argv[8] === 'todos' ? ['atk', 'def', 'sta'] : null;
const base = await carregarDadosNode();
const ajustes = extras === '-' ? {} : Object.fromEntries(extras.split(',').map((kv) => { const [k, x] = kv.split('='); return [k!, Number(x)]; }));
// o override vale para as regras E para os atributos (novaRodada lê ctx.dados)
const dados = { ...base, tuning: { ...base.tuning, 'arcade.status.modelo': modelo, ...ajustes } };
const ctx = contexto(dados), arcade = arcadeDoPresetNome(dados, 'arcade');
const tipo = (id: string): string => dados.beys.get(id)!.tipo;
const ajuste = neutro ? Object.fromEntries([...dados.beys.keys()].map((id) => [id, Object.fromEntries(neutro.map((k) => [k, { valor: 1 }]))])) : undefined;
const linhas: Linha[] = [];
for (const [a, b] of paresDoSubconjunto(dados).filter((_, k) => k % fatias === fatia)) {
  const l: Linha = {
    a, b, tipoA: tipo(a), tipoB: tipo(b), sementes, vitoriasA: 0, vitoriasB: 0, empates: 0,
    fins: { 'ring-out': 0, 'sleep-out': 0, empate: 0, teto: 0, burst: 0, tempo: 0 /* claude---(batalha-serie-relogio) */ }, duracaoMedia: 0
  };
  let soma = 0;
  for (let s = primeira; s < primeira + sementes; s++) {
    const trocar = s % 2 === 0; // lados alternados, como no confrontos (a mesma conta de semente: s · 7919)
    const r = duelarComAjuste(ctx, arcade, trocar ? b : a, trocar ? a : b, s * 7919, ajuste);
    const ganhouA = r.vencedor === null ? null : (r.vencedor === 0) !== trocar;
    l.fins[r.fim]++; soma += r.duracao;
    if (ganhouA === null) l.empates++; else if (ganhouA) l.vitoriasA++; else l.vitoriasB++;
  }
  l.duracaoMedia = soma / sementes;
  linhas.push(l);
}
process.stdout.write(JSON.stringify(linhas));
