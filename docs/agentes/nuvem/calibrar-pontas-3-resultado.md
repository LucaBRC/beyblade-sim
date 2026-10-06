<!-- claude---(calibrar-pontas) resultado da 3ª etapa: a calibração da opção B, 05-10-2026 -->
# Resultado: calibrar-pontas, 3ª etapa (calibração da opção B)

Branch `trilha/calibrar-pontas`. A calibração foi gerada por `npm run calibrar -- --ar 1 --workers 4 --avaliacoes 8`
(commit `752e565`, 34 min de relógio e 133 min de CPU), a partir do `calibracao.ts` do master. Os replays e a âncora sem
manifold foram regerados. Antes desta, houve uma rodada com a busca sem limite de passo (`ar 1`, 45 min, 177 min de
CPU). Ela foi descartada: a 1ª secante pulava até a borda da faixa do raioGiro (a lf foi de 0,1 a 0,5 mm e parou em
45 s, rente ao piso da faixa). A busca agora muda o raioGiro em no máximo ×3 por avaliação (`fbecd9e`).

## Resumo para o dono

- **O que mudou:** o ar (`fisica.arFormato` 4,5 → 1, o piso da faixa: disco liso) e o raioGiro das 35 pontas, um bey por
  ponta, pela faixa da família. O μ e o atritoInterno ficaram como estavam (fonte de literatura e Fase E).
- **Na faixa: 34 de 35 pontas e 43 de 46 beys.**
  - Fora ficam a **xf** e a **x-d**. Mercury Anubis e Diablo Nemesis tombam cedo em 40–70% das sementes; o tempo delas
    é decidido pelo tombo, e nenhum raioGiro da faixa resolve. É assunto da forma ou da estabilidade da ponta, não do
    gasto de giro.
  - O Earth Eagle (wd, sem alvo próprio) dá 148 s, 2 s abaixo do piso da bola.
- **Stamina > defesa, como o dono decidiu:**
  - no solo, as afiadas e as soltas param em 251–273 s, as bolas em 148–241 s, as flats de plástico em 52–93 s e as de
    borracha em 27–58 s;
  - no duelo, a Libra passa a ganhar do Leone em 70% das vezes (eram 55%).
- **Fidelidade:** os mesmos 5 de 16 comportamentos passam, e os mesmos 11 falham (já falhavam no master).
- **Quebram 10 testes da camada Arcade**, com a causa atribuída na seção 4. **Não mexi neles.** Três decisões são do dono:
  1. os 4 testes de **atributos**: o STA antigo satura no teto porque o ar caiu (era o acoplamento avisado). É preciso
     reescalar o STA ou aceitar outro ar;
  2. os 2 de **amortecimento e firmeza**, que mudam só com o ar;
  3. os 4 de **cenário com semente fixa**: força do choque, parede e investida.

## 1. Parâmetros (raioGiro antes → depois; o ar foi de 4,5 para 1)

O "antes" é o valor que o sim usava: a Fase E em rf/lf/wb/es e o meio da faixa nas outras pontas.

