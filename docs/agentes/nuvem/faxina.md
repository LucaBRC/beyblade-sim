# Tarefa na nuvem: faxina

<!-- claude---(nuvem) brief de 04-10-2026 -->

REGRAS COMUNS (tarefa na nuvem, simulador de Beyblade; responda e comente em português do Brasil)
- Leia antes: LEIA-ME.md da raiz e docs/agentes/LEIA-ME.md (as regras de lá mandam). Instale com `npm ci`.
- Crie a branch `trilha/faxina` a partir do master e trabalhe só nela. Commits pequenos, mensagem em português, terminando com:
  Co-Authored-By: Claude <noreply@anthropic.com>
  No fim, `git push origin trilha/faxina` (repositório privado). NÃO abra PR, issue nem nada público. NÃO faça merge no master.
- Não há modelos 3D nem sons no repositório (public/modelos e public/sfx são do dono, fora do git): nada de tela, print ou GPU. Os testes e as ferramentas de Node rodam.
- Função nova entra atrás de toggle DESLIGADO por padrão; com o toggle desligado o hash da simulação e os replays não mudam. Comportamento de fidelidade nunca é alvo de calibração; tolerância não afrouxa.
- Arquivos novos com até 200 linhas; marque todo trecho mexido com `claude---(faxina)`. No laço da física, só + − × ÷ e sqrt (determinismo).
- Medida leve: no máximo ~20–30 min de CPU de medição por tarefa, salvo onde a tarefa diz outra coisa.
- Antes do push: `npx tsc --noEmit -p .` limpo e os testes da área que você mexeu verdes (o portão inteiro é `npm run portao`; rode-o se der tempo).
- NO FIM, responda curto: o que achou/fez, números (com o comando que os gerou), arquivos, hash do último commit e o nome da branch.

## A tarefa

NOME: faxina. Manutenção, sem mudar comportamento:
1. Liste as branches remotas `trilha/*` já juntadas no master (git branch -r --merged origin/master) e apague as remotas juntadas (git push origin --delete ...), EXCETO as que outras tarefas da nuvem estão usando hoje (ganho-giro, giro-ldrago, determinismo-os, confrontos, teto-primeiro-choque, cpu-esperta, oficina-logica, faxina) e qualquer uma não juntada (liste-as no fim).
2. Liste os arquivos .ts acima de 200 linhas (exceto *.gerado.ts e dados) e divida os 3 piores em módulos menores sem mudar comportamento (tsc e testes verdes, hash igual).
3. tests/content/contorno-bey.test.ts estoura o tempo do hook sob carga e passa isolado: deixe mais rápido (sem afrouxar a tolerância do teste) ou divida.
4. Atualize o LEIA-ME.md da raiz com o que entrou hoje: golpes manuais e painel F, os looks da tecla V, Salvar no app desktop (ajustes-salvos.json, `npm run ajustes:importar`).
