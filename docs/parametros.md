<!-- claude---(catalogo) -->
# Catálogo de parâmetros

> **Gerado por `npm run catalogo`. Não editar.** Para mudar um número, mude o arquivo de origem em `data/` e rode o comando; o teste `tests/content/catalogo.test.ts` falha se este arquivo ficar para trás.

Valor = o efetivo (tuning de `data/tuning/`, se houver; senão o ponto médio da faixa; `fisica.arFormato` usa a média geométrica). Tudo em SI; `–` = adimensional; a coluna "Em unidade humana" repete valor e faixa em rpm, mm, g ou ° (sem arredondar além de 6 algarismos). **Chave** = a do tuning (`resolver`). **Calibrável**: faixa recebe tuning; Medida e número cru, não. Os `*.gerado.ts` (geometria, contornos, alturas) saem do `pipeline/` e não entram número a número.

Total: **580** parâmetros (beys 300, materiais 30, estadio 202, fisica 5, regras 3, vfx 9, arcade 31).

## Beys e peças

Massas, alturas e pontas (`data/beys/`, `data/parts/`). A inércia e o centro de massa saem das malhas medidas.

| Chave | Valor (SI) | Unidade | Em unidade humana | Faixa (SI) | Fonte | Origem | Calibrável |
|---|---|---|---|---|---|---|---|
| `big-bang-pegasis-f-d.alturaDaRoda` | 0.01613 | m | 16.13 mm [16.01–16.25] | [0.01601, 0.01625] | estimativa: encaixe F:D × Cosmic pela pilha (src/core/pilha-do-bey.ts) | `data/beys/big-bang-pegasis-f-d.ts` | sim |
| `burn-fireblaze-135ms.alturaDaRoda` | 0.016725 | m | 16.725 mm [16.43–17.02] | [0.01643, 0.01702] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/burn-fireblaze-135ms.ts` | sim |
| `clearWheels.aquario.massa` | 0.0033 | kg | 3.3 g | — | fandom: Energy Ring - Aquario: https://beyblade.fandom.com/wiki/Energy_Ring_-_Aquario | `data/parts/clear-wheels/aquario.ts` | não |
| `clearWheels.aries.massa` | 0.0027 | kg | 2.7 g | — | fandom: Energy Ring - Aries: https://beyblade.fandom.com/wiki/Energy_Ring_-_Aries | `data/parts/clear-wheels/aries.ts` | não |
| `clearWheels.befall.massa` | 0.0029 | kg | 2.9 g | — | fandom: Energy Ring - Befall: https://beyblade.fandom.com/wiki/Energy_Ring_-_Befall | `data/parts/clear-wheels/befall.ts` | não |
| `clearWheels.blaze.massa` | 0.003 | kg | 3 g | — | fandom: Energy Ring - Blaze: https://beyblade.fandom.com/wiki/Energy_Ring_-_Blaze | `data/parts/clear-wheels/blaze.ts` | não |
| `clearWheels.bull.massa` | 0.0033 | kg | 3.3 g | — | fandom: Energy Ring - Bull: https://beyblade.fandom.com/wiki/Energy_Ring_-_Bull | `data/parts/clear-wheels/bull.ts` | não |
| `clearWheels.byxis.massa` | 0.0026 | kg | 2.6 g | — | fandom: Energy Ring - Byxis: https://beyblade.fandom.com/wiki/Energy_Ring_-_Byxis | `data/parts/clear-wheels/byxis.ts` | não |
| `clearWheels.capricorn.massa` | 0.003 | kg | 3 g | — | fandom: Energy Ring - Capricorn: https://beyblade.fandom.com/wiki/Energy_Ring_-_Capricorn | `data/parts/clear-wheels/capricorn.ts` | não |
| `clearWheels.cetus.massa` | 0.0025 | kg | 2.5 g | — | fandom: Energy Ring - Cetus: https://beyblade.fandom.com/wiki/Energy_Ring_-_Cetus | `data/parts/clear-wheels/cetus.ts` | não |
| `clearWheels.destroyer.massa` | 0.0027 | kg | 2.7 g | — | fandom: Energy Ring - Destroyer: https://beyblade.fandom.com/wiki/Energy_Ring_-_Destroyer | `data/parts/clear-wheels/destroyer.ts` | não |
| `clearWheels.eagle.massa` | 0.0029 | kg | 2.9 g | — | fandom: Energy Ring - Eagle: https://beyblade.fandom.com/wiki/Energy_Ring_-_Eagle | `data/parts/clear-wheels/eagle.ts` | não |
| `clearWheels.fireblaze.massa` | 0.0029 | kg | 2.9 g | — | fandom: Energy Ring - Fireblaze: https://beyblade.fandom.com/wiki/Energy_Ring_-_Fireblaze | `data/parts/clear-wheels/fireblaze.ts` | não |
| `clearWheels.horuseus.massa` | 0.003 | kg | 3 g | — | fandom: Energy Ring - Horuseus: https://beyblade.fandom.com/wiki/Energy_Ring_-_Horuseus | `data/parts/clear-wheels/horuseus.ts` | não |
| `clearWheels.kerbecs.massa` | 0.0035 | kg | 3.5 g | — | fandom: Energy Ring - Kerbecs: https://beyblade.fandom.com/wiki/Energy_Ring_-_Kerbecs | `data/parts/clear-wheels/kerbecs.ts` | não |
| `clearWheels.kronos.massa` | 0.0026 | kg | 2.6 g | — | fandom: Energy Ring - Kronos: https://beyblade.fandom.com/wiki/Energy_Ring_-_Kronos | `data/parts/clear-wheels/kronos.ts` | não |
| `clearWheels.l-drago-destroy.massa` | 0.0058 | kg | 5.8 g | — | fandom: Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor | `data/parts/clear-wheels/l-drago-destroy.ts` | não |
| `clearWheels.l-drago-ii.massa` | 0.006 | kg | 6 g | — | fandom: Energy Ring - L-Drago II: https://beyblade.fandom.com/wiki/Energy_Ring_-_L-Drago_II | `data/parts/clear-wheels/l-drago-ii.ts` | não |
| `clearWheels.lacerta.massa` | 0.0029 | kg | 2.9 g | — | fandom: Energy Ring - Lacerta: https://beyblade.fandom.com/wiki/Energy_Ring_-_Lacerta | `data/parts/clear-wheels/lacerta.ts` | não |
| `clearWheels.leone-ii.massa` | 0.003 | kg | 3 g | — | fandom: Energy Ring - Leone II: https://beyblade.fandom.com/wiki/Energy_Ring_-_Leone_II | `data/parts/clear-wheels/leone-ii.ts` | não |
| `clearWheels.leone.massa` | 0.003 | kg | 3 g | — | fandom: Energy Ring - Leone I: https://beyblade.fandom.com/wiki/Energy_Ring_-_Leone_I | `data/parts/clear-wheels/leone.ts` | não |
| `clearWheels.libra.massa` | 0.003 | kg | 3 g | — | fandom: Energy Ring - Libra: https://beyblade.fandom.com/wiki/Energy_Ring_-_Libra | `data/parts/clear-wheels/libra.ts` | não |
| `clearWheels.lyre.massa` | 0.0026 | kg | 2.6 g | — | fandom: Energy Ring - Lyre: https://beyblade.fandom.com/wiki/Energy_Ring_-_Lyre | `data/parts/clear-wheels/lyre.ts` | não |
| `clearWheels.nemesis.massa` | 0.00323 | kg | 3.23 g | — | beywiki: Diablo Nemesis X:D: http://wiki.worldbeyblade.org/index.php?title=Diablo_Nemesis_X:D | `data/parts/clear-wheels/nemesis.ts` | não |
| `clearWheels.pegasus-ii.massa` | 0.0031 | kg | 3.1 g | — | fandom: Energy Ring - Pegasus II: https://beyblade.fandom.com/wiki/Energy_Ring_-_Pegasus_II | `data/parts/clear-wheels/pegasus-ii.ts` | não |
| `clearWheels.pegasus-iii.massa` | 0.0032 | kg | 3.2 g | — | fandom: Energy Ring - Pegasus III: https://beyblade.fandom.com/wiki/Energy_Ring_-_Pegasus_III | `data/parts/clear-wheels/pegasus-iii.ts` | não |
| `clearWheels.pegasus.massa` | 0.0029 | kg | 2.9 g | — | fandom: Energy Ring - Pegasus I: https://beyblade.fandom.com/wiki/Energy_Ring_-_Pegasus_I | `data/parts/clear-wheels/pegasus.ts` | não |
| `clearWheels.sagittario.massa` | 0.0028 | kg | 2.8 g | — | fandom: Energy Ring - Sagittario I: https://beyblade.fandom.com/wiki/Energy_Ring_-_Sagittario_I | `data/parts/clear-wheels/sagittario.ts` | não |
| `clearWheels.scorpio.massa` | 0.0025 | kg | 2.5 g | — | fandom: Energy Ring - Scorpio: https://beyblade.fandom.com/wiki/Energy_Ring_-_Scorpio | `data/parts/clear-wheels/scorpio.ts` | não |
| `clearWheels.unicorno.massa` | 0.0027 | kg | 2.7 g | — | fandom: Energy Ring - Striker I: https://beyblade.fandom.com/wiki/Energy_Ring_-_Striker_I | `data/parts/clear-wheels/unicorno.ts` | não |
| `clearWheels.wolf.massa` | 0.0031 | kg | 3.1 g | — | fandom: Energy Ring - Wolf: https://beyblade.fandom.com/wiki/Energy_Ring_-_Wolf | `data/parts/clear-wheels/wolf.ts` | não |
| `clearWheels.zurafa.massa` | 0.0029 | kg | 2.9 g | — | fandom: Energy Ring - Zurafa: https://beyblade.fandom.com/wiki/Energy_Ring_-_Zurafa | `data/parts/clear-wheels/zurafa.ts` | não |
| `dark-bull-h145sd.alturaDaRoda` | 0.01475 | m | 14.75 mm [14.45–15.05] | [0.01445, 0.01505] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/dark-bull-h145sd.ts` | sim |
| `dark-wolf-df145fs.alturaDaRoda` | 0.01471 | m | 14.71 mm [14.41–15.01] | [0.01441, 0.01501] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/dark-wolf-df145fs.ts` | sim |
| `diablo-nemesis-x-d.alturaDaRoda` | 0.012715 | m | 12.715 mm [12.595–12.835] | [0.012595, 0.012835] | estimativa: montagem do STL do dono (acervo/modelagem/diablo-stl/diablo-nemesis-x-d.glb) | `data/beys/diablo-nemesis-x-d.ts` | sim |
| `diablo-nemesis-x-d.modos.ub.frameLivre` | 0.3 | – | — | [0.1, 0.5] | design: frame que gira solto (Beywiki: "decreased attack power due to the free-spinning nature of the Metal Frame") | `data/beys/diablo-nemesis-x-d.ts` | sim |
| `earth-eagle-145wd.alturaDaRoda` | 0.01519 | m | 15.19 mm [14.89–15.49] | [0.01489, 0.01549] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/earth-eagle-145wd.ts` | sim |
| `evil-befall-uw145ewd.alturaDaRoda` | 0.014358 | m | 14.358 mm [14.238–14.478] | [0.014238, 0.014478] | stl: montagem do STL do dono (acervo/modelagem/evil-befall-uw145ewd/montagem.json) | `data/beys/evil-befall-uw145ewd.ts` | sim |
| `faces.aquario.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Aquario: https://beyblade.fandom.com/wiki/Face_Bolt_-_Aquario | `data/parts/faces/aquario.ts` | não |
| `faces.aries.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Aries: https://beyblade.fandom.com/wiki/Face_Bolt_-_Aries | `data/parts/faces/aries.ts` | não |
| `faces.befall.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Befall: https://beyblade.fandom.com/wiki/Face_Bolt_-_Befall | `data/parts/faces/befall.ts` | não |
| `faces.blaze.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Blaze: https://beyblade.fandom.com/wiki/Face_Bolt_-_Blaze | `data/parts/faces/blaze.ts` | não |
| `faces.bull.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Bull: https://beyblade.fandom.com/wiki/Face_Bolt_-_Bull | `data/parts/faces/bull.ts` | não |
| `faces.byxis.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Byxis: https://beyblade.fandom.com/wiki/Face_Bolt_-_Byxis | `data/parts/faces/byxis.ts` | não |
| `faces.capricorn.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Capricorn: https://beyblade.fandom.com/wiki/Face_Bolt_-_Capricorn | `data/parts/faces/capricorn.ts` | não |
| `faces.cetus.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Cetus: https://beyblade.fandom.com/wiki/Face_Bolt_-_Cetus | `data/parts/faces/cetus.ts` | não |
| `faces.destroyer.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Destroyer: https://beyblade.fandom.com/wiki/Face_Bolt_-_Destroyer | `data/parts/faces/destroyer.ts` | não |
| `faces.eagle.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolts com peso publicado: 1,0 g em todas (Pegasus I, L-Drago II, Leone I, Libra, Wolf, Sagittario I, Bull, Unicorno) | `data/parts/faces/eagle.ts` | não |
| `faces.fireblaze.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Fireblaze: https://beyblade.fandom.com/wiki/Face_Bolt_-_Fireblaze | `data/parts/faces/fireblaze.ts` | não |
| `faces.horuseus.massa` | 0.00111 | kg | 1.11 g | — | fandom: Face Bolt - Horuseus: https://beyblade.fandom.com/wiki/Face_Bolt_-_Horuseus | `data/parts/faces/horuseus.ts` | não |
| `faces.kerbecs.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Kerbecs: https://beyblade.fandom.com/wiki/Face_Bolt_-_Kerbecs | `data/parts/faces/kerbecs.ts` | não |
| `faces.kronos.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Kronos: https://beyblade.fandom.com/wiki/Face_Bolt_-_Kronos | `data/parts/faces/kronos.ts` | não |
| `faces.l-drago-iii.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - L-Drago III: https://beyblade.fandom.com/wiki/Face_Bolt_-_L-Drago_III | `data/parts/faces/l-drago-iii.ts` | não |
| `faces.l-drago.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt L-Drago II: https://beyblade.fandom.com/wiki/Face_Bolt_-_L-Drago_II | `data/parts/faces/l-drago.ts` | não |
| `faces.lacerta.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Lacerta: https://beyblade.fandom.com/wiki/Face_Bolt_-_Lacerta | `data/parts/faces/lacerta.ts` | não |
| `faces.leone-ii.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Leone II: https://beyblade.fandom.com/wiki/Face_Bolt_-_Leone_II | `data/parts/faces/leone-ii.ts` | não |
| `faces.leone.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt Leone I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Leone_I | `data/parts/faces/leone.ts` | não |
| `faces.libra.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt Libra: https://beyblade.fandom.com/wiki/Face_Bolt_-_Libra | `data/parts/faces/libra.ts` | não |
| `faces.lyre.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Lyre: https://beyblade.fandom.com/wiki/Face_Bolt_-_Lyre | `data/parts/faces/lyre.ts` | não |
| `faces.nemesis.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolts com peso publicado: 1,0 g em todas (Pegasus I, L-Drago II, Leone I, Libra, Wolf, Sagittario I, Bull, Unicorno) | `data/parts/faces/nemesis.ts` | não |
| `faces.pegasus-iii.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolts com peso publicado: 1,0 g em todas (Pegasus I, L-Drago II, Leone I, Libra, Wolf, Sagittario I, Bull, Unicorno) | `data/parts/faces/pegasus-iii.ts` | não |
| `faces.pegasus.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt Pegasus I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Pegasus_I | `data/parts/faces/pegasus.ts` | não |
| `faces.sagittario.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Sagittario I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Sagittario_I | `data/parts/faces/sagittario.ts` | não |
| `faces.scorpio.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Scorpio: https://beyblade.fandom.com/wiki/Face_Bolt_-_Scorpio | `data/parts/faces/scorpio.ts` | não |
| `faces.unicorno.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Striker I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Striker_I | `data/parts/faces/unicorno.ts` | não |
| `faces.wolf.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Wolf: https://beyblade.fandom.com/wiki/Face_Bolt_-_Wolf | `data/parts/faces/wolf.ts` | não |
| `faces.zurafa.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Zurafa: https://beyblade.fandom.com/wiki/Face_Bolt_-_Zurafa | `data/parts/faces/zurafa.ts` | não |
| `fang-leone-130w2d.alturaDaRoda` | 0.014007 | m | 14.007 mm [13.887–14.127] | [0.013887, 0.014127] | stl: montagem do STL do dono (acervo/modelagem/fang-leone-130w2d/montagem.json) | `data/beys/fang-leone-130w2d.ts` | sim |
| `flame-byxis-230wd.alturaDaRoda` | 0.025452 | m | 25.452 mm [25.332–25.572] | [0.025332, 0.025572] | stl: montagem do STL do dono (acervo/modelagem/flame-byxis-230wd/montagem.json) | `data/beys/flame-byxis-230wd.ts` | sim |
| `flame-libra-t125es.alturaDaRoda` | 0.018 | m | 18 mm | — | stl: Flame_Libra.STL | `data/beys/flame-libra-t125es.ts` | não |
| `flame-sagittario-c145s.alturaDaRoda` | 0.01813 | m | 18.13 mm [17.83–18.43] | [0.01783, 0.01843] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/flame-sagittario-c145s.ts` | sim |
| `galaxy-pegasus-w105r2f.alturaDaRoda` | 0.012515 | m | 12.515 mm [12.22–12.81] | [0.01222, 0.01281] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/galaxy-pegasus-w105r2f.ts` | sim |
| `grand-cetus-wd145rs.alturaDaRoda` | 0.017954 | m | 17.954 mm [17.834–18.074] | [0.017834, 0.018074] | stl: montagem do STL do dono (acervo/modelagem/grand-cetus-wd145rs/montagem.json) | `data/beys/grand-cetus-wd145rs.ts` | sim |
| `gravity-destroyer-ad145wd.alturaDaRoda` | 0.013215 | m | 13.215 mm [12.92–13.51] | [0.01292, 0.01351] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/gravity-destroyer-ad145wd.ts` | sim |
| `hades-kerbecs-bd145ds.alturaDaRoda` | 0.016415 | m | 16.415 mm [16.12–16.71] | [0.01612, 0.01671] | estimativa: encaixe ponta × track dos beys com STL, com o BD145 na altura publicada | `data/beys/hades-kerbecs-bd145ds.ts` | sim |
| `l-drago-destroy-f-s.alturaDaRoda` | 0.016482 | m | 16.482 mm [16.362–16.602] | [0.016362, 0.016602] | estimativa: montagem do STL do dono (acervo/modelagem/l-drago-destroy/materiais.json, fundo_no_bey) | `data/beys/l-drago-destroy-f-s.ts` | sim |
| `l-drago-destroy-f-s.clearWheelSobARoda` | 0.001823 | m | 1.823 mm | — | stl: montagem do STL do dono (acervo/modelagem/l-drago-destroy/materiais.json, fundo_no_bey) | `data/beys/l-drago-destroy-f-s.ts` | não |
| `l-drago-destroy-f-s.modos.absorcao.giroDaRoda` | 3.14159 | rad | 180 ° | — | fandom: Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor | `data/beys/l-drago-destroy-f-s.ts` | não |
| `metalWheels.burn.massa` | 0.0315 | kg | 31.5 g | — | fandom: Fusion Wheel - Burn: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Burn | `data/parts/metal-wheels/burn.ts` | não |
| `metalWheels.cosmic.massa` | 0.0418 | kg | 41.8 g | — | fandom: Fusion Wheel - Cosmic: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Cosmic | `data/parts/metal-wheels/cosmic.ts` | não |
| `metalWheels.dark.massa` | 0.0314 | kg | 31.4 g | — | fandom: Fusion Wheel - Dark: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Dark | `data/parts/metal-wheels/dark.ts` | não |
| `metalWheels.diablo.massa` | 0.0514 | kg | 51.4 g | — | fandom: Fusion Wheel - Diablo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Diablo | `data/parts/metal-wheels/diablo.ts` | não |
| `metalWheels.earth.massa` | 0.0308 | kg | 30.8 g | — | fandom: Fusion Wheel - Earth: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Earth | `data/parts/metal-wheels/earth.ts` | não |
| `metalWheels.evil.massa` | 0.0312 | kg | 31.2 g | — | fandom: Fusion Wheel - Evil: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Evil | `data/parts/metal-wheels/evil.ts` | não |
| `metalWheels.fang.massa` | 0.0392 | kg | 39.2 g | — | fandom: Fusion Wheel - Fang: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Fang | `data/parts/metal-wheels/fang.ts` | não |
| `metalWheels.flame.massa` | 0.0325 | kg | 32.5 g | — | fandom: Fusion Wheel - Flame: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Flame | `data/parts/metal-wheels/flame.ts` | não |
| `metalWheels.galaxy.massa` | 0.0294 | kg | 29.4 g | — | fandom: Fusion Wheel - Galaxy: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Galaxy | `data/parts/metal-wheels/galaxy.ts` | não |
| `metalWheels.grand.massa` | 0.0293 | kg | 29.3 g | — | fandom: Fusion Wheel - Grand: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Grand | `data/parts/metal-wheels/grand.ts` | não |
| `metalWheels.gravity.massa` | 0.0338 | kg | 33.8 g | — | fandom: Fusion Wheel - Gravity: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Gravity | `data/parts/metal-wheels/gravity.ts` | não |
| `metalWheels.hades.massa` | 0.0396 | kg | 39.6 g | — | fandom: Fusion Wheel - Hades: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Hades | `data/parts/metal-wheels/hades.ts` | não |
| `metalWheels.l-drago-destroy.massa` | 0.0379 | kg | 37.9 g | — | fandom: Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor | `data/parts/metal-wheels/l-drago-destroy.ts` | não |
| `metalWheels.meteo.massa` | 0.0283 | kg | 28.3 g | — | fandom: Fusion Wheel - Meteo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo | `data/parts/metal-wheels/meteo.ts` | não |
| `metalWheels.ray.massa` | 0.0294 | kg | 29.4 g | — | fandom: Fusion Wheel - Ray: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Ray | `data/parts/metal-wheels/ray.ts` | não |
| `metalWheels.rock.massa` | 0.0314 | kg | 31.4 g | — | fandom: Fusion Wheel - Rock: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Rock | `data/parts/metal-wheels/rock.ts` | não |
| `metalWheels.scythe.massa` | 0.0402 | kg | 40.2 g | — | fandom: Fusion Wheel - Scythe: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Scythe | `data/parts/metal-wheels/scythe.ts` | não |
| `metalWheels.sol.massa` | 0.0336 | kg | 33.6 g | — | fandom: Fusion Wheel - Sol: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Sol | `data/parts/metal-wheels/sol.ts` | não |
| `metalWheels.spiral.massa` | 0.0342 | kg | 34.2 g | — | fandom: Fusion Wheel - Spiral: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Spiral | `data/parts/metal-wheels/spiral.ts` | não |
| `metalWheels.storm.massa` | 0.0304 | kg | 30.4 g | — | fandom: Fusion Wheel - Storm: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Storm | `data/parts/metal-wheels/storm.ts` | não |
| `metalWheels.thermal.massa` | 0.0304 | kg | 30.4 g | — | fandom: Fusion Wheel - Thermal: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Thermal | `data/parts/metal-wheels/thermal.ts` | não |
| `metalWheels.vulcan.massa` | 0.0331 | kg | 33.1 g | — | fandom: Fusion Wheel - Vulcan: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Vulcan | `data/parts/metal-wheels/vulcan.ts` | não |
| `meteo-l-drago-lw105lf.alturaDaRoda` | 0.015 | m | 15 mm [14.5–15.5] | [0.0145, 0.0155] | estimativa: sem STL; igual ao Storm | `data/beys/meteo-l-drago-lw105lf.ts` | sim |
| `ray-unicorno-d125cs.alturaDaRoda` | 0.01582 | m | 15.82 mm [15.52–16.12] | [0.01552, 0.01612] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/ray-unicorno-d125cs.ts` | sim |
| `rock-aries-ed145b.alturaDaRoda` | 0.014615 | m | 14.615 mm [14.32–14.91] | [0.01432, 0.01491] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-aries-ed145b.ts` | sim |
| `rock-leone-145wb.alturaDaRoda` | 0.01575 | m | 15.75 mm [14.5–17] | [0.0145, 0.017] | stl: Rock_Leone.STL | `data/beys/rock-leone-145wb.ts` | sim |
| `rock-scorpio-t125jb.alturaDaRoda` | 0.012315 | m | 12.315 mm [12.02–12.61] | [0.01202, 0.01261] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-scorpio-t125jb.ts` | sim |
| `rock-zurafa-r145wb.alturaDaRoda` | 0.014605 | m | 14.605 mm [14.31–14.9] | [0.01431, 0.0149] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-zurafa-r145wb.ts` | sim |
| `scythe-kronos-t125eds.alturaDaRoda` | 0.013943 | m | 13.943 mm [13.823–14.063] | [0.013823, 0.014063] | stl: montagem do STL do dono (acervo/modelagem/scythe-kronos-t125eds/montagem.json) | `data/beys/scythe-kronos-t125eds.ts` | sim |
| `sol-blaze-v145as.alturaDaRoda` | 0.016924 | m | 16.924 mm [16.804–17.044] | [0.016804, 0.017044] | estimativa: montagem do Blender (acervo/modelagem/sol-blaze/sol-blaze-v145as.glb) | `data/beys/sol-blaze-v145as.ts` | sim |
| `spiral-lyre-ed145mf.alturaDaRoda` | 0.018294 | m | 18.294 mm [18.174–18.414] | [0.018174, 0.018414] | stl: montagem do STL do dono (acervo/modelagem/spiral-lyre-ed145mf/montagem.json) | `data/beys/spiral-lyre-ed145mf.ts` | sim |
| `storm-aquario-100hf-s.alturaDaRoda` | 0.015275 | m | 15.275 mm [14.98–15.57] | [0.01498, 0.01557] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-aquario-100hf-s.ts` | sim |
| `storm-capricorn-m145q.alturaDaRoda` | 0.016995 | m | 16.995 mm [16.7–17.29] | [0.0167, 0.01729] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-capricorn-m145q.ts` | sim |
| `storm-pegasus-105rf.alturaDaRoda` | 0.015 | m | 15 mm | — | stl: thingiverse 6543894 Storm_Pegasus.STL | `data/beys/storm-pegasus-105rf.ts` | não |
| `thermal-lacerta-wa130hf.alturaDaRoda` | 0.014095 | m | 14.095 mm [13.8–14.39] | [0.0138, 0.01439] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/thermal-lacerta-wa130hf.ts` | sim |
| `tips.as.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/as.ts` | sim |
| `tips.as.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip - Around Sharp: https://beyblade.fandom.com/wiki/Performance_Tip_-_Around_Sharp | `data/parts/tips/as.ts` | não |
| `tips.as.raio` | 0.001 | m | 1 mm [0.5–1.5] | [0.0005, 0.0015] | stl: modelagem Blender (03-10-2026): bo-as.stl | `data/parts/tips/as.ts` | sim |
| `tips.as.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/as.ts` | sim |
| `tips.b.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/b.ts` | sim |
| `tips.b.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Ball | `data/parts/tips/b.ts` | não |
| `tips.b.raio` | 0.002985 | m | 2.985 mm [2.97–3] | [0.00297, 0.003] | dump-3ds: BO_B | `data/parts/tips/b.ts` | sim |
| `tips.b.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/b.ts` | sim |
| `tips.cs.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/cs.ts` | sim |
| `tips.cs.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip - Coating Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Coating_Spike | `data/parts/tips/cs.ts` | não |
| `tips.cs.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump BO_CS: ápice de plástico (malha CS0a) e anel em r 1,50, y 0,35; a borracha (CS1a) é o anel de r 1,50 a 2,48 a 0,35 mm do ápice | `data/parts/tips/cs.ts` | sim |
| `tips.cs.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/cs.ts` | sim |
| `tips.d.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/d.ts` | sim |
| `tips.d.massa` | 0.0007 | kg | 0.7 g | — | fandom: Performance Tip - Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Defense | `data/parts/tips/d.ts` | não |
| `tips.d.raio` | 0.00826 | m | 8.26 mm [8.18–8.34] | [0.00818, 0.00834] | dump-3ds: BO_D | `data/parts/tips/d.ts` | sim |
| `tips.d.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/d.ts` | sim |
| `tips.ds.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/ds.ts` | sim |
| `tips.ds.massa` | 0.0007 | kg | 0.7 g | — | fandom: Performance Tip - Defense Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Defense_Spike | `data/parts/tips/ds.ts` | não |
| `tips.ds.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump BO_DS: ápice e 1º anel em r 0,94, y 0,29 (como na ES) | `data/parts/tips/ds.ts` | sim |
| `tips.ds.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/ds.ts` | sim |
| `tips.eds.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/eds.ts` | sim |
| `tips.eds.atritoInterno` | 0.175 | – | — | [0.05, 0.3] | literatura: POM × PA, eixo sem rolamento | `data/parts/tips/eds.ts` | sim |
| `tips.eds.massa` | 0.0011 | kg | 1.1 g | — | fandom: Performance Tip - Eternal Defense Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Eternal_Defense_Sharp | `data/parts/tips/eds.ts` | não |
| `tips.eds.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump BO_EDS: ápice e 1º anel em r 0,54, y 0,46 (esfera de 0,55 mm); 2º anel em r 1,13, y 0,72 (1,25 mm) | `data/parts/tips/eds.ts` | sim |
| `tips.eds.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/eds.ts` | sim |
| `tips.eds.raioInterno` | 0.001 | m | 1 mm [0.5–1.5] | [0.0005, 0.0015] | estimativa: eixo metálico da ponta solta, como na ES | `data/parts/tips/eds.ts` | sim |
| `tips.es.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/es.ts` | sim, com tuning |
| `tips.es.atritoInterno` | 0.175 | – | — | [0.05, 0.3] | literatura: POM × PA, eixo sem rolamento | `data/parts/tips/es.ts` | sim, com tuning |
| `tips.es.massa` | 0.001 | kg | 1 g | — | fandom: Performance Tip ES (Eternal Sharp): https://beyblade.fandom.com/wiki/Performance_Tip_-_Eternal_Spike | `data/parts/tips/es.ts` | não |
| `tips.es.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump: r ≈ 0,7 mm no fundo | `data/parts/tips/es.ts` | sim |
| `tips.es.raioGiro` | 0.0000547723 | m | 0.0547723 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/es.ts` | sim, com tuning |
| `tips.es.raioInterno` | 0.001 | m | 1 mm [0.5–1.5] | [0.0005, 0.0015] | estimativa: eixo metálico da ES | `data/parts/tips/es.ts` | sim |
| `tips.ewd.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/ewd.ts` | sim |
| `tips.ewd.atritoInterno` | 0.055 | – | — | [0.01, 0.1] | estimativa: rolamento de esferas pequeno de plástico (Fandom: Performance Tip - Eternal Wide Defense) | `data/parts/tips/ewd.ts` | sim |
| `tips.ewd.massa` | 0.0012 | kg | 1.2 g | — | fandom: Performance Tip - Eternal Wide Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Eternal_Wide_Defense | `data/parts/tips/ewd.ts` | não |
| `tips.ewd.raio` | 0.01035 | m | 10.35 mm [7.1–13.6] | [0.0071, 0.0136] | stl: STL do dono (acervo/modelagem/fisica/evil-befall-uw145ewd/bo-ewd--plastico.stl) | `data/parts/tips/ewd.ts` | sim |
| `tips.ewd.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/ewd.ts` | sim |
| `tips.ewd.raioInterno` | 0.0015 | m | 1.5 mm [1–2] | [0.001, 0.002] | stl: bo-ewd--plastico.stl | `data/parts/tips/ewd.ts` | sim |
| `tips.f-d.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.fundo4d.contornoAcimaDe` | 0.003 | m | 3 mm | — | dump-3ds: BO_X_D escalado (bo-f-d) | `data/parts/tips/f-d.ts` | não |
| `tips.f-d.massa` | 0.0059 | kg | 5.9 g | — | fandom: Performance Tip - Final Drive: https://beyblade.fandom.com/wiki/Performance_Tip_-_Final_Drive | `data/parts/tips/f-d.ts` | não |
| `tips.f-d.raio` | 0.00101 | m | 1.01 mm [0.99–1.03] | [0.00099, 0.00103] | dump-3ds: BO_SF | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.troca.abaixoDe` | 261.799 | rad/s | 2500 rpm [2500–2500] | [261.799, 261.799] | design: sem número publicado; 2500 rpm por decisão do dono (03-10-2026) | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.troca.ponta.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.troca.ponta.raio` | 0.001905 | m | 1.905 mm [1.8–2.01] | [0.0018, 0.00201] | dump-3ds: BO_HF | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.troca.ponta.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-d.ts` | sim |
| `tips.f-s.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.fundo4d.contornoAcimaDe` | 0.004 | m | 4 mm | — | stl: bo-f-s-estado-s--plastico.stl | `data/parts/tips/f-s.ts` | não |
| `tips.f-s.massa` | 0.0057 | kg | 5.7 g | — | fandom: Performance Tip - Final Survive: https://beyblade.fandom.com/wiki/Performance_Tip_-_Final_Survive | `data/parts/tips/f-s.ts` | não |
| `tips.f-s.raio` | 0.002765 | m | 2.765 mm [2.73–2.8] | [0.00273, 0.0028] | stl: acervo/modelagem/fisica/l-drago-destroy-f-s/bo-f-s-estado-hf--plastico.stl | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.troca.abaixoDe` | 104.72 | rad/s | 1000 rpm [800–1200] | [83.7758, 125.664] | design: sem número publicado; decisão do dono (03-10-2026, noite): a S só sai lá pelos 1000 rpm, 2500 era cedo demais e deixava o L-Drago Destroy fraco | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.troca.ponta.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.troca.ponta.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: a S do F:S: cone de meio-ângulo ~64° até r 1,52 mm a 0,75 mm de altura; o ápice é um vértice e a malha não resolve o raio | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.troca.ponta.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-s.ts` | sim |
| `tips.fs.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/fs.ts` | sim |
| `tips.fs.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Flat Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Flat_Spike | `data/parts/tips/fs.ts` | não |
| `tips.fs.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump BO_FS: ápice e 1º anel em r 0,79, y 0,33 (como na ES) | `data/parts/tips/fs.ts` | sim |
| `tips.fs.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/fs.ts` | sim |
| `tips.hf-s.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/hf-s.ts` | sim |
| `tips.hf-s.massa` | 0.0009 | kg | 0.9 g | — | fandom: Performance Tip - Hole Flat/Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Hole_Flat/Spike | `data/parts/tips/hf-s.ts` | não |
| `tips.hf-s.raio` | 0.00219 | m | 2.19 mm | — | dump-3ds: BO_HF_S_HF | `data/parts/tips/hf-s.ts` | não |
| `tips.hf-s.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf-s.ts` | sim |
| `tips.hf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/hf.ts` | sim |
| `tips.hf.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Hole Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Hole_Flat | `data/parts/tips/hf.ts` | não |
| `tips.hf.raio` | 0.0018 | m | 1.8 mm | — | dump-3ds: BO_HF | `data/parts/tips/hf.ts` | não |
| `tips.hf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf.ts` | sim |
| `tips.jb.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/jb.ts` | sim |
| `tips.jb.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Jog Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Jog_Ball | `data/parts/tips/jb.ts` | não |
| `tips.jb.raio` | 0.00431 | m | 4.31 mm [4–4.62] | [0.004, 0.00462] | dump-3ds: BO_JB | `data/parts/tips/jb.ts` | sim |
| `tips.jb.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/jb.ts` | sim |
| `tips.lf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/lf.ts` | sim, com tuning |
| `tips.lf.massa` | 0.0007 | kg | 0.7 g | — | fandom: Performance Tip LF (Left Flat): https://beyblade.fandom.com/wiki/Performance_Tip_-_Left_Flat | `data/parts/tips/lf.ts` | não |
| `tips.lf.raio` | 0.00266 | m | 2.66 mm | — | dump-3ds: BO_LF | `data/parts/tips/lf.ts` | não |
| `tips.lf.raioGiro` | 0.0001 | m | 0.1 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/lf.ts` | sim, com tuning |
| `tips.mf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/mf.ts` | sim |
| `tips.mf.massa` | 0.0011 | kg | 1.1 g | — | fandom: Performance Tip - Metal Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Metal_Flat | `data/parts/tips/mf.ts` | não |
| `tips.mf.raio` | 0.00154 | m | 1.54 mm | — | dump-3ds: BO_MF | `data/parts/tips/mf.ts` | não |
| `tips.mf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/mf.ts` | sim |
| `tips.ms.atrito` | 0.3 | – | — | [0.15, 0.45] | literatura: aço × ABS 0,2–0,45 (o mesmo de data/estadios/bb10.ts); aço × PA ~0,15–0,4 | `data/parts/tips/ms.ts` | sim |
| `tips.ms.massa` | 0.0013 | kg | 1.3 g | — | fandom: Performance Tip - Metal Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Metal_Spike | `data/parts/tips/ms.ts` | não |
| `tips.ms.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump BO_MS: ápice e 1º anel em r 0,52, y 0,14; cone de ~45° depois (Beywiki: Tip Angle 45°) | `data/parts/tips/ms.ts` | sim |
| `tips.ms.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/ms.ts` | sim |
| `tips.q.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/q.ts` | sim |
| `tips.q.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Quake (Metal Saga): https://beyblade.fandom.com/wiki/Performance_Tip_-_Quake_(Metal_Saga) | `data/parts/tips/q.ts` | não |
| `tips.q.raio` | 0.00275 | m | 2.75 mm [2.5–3] | [0.0025, 0.003] | dump-3ds: BO_Q | `data/parts/tips/q.ts` | sim |
| `tips.q.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/q.ts` | sim |
| `tips.r2f.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/r2f.ts` | sim |
| `tips.r2f.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip - Right Rubber Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Right_Rubber_Flat | `data/parts/tips/r2f.ts` | não |
| `tips.r2f.raio` | 0.00266 | m | 2.66 mm | — | dump-3ds: BO_R2F | `data/parts/tips/r2f.ts` | não |
| `tips.r2f.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/r2f.ts` | sim |
| `tips.rf.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/rf.ts` | sim, com tuning |
| `tips.rf.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip RF (Rubber Flat): https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Flat | `data/parts/tips/rf.ts` | não |
| `tips.rf.raio` | 0.00189 | m | 1.89 mm [1.73–2.05] | [0.00173, 0.00205] | stl: malhas Hjekydell (1,73) e WeldedMetal (2,05, arco da borda 0,6 mm) | `data/parts/tips/rf.ts` | sim |
| `tips.rf.raioGiro` | 0.0001 | m | 0.1 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rf.ts` | sim, com tuning |
| `tips.rs.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/rs.ts` | sim |
| `tips.rs.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip - Rubber Spike (RS, Rubber Sharp): https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Sharp | `data/parts/tips/rs.ts` | não |
| `tips.rs.raio` | 0.001215 | m | 1.215 mm [1–1.43] | [0.001, 0.00143] | stl: STL do dono (acervo/modelagem/fisica/grand-cetus-wd145rs/bo-rs--borracha.stl) | `data/parts/tips/rs.ts` | sim |
| `tips.rs.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rs.ts` | sim |
| `tips.s.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/s.ts` | sim |
| `tips.s.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Spike | `data/parts/tips/s.ts` | não |
| `tips.s.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump BO_S: ápice e 1º anel em r 0,81, y 0,24 (como na ES) | `data/parts/tips/s.ts` | sim |
| `tips.s.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/s.ts` | sim |
| `tips.sd.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/sd.ts` | sim |
| `tips.sd.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Semi-Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Semi-Defense | `data/parts/tips/sd.ts` | não |
| `tips.sd.raio` | 0.0065 | m | 6.5 mm [6.32–6.68] | [0.00632, 0.00668] | dump-3ds: BO_SD | `data/parts/tips/sd.ts` | sim |
| `tips.sd.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/sd.ts` | sim |
| `tips.w2d.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/w2d.ts` | sim |
| `tips.w2d.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip - Wave Wide Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Wave_Wide_Defense | `data/parts/tips/w2d.ts` | não |
| `tips.w2d.raio` | 0.00945 | m | 9.45 mm [6–12.9] | [0.006, 0.0129] | stl: STL do dono (acervo/modelagem/fisica/fang-leone-130w2d/bo-w2d--plastico.stl) | `data/parts/tips/w2d.ts` | sim |
| `tips.w2d.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/w2d.ts` | sim |
| `tips.wb.atrito` | 0.10745 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/wb.ts` | sim, com tuning |
| `tips.wb.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip WB (Wide Ball): https://beyblade.fandom.com/wiki/Performance_Tip_-_Wide_Ball | `data/parts/tips/wb.ts` | não |
| `tips.wb.raio` | 0.0045975 | m | 4.5975 mm [4.475–4.72] | [0.004475, 0.00472] | fandom: Performance Tip - Wide Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Wide_Ball | `data/parts/tips/wb.ts` | sim |
| `tips.wb.raioGiro` | 0.0000891207 | m | 0.0891207 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/wb.ts` | sim, com tuning |
| `tips.wd.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/wd.ts` | sim |
| `tips.wd.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip - Wide Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Wide_Defense | `data/parts/tips/wd.ts` | não |
| `tips.wd.raio` | 0.008625 | m | 8.625 mm [6.45–10.8] | [0.00645, 0.0108] | dump-3ds: BO_WD | `data/parts/tips/wd.ts` | sim |
| `tips.wd.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/wd.ts` | sim |
| `tips.x-d.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.fundo4d.contornoAcimaDe` | 0.003 | m | 3 mm | — | dump-3ds: BO_X_D | `data/parts/tips/x-d.ts` | não |
| `tips.x-d.massa` | 0.0072 | kg | 7.2 g | — | fandom: Performance Tip - X Drive: https://beyblade.fandom.com/wiki/Performance_Tip_-_X_Drive | `data/parts/tips/x-d.ts` | não |
| `tips.x-d.raio` | 0.0027 | m | 2.7 mm [2.62–2.78] | [0.00262, 0.00278] | dump-3ds: BO_X_D | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.s.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.s.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: a S do X:D: sem malha própria (recolhida na BO_X_D); a faixa da S (data/parts/tips/s.ts) | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.s.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.s2d.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.s2d.raio` | 0.0065 | m | 6.5 mm [6.32–6.68] | [0.00632, 0.00668] | estimativa: S²D (Stealth Semi-Defense): sem medida publicada; a faixa da SD (data/parts/tips/sd.ts) | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.s2d.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.raio` | 0.0027 | m | 2.7 mm [2.62–2.78] | [0.00262, 0.00278] | dump-3ds: BO_X_D | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.abaixoDe` | 314.159 | rad/s | 3000 rpm [2500–3500] | [261.799, 366.519] | design: sem número publicado | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.ponta.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.ponta.raio` | 0.0065 | m | 6.5 mm [6.32–6.68] | [0.00632, 0.00668] | estimativa: S²D (Stealth Semi-Defense): sem medida publicada; a faixa da SD (data/parts/tips/sd.ts) | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.ponta.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.ponta.troca.abaixoDe` | 167.552 | rad/s | 1600 rpm [1200–2000] | [125.664, 209.44] | design: sem número publicado | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.ponta.troca.ponta.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.ponta.troca.ponta.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: a S do X:D: sem malha própria (recolhida na BO_X_D); a faixa da S (data/parts/tips/s.ts) | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.ponta.troca.ponta.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tracks.100.altura` | 0.01 | m | 10 mm | — | dump-3ds: TR_100 | `data/parts/tracks/100.ts` | não |
| `tracks.100.massa` | 0.001 | kg | 1 g | — | fandom: Spin Track - 100: https://beyblade.fandom.com/wiki/Spin_Track_-_100 | `data/parts/tracks/100.ts` | não |
| `tracks.105.altura` | 0.0105 | m | 10.5 mm | — | dump-3ds: TR_105 | `data/parts/tracks/105.ts` | não |
| `tracks.105.massa` | 0.0011 | kg | 1.1 g | — | fandom: Spin Track 105: https://beyblade.fandom.com/wiki/Spin_Track_-_105 | `data/parts/tracks/105.ts` | não |
| `tracks.130.altura` | 0.013 | m | 13 mm | — | fandom: Spin Track - 130: https://beyblade.fandom.com/wiki/Spin_Track_-_130 | `data/parts/tracks/130.ts` | não |
| `tracks.130.massa` | 0.0013 | kg | 1.3 g | — | fandom: Spin Track - 130: https://beyblade.fandom.com/wiki/Spin_Track_-_130 | `data/parts/tracks/130.ts` | não |
| `tracks.135.altura` | 0.0135 | m | 13.5 mm | — | dump-3ds: TR_135 | `data/parts/tracks/135.ts` | não |
| `tracks.135.massa` | 0.0014 | kg | 1.4 g | — | fandom: Spin Track - 135: https://beyblade.fandom.com/wiki/Spin_Track_-_135 | `data/parts/tracks/135.ts` | não |
| `tracks.145.altura` | 0.0145 | m | 14.5 mm | — | dump-3ds: TR_145 | `data/parts/tracks/145.ts` | não |
| `tracks.145.massa` | 0.0014 | kg | 1.4 g | — | fandom: Spin Track 145: https://beyblade.fandom.com/wiki/Spin_Track_-_145 | `data/parts/tracks/145.ts` | não |
| `tracks.230.altura` | 0.023 | m | 23 mm | — | fandom: Spin Track - 230: https://beyblade.fandom.com/wiki/Spin_Track_-_230 | `data/parts/tracks/230.ts` | não |
| `tracks.230.massa` | 0.0041 | kg | 4.1 g | — | fandom: Spin Track - 230: https://beyblade.fandom.com/wiki/Spin_Track_-_230 | `data/parts/tracks/230.ts` | não |
| `tracks.ad145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Gravity_Perseus_AD145WD: http://wiki.worldbeyblade.org/index.php?title=Gravity_Perseus_AD145WD | `data/parts/tracks/ad145.ts` | não |
| `tracks.ad145.massa` | 0.0028 | kg | 2.8 g | — | fandom: Spin Track - Armor Defense 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Armor_Defense_145 | `data/parts/tracks/ad145.ts` | não |
| `tracks.bd145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Hell_Kerbecs_BD145DS: http://wiki.worldbeyblade.org/index.php?title=Hell_Kerbecs_BD145DS | `data/parts/tracks/bd145.ts` | não |
| `tracks.bd145.massa` | 0.008 | kg | 8 g | — | fandom: Spin Track - Boost Disk 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Boost_Disk_145 | `data/parts/tracks/bd145.ts` | não |
| `tracks.c145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Flame_Sagittario_C145S: http://wiki.worldbeyblade.org/index.php?title=Flame_Sagittario_C145S | `data/parts/tracks/c145.ts` | não |
| `tracks.c145.massa` | 0.0032 | kg | 3.2 g | — | fandom: Spin Track - Claw 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Claw_145 | `data/parts/tracks/c145.ts` | não |
| `tracks.d125.altura` | 0.0125 | m | 12.5 mm | — | beywiki: Ray_Unicorno_D125CS: http://wiki.worldbeyblade.org/index.php?title=Ray_Unicorno_D125CS | `data/parts/tracks/d125.ts` | não |
| `tracks.d125.massa` | 0.0017 | kg | 1.7 g | — | fandom: Spin Track - Defense 125: https://beyblade.fandom.com/wiki/Spin_Track_-_Defense_125 | `data/parts/tracks/d125.ts` | não |
| `tracks.df145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Dark_Wolf_DF145FS: http://wiki.worldbeyblade.org/index.php?title=Dark_Wolf_DF145FS | `data/parts/tracks/df145.ts` | não |
| `tracks.df145.massa` | 0.0017 | kg | 1.7 g | — | fandom: Spin Track - Down Force 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Down_Force_145 | `data/parts/tracks/df145.ts` | não |
| `tracks.ed145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Clay_Aries_ED145B: http://wiki.worldbeyblade.org/index.php?title=Clay_Aries_ED145B | `data/parts/tracks/ed145.ts` | não |
| `tracks.ed145.massa` | 0.0036 | kg | 3.6 g | — | fandom: Spin Track - Eternal Defense 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Eternal_Defense_145 | `data/parts/tracks/ed145.ts` | não |
| `tracks.h145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Dark_Bull_H145SD: http://wiki.worldbeyblade.org/index.php?title=Dark_Bull_H145SD | `data/parts/tracks/h145.ts` | não |
| `tracks.h145.massa` | 0.004 | kg | 4 g | — | fandom: Spin Track - Horn 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Horn_145 | `data/parts/tracks/h145.ts` | não |
| `tracks.lw105.altura` | 0.0105 | m | 10.5 mm | — | dump-3ds: TR_LW105 | `data/parts/tracks/lw105.ts` | não |
| `tracks.lw105.massa` | 0.0015 | kg | 1.5 g | — | fandom: Spin Track Left Wing 105: https://beyblade.fandom.com/wiki/Spin_Track_-_Left_Wing_105 | `data/parts/tracks/lw105.ts` | não |
| `tracks.m145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Storm_Capricorne_M145Q: http://wiki.worldbeyblade.org/index.php?title=Storm_Capricorne_M145Q | `data/parts/tracks/m145.ts` | não |
| `tracks.m145.massa` | 0.0042 | kg | 4.2 g | — | fandom: Spin Track - Move 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Move_145 | `data/parts/tracks/m145.ts` | não |
| `tracks.r145.altura` | 0.0145 | m | 14.5 mm | — | dump-3ds: TR_R145 | `data/parts/tracks/r145.ts` | não |
| `tracks.r145.massa` | 0.0047 | kg | 4.7 g | — | fandom: Spin Track - Rubber 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Rubber_145 | `data/parts/tracks/r145.ts` | não |
| `tracks.t125.altura` | 0.0125 | m | 12.5 mm | — | dump-3ds: TR_T125 | `data/parts/tracks/t125.ts` | não |
| `tracks.t125.massa` | 0.0017 | kg | 1.7 g | — | fandom: Spin Track Tornado 125: https://beyblade.fandom.com/wiki/Spin_Track_-_Tornado_125 | `data/parts/tracks/t125.ts` | não |
| `tracks.uw145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Killer_Beafowl_UW145EWD: http://wiki.worldbeyblade.org/index.php?title=Killer_Beafowl_UW145EWD | `data/parts/tracks/uw145.ts` | não |
| `tracks.uw145.massa` | 0.0035 | kg | 3.5 g | — | fandom: Spin Track - Upper Wing 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Upper_Wing_145 | `data/parts/tracks/uw145.ts` | não |
| `tracks.v145.altura` | 0.0145 | m | 14.5 mm | — | stl: modelagem Blender (03-10-2026): tr-v145.stl | `data/parts/tracks/v145.ts` | não |
| `tracks.v145.massa` | 0.0039 | kg | 3.9 g | — | fandom: Spin Track - Variable 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Variable_145 | `data/parts/tracks/v145.ts` | não |
| `tracks.w105.altura` | 0.0105 | m | 10.5 mm | — | dump-3ds: TR_W105 | `data/parts/tracks/w105.ts` | não |
| `tracks.w105.massa` | 0.0011 | kg | 1.1 g | — | fandom: Spin Track - Wing 105: https://beyblade.fandom.com/wiki/Spin_Track_-_Wing_105 | `data/parts/tracks/w105.ts` | não |
| `tracks.wa130.altura` | 0.013 | m | 13 mm | — | beywiki: Thermal_Lacerta_WA130HF: http://wiki.worldbeyblade.org/index.php?title=Thermal_Lacerta_WA130HF | `data/parts/tracks/wa130.ts` | não |
| `tracks.wa130.massa` | 0.0023 | kg | 2.3 g | — | fandom: Spin Track - Wing Attack 130: https://beyblade.fandom.com/wiki/Spin_Track_-_Wing_Attack_130 | `data/parts/tracks/wa130.ts` | não |
| `tracks.wd145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Grand_Ketos_T125/WD145RS: http://wiki.worldbeyblade.org/index.php?title=Grand_Ketos_T125/WD145RS | `data/parts/tracks/wd145.ts` | não |
| `tracks.wd145.massa` | 0.0036 | kg | 3.6 g | — | fandom: Spin Track - Wide Defense 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Wide_Defense_145 | `data/parts/tracks/wd145.ts` | não |
| `vulcan-horuseus-145d.alturaDaRoda` | 0.015205 | m | 15.205 mm [14.91–15.5] | [0.01491, 0.0155] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/vulcan-horuseus-145d.ts` | sim |