| ponta | família | antes | depois | fator | bey medido | mediana (10 sementes) | resultado | avaliações (raioGiro → s) |
|---|---|---|---|---|---|---|---|---|
| r2f | flat de borracha | 0.26 mm | 0.26 mm | 1.00× | galaxy-pegasus-w105r2f | 26.6 s | dentro | 0.260 mm→27 s |
| rdf | flat de borracha | 0.26 mm | 0.26 mm | 1.00× | death-quetzalcoatl-125rdf | 58.1 s | dentro | 0.260 mm→58 s |
| rf | flat de borracha | 0.1 mm (Fase E) | 0.1 mm | 1.00× | storm-pegasus-105rf | 57.3 s | dentro | 0.100 mm→57 s |
| rf-v2 | flat de borracha | 0.26 mm | 0.26 mm | 1.00× | storm-pegasus-105rf-v2 | 28.2 s | dentro | 0.260 mm→28 s |
| rsf | flat de borracha | 0.26 mm | 0.26 mm | 1.00× | blitz-striker-100rsf | 56.5 s | dentro | 0.260 mm→56 s |
| cs | afiada de borracha | 0.155 mm | 0.3 mm | 1.94× | ray-unicorno-d125cs | 47.5 s | dentro | 0.155 mm→75 s, 0.300 mm→47 s |
| rs | afiada de borracha | 0.26 mm | 0.26 mm | 1.00× | grand-cetus-wd145rs | 44.6 s | dentro | 0.260 mm→45 s |
| f-d | flat de plástico | 0.26 mm | 0.26 mm | 1.00× | big-bang-pegasis-f-d | 74.8 s | dentro | 0.260 mm→75 s |
| f-s | flat de plástico | 0.26 mm | 0.0289 mm | 0.11× | l-drago-destroy-f-s | 68.4 s | dentro | 0.260 mm→40 s, 0.0867 mm→32 s, 0.0289 mm→68 s |
| hf | flat de plástico | 0.26 mm | 0.5 mm | 1.92× | lightning-l-drago-100hf | 55.2 s | dentro | 0.260 mm→127 s, 0.500 mm→55 s |
| hf-s | flat de plástico | 0.26 mm | 0.26 mm | 1.00× | storm-aquario-100hf-s | 93.3 s | dentro | 0.260 mm→93 s |
| lf | flat de plástico | 0.1 mm (Fase E) | 0.3 mm | 3.00× | meteo-l-drago-lw105lf | 74.8 s | dentro | 0.100 mm→133 s, 0.300 mm→75 s |
| mf | flat de plástico | 0.26 mm | 0.26 mm | 1.00× | spiral-lyre-ed145mf | 87.7 s | dentro | 0.260 mm→88 s |
| q | flat de plástico | 0.26 mm | 0.26 mm | 1.00× | storm-capricorn-m145q | 82.4 s | dentro | 0.260 mm→82 s |
| wf | flat de plástico | 0.26 mm | 0.26 mm | 1.00× | wing-pegasis-90wf | 74.5 s | dentro | 0.260 mm→74 s |
| x-d | flat de plástico | 0.26 mm | 0.26 mm | 1.00× | diablo-nemesis-x-d | 29.0 s | piso | 0.260 mm→29 s, 0.0867 mm→13 s, 0.0289 mm→14 s, 0.0200 mm→13 s |
| xf | flat de plástico | 0.26 mm | 0.02 mm | 0.08× | mercury-anubis-85xf | 12.3 s | piso | 0.260 mm→10 s, 0.0867 mm→12 s, 0.0289 mm→11 s, 0.0200 mm→12 s |
| b | bola | 0.51 mm | 0.17 mm | 0.33× | rock-aries-ed145b | 152.2 s | dentro | 0.510 mm→66 s, 0.170 mm→152 s |
| d | bola | 0.51 mm | 0.112 mm | 0.22× | proto-nemesis-ad145d | 187.9 s | dentro | 0.510 mm→66 s, 0.170 mm→144 s, 0.112 mm→188 s |
| dd | bola | 0.51 mm | 0.17 mm | 0.33× | variares-d-d | 166.3 s | dentro | 0.510 mm→75 s, 0.170 mm→166 s |
| jb | bola | 0.51 mm | 0.17 mm | 0.33× | rock-scorpio-t125jb | 176.4 s | dentro | 0.510 mm→80 s, 0.170 mm→176 s |
| sd | bola | 0.51 mm | 0.17 mm | 0.33× | dark-bull-h145sd | 175.6 s | dentro | 0.510 mm→77 s, 0.170 mm→176 s |
| w2d | bola | 0.51 mm | 0.17 mm | 0.33× | fang-leone-130w2d | 150.7 s | dentro | 0.510 mm→65 s, 0.170 mm→151 s |
| wb | bola | 0.0891 mm (Fase E) | 0.267 mm | 3.00× | rock-leone-145wb | 212.7 s | dentro | 0.0891 mm→426 s, 0.267 mm→213 s |
| wd | bola | 0.51 mm | 0.17 mm | 0.33× | beat-lynx-th170wd | 170.2 s | dentro | 0.510 mm→78 s, 0.170 mm→170 s |
| as | stamina | 0.155 mm | 0.0319 mm | 0.21× | sol-blaze-v145as | 273.4 s | dentro | 0.155 mm→141 s, 0.0517 mm→243 s, 0.0319 mm→273 s |
| bd | stamina | 0.51 mm | 0.0863 mm | 0.17× | phantom-orion-b-d | 250.7 s | dentro | 0.510 mm→87 s, 0.170 mm→191 s, 0.0863 mm→251 s |
| ds | stamina | 0.155 mm | 0.0517 mm | 0.33× | hades-kerbecs-bd145ds | 252.7 s | dentro | 0.155 mm→139 s, 0.0517 mm→253 s |
| eds | stamina | 0.155 mm | 0.0517 mm | 0.33× | scythe-kronos-t125eds | 267.7 s | dentro | 0.155 mm→150 s, 0.0517 mm→268 s |
| es | stamina | 0.0548 mm (Fase E) | 0.0183 mm | 0.33× | flame-libra-t125es | 265.4 s | dentro | 0.0548 mm→219 s, 0.0183 mm→265 s |
| ewd | stamina | 0.51 mm | 0.0567 mm | 0.11× | evil-befall-uw145ewd | 254.0 s | dentro | 0.510 mm→73 s, 0.170 mm→125 s, 0.0567 mm→254 s |
| fs | stamina | 0.155 mm | 0.0246 mm | 0.16× | dark-wolf-df145fs | 251.1 s | dentro | 0.155 mm→130 s, 0.0517 mm→218 s, 0.0246 mm→251 s |
| ms | stamina | 0.155 mm | 0.025 mm | 0.16× | burn-fireblaze-135ms | 259.8 s | dentro | 0.155 mm→139 s, 0.0517 mm→225 s, 0.0250 mm→260 s |
| s | stamina | 0.155 mm | 0.01 mm | 0.06× | flame-sagittario-c145s | 251.2 s | dentro | 0.155 mm→119 s, 0.0517 mm→202 s, 0.0215 mm→237 s, 0.0100 mm→251 s |
| swd | stamina | 0.155 mm | 0.0517 mm | 0.33× | fusion-hades-ad145swd | 252.9 s | dentro | 0.155 mm→143 s, 0.0517 mm→253 s |

