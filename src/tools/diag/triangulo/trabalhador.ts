// claude---(triangulo-tipos)
// Filho do medir.ts: node trabalhador.ts <fatia> <fatias> <sementes> <equilibrio 0|1> <chave=valor,...> [passo]. Duela a fatia dos pares pelo
// caminho da batalha ao vivo (Arcade padrão, BB-10, sem golpes, sem CPU) e imprime um JSON. A semente par põe o bey `a` no azul.
// O 5º argumento sobrepõe chaves do tuning só nesta medida (ligar o toggle sem mexer em data/tuning/).
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { arcadeDoPresetNome, contexto, duelar, type Fim } from '../confrontos/duelo.ts';
import { paresDoTriangulo, type Tipo } from './elenco.ts';
import { lerTuning } from '../choque-v4/segmentar.ts';
import { listarParametros } from '../../../content/parametros.ts';

export interface Duelo { ta: Tipo; tb: Tipo; a: string; b: string; semente: number; vencedorA: 1 | 0 | 0.5; fim: Fim; duracao: number }

const [fatia, fatias, sementes, comEq, sobre, passo] = [
  Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4]), process.argv[5] === '1', process.argv[6] ?? '', Number(process.argv[7] ?? '1')
];
const dados = await carregarDadosNode();
// claude---(atributos-v4) só chaves do catálogo (a guarda do choque-v4): chave sem efeito não passa calada
Object.assign(dados.tuning, lerTuning(sobre, listarParametros(dados).map((p) => p.chave)));
const ctx = contexto(dados), arcade = arcadeDoPresetNome(dados, 'arcade');
const saida: Duelo[] = [];
paresDoTriangulo(comEq, passo).filter((_, k) => k % fatias === fatia).forEach((p) => {
  for (let s = 1; s <= sementes; s++) {
    const trocar = s % 2 === 0;
    const r = duelar(ctx, arcade, trocar ? p.b : p.a, trocar ? p.a : p.b, s * 7919);
    const ganhouA = r.vencedor === null ? null : (r.vencedor === 0) !== trocar;
    saida.push({ ...p, semente: s, vencedorA: ganhouA === null ? 0.5 : ganhouA ? 1 : 0, fim: r.fim, duracao: r.duracao });
  }
});
process.stdout.write(JSON.stringify(saida));
