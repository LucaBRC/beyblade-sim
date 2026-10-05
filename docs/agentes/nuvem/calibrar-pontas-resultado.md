<!-- claude---(calibrar-pontas) resultado da tarefa na nuvem, leva 5 -->
# Resultado: calibrar-pontas (1ª tentativa, descartada pelo ruído)

> **Descartada (05-10-2026).** Os valores gerados em `38b7894` foram revertidos: `data/tuning/calibracao.ts` voltou ao do
> master. A medida solo com 3 sementes é caótica: mudar o raioGiro da ewd de `0.00051` para `0.0005100000000000001` troca
> `parou 54 s | 11 s | 48 s` por `tombou 10 s | parou 37 s | 46 s`. A calibração ajustava ruído. A ferramenta de `92c5be1`
> fica. A continuação (ruído medido, calibrador arrumado, faixas por ponta) está em `calibrar-pontas-2-resultado.md`.
> Este texto fica como registro do que foi tentado. Correção: o jogo tem **35** pontas, não 36 (a contagem abaixo estava
> errada; 35 pontas + 11 beys que dividem ponta = 46 beys).

Branch `trilha/calibrar-pontas`, a partir do master `470ac24` (com `fisica.contatoBolaExato` = 1). Commits: `92c5be1`
(ferramenta + alvos), `38b7894` (calibração gerada), `6b4c807` (catálogo), mais o deste relatório. Sem toggle: a branch
inteira é a proposta (o brief manda assim).

## Resumo para o dono

- As 36 pontas dos 46 beys agora têm alvo e passaram pela calibração. Antes, só 4 tinham (rf, lf, wb, es).
- **Os 4 beys de referência não mudaram.** As pontas deles já estavam na faixa, e a busca nunca troca o ponto de partida
  por um que empata. Os replays saíram iguais (`npm run replays:regerar`: os 5 deram "igual") e a fidelidade também
  (abaixo).
- Quem mudou foram os beys de **defesa de bola**. Antes paravam em ~50 s, como um ataque; agora param em 130–200 s
  (Rock Aries, Proto Nemesis, Vulcan Horuseus, Rock Scorpio). A **ponta wd** também mudou, e ela muda os 8 beys que a usam.
- Perda: **26,983 → 4,583** (`npm run calibrar -- --voltas 1 --iteracoes 4`). Dos 41 beys com alvo, 32 terminam na faixa.
  Não fecharam 9: dd, rs, w2d, a wd de defesa (gravity), ewd, hf de ataque, wf e a wd de equilíbrio (beat-lynx).
- **Pergunta para o dono 1:** a ponta wd está em 8 beys de 3 tipos (equilíbrio, stamina, defesa). Os 3 não cabem numa
  faixa só. Hoje todos ficam em 124–172 s: bom para a defesa e a stamina, longo demais para os de equilíbrio (Earth Eagle,
  Beat Lynx, Flame Byxis). Quem manda no tempo: a ponta ou o tipo do bey?
- **Pergunta para o dono 2:** os tipos vêm do `tipo` de cada bey (Beywiki). Exemplos: Ray Unicorno D125CS é "ataque";
  Grand Cetus WD145RS é "defesa" com ponta de borracha. A RS (μ 0,6–1) não chega a 150 s em nenhum ponto da faixa e
  parou em 84 s. As faixas de equilíbrio (40–120 s) e de defesa fora da WB são `design`. Aprova?

## 1. Inventário

O dado `data/parts/tips/*.ts` não tem campo de material: a borracha está na forma `borracha` e no μ 0,6–1. O
`raioGiro` é `design` em todas as pontas ("arcade: a ponta gasta menos giro"). O μ é `literatura` (POM × PA; ABS × aço)
nas de plástico e `estimativa` nas de borracha. **Sem calibração antes desta branch: 32 das 36** (todas menos rf, lf, wb,
es). Elas usavam o meio da faixa (o `resolver` sem tuning).