Faixas das famílias (fonte em `src/tools/calibrar/alvos-pontas.ts`):
- flat de borracha e afiada de borracha: 20–69 s (real: Pegasus 105RF);
- flat de plástico: 40–120 s (design);
- bola: 150–250 s (real no teto: Leone ≈ 250 s);
- stamina: 250–380 s (design, decisão do dono).

O teto do solo subiu para 480 s.

O raioGiro do modo de baixo giro das pontas com troca (`tips.<id>.troca.ponta.raioGiro`, como o da F:D) **não** entrou na
busca e ficou como estava.

## 2. Tempo solo antes × depois, os 46 beys

"Antes": mediana de 3 sementes (medida da 1ª etapa, com o ar 4,5 e a mesma física; os replays não mudaram entre aquela
base e esta). "Depois": mediana de 10 sementes. Os da ponta vêm do log da calibração; os 11 "sem alvo" (beys que dividem
ponta com o bey medido) vieram de um script temporário com o mesmo `executarTarefa` (`user 24m23s`). "KO": sementes em
que o bey saiu ou tombou.

| ponta | bey | faixa (s) | antes (s) | depois (s) | na faixa |
|---|---|---|---|---|---|
| r2f | galaxy-pegasus-w105r2f | 20–69 | 21 | 27 (1/10 KO) | sim → sim |
| rdf | death-quetzalcoatl-125rdf | 20–69 | 47 | 58 | sim → sim |
| rf | storm-pegasus-105rf | 20–69 | 43 | 57 | sim → sim |
| rf-v2 | storm-pegasus-105rf-v2 | 20–69 | 27 | 28 | sim → sim |
| rsf | blitz-striker-100rsf | 20–69 | 44 | 56 | sim → sim |
| cs | ray-unicorno-d125cs | 20–69 | 53 | 48 | sim → sim |
| rs | grand-cetus-wd145rs | 20–69 | 34 | 45 | sim → sim |
| f-d | big-bang-pegasis-f-d | 40–120 | 45 | 75 | sim → sim |
| f-s | l-drago-destroy-f-s | 40–120 | 44 | 68 | sim → sim |
| hf | lightning-l-drago-100hf | 40–120 | 64 (1/3 KO) | 55 (4/10 KO) | sim → sim |
| hf | thermal-lacerta-wa130hf | 40–120 | 52 | 52 | sim → sim (sem alvo) |
| hf-s | storm-aquario-100hf-s | 40–120 | 49 | 93 | sim → sim |
| lf | meteo-l-drago-lw105lf | 40–120 | 81 | 75 (1/10 KO) | sim → sim |
| mf | spiral-lyre-ed145mf | 40–120 | 57 | 88 | sim → sim |
| q | storm-capricorn-m145q | 40–120 | 60 | 82 | sim → sim |
| wf | wing-pegasis-90wf | 40–120 | 15 (1/3 KO) | 74 (2/10 KO) | não → sim |
| x-d | diablo-nemesis-x-d | 40–120 | 13 (2/3 KO) | 29 (4/10 KO) | não → não |
| xf | mercury-anubis-85xf | 40–120 | 12 (2/3 KO) | 12 (7/10 KO) | não → não |
| xf | omega-dragonis-85xf | 40–120 | 22 (1/3 KO) | 49 (3/10 KO) | não → sim (sem alvo) |
| b | rock-aries-ed145b | 150–250 | 53 | 152 | não → sim |
| d | proto-nemesis-ad145d | 150–250 | 50 | 188 | não → sim |
| d | vulcan-horuseus-145d | 150–250 | 55 | 214 | não → sim (sem alvo) |
| dd | variares-d-d | 150–250 | 55 | 166 | não → sim |
| jb | rock-scorpio-t125jb | 150–250 | 58 | 176 | não → sim |
| sd | dark-bull-h145sd | 150–250 | 56 | 176 | não → sim |
| w2d | fang-leone-130w2d | 150–250 | 51 | 151 | não → sim |
| wb | rock-leone-145wb | 150–250 | 159 | 213 | sim → sim |
| wb | rock-zurafa-r145wb | 150–250 | 162 | 241 | sim → sim (sem alvo) |
| wd | beat-lynx-th170wd | 150–250 | 58 | 170 | não → sim |
| wd | duo-uranus-230wd | 150–250 | 63 | 180 | não → sim (sem alvo) |
| wd | earth-eagle-145wd | 150–250 | 49 | 148 | não → não (sem alvo) |
| wd | flame-byxis-230wd | 150–250 | 54 | 161 (10/10 KO) | não → sim (sem alvo) |
| wd | flash-sagittario-230wd | 150–250 | 62 | 181 | não → sim (sem alvo) |
| wd | gravity-destroyer-ad145wd | 150–250 | 55 (1/3 KO) | 150 | não → sim (sem alvo) |
| wd | kreis-cygnus-145wd | 150–250 | 54 | 159 | não → sim (sem alvo) |
| wd | twisted-tempo-145wd | 150–250 | 67 | 160 | não → sim (sem alvo) |
| as | sol-blaze-v145as | 250–380 | 85 | 273 | não → sim |
| bd | phantom-orion-b-d | 250–380 | 65 | 251 | não → sim |
| ds | hades-kerbecs-bd145ds | 250–380 | 84 | 253 | não → sim |
| eds | scythe-kronos-t125eds | 250–380 | 89 | 268 | não → sim |
| es | flame-libra-t125es | 250–380 | 94 | 265 | não → sim |
| ewd | evil-befall-uw145ewd | 250–380 | 55 | 254 (2/10 KO) | não → sim |
| fs | dark-wolf-df145fs | 250–380 | 76 | 251 | não → sim |
| ms | burn-fireblaze-135ms | 250–380 | 78 | 260 | não → sim |
| s | flame-sagittario-c145s | 250–380 | 69 | 251 | não → sim |
| swd | fusion-hades-ad145swd | 250–380 | 79 | 253 | não → sim |

