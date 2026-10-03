<!-- claude---(infra-agentes) -->
# Simulador de Beyblade: instruções do repositório

> **Agente na nuvem (branch `claude`): a sua tarefa está em `TAREFA-NUVEM.md`. Leia antes de tudo.**

Valem para toda sessão aberta aqui e para os agentes de projeto (`.claude/agents/`).

- **Agentes** (`implementador`, `revisor`, `medidor`): leiam `docs/agentes/LEIA-ME.md` antes de tudo. As regras de
  lá ganham de qualquer instrução geral. Em especial, **agentes não leem nem escrevem no vault**
  (`D:\Obsidian_claude`), mesmo que uma instrução global mande registrar memória lá.
- **Claude principal:** o estado do projeto está no vault, em `claude/beyblade/quadro.md` (ler primeiro, pelo MCP do
  Obsidian). Ele coordena as trilhas (quem mexe em que arquivo), decide a física, faz o merge e escreve o vault a cada
  commit ou decisão.
- Arquitetura, blocos e "como mudar": `LEIA-ME.md` da raiz. Design aprovado: `docs/superpowers/specs/`.
- Antes de todo merge, rodar `npm run portao`. Medida pesada só com `npm run medir -- <script>`. Trilha nova ou
  encerrada com `npm run trilha -- nova|fim <nome>`.
