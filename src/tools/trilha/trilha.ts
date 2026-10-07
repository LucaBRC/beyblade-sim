// claude---(infra-agentes)
// npm run trilha -- nova <nome>   cria a worktree, a branch trilha/<nome> (a partir do master) e a
//                                 junction do node_modules, e confere que a junction aponta certo.
// npm run trilha -- fim <nome>    move o _rascunho/ e o .fidelidade/ para rascunhos/<nome>/ (sem sobrescrever; confere arquivos e bytes
//                                 antes de apagar a origem), tira a junction (só o link, nunca o conteúdo), remove a worktree
//                                 (recusa se houver outro arquivo sujo) e apaga a branch só se já estiver mergeada (git branch -d).
//                                 Recusa a branch que nunca teve commit (trilha recém-aberta, talvez em uso) sem --nova.
// npm run trilha -- listar        uma linha por worktree (branch, mergeada?, sujos, _rascunho/, idade) e o resumo; só lê.
// Antes era à mão, e um erro de escape já criou a junction no lugar errado.

import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readdirSync, symlinkSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { trilhaDe } from './caminhos.ts';
import { coletar, contarSujos, formatar, ignoradosGuardaveis, semCommit } from './listar.ts'; // claude---(trilha-listar)
import { GUARDAR_NO_FIM, guardarIgnorados, prepararFim } from './rascunho.ts'; // claude---(trilha-listar)

const [acao, nome, flag] = process.argv.slice(2);
const git = (args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const principal = dirname(resolve(git(['rev-parse', '--git-common-dir'])));

function nova(n: string): void {
  const t = trilhaDe(principal, n);
  if (existsSync(t.pasta)) throw new Error(`já existe: ${t.pasta}`);
  git(['-C', principal, 'worktree', 'add', t.pasta, '-b', t.ramo, 'master']);
  symlinkSync(t.alvo, t.nodeModules, 'junction');
  const nLink = readdirSync(t.nodeModules).length, nAlvo = readdirSync(t.alvo).length;
  if (!lstatSync(t.nodeModules).isSymbolicLink() || nLink !== nAlvo) throw new Error(`junction errada em ${t.nodeModules} (${nLink} ≠ ${nAlvo})`);
  console.log(`trilha pronta: ${t.pasta} · branch ${t.ramo} · node_modules → ${t.alvo} (${nAlvo} entradas)`);
}

function fim(n: string, nova: boolean): void {
  const t = trilhaDe(principal, n);
  if (!existsSync(t.pasta)) throw new Error(`não existe: ${t.pasta}`);
  // claude---(trilha-listar) a guarda está aqui, em quem apaga: a trilha recém-aberta (sem commit) parece mergeada, mas pode estar em uso
  if (!nova && semCommit(principal, t.ramo)) {
    throw new Error(`${t.ramo} nunca teve commit (trilha recém-aberta, talvez em uso): para encerrar mesmo assim, rode: npm run trilha -- fim ${n} --nova`);
  }
  // claude---(trilha-listar) o _rascunho/ é movido antes de tudo; outro arquivo sujo barra o fim sem mexer na junction nem no rascunho
  const status = execFileSync('git', ['-C', t.pasta, 'status', '--porcelain', '--ignored'], { encoding: 'utf8' }); // sem trim: a 1ª coluna pode ser espaço
  const rascunhos = join(dirname(principal), 'rascunhos');
  const movido = prepararFim(t.pasta, rascunhos, n, contarSujos(status));
  if (movido !== null) console.log(`rascunho movido para ${movido}`);
  for (const d of guardarIgnorados(t.pasta, rascunhos, n)) console.log(`ignorado preservado, movido para ${d}`);
  const perdidos = ignoradosGuardaveis(status).filter((p) => !GUARDAR_NO_FIM.some((g) => p === `${g}/`));
  if (perdidos.length > 0) console.log(`ignorados que a remoção da worktree apaga junto: ${perdidos.join(' ')}`);
  const antes = readdirSync(t.alvo).length;
  if (existsSync(t.nodeModules)) {
    if (!lstatSync(t.nodeModules).isSymbolicLink()) throw new Error(`${t.nodeModules} não é junction: não mexo`);
    unlinkSync(t.nodeModules); // remove só o link
  }
  if (readdirSync(t.alvo).length !== antes) throw new Error('o node_modules principal mudou: parei');
  git(['-C', principal, 'worktree', 'remove', t.pasta]);
  try {
    git(['-C', principal, 'branch', '-d', t.ramo]);
    console.log(`trilha encerrada: ${t.pasta} removida, branch ${t.ramo} apagada`);
  } catch {
    console.log(`worktree removida; a branch ${t.ramo} ficou porque não está mergeada no master`);
  }
}

try {
  if (acao === 'nova' && nome) nova(nome);
  else if (acao === 'fim' && nome && (flag === undefined || flag === '--nova')) fim(nome, flag === '--nova');
  else if (acao === 'listar' && !nome) console.log(formatar(coletar(principal)));
  else { console.error('uso: npm run trilha -- nova <nome> | fim <nome> [--nova] | listar'); process.exit(2); }
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