Notas:
- **Flame Byxis:** os 10/10 "KO" não são eliminação. Ele deita no fim do giro (tombou aos 159–161 s), e a medida conta
  "tombou" como auto-KO em qualquer momento. A medida devia separar o tombo cedo do fim de vida; fica para a próxima
  etapa.
- **L-Drago (lf):** 81 → 75 s. Uma semente em 10 agora sai da arena sozinha. Na fidelidade, a semente 3 sai aos 3,9 s.

## 3. Conferência

| medida | antes (ar 4,5: fidelidade em `308bf28`, bench em `9100804`; o sim é o mesmo nos dois) | depois (`25f585c`) |
|---|---|---|
| fidelidade (`npm run fidelidade`) | 5 ok · 11 falham | 5 ok · 11 falham (as mesmas) |
| [22] Pegasus × L-Drago, mediana | 27,6 s | 29,0 s |
| [22] Libra × Leone, mediana | 13,2 s | 15,4 s (o comportamento pede ≥ 60 s; continua falhando) |
| [23] vitórias Pegasus × L-Drago | 92% × 8% | 95% × 5% |
| [21] fins em 50 duelos | 15 saídas · 35 por parada | 19 saídas · 30 por parada · 1 empate |
| [3] coice com giro igual | 1,972 m/s | 2,154 m/s |
| bench Libra × Leone (`-n 20`) | Libra 55% · mediana 11,9 s · 100% saída | **Libra 70%** · 13,2 s · 90% saída |
| bench Pegasus × Leone (`-n 60`) | Pegasus 55% · 0,6 s | Pegasus 58% · 0,6 s |
| vazão (portão) | 10 533 ticks/s | 10 905 ticks/s |