## Materiais

Atrito, restituição e escoamento por par de materiais (`data/fisica.ts`): bey × bey e roda × estádio.

| Chave | Valor (SI) | Unidade | Em unidade humana | Faixa (SI) | Fonte | Origem | Calibrável |
|---|---|---|---|---|---|---|---|
| `fisica.contatoMacio.massaReferencia` | 0.0125 | kg | 12.5 g [5–20] | [0.005, 0.02] | estimativa: massa efetiva normal no ponto do choque bey × bey | `data/fisica.ts` | sim |
| `fisica.contatoMacio.raioBorracha` | 0.0065 | m | 6.5 mm [3–10] | [0.003, 0.01] | estimativa: raio local da borracha da roda | `data/fisica.ts` | sim |
| `fisica.contatoMacio.vReferencia` | 1.25 | m/s | — | [0.5, 2] | estimativa: velocidade relativa normal de um choque típico bey × bey | `data/fisica.ts` | sim |
| `fisica.elasticidade.borracha.E` | 6500000 | Pa | — | [3600000, 9400000] | literatura: Gent 1958, Rubber Chem. Technol. 31:896 | `data/fisica.ts` | sim |
| `fisica.elasticidade.borracha.nu` | 0.495 | – | — | [0.49, 0.5] | literatura: Gent & Lindley 1959, Proc. Inst. Mech. Eng. 173:111 | `data/fisica.ts` | sim |
| `fisica.elasticidade.metal.E` | 90500000000 | Pa | — | [85000000000, 96000000000] | estimativa: AZoM "Grade Zamak 3": 96 GPa | `data/fisica.ts` | sim |
| `fisica.elasticidade.metal.nu` | 0.285 | – | — | [0.27, 0.3] | literatura: AZoM "Grade Zamak 3" | `data/fisica.ts` | sim |
| `fisica.elasticidade.plastico.E` | 2950000000 | Pa | — | [2000000000, 3900000000] | literatura: MakeItFrom ABS e POM-C | `data/fisica.ts` | sim |
| `fisica.elasticidade.plastico.nu` | 0.385 | – | — | [0.35, 0.42] | estimativa: ABS e POM, fichas comerciais | `data/fisica.ts` | sim |
| `fisica.madeira.borracha.atrito` | 0.825 | – | — | [0.7, 0.95] | literatura: UF MAE EML2322L, Friction Coefficients (web.mae.ufl.edu/designlab) | `data/fisica.ts` | sim |
| `fisica.madeira.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | design: sem tabela de restituição contra madeira | `data/fisica.ts` | sim |
| `fisica.madeira.metal.atrito` | 0.4 | – | — | [0.2, 0.6] | literatura: Engineering Toolbox, Friction and Friction Coefficients (engineeringtoolbox.com/friction-coefficients-d_778.html) | `data/fisica.ts` | sim |
| `fisica.madeira.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | design: sem tabela de restituição contra madeira | `data/fisica.ts` | sim |
| `fisica.madeira.plastico.atrito` | 0.4 | – | — | [0.3, 0.5] | literatura: UF MAE EML2322L, Friction Coefficients (web.mae.ufl.edu/designlab) | `data/fisica.ts` | sim |
| `fisica.madeira.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | design: sem tabela de restituição contra madeira | `data/fisica.ts` | sim |
| `fisica.materiais.borracha-borracha.atrito` | 0.9 | – | — | [0.6, 1.2] | literatura: atrito de Coulomb borracha × plástico/metal, seco | `data/fisica.ts` | sim |
| `fisica.materiais.borracha-borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto; ordem de grandeza | `data/fisica.ts` | sim |
| `fisica.materiais.metal-borracha.atrito` | 0.9 | – | — | [0.6, 1.2] | literatura: atrito de Coulomb borracha × plástico/metal, seco | `data/fisica.ts` | sim |
| `fisica.materiais.metal-borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto; ordem de grandeza | `data/fisica.ts` | sim |
| `fisica.materiais.metal-metal.atrito` | 0.35 | – | — | [0.2, 0.5] | literatura: atrito de Coulomb aço × aço, seco | `data/fisica.ts` | sim |
| `fisica.materiais.metal-metal.escoamento` | 0.16 | m/s | — | [0.02, 0.3] | literatura: Johnson 1985, Contact Mechanics §11.4 | `data/fisica.ts` | sim |
| `fisica.materiais.metal-metal.restituicao` | 0.5 | – | — | [0.3, 0.7] | estimativa: choque de aço duro; ordem de grandeza | `data/fisica.ts` | sim |
| `fisica.materiais.metal-plastico.atrito` | 0.325 | – | — | [0.2, 0.45] | literatura: aço × ABS/POM | `data/fisica.ts` | sim |
| `fisica.materiais.metal-plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/fisica.ts` | sim |
| `fisica.materiais.metal-plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/fisica.ts` | sim |
| `fisica.materiais.plastico-borracha.atrito` | 0.9 | – | — | [0.6, 1.2] | literatura: atrito de Coulomb borracha × plástico/metal, seco | `data/fisica.ts` | sim |
| `fisica.materiais.plastico-borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto; ordem de grandeza | `data/fisica.ts` | sim |
| `fisica.materiais.plastico-plastico.atrito` | 0.375 | – | — | [0.25, 0.5] | literatura: atrito de Coulomb ABS × ABS/POM, seco | `data/fisica.ts` | sim |
| `fisica.materiais.plastico-plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/fisica.ts` | sim |
| `fisica.materiais.plastico-plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro; ordem de grandeza | `data/fisica.ts` | sim |

## Estádio

Escala, margem de saída, Tornado Ridge e contato do contorno com a tigela (`data/estadios/`).

| Chave | Valor (SI) | Unidade | Em unidade humana | Faixa (SI) | Fonte | Origem | Calibrável |
|---|---|---|---|---|---|---|---|
| `estadios.bb10.bacia.profundidade` | 0.0034 | m | 3.4 mm [1.5–5.3] | [0.0015, 0.0053] | design: nenhuma fonte mede a profundidade | `data/estadios/bb10.ts` | sim |
| `estadios.bb10.bacia.raio` | 0.11 | m | 110 mm [100–120] | [0.1, 0.12] | design: nenhuma fonte mede a tigela do BB-10 | `data/estadios/bb10.ts` | sim |
| `estadios.bb10.bacia.raioDisco` | 0.095 | m | 95 mm | — | dump-3ds: bb_1 | `data/estadios/bb10.ts` | não |
| `estadios.bb10.contato.borracha.atrito` | 0.244949 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/bb10.ts` | sim |
| `estadios.bb10.contato.metal.atrito` | 0.0374684 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/bb10.ts` | sim |
| `estadios.bb10.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/bb10.ts` | sim |
| `estadios.bb10.contato.plastico.atrito` | 0.1 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/bb10.ts` | sim |
| `estadios.bb10.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/bb10.ts` | sim |
| `estadios.bb10.crista.altura` | 0.00212 | m | 2.12 mm [1.5–3] | [0.0015, 0.003] | design: worldbeyblade.org Thread-The-Tornado-Ridge-height-in-select-stadiums | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.crista.flancoDentro` | 0.0025 | m | 2.5 mm [2.2–3] | [0.0022, 0.003] | design: Beywiki: aresta fina do lado do centro; grade do BB-10 é de 1 mm: flanco de menos de ~2 células vira degrau serrilhado; normal da ponta a menos de 60° da vertical pede declive total < √3: 1,5·A/w + 0,28 < √3 ⇒ w > 1,5·A/(√3 − 0,28) = 2,19 mm para A = 2,12; a grade aperta | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.crista.flancoFora` | 0.017 | m | 17 mm [11.4–20] | [0.0114, 0.02] | design: conta: sem vale atrás da crista com o declive 0,28 da tigela; faixa acoplada à altura (validada na compilação) | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.crista.raio` | 0.125 | m | 125 mm | — | fandom: Beystadium Attack Type | `data/estadios/bb10.ts` | não |
| `estadios.bb10.escala` | 1 | – | — | — | dump-3ds: bb_1 | `data/estadios/bb10.ts` | não |
| `estadios.bb10.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: arcade: margem além da parede até contar como fora | `data/estadios/bb10.ts` | sim |
| `estadios.lab-ataque.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.cristas.0.altura` | 0.001 | m | 1 mm [0.5–1.5] | [0.0005, 0.0015] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.cristas.0.largura` | 0.018 | m | 18 mm [16–20] | [0.016, 0.02] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.cristas.0.raio` | 0.165 | m | 165 mm [160–170] | [0.16, 0.17] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.aberturas.fase` | 0 | rad | 0 ° [0–0] | [0, 0] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.aberturas.largura` | 0.698132 | rad | 40 ° [36–44] | [0.628319, 0.767945] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.aberturas.numero` | 3 | – | — | — | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | não |
| `estadios.lab-ataque.parede.altura` | 0.02 | m | 20 mm [18–22] | [0.018, 0.022] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.espessura` | 0.01 | m | 10 mm [8–12] | [0.008, 0.012] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.inclinacao` | 1.5708 | rad | 90 ° [90–90] | [1.5708, 1.5708] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.perfil.concordancia` | 0.008 | m | 8 mm [6–10] | [0.006, 0.01] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.perfil.inclinacao` | 0.0698132 | rad | 4 ° [3–5] | [0.0523599, 0.0872665] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.perfil.raioDisco` | 0.05 | m | 50 mm [45–55] | [0.045, 0.055] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.raioPiso` | 0.22 | m | 220 mm [210–230] | [0.21, 0.23] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-blocos.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.altura` | 0.0015 | m | 1.5 mm [1–2] | [0.001, 0.002] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.descida` | 0.014 | m | 14 mm [12–16] | [0.012, 0.016] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.entalhes.0.angulo` | 0.523599 | rad | 30 ° [30–30] | [0.523599, 0.523599] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.entalhes.0.borda` | 0.0698132 | rad | 4 ° [3–5] | [0.0523599, 0.0872665] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.entalhes.0.largura` | 0.279253 | rad | 16 ° [14–18] | [0.244346, 0.314159] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.largura` | 0.008 | m | 8 mm [6–10] | [0.006, 0.01] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.raio` | 0.12 | m | 120 mm [115–125] | [0.115, 0.125] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.subida` | 0.012 | m | 12 mm [10–14] | [0.01, 0.014] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.aberturas.fase` | 0 | rad | 0 ° [0–0] | [0, 0] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.aberturas.largura` | 0.314159 | rad | 18 ° [16–20] | [0.279253, 0.349066] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.aberturas.numero` | 6 | – | — | — | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | não |
| `estadios.lab-blocos.parede.altura` | 0.024 | m | 24 mm [22–26] | [0.022, 0.026] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.blocos.altura` | 0.045 | m | 45 mm [42–48] | [0.042, 0.048] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.blocos.fase` | 0.523599 | rad | 30 ° [30–30] | [0.523599, 0.523599] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.blocos.largura` | 0.349066 | rad | 20 ° [18–22] | [0.314159, 0.383972] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.blocos.numero` | 6 | – | — | — | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | não |
| `estadios.lab-blocos.parede.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.espessura` | 0.012 | m | 12 mm [10–14] | [0.01, 0.014] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.inclinacao` | 1.309 | rad | 75 ° [70–80] | [1.22173, 1.39626] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.perfil.concordancia` | 0.008 | m | 8 mm [6–10] | [0.006, 0.01] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.perfil.inclinacao` | 0.0872665 | rad | 5 ° [4–6] | [0.0698132, 0.10472] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.perfil.raioDisco` | 0.045 | m | 45 mm [40–50] | [0.04, 0.05] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.raioPiso` | 0.18 | m | 180 mm [170–190] | [0.17, 0.19] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-compacta.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.aberturas.fase` | 1.0472 | rad | 60 ° [60–60] | [1.0472, 1.0472] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.aberturas.largura` | 0.523599 | rad | 30 ° [28–32] | [0.488692, 0.558505] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.aberturas.numero` | 3 | – | — | — | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | não |
| `estadios.lab-compacta.parede.altura` | 0.026 | m | 26 mm [24–28] | [0.024, 0.028] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.espessura` | 0.008 | m | 8 mm [6–10] | [0.006, 0.01] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.inclinacao` | 1.5708 | rad | 90 ° [90–90] | [1.5708, 1.5708] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.perfil.concordancia` | 0.012 | m | 12 mm [10–14] | [0.01, 0.014] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.perfil.inclinacao` | 0.139626 | rad | 8 ° [7–9] | [0.122173, 0.15708] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.raioPiso` | 0.115 | m | 115 mm [105–125] | [0.105, 0.125] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-crista-dupla.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.0.altura` | 0.002 | m | 2 mm [1.5–2.5] | [0.0015, 0.0025] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.0.largura` | 0.02 | m | 20 mm [18–22] | [0.018, 0.022] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.0.raio` | 0.14 | m | 140 mm [135–145] | [0.135, 0.145] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.1.altura` | 0.001 | m | 1 mm [0.5–1.5] | [0.0005, 0.0015] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.1.entalhes.0.angulo` | 0 | rad | 0 ° [0–0] | [0, 0] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.1.entalhes.0.borda` | 0.0698132 | rad | 4 ° [3–5] | [0.0523599, 0.0872665] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.1.entalhes.0.largura` | 0.349066 | rad | 20 ° [18–22] | [0.314159, 0.383972] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.1.largura` | 0.016 | m | 16 mm [14–18] | [0.014, 0.018] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.1.raio` | 0.075 | m | 75 mm [70–80] | [0.07, 0.08] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.aberturas.fase` | 1.0472 | rad | 60 ° [60–60] | [1.0472, 1.0472] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.aberturas.largura` | 0.383972 | rad | 22 ° [20–24] | [0.349066, 0.418879] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.aberturas.numero` | 3 | – | — | — | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | não |
| `estadios.lab-crista-dupla.parede.altura` | 0.03 | m | 30 mm [28–32] | [0.028, 0.032] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.espessura` | 0.012 | m | 12 mm [10–14] | [0.01, 0.014] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.inclinacao` | 1.39626 | rad | 80 ° [75–85] | [1.309, 1.48353] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.perfil.concordancia` | 0.008 | m | 8 mm [6–10] | [0.006, 0.01] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.perfil.inclinacao` | 0.10472 | rad | 6 ° [5–7] | [0.0872665, 0.122173] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.perfil.raioDisco` | 0.035 | m | 35 mm [30–40] | [0.03, 0.04] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.raioPiso` | 0.19 | m | 190 mm [180–200] | [0.18, 0.2] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-padrao.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.cristas.0.altura` | 0.002 | m | 2 mm [1–3] | [0.001, 0.003] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.cristas.0.entalhes.0.angulo` | 0 | rad | 0 ° [0–0] | [0, 0] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.cristas.0.entalhes.0.borda` | 0.0698132 | rad | 4 ° [2–6] | [0.0349066, 0.10472] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.cristas.0.entalhes.0.largura` | 0.349066 | rad | 20 ° [15–25] | [0.261799, 0.436332] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.cristas.0.largura` | 0.018 | m | 18 mm [16–20] | [0.016, 0.02] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.cristas.0.raio` | 0.19 | m | 190 mm [180–200] | [0.18, 0.2] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.aberturas.fase` | 1.0472 | rad | 60 ° [60–60] | [1.0472, 1.0472] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.aberturas.largura` | 0.279253 | rad | 16 ° [14–18] | [0.244346, 0.314159] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.aberturas.numero` | 3 | – | — | — | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | não |
| `estadios.lab-padrao.parede.altura` | 0.045 | m | 45 mm [40–50] | [0.04, 0.05] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.blocos.altura` | 0.07 | m | 70 mm [60–80] | [0.06, 0.08] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.blocos.fase` | 0.523599 | rad | 30 ° [30–30] | [0.523599, 0.523599] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.blocos.largura` | 0.139626 | rad | 8 ° [6–10] | [0.10472, 0.174533] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.blocos.numero` | 6 | – | — | — | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | não |
| `estadios.lab-padrao.parede.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.espessura` | 0.02 | m | 20 mm [15–25] | [0.015, 0.025] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.inclinacao` | 1.5708 | rad | 90 ° [90–90] | [1.5708, 1.5708] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.perfil.concordancia` | 0.01 | m | 10 mm [5–15] | [0.005, 0.015] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.perfil.inclinacao` | 0.0523599 | rad | 3 ° [2–4] | [0.0349066, 0.0698132] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.perfil.raioDisco` | 0.08 | m | 80 mm [60–100] | [0.06, 0.1] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.raioPiso` | 0.3 | m | 300 mm [280–320] | [0.28, 0.32] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-stamina.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.altura` | 0.06 | m | 60 mm [55–65] | [0.055, 0.065] | design: laboratório stamina inspirado no Beystadium Stamina Type | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.espessura` | 0.012 | m | 12 mm [10–14] | [0.01, 0.014] | design: laboratório stamina inspirado no Beystadium Stamina Type | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.inclinacao` | 1.5708 | rad | 90 ° [90–90] | [1.5708, 1.5708] | design: laboratório stamina inspirado no Beystadium Stamina Type | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.perfil.concordancia` | 0.02 | m | 20 mm [18–22] | [0.018, 0.022] | design: laboratório stamina inspirado no Beystadium Stamina Type | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.perfil.inclinacao` | 0.244346 | rad | 14 ° [12–16] | [0.20944, 0.279253] | design: laboratório stamina inspirado no Beystadium Stamina Type | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.raioPiso` | 0.165 | m | 165 mm [155–175] | [0.155, 0.175] | design: laboratório stamina inspirado no Beystadium Stamina Type | `data/estadios/lab-stamina.ts` | sim |

## Física

Coeficientes globais (`data/fisica.ts`).

| Chave | Valor (SI) | Unidade | Em unidade humana | Faixa (SI) | Fonte | Origem | Calibrável |
|---|---|---|---|---|---|---|---|
| `fisica.arFormato` | 4.5 | – | — | [1, 8] | design: multiplicador de formato sobre o disco liso (limite inferior) | `data/fisica.ts` | sim, com tuning |
| `fisica.mesa.largura` | 1.2 | m | 1200 mm [1000–1400] | [1, 1.4] | design: mesa em volta do estádio (decisão do dono, 03-10-2026) | `data/fisica.ts` | sim |
| `fisica.mesa.profundidade` | 0.8 | m | 800 mm [600–1000] | [0.6, 1] | design: mesa em volta do estádio (decisão do dono, 03-10-2026) | `data/fisica.ts` | sim |
| `fisica.mesa.queda` | 0.75 | m | 750 mm [700–800] | [0.7, 0.8] | design: altura de mesa comum | `data/fisica.ts` | sim |
| `fisica.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: plástico e borracha contra a tigela | `data/fisica.ts` | sim |