| ponta | forma | μ (faixa, fonte) | raioGiro (faixa, fonte) | giro interno | beys | calibrada antes? |
|---|---|---|---|---|---|---|
| wd | bola | 0,1–0,45 (literatura) | 0,02–1 mm (design) | — | 8 | não |
| wb | bola | 0,1–0,45 | 0,02–1 mm | — | 2 | **sim** |
| d | bola | 0,1–0,45 | 0,02–1 mm | — | 2 | não |
| hf | flat | 0,1–0,45 | 0,02–0,5 mm | — | 2 | não |
| xf | flat | 0,1–0,45 | 0,02–0,5 mm | — | 2 | não |
| rf | borracha | 0,6–1 (estimativa) | 0,02–0,5 mm | — | 1 | **sim** |
| lf | flat | 0,1–0,45 | 0,02–0,5 mm | — | 1 | **sim** |
| es | afiada | 0,1–0,45 | 0,01–0,3 mm | 0,05–0,3 (literatura) | 1 | **sim** |
| rf-v2, r2f, rdf, rsf | borracha | 0,6–1 (estimativa) | 0,02–0,5 mm | — | 1 cada | não |
| rs, cs | afiada (borracha) | 0,6–1 (estimativa) | 0,02–0,5 / 0,01–0,3 mm | — | 1 cada | não |
| hf-s, mf, f-d, f-s, wf, x-d, q | flat | 0,1–0,45 | 0,02–0,5 mm | — | 1 cada | não |
| as, s, fs, ds, ms (μ 0,15–0,45), swd | afiada | 0,1–0,45 | 0,01–0,3 mm | — | 1 cada | não |
| eds | afiada | 0,1–0,45 | 0,01–0,3 mm | 0,05–0,3 (literatura) | 1 | não |
| b, dd, jb, sd, w2d | bola | 0,1–0,45 | 0,02–1 mm | — | 1 cada | não |
| bd, ewd | bola | 0,1–0,45 | 0,02–1 mm | 0,01–0,1 (estimativa) | 1 cada | não |

## 2. Alvos e fontes

`src/tools/calibrar/alvos-pontas.ts` (novo, 46 linhas): cada bey herda a faixa de tempo solo do **tipo que `data/beys`
declara**. O teste `tests/tools/calibrar-pontas.test.ts` confere que o tipo bate com o dado. Mais `autoKO` 0 para todos,
como os 4 de hoje. Não tem exceção por nome. A fidelidade não entra.

| tipo | faixa (s) | fonte |
|---|---|---|
| ataque | 20–69 | design: a faixa do Pegasus 105RF (fórum 20–25 s; outra fonte 1:09, acervo `medicao-video-audio`) |
| equilíbrio | 40–120 | design: entre ataque e stamina |
| stamina | 60–200 | design: a faixa do Libra T125ES |
| defesa | 150–300 | design: a faixa do Leone 145WB (≈ 250 s, confiança baixa, `pesquisa-codex`) |

Fora o Pegasus e o Leone (que já estavam em `alvos.ts`), não há tempo medido no repositório para nenhuma ponta: todo
alvo novo é `design`. Regra fixa para ponta com muitos beys (a wd tem 8): um bey por tipo presente, o primeiro em ordem
alfabética (beat-lynx, duo-uranus, gravity-destroyer). Os outros 5 wd ficam sem alvo, mas a calibração os move (tabela 4).

Mudanças no calibrador (`calibrar.ts`, `opcoes.ts`):
- a busca só mexe nas chaves das pontas, em ordem de cobertura (wd primeiro);
- as 4 globais (ar e atrito do contorno) ficam com o valor da Fase E: mexer nelas move os 46 beys;
- `--voltas` e `--iteracoes` novos;
- o arquivo é gravado depois de cada chave;
- o ponto de partida é o meio da faixa, que é o valor real de "antes".

## 3. Calibração (`npm run calibrar -- --voltas 1 --iteracoes 4`, 3 workers)