As batalhas continuam decididas cedo pelas saídas da arena: o duelo de stamina × defesa ainda dura ~15 s, e não
"minutos". O solo ficou 3× mais longo, mas o duelo quase não muda de duração. O que encurta o duelo é o choque e a saída,
não o gasto de giro.

## 4. Testes que quebram (10, todos da camada Arcade). Nenhum foi mexido

Para atribuir a causa, rodei os mesmos testes com só uma das mudanças por vez (variantes temporárias do tuning, sem
commit).

| teste | quebra com | o que é |
|---|---|---|
| `atributos-arcade`: "o elenco cabe na faixa e se espalha" | só o ar | o STA antigo (`vida` = ω/perda, com `spec.ar.c` e μ·raioGiro) satura no teto de 1,6: com menos ar, a perda cai e todos vão ao teto |
| `atributos-arcade`: "os tipos aparecem (médias por tipo)" | só o ar | idem: empate no teto (1,6 > 1,6 falha) |
| `atributos-arcade`: "ATK do Pegasus ÷ DEF da Libra ≥ 2×" | só o ar | idem |
| `selecao-atributos`: "Libra com STA o maior dos dela" | só o ar | idem |
| `arcade-amortecimento`: desvio eixo × L em giro alto (Pegasus × L-Drago) | só o ar | 1,51° em vez de < 1,25°: com menos ar, o giro alto dura mais |
| `arcade-estabilidade`: firmeza aos 1 s | só o ar | 0,055 rad em vez de > 0,070 |
| `investida-vivo`: preparando → investindo → … (semente 11) | só o raioGiro | a CPU não começa a investida nessa semente |
| `arcade.test`: força do choque, ×2 (1º choque de um duelo) | as duas juntas | cenário de semente fixa: o 1º choque mudou |
| `arcade-parede`: semente 973229 (L-Drago × Fusion Hades) | as duas juntas | cenário de semente fixa |

Quanto ao portão analítico (`tests/sim`: fluxo-livre, contato, giroscópio, colisão, arena), nenhum quebrou.

Os testes de cenário escolhem a semente pelo desfecho: o próprio teste da pós-rodada conta que as sementes foram
"achadas varrendo 1–40" e foram trocadas em mudanças de física anteriores. Os de atributos são outra coisa: a escala do
STA do Arcade depende do ar, e alguém precisa decidir se o STA é reescalado (por exemplo, normalizado pelo elenco) ou se
o ar fica onde está.

## 5. Perguntas para o dono

1. **STA do Arcade:** o STA dos atributos (o modelo antigo e o v3) usa a perda de giro do sim. Com o ar em 1, ele satura.
   Reescalar o STA (trilha do Arcade) ou rever o ar?
2. **Cenários de semente fixa** (força do choque, parede, investida): o Claude principal pode trocar a semente, como foi
   feito antes, ou eles precisam de outro desenho?
3. **xf e x-d:** tombam cedo em 40–70% das sementes. Investigar a ponta (forma, raio, estabilidade) numa trilha à parte?
4. **Auto-KO:** separar "tombou cedo" de "deitou no fim do giro" (o caso do Byxis)?

## Comandos

- `npm run portao` (`79f84bb`): **VERMELHO**. tsc ok; vazão 10 905 ticks/s, ok; vitest: as 10 falhas da seção 4 e só elas
  (1648 testes ok).

- Calibração: `npm run calibrar -- --ar 1 --workers 4 --avaliacoes 8`: `real 33m39s`, `user 133m21s`.
- Rodada descartada (passo sem limite): `npm run calibrar -- --ar 1 --workers 4`: `real 44m40s`, `user 176m58s`.
- Fidelidade: `npm run fidelidade` antes (`308bf28`) e depois (`25f585c`), ~30 min cada.
- Bench: `npm run bench -- flame-libra-t125es rock-leone-145wb -n 20` e `npm run bench -- storm-pegasus-105rf rock-leone-145wb -n 60`.
- Replays: `npm run replays:regerar`. A âncora `tests/replays/sem-manifold/` foi regerada com o manifold e o warm start
  desligados, como o teste dela descreve.
