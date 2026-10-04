# Tarefa na nuvem: electron-linux

<!-- claude---(nuvem) brief da leva 5, 04-10-2026 (noite) -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/electron-linux` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/electron-linux` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(electron-linux)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- Não commite a pasta `D:` que o npm cria pelo .npmrc (está no .gitignore; use `git add` só dos seus arquivos).
- Testes LEVES (ordem do dono): só os da área que você mexeu, mais o `tsc`. Rode o `npm run portao` UMA vez, no fim; nunca em laço.
- Rodam em paralelo: balanceamento-v3 (nuvem, camada Arcade), calibrar-pontas/electron-linux (nuvem) e um agente local na janela J. Fique nos seus arquivos.
  `src/content/parametros.ts` está com 199 linhas: unidade nova entra numa linha que já existe, sem criar linha. `docs/parametros.md`
  é gerado (`npm run catalogo`); o conflito nele é esperado e quem junta regera.
- Decisão que é do dono (sentido do triângulo, aprovar um modelo, mudar o padrão): não decida. Implemente atrás de toggle, deixe as
  opções lado a lado e escreva a pergunta no resultado.
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

Tarefa pequena de higiene: `tests/tools/electron.test.ts > resolve a janela arcade` falha em toda sessão da nuvem (Linux) e passa no Windows do dono. Causa relatada pelas sessões anteriores: o teste usa um caminho `D:/app/dist` do Windows, que no Linux o `path` não trata como absoluto.

1. Ache a causa exata (o teste ou o código de `electron/` que ele exercita, provavelmente `electron/politica.cjs` `caminhoLocal`).
2. Conserte para passar nos dois sistemas **sem mudar o comportamento no Windows** (o app roda em `D:\beyblade\app`): prefira tornar o teste independente de plataforma (ex.: `path.win32`/`path.posix` explícitos, ou raiz montada com `path.resolve`), e só mexa no código do app se o bug for dele.
3. Rode `npx vitest run tests/tools/electron.test.ts` e o `npm run portao` uma vez: ele deve sair **verde inteiro** no Linux. Resultado curto em `docs/agentes/nuvem/electron-linux-resultado.md`.