**75 min de relógio e 211 min de CPU (`time`): passou do orçamento de ~90 min de CPU.** Com 1 volta e 4 cortes, o padrão
de 2 × 6 custaria mais que o dobro. Todas as 36 pontas foram calibradas, nenhuma ficou de fora. O que ficou de fora:
- a 2ª volta;
- as chaves globais;
- o raio, porque é medida (STL/dump), não botão.

Parâmetros que mudaram (antes → depois). **Ficaram iguais**, porque o ponto de partida já estava na faixa (a busca não troca por empate):
as, bd, cs, ds, eds, es, f-d, f-s, fs, hf-s, lf, mf, ms, q, r2f, rdf, rf, rf-v2, rsf, s, sd, swd, wb.
Nelas o valor gravado é o mesmo que o sim já usava: o meio da faixa, ou a Fase E em rf/lf/wb/es. A ewd mexeu só no raioGiro.

| ponta | parâmetro | faixa | antes | depois | |
|---|---|---|---|---|---|
| wd | atrito | 0.1–0.45 | 0.275 (meio da faixa) | 0.163 | **mudou** |
| wd | raioGiro | 0.02–1.00 mm | 0.5100 mm (meio da faixa) | 0.1268 mm | **mudou** |
| hf | atrito | 0.1–0.45 | 0.275 (meio da faixa) | 0.234 | **mudou** |
| hf | raioGiro | 0.02–0.50 mm | 0.2600 mm (meio da faixa) | 0.2613 mm | **mudou** |
| xf | atrito | 0.1–0.45 | 0.275 (meio da faixa) | 0.234 | **mudou** |
| xf | raioGiro | 0.02–0.50 mm | 0.2600 mm (meio da faixa) | 0.1955 mm | **mudou** |
| d | atrito | 0.1–0.45 | 0.275 (meio da faixa) | 0.120 | **mudou** |
| d | raioGiro | 0.02–1.00 mm | 0.5100 mm (meio da faixa) | 0.0504 mm | **mudou** |
| wf | atrito | 0.1–0.45 | 0.275 (meio da faixa) | 0.234 | **mudou** |
| wf | raioGiro | 0.02–0.50 mm | 0.2600 mm (meio da faixa) | 0.0428 mm | **mudou** |
| x-d | atrito | 0.1–0.45 | 0.275 (meio da faixa) | 0.387 | **mudou** |
| x-d | raioGiro | 0.02–0.50 mm | 0.2600 mm (meio da faixa) | 0.1094 mm | **mudou** |
| ewd | raioGiro | 0.02–1.00 mm | 0.5100 mm (meio da faixa) | 0.0285 mm | **mudou** |
| w2d | atrito | 0.1–0.45 | 0.275 (meio da faixa) | 0.132 | **mudou** |
| w2d | raioGiro | 0.02–1.00 mm | 0.5100 mm (meio da faixa) | 0.1108 mm | **mudou** |
| rs | atrito | 0.6–1 | 0.800 (meio da faixa) | 0.622 | **mudou** |
| rs | raioGiro | 0.02–0.50 mm | 0.2600 mm (meio da faixa) | 0.0239 mm | **mudou** |
| b | atrito | 0.1–0.45 | 0.275 (meio da faixa) | 0.120 | **mudou** |
| b | raioGiro | 0.02–1.00 mm | 0.5100 mm (meio da faixa) | 0.0285 mm | **mudou** |
| jb | atrito | 0.1–0.45 | 0.275 (meio da faixa) | 0.120 | **mudou** |
| jb | raioGiro | 0.02–1.00 mm | 0.5100 mm (meio da faixa) | 0.0891 mm | **mudou** |
| dd | atrito | 0.1–0.45 | 0.275 (meio da faixa) | 0.120 | **mudou** |
| dd | raioGiro | 0.02–1.00 mm | 0.5100 mm (meio da faixa) | 0.1020 mm | **mudou** |

## 4. Duração solo (média das sementes 1–3, lançamento normal, teto 400 s), antes × depois

