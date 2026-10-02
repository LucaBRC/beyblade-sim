# tools
Ferramentas de desenvolvimento: bancada sem tela, replays de referência e visão de depuração.
Depende de: todos os blocos. Ninguém depende de `tools`.
Estender: ferramenta nova numa pasta própria; script de Node ganha uma linha em `package.json`.
Fica fora do build final do jogo.
<!-- claude---(infra-agentes) -->
Trabalho com vários agentes (ver `docs/agentes/LEIA-ME.md`): `portao/` (`npm run portao`: tsc, testes e vazão),
`fila/` (`npm run medir -- <script>`: uma medida pesada por vez entre worktrees), `carimbo/` (o commit de cada
medida) e `trilha/` (`npm run trilha -- nova|fim <nome>`: worktree com junction do node_modules).
