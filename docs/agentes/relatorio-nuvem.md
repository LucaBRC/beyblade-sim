<!-- claude---(relatorio-nuvem) -->
# Relatório do agente na nuvem (branch `claude`): PARCIAL

Sessão interrompida a pedido do dono ("salva o que foi feito, finaliza"). **Nenhuma das duas tarefas terminou.** Abaixo está
o que foi feito, o que foi medido (com carimbo) e o que falta, para quem continuar.

Máquina: 4 núcleos (calibrador com 3 workers). `npm ci` + `npm test` na linha de base `f949b4a`: verde, 130 arquivos,
905 testes, 71 s.

## Tarefa 1: calibração das 6 pontas (v1.0.1)

### Feito
- Alvos das 6 pontas em `src/tools/calibrar/alvos.ts` e as 12 chaves (atrito e raioGiro de cs, fs, s, r2f, sd e wd) no
  começo de `TODAS` em `calibrar.ts`. Foram aproveitados da branch `trilha/calibrar-pontas`. Commit `3aec9c8`.
- `src/tools/diag/calibrar-pontas/tempos.ts`: tempo solo dos 10 beys no tuning do dado, com o mesmo executor do
  calibrador (3 sementes, teto 400 s).

### Fontes: atenção
`worldbeyblade.org` e `beyblade.fandom.com` estão **bloqueados pelo proxy desta nuvem** (curl e WebFetch: 403/EGRESS_BLOCKED).
Os números vieram só dos **resumos da busca** (WebSearch), não das páginas lidas. Eles batem com os do trabalho parcial:

| Bey (ponta) | Alvo tempoSolo | Base | Fonte (resumo da busca) |
|---|---|---|---|
| Flame Sagittario C145S (s) | 100–200 s | real | WBO: 2:30 de fábrica, Mobile V-Force e lançador leve ([teste](https://worldbeyblade.org/Thread-Flame-Sagittario-C145S-Test), [spin times](https://worldbeyblade.org/Thread-flame-sagittario-spin-times)) |
| Dark Bull H145SD (sd) | 100–200 s | real | WBO: 2:22, mesmo arranjo ([testing results](https://worldbeyblade.org/Thread-Dark-bull-testing-results)); método informal |
| Earth Eagle 145WD (wd) | 150–300 s | real (outro bey) | Sem medida do Eagle. WD no WBO: 2:42 e 4:48 em outros combos (links em `alvos.ts`). Fandom: Earth com stats de stamina, WD conserva mais que D/SD ([Earth Eagle](https://beyblade.fandom.com/wiki/Earth_Eagle_145WD)) |
| Galaxy Pegasus W105R2F (r2f) | 20–50 s | design | R2F tem menos stamina que a RF ([Fandom R2F](https://beyblade.fandom.com/wiki/Galaxy_Pegasus_W105R2F)); a borda de baixo do Pegasus RF |
| Dark Wolf DF145FS (fs) | 100–200 s | design | FS de pé gira na ponta afiada, stamina 3 ([Fandom](https://beyblade.fandom.com/wiki/Dark_Wolf_DF145FS)); sem medida |
| Ray Unicorno D125CS (cs) | 50–150 s | design | CS de pé é afiada, inclinada anda como RF, escolhida pela stamina ([Beywiki](http://wiki.worldbeyblade.org/index.php?title=Ray_Unicorno_D125CS)) |

`autoKO = 0` para os 10 beys.

### Medido (carimbo `f949b4a`, tuning do dado: as 6 pontas no **meio aritmético** da faixa)
Tempo solo, média de 3 sementes (`docs/agentes/nuvem/tempos-solo-antes-f949b4a.txt`):

| Bey | Antes | Alvo |
|---|---|---|
| storm-pegasus-105rf | 43,8 s | 20–69 |
| rock-leone-145wb | 160,3 s | 150–300 |
| meteo-l-drago-lw105lf | 51,2 s (51/80/23) | 20–69 |
| flame-libra-t125es | 95,3 s | 60–200 |
| flame-sagittario-c145s | 75,1 s | 100–200 |
| dark-bull-h145sd | 55,7 s | 100–200 |
| earth-eagle-145wd | 54,7 s | 150–300 |
| galaxy-pegasus-w105r2f | 22,2 s | 20–50 |
| dark-wolf-df145fs | 82,1 s | 100–200 |
| ray-unicorno-d125cs | 53,4 s | 50–150 |

Todos acabam por `sem-giro`. Nenhum se eliminou sozinho.

### Calibrador: parcial
Rodei `npm run calibrar` completo (sem `--rapido`) em `3aec9c8` e parei em 15 de 50 buscas (2 voltas × 25 chaves), depois
de ~75 min. **Não gravou `data/tuning/calibracao.ts`**: ele só grava no fim, então o arquivo está como estava. Log em
`docs/agentes/nuvem/calibrar-parcial-3aec9c8.txt`.

| Chave | Antes (dado) | Volta 1 |
|---|---|---|
| tips.cs.atrito / raioGiro | 0,8 / 0,155 mm | 0,8 / 0,0548 mm |
| tips.fs.atrito / raioGiro | 0,275 / 0,155 mm | 0,1826 / 0,0548 mm |
| tips.s.atrito / raioGiro | 0,275 / 0,155 mm | 0,1511 / 0,0548 mm |
| tips.r2f.atrito / raioGiro | 0,8 / 0,26 mm | 0,8 / 0,100 mm |
| tips.sd.atrito / raioGiro | 0,275 / 0,51 mm | 0,275 / 0,141 mm |
| tips.wd.atrito / raioGiro | 0,275 / 0,51 mm | 0,1316 / 0,141 mm |
| fisica.arFormato, estádio metal/plástico | igual a `calibracao.ts` | 4,5 / 0,03747 / 0,100 (sem mudança) |

Perda total: 2,536 no começo e **0,000 depois da chave do wd**. Ela segue 0 no ar e no estádio.

### Achados
1. **O ponto de partida do calibrador não é o do dado.** Para faixa com razão > 10 (todo raioGiro), o calibrador começa na
   média geométrica e o `resolver` (`src/content/carregar.ts`) usa a média aritmética. Boa parte do "ganho" é só isso:
   o raioGiro cai 3×, de 0,51 para 0,141 mm em sd e wd. A perda dos afetados já saía 0 com o atrito no meio. Nenhum
   alvo ficou fora com o parâmetro na borda, então não há faixa a alargar.
2. **Busca em função plana.** Com a perda já 0, a seção áurea roda as 6 iterações e escolhe um ponto qualquer do platô
   (`tips.cs.atrito` = 0,8 é só o meio). O valor final das chaves em platô não tem significado físico.
3. Os tempos depois **não foram medidos**: a perda 0 garante só que caíram dentro das faixas.

### Falta
1. `npm run calibrar` completo, que leva ~2 h nesta máquina; numa máquina com mais núcleos, `--workers` maior. Depois:
   `node src/tools/diag/calibrar-pontas/tempos.ts` para a tabela depois.
2. `npm run fidelidade` e comparar com `docs/agentes/nuvem/fidelidade-antes-f949b4a.txt`.
3. `npm run replays:regerar`, `npm run catalogo`, `npm test` e commit junto.

### Fidelidade antes (carimbo `f949b4a`, 31 min)
13 de 16 testes `*.fid.ts` **já falham na linha de base**. Relatório completo em `docs/agentes/nuvem/fidelidade-antes-f949b4a.txt`.
Falhas: solo 1, 7, 10 e 18; slice-solo 11, 12 e 16; slice-duelo 5 e 15; giro 2; duelo 10 (0,68 < 0,70), 22 (Libra × Leone
mediana 13,3 s < 60) e 23 (Pegasus × L-Drago 83,5% > 75%).

## Tarefa 2: choque com duração (v1.1): só pesquisa e leitura

Não comecei o código nem a medida: a CPU ficou toda no calibrador.

### Protótipo parcial (`origin/trilha/contato-com-duracao`, `a971378`), lido e não testado
- `src/sim/hunt-crossley.ts`: Hertz com histerese, F = K·δ^1,5·(1 + χ·δ̇), K = (4/3)·E*·√R*, χ de Flores et al. (2011).
  Integração implícita linearizada por subpasso. Usa só `Math.sqrt` (ok pela regra 7).
- `src/sim/subpassos-beys.ts`: com `ConfigContato.duracao`, o par bey × bey sai do laço rígido e se resolve em
  round(dt/passo) subpassos (padrão 1/32000 s), com a geometria refeita a cada um, sobre cópias dos corpos. No fim, v e L
  voltam aos corpos e a diferença de posição vira um ajuste depois de integrar. Atrito pela `passadaAtrito` do laço.
- `src/content/compilar-duracao.ts`: E* por par de materiais, Johnson 1985 eq. 4.22, de `data/fisica.ts → elasticidade`.
- `src/tools/diag/contato-duracao/`: duelo com as métricas pedidas (ring out até 1,5 s, v depois, sobe, duração, grude,
  fim, CPU) e as variantes nada / arcade75 / duracao / h/2 / h/4 / raio 3 mm.
- Desligado (`duracao: null`), o caminho de `mundo.ts` é o mesmo de antes: a conta do par só mudou de arquivo
  (`paresComImpulso`) e o hash só ganha números com a opção ligada. **Falta provar com os replays.**
- A conferir: o fato `contato` do par, o teto arcade e o giro da pancada não valem nos subpassos (o próprio arquivo
  avisa). Há ainda o custo do `contatosEntreBeys` chamado 16× por tick com o par perto, e a ordem (subpassos antes da
  coleta do chão).

### Fontes levantadas (pela busca)
- Hunt & Crossley (1975) e Flores, Machado, Silva e Martins, *On the continuous contact force models for soft materials in
  multibody dynamics*, Multibody Syst. Dyn. 25 (2011): χ = 8(1−e)/(5e·δ̇⁻) ([revisão, Springer 2021](https://link.springer.com/article/10.1007/s11044-021-09803-y)).
- Duração do impacto de Hertz (Love): T ≈ 2,94·(m*²/(R*·E*²·v))^(1/5) ([Gugan, Oxford Croquet](http://www.oxfordcroquet.com/tech/gugan/index.asp);
  [McLaskey & Glaser, JASA 2010](https://courses.cit.cornell.edu/mclaskey/pubs/JASA2010.pdf)).
- Restituição energética com atrito e configuração excêntrica (Stronge): a de Poisson/Newton não conserva energia quando o
  escorregamento muda de direção durante o choque, que é o caso do flanco girando
  ([Stronge, Energetic coefficient of restitution](https://www.sciencedirect.com/science/article/abs/pii/S0734743X03002380)).
- Box2D v3 "Soft Step": subpassos com restrição macia (mola-amortecedor por frequência) e relaxamento rígido
  ([Releasing Box2D 3.0](https://box2d.org/posts/2024/08/releasing-box2d-3.0/)).

### Falta
O teste de hash/replay com a opção desligada, a medida das 3 colunas (135 duelos), o espelho de sentido, dt 2/4/8 kHz, os
ticks/s, a recomendação e a revisão do protótipo pelo revisor.