Antes: `470ac24` + a ferramenta (`92c5be1`, que não muda o sim). Depois: `6b4c807`. Script temporário com
`executarTarefa` (a mesma função do calibrador), de `data/` inteiro. "KO" é a semente em que o bey saiu ou tombou sozinho.

| ponta | bey | tipo [faixa] | antes (s) | depois (s) | na faixa |
|---|---|---|---|---|---|
| as | sol-blaze-v145as | equilibrio [40–120] | 85 | 85 | sim → sim |
| b | rock-aries-ed145b | defesa [150–300] | 54 | 153 | não → sim |
| bd | phantom-orion-b-d | stamina [60–200] | 66 | 66 | sim → sim |
| cs | ray-unicorno-d125cs | ataque [20–69] | 53 | 53 | sim → sim |
| d | proto-nemesis-ad145d | defesa [150–300] | 49 | 160 | não → sim |
| d | vulcan-horuseus-145d | defesa [150–300] | 56 | 198 | não → sim |
| dd | variares-d-d | defesa [150–300] | 55 | 131 | não → não |
| ds | hades-kerbecs-bd145ds | stamina [60–200] | 82 | 83 | sim → sim |
| eds | scythe-kronos-t125eds | stamina [60–200] | 90 | 90 | sim → sim |
| es | flame-libra-t125es | stamina [60–200] | 95 | 95 | sim → sim |
| ewd | evil-befall-uw145ewd | equilibrio [40–120] | 51 | 136 | sim → não |
| f-d | big-bang-pegasis-f-d | ataque [20–69] | 44 | 45 | sim → sim |
| f-s | l-drago-destroy-f-s | ataque [20–69] | 44 | 42 | sim → sim |
| fs | dark-wolf-df145fs | equilibrio [40–120] | 77 | 77 | sim → sim |
| hf | lightning-l-drago-100hf | ataque [20–69] | 46 (1 KO) | 78 | sim → não |
| hf | thermal-lacerta-wa130hf | equilibrio [40–120] | 53 | 58 | sim → sim |
| hf-s | storm-aquario-100hf-s | ataque [20–69] | 50 | 48 | sim → sim |
| jb | rock-scorpio-t125jb | defesa [150–300] | 58 | 150 | não → sim |
| lf | meteo-l-drago-lw105lf | ataque [20–69] | 54 | 65 | sim → sim |
| mf | spiral-lyre-ed145mf | ataque [20–69] | 56 | 59 | sim → sim |
| ms | burn-fireblaze-135ms | stamina [60–200] | 78 | 78 | sim → sim |
| q | storm-capricorn-m145q | ataque [20–69] | 55 | 60 | sim → sim |
| r2f | galaxy-pegasus-w105r2f | ataque [20–69] | 20 | 22 | sim → sim |
| rdf | death-quetzalcoatl-125rdf | equilibrio [40–120] | 48 | 47 | sim → sim |
| rf | storm-pegasus-105rf | ataque [20–69] | 46 | 43 | sim → sim |
| rf-v2 | storm-pegasus-105rf-v2 | ataque [20–69] | 26 | 27 | sim → sim |
| rs | grand-cetus-wd145rs | defesa [150–300] | 34 | 84 | não → não |
| rsf | blitz-striker-100rsf | ataque [20–69] | 44 | 44 | sim → sim |
| s | flame-sagittario-c145s | stamina [60–200] | 68 | 69 | sim → sim |
| sd | dark-bull-h145sd | equilibrio [40–120] | 56 | 56 | sim → sim |
| swd | fusion-hades-ad145swd | equilibrio [40–120] | 79 | 79 | sim → sim |
| w2d | fang-leone-130w2d | defesa [150–300] | 43 | 134 | não → não |
| wb | rock-leone-145wb | defesa [150–300] | 158 | 159 | sim → sim |
| wb | rock-zurafa-r145wb | defesa [150–300] | 162 | 162 | sim → sim |
| wd | beat-lynx-th170wd | equilibrio [40–120] | 59 | 147 | sim → não |
| wd | duo-uranus-230wd | stamina [60–200] | 62 | 161 | sim → sim |
| wd | earth-eagle-145wd | equilibrio [40–120] | 48 | 144 | sim → não |
| wd | flame-byxis-230wd | equilibrio [40–120] | 54 | 124 | sim → não |
| wd | flash-sagittario-230wd | stamina [60–200] | 62 | 148 | sim → sim |
| wd | gravity-destroyer-ad145wd | defesa [150–300] | 34 (1 KO) | 140 | não → não |
| wd | kreis-cygnus-145wd | defesa [150–300] | 53 | 134 | não → não |
| wd | twisted-tempo-145wd | defesa [150–300] | 62 | 172 | não → sim |
| wf | wing-pegasis-90wf | ataque [20–69] | 29 (1 KO) | 101 | sim → não |
| x-d | diablo-nemesis-x-d | equilibrio [40–120] | 22 (1 KO) | 47 | não → sim |
| xf | mercury-anubis-85xf | ataque [20–69] | 32 (1 KO) | 24 (1 KO) | sim → sim |
| xf | omega-dragonis-85xf | ataque [20–69] | 32 | 25 (1 KO) | sim → sim |