## Regras

Pontuação da partida (`data/regras.ts`).

| Chave | Valor (SI) | Unidade | Em unidade humana | Faixa (SI) | Fonte | Origem | Calibrável |
|---|---|---|---|---|---|---|---|
| `regras.pontosParaVencer` | 3 | pontos | — | — | **sem fonte no dado** (só no comentário de `data/regras.ts`: spec §5, regras do WBO) | `data/regras.ts` | não |
| `regras.pontosRingOut` | 1 | pontos | — | — | **sem fonte no dado** (só no comentário de `data/regras.ts`: spec §5, regras do WBO) | `data/regras.ts` | não |
| `regras.pontosSleepOut` | 1 | pontos | — | — | **sem fonte no dado** (só no comentário de `data/regras.ts`: spec §5, regras do WBO) | `data/regras.ts` | não |

## VFX

Limiares dos níveis de impacto (`data/vfx/impactos.ts`); uma fonte só para o grupo.

| Chave | Valor (SI) | Unidade | Em unidade humana | Faixa (SI) | Fonte | Origem | Calibrável |
|---|---|---|---|---|---|---|---|
| `vfx.deslizamentoMinimoMs` | 0.154 | m/s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.forcaEstadio.forte` | 1.561 | N | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.forcaEstadio.fortissimo` | 16.92 | N | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.forcaEstadio.leve` | 0.218 | N | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.forcaEstadio.medio` | 0.2889 | N | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.impulsoBeyBey.forte` | 0.1202 | N·s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.impulsoBeyBey.fortissimo` | 0.1343 | N·s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.impulsoBeyBey.leve` | 0.01199 | N·s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.impulsoBeyBey.medio` | 0.04567 | N·s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |

## Arcade

Botões de jogo reunidos em `data/arcade.ts` (o sim não sabe que o arquivo existe).

| Chave | Valor (SI) | Unidade | Em unidade humana | Faixa (SI) | Fonte | Origem | Calibrável |
|---|---|---|---|---|---|---|---|
| `arcade.atracao.forca` | 0.02 | N | — | [0, 0.1] | design: arcade: os beys se atraem sempre um pouco (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.atkBase` | 0.1 | – | — | [0, 0.5] | design: arcade: ATK bruto que vira o piso | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.atkTopo` | 2.3 | – | — | [1.2, 3] | design: arcade: ATK bruto que vira o teto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.defBase` | 0.75 | – | — | [0.6, 1] | design: arcade: DEF bruto que vira o piso | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.defTopo` | 1.6 | – | — | [1.2, 2] | design: arcade: DEF bruto que vira o teto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.empurraoTipo` | 0.2 | – | — | [0, 0.3] | design: arcade: o tipo oficial (Beywiki) soma isto no atributo dele (equilíbrio: um terço em cada) | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.limiteMax` | 3 | – | — | [2, 4] | design: arcade: o maior valor que o ajuste do dono aceita | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.limiteMin` | 0.3 | – | — | [0.2, 0.6] | design: arcade: o menor valor que o ajuste do dono aceita | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoBorracha` | 1 | – | — | [0, 2] | design: arcade: a borracha do contorno absorve a batida | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoForma` | 0.2 | – | — | [0, 0.5] | design: arcade: a ponta de bola segura o centro; a afiada cede | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoRedonda` | 0.3 | – | — | [0, 1] | design: arcade: quanto a ponta de bola ou afiada conta como agressão | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoSmash` | 3 | – | — | [0, 10] | design: arcade: quanto os dentes da roda somam no ATK | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pisoAtributo` | 0.6 | – | — | [0.5, 0.8] | design: arcade: o menor atributo | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.staBase` | 25 | s | — | [20, 30] | design: arcade: vida (s) que vira o piso | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.staTopo` | 45 | s | — | [40, 50] | design: arcade: vida (s) que vira o teto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.tetoAtributo` | 1.6 | – | — | [1.4, 2] | design: arcade: o maior atributo | `data/arcade.ts` | sim, com tuning |
| `arcade.choque.forca` | 45 | N | — | [40, 125] | design: arcade: a porrada do 1º choque (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.dano.escalaDano` | 500 | rad/s/(N·s) | — | [0, 6000] | design: arcade: o ataque tira mais giro do que leva (pedido dele em 03-10-2026: "o libra vai tomar mais") | `data/arcade.ts` | sim, com tuning |
| `arcade.dano.rampa` | 1.25 | s | — | [0.5, 2] | design: arcade: o 1º choque não decide a rodada | `data/arcade.ts` | sim, com tuning |
| `arcade.dano.tetoDano` | 0.2 | – | — | [0.1, 0.3] | design: arcade: ninguém morre numa batida só | `data/arcade.ts` | sim, com tuning |
| `arcade.estabilidade.amortecimento` | 100 | 1/s | — | [0, 300] | design: arcade: o bey não cambaleia (pedido dele em 04-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.estabilidade.firmeza` | 3 | 1/s | — | [0, 6] | design: arcade: o bey inclina e balança menos (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.ar` | 0.6 | – | — | [0.2, 1] | design: arcade: o giro dura mais (pedido dele em 03-10-2026: "o rpm cai muito rápido") | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.pancada` | 0.6 | – | — | [0, 1] | design: arcade: as batidas drenam menos giro (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.ponta` | 0.6 | – | — | [0.2, 1] | design: arcade: a ponta gasta menos giro (pedido dele em 03-10-2026: o Galaxy de ponta de borracha morre rápido) | `data/arcade.ts` | sim, com tuning |
| `arcade.jogo.velocidade` | 1.25 | – | — | [1, 1.5] | design: arcade: o jogo mais rápido (pedido dele em 03-10-2026: anda devagar pela arena) | `data/arcade.ts` | sim, com tuning |
| `arcade.lancador.forcaMax` | 1 | – | — | [0.8, 1.2] | design: arcade: puxão mais forte do lançador | `data/arcade.ts` | sim |
| `arcade.lancador.forcaMin` | 0.6 | – | — | [0.3, 0.9] | design: arcade: puxão mais fraco do lançador | `data/arcade.ts` | sim |
| `arcade.ponta.tracao` | 1 | – | — | [0.5, 2] | design: arcade: a ponta agarra mais o chão (pedido dele em 03-10-2026: anda devagar) | `data/arcade.ts` | sim, com tuning |
| `arcade.vida.hp` | 1 | – | — | [1, 3] | design: arcade: mais HP para os beys (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `fisica.lancadorRpm`<br>= `arcade.lancador.rpmMax` | 497.419 | rad/s | 4750 rpm [4000–5500] | [418.879, 575.959] | wbo: tacômetro laser WBO; pesquisa-codex | `data/arcade.ts` | sim |

## Botões de jogo (fonte `design` ou em `data/arcade.ts`)

Escolhas de jogo, não medidas. Moram nos arquivos de origem; esta seção só os junta (220).

| Chave | Valor (SI) | Unidade | Em unidade humana | Faixa (SI) | Fonte | Origem | Calibrável |
|---|---|---|---|---|---|---|---|
| `diablo-nemesis-x-d.modos.ub.frameLivre` | 0.3 | – | — | [0.1, 0.5] | design: frame que gira solto (Beywiki: "decreased attack power due to the free-spinning nature of the Metal Frame") | `data/beys/diablo-nemesis-x-d.ts` | sim |
| `tips.as.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/as.ts` | sim |
| `tips.b.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/b.ts` | sim |
| `tips.cs.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/cs.ts` | sim |
| `tips.d.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/d.ts` | sim |
| `tips.ds.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/ds.ts` | sim |
| `tips.eds.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/eds.ts` | sim |
| `tips.es.raioGiro` | 0.0000547723 | m | 0.0547723 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/es.ts` | sim, com tuning |
| `tips.ewd.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/ewd.ts` | sim |
| `tips.f-d.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.troca.abaixoDe` | 261.799 | rad/s | 2500 rpm [2500–2500] | [261.799, 261.799] | design: sem número publicado; 2500 rpm por decisão do dono (03-10-2026) | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.troca.ponta.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-d.ts` | sim |
| `tips.f-s.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.troca.abaixoDe` | 104.72 | rad/s | 1000 rpm [800–1200] | [83.7758, 125.664] | design: sem número publicado; decisão do dono (03-10-2026, noite): a S só sai lá pelos 1000 rpm, 2500 era cedo demais e deixava o L-Drago Destroy fraco | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.troca.ponta.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-s.ts` | sim |
| `tips.fs.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/fs.ts` | sim |
| `tips.hf-s.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf-s.ts` | sim |
| `tips.hf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf.ts` | sim |
| `tips.jb.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/jb.ts` | sim |
| `tips.lf.raioGiro` | 0.0001 | m | 0.1 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/lf.ts` | sim, com tuning |
| `tips.mf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/mf.ts` | sim |
| `tips.ms.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/ms.ts` | sim |
| `tips.q.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/q.ts` | sim |
| `tips.r2f.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/r2f.ts` | sim |
| `tips.rf.raioGiro` | 0.0001 | m | 0.1 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rf.ts` | sim, com tuning |
| `tips.rs.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rs.ts` | sim |
| `tips.s.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/s.ts` | sim |
| `tips.sd.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/sd.ts` | sim |
| `tips.w2d.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/w2d.ts` | sim |
| `tips.wb.raioGiro` | 0.0000891207 | m | 0.0891207 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/wb.ts` | sim, com tuning |
| `tips.wd.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/wd.ts` | sim |
| `tips.x-d.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.s.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.s2d.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.abaixoDe` | 314.159 | rad/s | 3000 rpm [2500–3500] | [261.799, 366.519] | design: sem número publicado | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.ponta.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.ponta.troca.abaixoDe` | 167.552 | rad/s | 1600 rpm [1200–2000] | [125.664, 209.44] | design: sem número publicado | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.ponta.troca.ponta.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `fisica.madeira.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | design: sem tabela de restituição contra madeira | `data/fisica.ts` | sim |
| `fisica.madeira.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | design: sem tabela de restituição contra madeira | `data/fisica.ts` | sim |
| `fisica.madeira.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | design: sem tabela de restituição contra madeira | `data/fisica.ts` | sim |
| `estadios.bb10.bacia.profundidade` | 0.0034 | m | 3.4 mm [1.5–5.3] | [0.0015, 0.0053] | design: nenhuma fonte mede a profundidade | `data/estadios/bb10.ts` | sim |
| `estadios.bb10.bacia.raio` | 0.11 | m | 110 mm [100–120] | [0.1, 0.12] | design: nenhuma fonte mede a tigela do BB-10 | `data/estadios/bb10.ts` | sim |
| `estadios.bb10.contato.borracha.atrito` | 0.244949 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.contato.metal.atrito` | 0.0374684 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.contato.plastico.atrito` | 0.1 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.crista.altura` | 0.00212 | m | 2.12 mm [1.5–3] | [0.0015, 0.003] | design: worldbeyblade.org Thread-The-Tornado-Ridge-height-in-select-stadiums | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.crista.flancoDentro` | 0.0025 | m | 2.5 mm [2.2–3] | [0.0022, 0.003] | design: Beywiki: aresta fina do lado do centro; grade do BB-10 é de 1 mm: flanco de menos de ~2 células vira degrau serrilhado; normal da ponta a menos de 60° da vertical pede declive total < √3: 1,5·A/w + 0,28 < √3 ⇒ w > 1,5·A/(√3 − 0,28) = 2,19 mm para A = 2,12; a grade aperta | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.crista.flancoFora` | 0.017 | m | 17 mm [11.4–20] | [0.0114, 0.02] | design: conta: sem vale atrás da crista com o declive 0,28 da tigela; faixa acoplada à altura (validada na compilação) | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: arcade: margem além da parede até contar como fora | `data/estadios/bb10.ts` | sim |
| `estadios.lab-ataque.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.cristas.0.altura` | 0.001 | m | 1 mm [0.5–1.5] | [0.0005, 0.0015] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.cristas.0.largura` | 0.018 | m | 18 mm [16–20] | [0.016, 0.02] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.cristas.0.raio` | 0.165 | m | 165 mm [160–170] | [0.16, 0.17] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.aberturas.fase` | 0 | rad | 0 ° [0–0] | [0, 0] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.aberturas.largura` | 0.698132 | rad | 40 ° [36–44] | [0.628319, 0.767945] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.aberturas.numero` | 3 | – | — | — | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | não |
| `estadios.lab-ataque.parede.altura` | 0.02 | m | 20 mm [18–22] | [0.018, 0.022] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.espessura` | 0.01 | m | 10 mm [8–12] | [0.008, 0.012] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.parede.inclinacao` | 1.5708 | rad | 90 ° [90–90] | [1.5708, 1.5708] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.perfil.concordancia` | 0.008 | m | 8 mm [6–10] | [0.006, 0.01] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.perfil.inclinacao` | 0.0698132 | rad | 4 ° [3–5] | [0.0523599, 0.0872665] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.perfil.raioDisco` | 0.05 | m | 50 mm [45–55] | [0.045, 0.055] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-ataque.raioPiso` | 0.22 | m | 220 mm [210–230] | [0.21, 0.23] | design: laboratório de ataque inspirado no BB-10 | `data/estadios/lab-ataque.ts` | sim |
| `estadios.lab-blocos.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.altura` | 0.0015 | m | 1.5 mm [1–2] | [0.001, 0.002] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.descida` | 0.014 | m | 14 mm [12–16] | [0.012, 0.016] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.entalhes.0.angulo` | 0.523599 | rad | 30 ° [30–30] | [0.523599, 0.523599] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.entalhes.0.borda` | 0.0698132 | rad | 4 ° [3–5] | [0.0523599, 0.0872665] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.entalhes.0.largura` | 0.279253 | rad | 16 ° [14–18] | [0.244346, 0.314159] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.largura` | 0.008 | m | 8 mm [6–10] | [0.006, 0.01] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.raio` | 0.12 | m | 120 mm [115–125] | [0.115, 0.125] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.cristas.0.subida` | 0.012 | m | 12 mm [10–14] | [0.01, 0.014] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.aberturas.fase` | 0 | rad | 0 ° [0–0] | [0, 0] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.aberturas.largura` | 0.314159 | rad | 18 ° [16–20] | [0.279253, 0.349066] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.aberturas.numero` | 6 | – | — | — | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | não |
| `estadios.lab-blocos.parede.altura` | 0.024 | m | 24 mm [22–26] | [0.022, 0.026] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.blocos.altura` | 0.045 | m | 45 mm [42–48] | [0.042, 0.048] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.blocos.fase` | 0.523599 | rad | 30 ° [30–30] | [0.523599, 0.523599] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.blocos.largura` | 0.349066 | rad | 20 ° [18–22] | [0.314159, 0.383972] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.blocos.numero` | 6 | – | — | — | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | não |
| `estadios.lab-blocos.parede.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.espessura` | 0.012 | m | 12 mm [10–14] | [0.01, 0.014] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.parede.inclinacao` | 1.309 | rad | 75 ° [70–80] | [1.22173, 1.39626] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.perfil.concordancia` | 0.008 | m | 8 mm [6–10] | [0.006, 0.01] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.perfil.inclinacao` | 0.0872665 | rad | 5 ° [4–6] | [0.0698132, 0.10472] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.perfil.raioDisco` | 0.045 | m | 45 mm [40–50] | [0.04, 0.05] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-blocos.raioPiso` | 0.18 | m | 180 mm [170–190] | [0.17, 0.19] | design: laboratório em blocos inspirado no Beystadium Balance Type | `data/estadios/lab-blocos.ts` | sim |
| `estadios.lab-compacta.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.aberturas.fase` | 1.0472 | rad | 60 ° [60–60] | [1.0472, 1.0472] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.aberturas.largura` | 0.523599 | rad | 30 ° [28–32] | [0.488692, 0.558505] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.aberturas.numero` | 3 | – | — | — | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | não |
| `estadios.lab-compacta.parede.altura` | 0.026 | m | 26 mm [24–28] | [0.024, 0.028] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.espessura` | 0.008 | m | 8 mm [6–10] | [0.006, 0.01] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.parede.inclinacao` | 1.5708 | rad | 90 ° [90–90] | [1.5708, 1.5708] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.perfil.concordancia` | 0.012 | m | 12 mm [10–14] | [0.01, 0.014] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.perfil.inclinacao` | 0.139626 | rad | 8 ° [7–9] | [0.122173, 0.15708] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-compacta.raioPiso` | 0.115 | m | 115 mm [105–125] | [0.105, 0.125] | design: laboratório compacto inspirado no Super Attack Type | `data/estadios/lab-compacta.ts` | sim |
| `estadios.lab-crista-dupla.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.0.altura` | 0.002 | m | 2 mm [1.5–2.5] | [0.0015, 0.0025] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.0.largura` | 0.02 | m | 20 mm [18–22] | [0.018, 0.022] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.0.raio` | 0.14 | m | 140 mm [135–145] | [0.135, 0.145] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.1.altura` | 0.001 | m | 1 mm [0.5–1.5] | [0.0005, 0.0015] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.1.entalhes.0.angulo` | 0 | rad | 0 ° [0–0] | [0, 0] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.1.entalhes.0.borda` | 0.0698132 | rad | 4 ° [3–5] | [0.0523599, 0.0872665] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.1.entalhes.0.largura` | 0.349066 | rad | 20 ° [18–22] | [0.314159, 0.383972] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.1.largura` | 0.016 | m | 16 mm [14–18] | [0.014, 0.018] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.cristas.1.raio` | 0.075 | m | 75 mm [70–80] | [0.07, 0.08] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.aberturas.fase` | 1.0472 | rad | 60 ° [60–60] | [1.0472, 1.0472] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.aberturas.largura` | 0.383972 | rad | 22 ° [20–24] | [0.349066, 0.418879] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.aberturas.numero` | 3 | – | — | — | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | não |
| `estadios.lab-crista-dupla.parede.altura` | 0.03 | m | 30 mm [28–32] | [0.028, 0.032] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.espessura` | 0.012 | m | 12 mm [10–14] | [0.01, 0.014] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.parede.inclinacao` | 1.39626 | rad | 80 ° [75–85] | [1.309, 1.48353] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.perfil.concordancia` | 0.008 | m | 8 mm [6–10] | [0.006, 0.01] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.perfil.inclinacao` | 0.10472 | rad | 6 ° [5–7] | [0.0872665, 0.122173] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.perfil.raioDisco` | 0.035 | m | 35 mm [30–40] | [0.03, 0.04] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-crista-dupla.raioPiso` | 0.19 | m | 190 mm [180–200] | [0.18, 0.2] | design: laboratório de crista dupla inspirado no Super Control | `data/estadios/lab-crista-dupla.ts` | sim |
| `estadios.lab-padrao.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.cristas.0.altura` | 0.002 | m | 2 mm [1–3] | [0.001, 0.003] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.cristas.0.entalhes.0.angulo` | 0 | rad | 0 ° [0–0] | [0, 0] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.cristas.0.entalhes.0.borda` | 0.0698132 | rad | 4 ° [2–6] | [0.0349066, 0.10472] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.cristas.0.entalhes.0.largura` | 0.349066 | rad | 20 ° [15–25] | [0.261799, 0.436332] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.cristas.0.largura` | 0.018 | m | 18 mm [16–20] | [0.016, 0.02] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.cristas.0.raio` | 0.19 | m | 190 mm [180–200] | [0.18, 0.2] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.aberturas.fase` | 1.0472 | rad | 60 ° [60–60] | [1.0472, 1.0472] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.aberturas.largura` | 0.279253 | rad | 16 ° [14–18] | [0.244346, 0.314159] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.aberturas.numero` | 3 | – | — | — | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | não |
| `estadios.lab-padrao.parede.altura` | 0.045 | m | 45 mm [40–50] | [0.04, 0.05] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.blocos.altura` | 0.07 | m | 70 mm [60–80] | [0.06, 0.08] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.blocos.fase` | 0.523599 | rad | 30 ° [30–30] | [0.523599, 0.523599] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.blocos.largura` | 0.139626 | rad | 8 ° [6–10] | [0.10472, 0.174533] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.blocos.numero` | 6 | – | — | — | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | não |
| `estadios.lab-padrao.parede.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.espessura` | 0.02 | m | 20 mm [15–25] | [0.015, 0.025] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.parede.inclinacao` | 1.5708 | rad | 90 ° [90–90] | [1.5708, 1.5708] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.perfil.concordancia` | 0.01 | m | 10 mm [5–15] | [0.005, 0.015] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.perfil.inclinacao` | 0.0523599 | rad | 3 ° [2–4] | [0.0349066, 0.0698132] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.perfil.raioDisco` | 0.08 | m | 80 mm [60–100] | [0.06, 0.1] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-padrao.raioPiso` | 0.3 | m | 300 mm [280–320] | [0.28, 0.32] | design: estádio de laboratório paramétrico (trilha arena-lab) | `data/estadios/lab-padrao.ts` | sim |
| `estadios.lab-stamina.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.altura` | 0.06 | m | 60 mm [55–65] | [0.055, 0.065] | design: laboratório stamina inspirado no Beystadium Stamina Type | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.espessura` | 0.012 | m | 12 mm [10–14] | [0.01, 0.014] | design: laboratório stamina inspirado no Beystadium Stamina Type | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.parede.inclinacao` | 1.5708 | rad | 90 ° [90–90] | [1.5708, 1.5708] | design: laboratório stamina inspirado no Beystadium Stamina Type | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.perfil.concordancia` | 0.02 | m | 20 mm [18–22] | [0.018, 0.022] | design: laboratório stamina inspirado no Beystadium Stamina Type | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.perfil.inclinacao` | 0.244346 | rad | 14 ° [12–16] | [0.20944, 0.279253] | design: laboratório stamina inspirado no Beystadium Stamina Type | `data/estadios/lab-stamina.ts` | sim |
| `estadios.lab-stamina.raioPiso` | 0.165 | m | 165 mm [155–175] | [0.155, 0.175] | design: laboratório stamina inspirado no Beystadium Stamina Type | `data/estadios/lab-stamina.ts` | sim |
| `fisica.arFormato` | 4.5 | – | — | [1, 8] | design: multiplicador de formato sobre o disco liso (limite inferior) | `data/fisica.ts` | sim, com tuning |
| `fisica.mesa.largura` | 1.2 | m | 1200 mm [1000–1400] | [1, 1.4] | design: mesa em volta do estádio (decisão do dono, 03-10-2026) | `data/fisica.ts` | sim |
| `fisica.mesa.profundidade` | 0.8 | m | 800 mm [600–1000] | [0.6, 1] | design: mesa em volta do estádio (decisão do dono, 03-10-2026) | `data/fisica.ts` | sim |
| `fisica.mesa.queda` | 0.75 | m | 750 mm [700–800] | [0.7, 0.8] | design: altura de mesa comum | `data/fisica.ts` | sim |
| `vfx.deslizamentoMinimoMs` | 0.154 | m/s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.forcaEstadio.forte` | 1.561 | N | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.forcaEstadio.fortissimo` | 16.92 | N | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.forcaEstadio.leve` | 0.218 | N | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.forcaEstadio.medio` | 0.2889 | N | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.impulsoBeyBey.forte` | 0.1202 | N·s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.impulsoBeyBey.fortissimo` | 0.1343 | N·s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.impulsoBeyBey.leve` | 0.01199 | N·s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.impulsoBeyBey.medio` | 0.04567 | N·s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `arcade.atracao.forca` | 0.02 | N | — | [0, 0.1] | design: arcade: os beys se atraem sempre um pouco (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.atkBase` | 0.1 | – | — | [0, 0.5] | design: arcade: ATK bruto que vira o piso | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.atkTopo` | 2.3 | – | — | [1.2, 3] | design: arcade: ATK bruto que vira o teto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.defBase` | 0.75 | – | — | [0.6, 1] | design: arcade: DEF bruto que vira o piso | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.defTopo` | 1.6 | – | — | [1.2, 2] | design: arcade: DEF bruto que vira o teto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.empurraoTipo` | 0.2 | – | — | [0, 0.3] | design: arcade: o tipo oficial (Beywiki) soma isto no atributo dele (equilíbrio: um terço em cada) | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.limiteMax` | 3 | – | — | [2, 4] | design: arcade: o maior valor que o ajuste do dono aceita | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.limiteMin` | 0.3 | – | — | [0.2, 0.6] | design: arcade: o menor valor que o ajuste do dono aceita | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoBorracha` | 1 | – | — | [0, 2] | design: arcade: a borracha do contorno absorve a batida | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoForma` | 0.2 | – | — | [0, 0.5] | design: arcade: a ponta de bola segura o centro; a afiada cede | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoRedonda` | 0.3 | – | — | [0, 1] | design: arcade: quanto a ponta de bola ou afiada conta como agressão | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoSmash` | 3 | – | — | [0, 10] | design: arcade: quanto os dentes da roda somam no ATK | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pisoAtributo` | 0.6 | – | — | [0.5, 0.8] | design: arcade: o menor atributo | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.staBase` | 25 | s | — | [20, 30] | design: arcade: vida (s) que vira o piso | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.staTopo` | 45 | s | — | [40, 50] | design: arcade: vida (s) que vira o teto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.tetoAtributo` | 1.6 | – | — | [1.4, 2] | design: arcade: o maior atributo | `data/arcade.ts` | sim, com tuning |
| `arcade.choque.forca` | 45 | N | — | [40, 125] | design: arcade: a porrada do 1º choque (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.dano.escalaDano` | 500 | rad/s/(N·s) | — | [0, 6000] | design: arcade: o ataque tira mais giro do que leva (pedido dele em 03-10-2026: "o libra vai tomar mais") | `data/arcade.ts` | sim, com tuning |
| `arcade.dano.rampa` | 1.25 | s | — | [0.5, 2] | design: arcade: o 1º choque não decide a rodada | `data/arcade.ts` | sim, com tuning |
| `arcade.dano.tetoDano` | 0.2 | – | — | [0.1, 0.3] | design: arcade: ninguém morre numa batida só | `data/arcade.ts` | sim, com tuning |
| `arcade.estabilidade.amortecimento` | 100 | 1/s | — | [0, 300] | design: arcade: o bey não cambaleia (pedido dele em 04-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.estabilidade.firmeza` | 3 | 1/s | — | [0, 6] | design: arcade: o bey inclina e balança menos (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.ar` | 0.6 | – | — | [0.2, 1] | design: arcade: o giro dura mais (pedido dele em 03-10-2026: "o rpm cai muito rápido") | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.pancada` | 0.6 | – | — | [0, 1] | design: arcade: as batidas drenam menos giro (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.ponta` | 0.6 | – | — | [0.2, 1] | design: arcade: a ponta gasta menos giro (pedido dele em 03-10-2026: o Galaxy de ponta de borracha morre rápido) | `data/arcade.ts` | sim, com tuning |
| `arcade.jogo.velocidade` | 1.25 | – | — | [1, 1.5] | design: arcade: o jogo mais rápido (pedido dele em 03-10-2026: anda devagar pela arena) | `data/arcade.ts` | sim, com tuning |
| `arcade.lancador.forcaMax` | 1 | – | — | [0.8, 1.2] | design: arcade: puxão mais forte do lançador | `data/arcade.ts` | sim |
| `arcade.lancador.forcaMin` | 0.6 | – | — | [0.3, 0.9] | design: arcade: puxão mais fraco do lançador | `data/arcade.ts` | sim |
| `arcade.ponta.tracao` | 1 | – | — | [0.5, 2] | design: arcade: a ponta agarra mais o chão (pedido dele em 03-10-2026: anda devagar) | `data/arcade.ts` | sim, com tuning |
| `arcade.vida.hp` | 1 | – | — | [1, 3] | design: arcade: mais HP para os beys (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `fisica.lancadorRpm`<br>= `arcade.lancador.rpmMax` | 497.419 | rad/s | 4750 rpm [4000–5500] | [418.879, 575.959] | wbo: tacômetro laser WBO; pesquisa-codex | `data/arcade.ts` | sim |

## Lacunas

- **Sem fonte** (3): `regras.pontosParaVencer`, `regras.pontosRingOut`, `regras.pontosSleepOut`.
- **Escolha de jogo sem faixa** (16): `estadios.lab-ataque.parede.aberturas.numero`, `estadios.lab-blocos.parede.aberturas.numero`, `estadios.lab-blocos.parede.blocos.numero`, `estadios.lab-compacta.parede.aberturas.numero`, `estadios.lab-crista-dupla.parede.aberturas.numero`, `estadios.lab-padrao.parede.aberturas.numero`, `estadios.lab-padrao.parede.blocos.numero`, `vfx.deslizamentoMinimoMs`, `vfx.forcaEstadio.forte`, `vfx.forcaEstadio.fortissimo`, `vfx.forcaEstadio.leve`, `vfx.forcaEstadio.medio`, `vfx.impulsoBeyBey.forte`, `vfx.impulsoBeyBey.fortissimo`, `vfx.impulsoBeyBey.leve`, `vfx.impulsoBeyBey.medio`.
- Medidas únicas (fonte real, sem faixa) não são lacuna: o valor é o medido.
- Geradas pelo pipeline, fora desta lista: 130 geometrias, 77 contornos, 1 mapa(s) de altura.