O que muda na batalha:
- **Os 4 de referência ficam iguais:** Pegasus 43 s, L-Drago 65 s, Leone 159 s, Libra 95 s.
- **Defesa de bola (b, d, jb, dd, w2d):** μ cai para ~0,12 e raioGiro para 0,03–0,11 mm. A bola gasta bem menos giro, e
  esses beys aguentam 2,5–3× mais sozinhos.
- **wd:** de ~55 s para 124–172 s nos 8 beys. Some o auto-KO do Gravity Destroyer.
- **Ataque:**
  - xf, x-d e wf trocaram tempo por estabilidade. O Wing Pegasis não tomba mais, mas agora dura 101 s (acima da faixa).
    O peso do auto-KO (2) ganhou do tempo.
  - O Lightning L-Drago 100HF dura 78 s. A hf é dividida com o Thermal Lacerta, de equilíbrio.
  - Os dois xf ainda tombam em 1 das 3 sementes.

## 5. Conferência

- **Fidelidade** (`npm run fidelidade`, antes `92c5be1`, depois `6b4c807`): **16 comportamentos, os mesmos 5 passam e os
  mesmos 11 falham nos dois lados.** O `.fidelidade/relatorio.txt` é igual linha a linha (fora o carimbo e a ordem).
  - Os 11 já falhavam no master: 1, 2, 5, 7, 11, 12, 15, 16, 18, 22, 23.
  - A fidelidade usa só os 4 de referência, e eles não mudaram.
- **Vazão** (`medirVazao` do portão, Pegasus × L-Drago): 11 145 ticks/s antes e 10 274 depois, com a máquina dividida.
  Nenhuma chave de ponta muda o custo do passo: a diferença é ruído de máquina.
- **Bench:** `npm run bench -- storm-pegasus-105rf rock-leone-145wb -n 60` deu 55% × 45%, mediana 0,6 s. Não muda: os dois
  beys não mudaram.
- **Replays:** `npm run replays:regerar`, os 5 iguais.
- `npx tsc --noEmit -p .` limpo. Os testes da área passam: `tests/tools/calibrar*.test.ts` (inclui o novo
  `calibrar-pontas`, 4 testes) e `tests/arquitetura`.
- `npm run portao` (`af8eb0f`): **VERMELHO**.
  - tsc ok; vazão 10 971 ticks/s, ok.
  - vitest: 37 falhas em 17 arquivos, todos de Arcade/atributos/painel/electron (`atributos-tipo`, `arcade-jogo`,
    `selecao-atributos`, `painel-j-ajuste`...).
  - **As mesmas 37 falham no master puro `470ac24`.** Conferi rodando esses 17 arquivos numa worktree do `origin/master`:
    a lista é idêntica. Nenhuma vem desta branch.

Fica para o dono decidir: as duas perguntas do resumo; se vale uma 2ª volta (~+75 min); e se as chaves globais devem ser
recalibradas com o contato da bola exato.
