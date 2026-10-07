<!-- claude---(catalogo) -->
# Catálogo de parâmetros

> **Gerado por `npm run catalogo`. Não editar.** Para mudar um número, mude o arquivo de origem em `data/` e rode o comando; o teste `tests/content/catalogo.test.ts` falha se este arquivo ficar para trás.

Valor = o efetivo (tuning de `data/tuning/`, se houver; senão o ponto médio da faixa; `fisica.arFormato` usa a média geométrica). Tudo em SI; `–` = adimensional; a coluna "Em unidade humana" repete valor e faixa em rpm, mm, g ou ° (sem arredondar além de 6 algarismos). **Chave** = a do tuning (`resolver`). **Calibrável**: faixa recebe tuning; Medida e número cru, não. Os `*.gerado.ts` (geometria, contornos, alturas) saem do `pipeline/` e não entram número a número.

Total: **1252** parâmetros (beys 738, materiais 30, estadio 277, fisica 20, regras 3, vfx 9, arcade 175).

## Beys e peças

Massas, alturas e pontas (`data/beys/`, `data/parts/`). A inércia e o centro de massa saem das malhas medidas.

| Chave | Valor (SI) | Unidade | Em unidade humana | Faixa (SI) | Fonte | Origem | Calibrável |
|---|---|---|---|---|---|---|---|
| `bakushin-beelzeb-t125xf.alturaDaRoda` | 0.013025 | m | 13.025 mm [12.73–13.32] | [0.01273, 0.01332] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/bakushin-beelzeb-t125xf.ts` | sim |
| `bakushin-susanow-105f.alturaDaRoda` | 0.010755 | m | 10.755 mm [10.46–11.05] | [0.01046, 0.01105] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/bakushin-susanow-105f.ts` | sim |
| `bakushin-susanow-90wf.alturaDaRoda` | 0.009295 | m | 9.295 mm [9–9.59] | [0.009, 0.00959] | estimativa: encaixe ponta × track dos beys do dump | `data/beys/bakushin-susanow-90wf.ts` | sim |
| `beat-lynx-th170wd.alturaDaRoda` | 0.019249 | m | 19.249 mm [19.129–19.369] | [0.019129, 0.019369] | stl: montagem do STL do dono (acervo/modelagem/beat-lynx-th170wd/ficha.json, hR_mm) | `data/beys/beat-lynx-th170wd.ts` | sim |
| `beat-lynx-th170wd.clearWheelSobARoda` | -0.001704 | m | -1.704 mm | — | stl: montagem do STL do dono (acervo/modelagem/beat-lynx-th170wd), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/beat-lynx-th170wd.ts` | não |
| `beat-lynx-th170wd.faceSobARoda` | 0.002317 | m | 2.317 mm | — | stl: montagem do STL do dono (acervo/modelagem/beat-lynx-th170wd), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/beat-lynx-th170wd.ts` | não |
| `beat-lynx-th170wd.modos.altura-195.alturaDoTrack` | 0.0195 | m | 19.5 mm | — | fandom: https://beyblade.fandom.com/wiki/Beat_Lynx_TH170WD | `data/beys/beat-lynx-th170wd.ts` | não |
| `beat-lynx-th170wd.modos.altura-220.alturaDoTrack` | 0.022 | m | 22 mm | — | fandom: https://beyblade.fandom.com/wiki/Beat_Lynx_TH170WD | `data/beys/beat-lynx-th170wd.ts` | não |
| `big-bang-pegasis-f-d.alturaDaRoda` | 0.01613 | m | 16.13 mm [16.01–16.25] | [0.01601, 0.01625] | estimativa: encaixe F:D × Cosmic pela pilha (src/core/pilha-do-bey.ts) | `data/beys/big-bang-pegasis-f-d.ts` | sim |
| `blitz-striker-100rsf.alturaDaRoda` | 0.011016 | m | 11.016 mm [10.896–11.136] | [0.010896, 0.011136] | stl: montagem do STL do dono (acervo/modelagem/blitz-striker-100rsf/ficha.json, hR_mm) | `data/beys/blitz-striker-100rsf.ts` | sim |
| `burn-escolpio-100rf.alturaDaRoda` | 0.013205 | m | 13.205 mm [12.91–13.5] | [0.01291, 0.0135] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/burn-escolpio-100rf.ts` | sim |
| `burn-fireblaze-135ms-v2.alturaDaRoda` | 0.016725 | m | 16.725 mm [16.43–17.02] | [0.01643, 0.01702] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/burn-fireblaze-135ms-v2.ts` | sim |
| `burn-fireblaze-135ms.alturaDaRoda` | 0.016725 | m | 16.725 mm [16.43–17.02] | [0.01643, 0.01702] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/burn-fireblaze-135ms.ts` | sim |
| `burn-phoenix-105f.alturaDaRoda` | 0.011705 | m | 11.705 mm [11.41–12] | [0.01141, 0.012] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/burn-phoenix-105f.ts` | sim |
| `burn-phoenix-90wf.alturaDaRoda` | 0.010225 | m | 10.225 mm [9.93–10.52] | [0.00993, 0.01052] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/burn-phoenix-90wf.ts` | sim |
| `burn-sagittario-105hf.alturaDaRoda` | 0.011575 | m | 11.575 mm [11.28–11.87] | [0.01128, 0.01187] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/burn-sagittario-105hf.ts` | sim |
| `burn-serpent-wa130es.alturaDaRoda` | 0.016235 | m | 16.235 mm [15.94–16.53] | [0.01594, 0.01653] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/burn-serpent-wa130es.ts` | sim |
| `burn-unicorno-sw145jb.alturaDaRoda` | 0.015365 | m | 15.365 mm [15.07–15.66] | [0.01507, 0.01566] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/burn-unicorno-sw145jb.ts` | sim |
| `burn-wolf-sw145wd.alturaDaRoda` | 0.015725 | m | 15.725 mm [15.43–16.02] | [0.01543, 0.01602] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/burn-wolf-sw145wd.ts` | sim |
| `clearWheels.anubius.massa` | 0.0029 | kg | 2.9 g | — | fandom: https://beyblade.fandom.com/wiki/Mercury_Anubis_85XF | `data/parts/clear-wheels/anubius.ts` | não |
| `clearWheels.aquario-v2.massa` | 0.0033 | kg | 3.3 g | — | fandom: Energy Ring - Aquario: https://beyblade.fandom.com/wiki/Energy_Ring_-_Aquario | `data/parts/clear-wheels/aquario-v2.ts` | não |
| `clearWheels.aquario.massa` | 0.0033 | kg | 3.3 g | — | fandom: Energy Ring - Aquario: https://beyblade.fandom.com/wiki/Energy_Ring_-_Aquario | `data/parts/clear-wheels/aquario.ts` | não |
| `clearWheels.aries.massa` | 0.0027 | kg | 2.7 g | — | fandom: Energy Ring - Aries: https://beyblade.fandom.com/wiki/Energy_Ring_-_Aries | `data/parts/clear-wheels/aries.ts` | não |
| `clearWheels.beelzeb.massa` | 0.003 | kg | 3 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Beelzeb | `data/parts/clear-wheels/beelzeb.ts` | não |
| `clearWheels.befall.massa` | 0.0029 | kg | 2.9 g | — | fandom: Energy Ring - Befall: https://beyblade.fandom.com/wiki/Energy_Ring_-_Befall | `data/parts/clear-wheels/befall.ts` | não |
| `clearWheels.blaze.massa` | 0.003 | kg | 3 g | — | fandom: Energy Ring - Blaze: https://beyblade.fandom.com/wiki/Energy_Ring_-_Blaze | `data/parts/clear-wheels/blaze.ts` | não |
| `clearWheels.bull.massa` | 0.0033 | kg | 3.3 g | — | fandom: Energy Ring - Bull: https://beyblade.fandom.com/wiki/Energy_Ring_-_Bull | `data/parts/clear-wheels/bull.ts` | não |
| `clearWheels.byxis.massa` | 0.0026 | kg | 2.6 g | — | fandom: Energy Ring - Byxis: https://beyblade.fandom.com/wiki/Energy_Ring_-_Byxis | `data/parts/clear-wheels/byxis.ts` | não |
| `clearWheels.capricorn.massa` | 0.003 | kg | 3 g | — | fandom: Energy Ring - Capricorn: https://beyblade.fandom.com/wiki/Energy_Ring_-_Capricorn | `data/parts/clear-wheels/capricorn.ts` | não |
| `clearWheels.cetus.massa` | 0.0025 | kg | 2.5 g | — | fandom: Energy Ring - Cetus: https://beyblade.fandom.com/wiki/Energy_Ring_-_Cetus | `data/parts/clear-wheels/cetus.ts` | não |
| `clearWheels.crown.massa` | 0.0031 | kg | 3.1 g | — | fandom: Energy Ring - Crown: https://beyblade.fandom.com/wiki/Energy_Ring_-_Crown | `data/parts/clear-wheels/crown.ts` | não |
| `clearWheels.cygnus.massa` | 0.0033 | kg | 3.3 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Cygnus | `data/parts/clear-wheels/cygnus.ts` | não |
| `clearWheels.destroyer.massa` | 0.0027 | kg | 2.7 g | — | fandom: Energy Ring - Destroyer: https://beyblade.fandom.com/wiki/Energy_Ring_-_Destroyer | `data/parts/clear-wheels/destroyer.ts` | não |
| `clearWheels.destructor-dump.massa` | 0.0058 | kg | 5.8 g | — | fandom: Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor | `data/parts/clear-wheels/destructor-dump.ts` | não |
| `clearWheels.destructor-mobile.massa` | 0.0058 | kg | 5.8 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor | `data/parts/clear-wheels/destructor-mobile.ts` | não |
| `clearWheels.dragonis.massa` | 0.0029 | kg | 2.9 g | — | fandom: https://beyblade.fandom.com/wiki/Omega_Dragonis_85XF | `data/parts/clear-wheels/dragonis.ts` | não |
| `clearWheels.eagle.massa` | 0.0029 | kg | 2.9 g | — | fandom: Energy Ring - Eagle: https://beyblade.fandom.com/wiki/Energy_Ring_-_Eagle | `data/parts/clear-wheels/eagle.ts` | não |
| `clearWheels.fireblaze.massa` | 0.0029 | kg | 2.9 g | — | fandom: Energy Ring - Fireblaze: https://beyblade.fandom.com/wiki/Energy_Ring_-_Fireblaze | `data/parts/clear-wheels/fireblaze.ts` | não |
| `clearWheels.fox.massa` | 0.0031 | kg | 3.1 g | — | fandom: Energy Ring - Fox: https://beyblade.fandom.com/wiki/Energy_Ring_-_Fox | `data/parts/clear-wheels/fox.ts` | não |
| `clearWheels.gasher.massa` | 0.0031 | kg | 3.1 g | — | fandom: Energy Ring Gasher: https://beyblade.fandom.com/wiki/Energy_Ring_-_Cancer | `data/parts/clear-wheels/gasher.ts` | não |
| `clearWheels.gemios.massa` | 0.0023 | kg | 2.3 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Gemios | `data/parts/clear-wheels/gemios.ts` | não |
| `clearWheels.gil.massa` | 0.0027 | kg | 2.7 g | — | fandom: Energy Ring - Gil: https://beyblade.fandom.com/wiki/Energy_Ring_-_Gil | `data/parts/clear-wheels/gil.ts` | não |
| `clearWheels.hades.massa` | 0.0032 | kg | 3.2 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Hades | `data/parts/clear-wheels/hades.ts` | não |
| `clearWheels.herculeo.massa` | 0.0028 | kg | 2.8 g | — | fandom: Energy Ring - Herculeo: https://beyblade.fandom.com/wiki/Energy_Ring_-_Herculeo | `data/parts/clear-wheels/herculeo.ts` | não |
| `clearWheels.horuseus.massa` | 0.003 | kg | 3 g | — | fandom: Energy Ring - Horuseus: https://beyblade.fandom.com/wiki/Energy_Ring_-_Horuseus | `data/parts/clear-wheels/horuseus.ts` | não |
| `clearWheels.ionis.massa` | 0.0028 | kg | 2.8 g | — | fandom: Energy Ring - Ionis: https://beyblade.fandom.com/wiki/Energy_Ring_-_Ionis | `data/parts/clear-wheels/ionis.ts` | não |
| `clearWheels.jupiter-mobile.massa` | 0.0031 | kg | 3.1 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Jupiter | `data/parts/clear-wheels/jupiter-mobile.ts` | não |
| `clearWheels.jupiter.massa` | 0.0031 | kg | 3.1 g | — | fandom: Energy Ring Jupiter: https://beyblade.fandom.com/wiki/Energy_Ring_-_Jupiter | `data/parts/clear-wheels/jupiter.ts` | não |
| `clearWheels.kerbecs.massa` | 0.0035 | kg | 3.5 g | — | fandom: Energy Ring - Kerbecs: https://beyblade.fandom.com/wiki/Energy_Ring_-_Kerbecs | `data/parts/clear-wheels/kerbecs.ts` | não |
| `clearWheels.kronos.massa` | 0.0026 | kg | 2.6 g | — | fandom: Energy Ring - Kronos: https://beyblade.fandom.com/wiki/Energy_Ring_-_Kronos | `data/parts/clear-wheels/kronos.ts` | não |
| `clearWheels.l-drago-assault.massa` | 0.0048 | kg | 4.8 g | — | fandom: Energy Ring - L-Drago Assault: https://beyblade.fandom.com/wiki/Energy_Ring_-_L-Drago_Assault | `data/parts/clear-wheels/l-drago-assault.ts` | não |
| `clearWheels.l-drago-destroy.massa` | 0.0058 | kg | 5.8 g | — | fandom: Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor | `data/parts/clear-wheels/l-drago-destroy.ts` | não |
| `clearWheels.l-drago-i.massa` | 0.0039 | kg | 3.9 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_L-Drago_I | `data/parts/clear-wheels/l-drago-i.ts` | não |
| `clearWheels.l-drago-ii.massa` | 0.006 | kg | 6 g | — | fandom: Energy Ring - L-Drago II: https://beyblade.fandom.com/wiki/Energy_Ring_-_L-Drago_II | `data/parts/clear-wheels/l-drago-ii.ts` | não |
| `clearWheels.lacerta.massa` | 0.0029 | kg | 2.9 g | — | fandom: Energy Ring - Lacerta: https://beyblade.fandom.com/wiki/Energy_Ring_-_Lacerta | `data/parts/clear-wheels/lacerta.ts` | não |
| `clearWheels.leone-ii.massa` | 0.003 | kg | 3 g | — | fandom: Energy Ring - Leone II: https://beyblade.fandom.com/wiki/Energy_Ring_-_Leone_II | `data/parts/clear-wheels/leone-ii.ts` | não |
| `clearWheels.leone.massa` | 0.003 | kg | 3 g | — | fandom: Energy Ring - Leone I: https://beyblade.fandom.com/wiki/Energy_Ring_-_Leone_I | `data/parts/clear-wheels/leone.ts` | não |
| `clearWheels.libra.massa` | 0.003 | kg | 3 g | — | fandom: Energy Ring - Libra: https://beyblade.fandom.com/wiki/Energy_Ring_-_Libra | `data/parts/clear-wheels/libra.ts` | não |
| `clearWheels.lynx.massa` | 0.003 | kg | 3 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Lynx | `data/parts/clear-wheels/lynx.ts` | não |
| `clearWheels.lyre.massa` | 0.0026 | kg | 2.6 g | — | fandom: Energy Ring - Lyre: https://beyblade.fandom.com/wiki/Energy_Ring_-_Lyre | `data/parts/clear-wheels/lyre.ts` | não |
| `clearWheels.mac-ds.massa` | 0.01079 | kg | 10.79 g | — | medicao: volume da malha (pipeline:geometria) × plástico 1,1 g/cm³ (PC/ABS 1,05–1,2) | `data/parts/clear-wheels/mac-ds.ts` | não |
| `clearWheels.nemesis-x.massa` | 0.0033 | kg | 3.3 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Proto | `data/parts/clear-wheels/nemesis-x.ts` | não |
| `clearWheels.nemesis.massa` | 0.00323 | kg | 3.23 g | — | beywiki: Diablo Nemesis X:D: http://wiki.worldbeyblade.org/index.php?title=Diablo_Nemesis_X:D | `data/parts/clear-wheels/nemesis.ts` | não |
| `clearWheels.orion.massa` | 0.003 | kg | 3 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Orion | `data/parts/clear-wheels/orion.ts` | não |
| `clearWheels.orso.massa` | 0.0031 | kg | 3.1 g | — | fandom: Energy Ring - Orso: https://beyblade.fandom.com/wiki/Energy_Ring_-_Orso | `data/parts/clear-wheels/orso.ts` | não |
| `clearWheels.pegasus-i.massa` | 0.0029 | kg | 2.9 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Pegasus_I | `data/parts/clear-wheels/pegasus-i.ts` | não |
| `clearWheels.pegasus-ii.massa` | 0.0031 | kg | 3.1 g | — | fandom: Energy Ring - Pegasus II: https://beyblade.fandom.com/wiki/Energy_Ring_-_Pegasus_II | `data/parts/clear-wheels/pegasus-ii.ts` | não |
| `clearWheels.pegasus-iii.massa` | 0.0032 | kg | 3.2 g | — | fandom: Energy Ring - Pegasus III: https://beyblade.fandom.com/wiki/Energy_Ring_-_Pegasus_III | `data/parts/clear-wheels/pegasus-iii.ts` | não |
| `clearWheels.pegasus.massa` | 0.0029 | kg | 2.9 g | — | fandom: Energy Ring - Pegasus I: https://beyblade.fandom.com/wiki/Energy_Ring_-_Pegasus_I | `data/parts/clear-wheels/pegasus.ts` | não |
| `clearWheels.pisces.massa` | 0.0027 | kg | 2.7 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Pisces | `data/parts/clear-wheels/pisces.ts` | não |
| `clearWheels.quetzalcoatl.massa` | 0.0026 | kg | 2.6 g | — | fandom: https://beyblade.fandom.com/wiki/Death_Quetzalcoatl_125RDF | `data/parts/clear-wheels/quetzalcoatl.ts` | não |
| `clearWheels.rex.massa` | 0.00273 | kg | 2.73 g | — | fandom: Energy Ring - Rex: https://beyblade.fandom.com/wiki/Energy_Ring_-_Rex | `data/parts/clear-wheels/rex.ts` | não |
| `clearWheels.sagittario-ii.massa` | 0.0033 | kg | 3.3 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Sagittario_II | `data/parts/clear-wheels/sagittario-ii.ts` | não |
| `clearWheels.sagittario.massa` | 0.0028 | kg | 2.8 g | — | fandom: Energy Ring - Sagittario I: https://beyblade.fandom.com/wiki/Energy_Ring_-_Sagittario_I | `data/parts/clear-wheels/sagittario.ts` | não |
| `clearWheels.samurai.massa` | 0.0054 | kg | 5.4 g | — | fandom: Element Wheel Samurai (Crystal Up Mode): https://beyblade.fandom.com/wiki/Element_Wheel_-_Samurai | `data/parts/clear-wheels/samurai.ts` | não |
| `clearWheels.scorpio.massa` | 0.0025 | kg | 2.5 g | — | fandom: Energy Ring - Scorpio: https://beyblade.fandom.com/wiki/Energy_Ring_-_Scorpio | `data/parts/clear-wheels/scorpio.ts` | não |
| `clearWheels.serpent.massa` | 0.0029 | kg | 2.9 g | — | fandom: Energy Ring - Serpent: https://beyblade.fandom.com/wiki/Energy_Ring_-_Serpent | `data/parts/clear-wheels/serpent.ts` | não |
| `clearWheels.striker-ii.massa` | 0.0033 | kg | 3.3 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Striker_II | `data/parts/clear-wheels/striker-ii.ts` | não |
| `clearWheels.striker-mobile.massa` | 0.0033 | kg | 3.3 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Striker_II | `data/parts/clear-wheels/striker-mobile.ts` | não |
| `clearWheels.susanow.massa` | 0.0033 | kg | 3.3 g | — | fandom: Energy Ring Susanow: https://beyblade.fandom.com/wiki/Energy_Ring_-_Susanow | `data/parts/clear-wheels/susanow.ts` | não |
| `clearWheels.tempo.massa` | 0.0027 | kg | 2.7 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Tempo | `data/parts/clear-wheels/tempo.ts` | não |
| `clearWheels.unicorno.massa` | 0.0027 | kg | 2.7 g | — | fandom: Energy Ring - Striker I: https://beyblade.fandom.com/wiki/Energy_Ring_-_Striker_I | `data/parts/clear-wheels/unicorno.ts` | não |
| `clearWheels.uranus.massa` | 0.0024 | kg | 2.4 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Uranus | `data/parts/clear-wheels/uranus.ts` | não |
| `clearWheels.variares-pc.massa` | 0.0039 | kg | 3.9 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Variares | `data/parts/clear-wheels/variares-pc.ts` | não |
| `clearWheels.virgo.massa` | 0.0028 | kg | 2.8 g | — | fandom: Energy Ring Virgo: https://beyblade.fandom.com/wiki/Energy_Ring_-_Virgo | `data/parts/clear-wheels/virgo.ts` | não |
| `clearWheels.wolf.massa` | 0.0031 | kg | 3.1 g | — | fandom: Energy Ring - Wolf: https://beyblade.fandom.com/wiki/Energy_Ring_-_Wolf | `data/parts/clear-wheels/wolf.ts` | não |
| `clearWheels.zurafa.massa` | 0.0029 | kg | 2.9 g | — | fandom: Energy Ring - Zurafa: https://beyblade.fandom.com/wiki/Energy_Ring_-_Zurafa | `data/parts/clear-wheels/zurafa.ts` | não |
| `counter-leone-145d.alturaDaRoda` | 0.014735 | m | 14.735 mm [14.44–15.03] | [0.01444, 0.01503] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/counter-leone-145d.ts` | sim |
| `counter-leone-d125b.alturaDaRoda` | 0.012485 | m | 12.485 mm [12.19–12.78] | [0.01219, 0.01278] | estimativa: encaixe ponta × track dos beys do dump | `data/beys/counter-leone-d125b.ts` | sim |
| `counter-scorpio-145d.alturaDaRoda` | 0.014735 | m | 14.735 mm [14.44–15.03] | [0.01444, 0.01503] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/counter-scorpio-145d.ts` | sim |
| `counter-tempo-130rs.alturaDaRoda` | 0.01599 | m | 15.99 mm [15.69–16.29] | [0.01569, 0.01629] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/counter-tempo-130rs.ts` | sim |
| `cyber-aquario-105rf.alturaDaRoda` | 0.016845 | m | 16.845 mm [16.55–17.14] | [0.01655, 0.01714] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/cyber-aquario-105rf.ts` | sim |
| `cyber-pegasus-100hf.alturaDaRoda` | 0.014195 | m | 14.195 mm [13.9–14.49] | [0.0139, 0.01449] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/cyber-pegasus-100hf.ts` | sim |
| `cyber-pegasus-105f.alturaDaRoda` | 0.014835 | m | 14.835 mm [14.54–15.13] | [0.01454, 0.01513] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/cyber-pegasus-105f.ts` | sim |
| `cyclone-aquario-90rf.alturaDaRoda` | 0.013165 | m | 13.165 mm [12.87–13.46] | [0.01287, 0.01346] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/cyclone-aquario-90rf.ts` | sim |
| `cyclone-herculeo-105f.alturaDaRoda` | 0.012655 | m | 12.655 mm [12.36–12.95] | [0.01236, 0.01295] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/cyclone-herculeo-105f.ts` | sim |
| `dark-bull-h145sd.alturaDaRoda` | 0.01475 | m | 14.75 mm [14.45–15.05] | [0.01445, 0.01505] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/dark-bull-h145sd.ts` | sim |
| `dark-capricorne-105rf.alturaDaRoda` | 0.012705 | m | 12.705 mm [12.41–13] | [0.01241, 0.013] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/dark-capricorne-105rf.ts` | sim |
| `dark-leone-c145b.alturaDaRoda` | 0.014765 | m | 14.765 mm [14.47–15.06] | [0.01447, 0.01506] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/dark-leone-c145b.ts` | sim |
| `dark-sagittario-wd145sd.alturaDaRoda` | 0.014665 | m | 14.665 mm [14.37–14.96] | [0.01437, 0.01496] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/dark-sagittario-wd145sd.ts` | sim |
| `dark-wolf-df145fs.alturaDaRoda` | 0.01471 | m | 14.71 mm [14.41–15.01] | [0.01441, 0.01501] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/dark-wolf-df145fs.ts` | sim |
| `death-quetzalcoatl-125rdf.alturaDaRoda` | 0.013111 | m | 13.111 mm [12.991–13.231] | [0.012991, 0.013231] | stl: montagem do STL do dono (acervo/modelagem/death-quetzalcoatl-125rdf/ficha.json, hR_mm) | `data/beys/death-quetzalcoatl-125rdf.ts` | sim |
| `death-quetzalcoatl-125rdf.faceSobARoda` | -0.001089 | m | -1.089 mm | — | stl: montagem do STL do dono (acervo/modelagem/death-quetzalcoatl-125rdf), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/death-quetzalcoatl-125rdf.ts` | não |
| `diablo-nemesis-x-d.alturaDaRoda` | 0.012715 | m | 12.715 mm [12.595–12.835] | [0.012595, 0.012835] | estimativa: montagem do STL do dono (acervo/modelagem/diablo-stl/diablo-nemesis-x-d.glb) | `data/beys/diablo-nemesis-x-d.ts` | sim |
| `diablo-nemesis-x-d.modos.ub.frameLivre` | 0.3 | – | — | [0.1, 0.5] | design: frame que gira solto (Beywiki: "decreased attack power due to the free-spinning nature of the Metal Frame") | `data/beys/diablo-nemesis-x-d.ts` | sim |
| `divine-crown-tr145d.alturaDaRoda` | 0.01433 | m | 14.33 mm [13.33–15.33] | [0.01333, 0.01533] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/divine-crown-tr145d.ts` | sim |
| `divine-fox-90w2d.alturaDaRoda` | 0.009335 | m | 9.335 mm [8.4–10.27] | [0.0084, 0.01027] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/divine-fox-90w2d.ts` | sim |
| `duo-uranus-230wd.alturaDaRoda` | 0.022335 | m | 22.335 mm [22.215–22.455] | [0.022215, 0.022455] | stl: montagem do STL do dono (acervo/modelagem/duo-uranus-230wd/ficha.json, hR_mm) | `data/beys/duo-uranus-230wd.ts` | sim |
| `earth-cancer-df145es.alturaDaRoda` | 0.017215 | m | 17.215 mm [16.92–17.51] | [0.01692, 0.01751] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/earth-cancer-df145es.ts` | sim |
| `earth-eagle-145wd-v2.alturaDaRoda` | 0.01519 | m | 15.19 mm [14.89–15.49] | [0.01489, 0.01549] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/earth-eagle-145wd-v2.ts` | sim |
| `earth-eagle-145wd.alturaDaRoda` | 0.01519 | m | 15.19 mm [14.89–15.49] | [0.01489, 0.01549] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/earth-eagle-145wd.ts` | sim |
| `earth-virgo-t125es.alturaDaRoda` | 0.015105 | m | 15.105 mm [14.81–15.4] | [0.01481, 0.0154] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/earth-virgo-t125es.ts` | sim |
| `earth-wolf-105wd.alturaDaRoda` | 0.011255 | m | 11.255 mm [10.96–11.55] | [0.01096, 0.01155] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/earth-wolf-105wd.ts` | sim |
| `evil-befall-uw145ewd.alturaDaRoda` | 0.014358 | m | 14.358 mm [14.238–14.478] | [0.014238, 0.014478] | stl: montagem do STL do dono (acervo/modelagem/evil-befall-uw145ewd/montagem.json) | `data/beys/evil-befall-uw145ewd.ts` | sim |
| `evil-kerbecs-230xf.alturaDaRoda` | 0.022441 | m | 22.441 mm [20.041–24.841] | [0.020041, 0.024841] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/evil-kerbecs-230xf.ts` | sim |
| `faces.anubius.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Mercury_Anubis_85XF | `data/parts/faces/anubius.ts` | não |
| `faces.aquario-v2.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Aquario: https://beyblade.fandom.com/wiki/Face_Bolt_-_Aquario | `data/parts/faces/aquario-v2.ts` | não |
| `faces.aquario.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Aquario: https://beyblade.fandom.com/wiki/Face_Bolt_-_Aquario | `data/parts/faces/aquario.ts` | não |
| `faces.aries.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Aries: https://beyblade.fandom.com/wiki/Face_Bolt_-_Aries | `data/parts/faces/aries.ts` | não |
| `faces.beelzeb.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_Beelzeb | `data/parts/faces/beelzeb.ts` | não |
| `faces.befall.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Befall: https://beyblade.fandom.com/wiki/Face_Bolt_-_Befall | `data/parts/faces/befall.ts` | não |
| `faces.blaze.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Blaze: https://beyblade.fandom.com/wiki/Face_Bolt_-_Blaze | `data/parts/faces/blaze.ts` | não |
| `faces.bull.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Bull: https://beyblade.fandom.com/wiki/Face_Bolt_-_Bull | `data/parts/faces/bull.ts` | não |
| `faces.byakko.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Shogun_Face_Bolt_-_Byakko | `data/parts/faces/byakko.ts` | não |
| `faces.byxis.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Byxis: https://beyblade.fandom.com/wiki/Face_Bolt_-_Byxis | `data/parts/faces/byxis.ts` | não |
| `faces.cancer-ds.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_Gasher | `data/parts/faces/cancer-ds.ts` | não |
| `faces.capricorn-v2.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Capricorn: https://beyblade.fandom.com/wiki/Face_Bolt_-_Capricorn | `data/parts/faces/capricorn-v2.ts` | não |
| `faces.capricorn.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Capricorn: https://beyblade.fandom.com/wiki/Face_Bolt_-_Capricorn | `data/parts/faces/capricorn.ts` | não |
| `faces.cetus.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Cetus: https://beyblade.fandom.com/wiki/Face_Bolt_-_Cetus | `data/parts/faces/cetus.ts` | não |
| `faces.crown.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Crown: https://beyblade.fandom.com/wiki/Face_Bolt_-_Crown | `data/parts/faces/crown.ts` | não |
| `faces.cygnus.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_Cygnus | `data/parts/faces/cygnus.ts` | não |
| `faces.destroyer-v2.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Destroyer: https://beyblade.fandom.com/wiki/Face_Bolt_-_Destroyer | `data/parts/faces/destroyer-v2.ts` | não |
| `faces.destroyer.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Destroyer: https://beyblade.fandom.com/wiki/Face_Bolt_-_Destroyer | `data/parts/faces/destroyer.ts` | não |
| `faces.dragonis.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Omega_Dragonis_85XF | `data/parts/faces/dragonis.ts` | não |
| `faces.eagle.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolts com peso publicado: 1,0 g em todas (Pegasus I, L-Drago II, Leone I, Libra, Wolf, Sagittario I, Bull, Unicorno) | `data/parts/faces/eagle.ts` | não |
| `faces.fireblaze.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Fireblaze: https://beyblade.fandom.com/wiki/Face_Bolt_-_Fireblaze | `data/parts/faces/fireblaze.ts` | não |
| `faces.fox.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Fox: https://beyblade.fandom.com/wiki/Face_Bolt_-_Fox | `data/parts/faces/fox.ts` | não |
| `faces.gasher.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt Gasher: https://beyblade.fandom.com/wiki/Face_Bolt_-_Cancer | `data/parts/faces/gasher.ts` | não |
| `faces.gil.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Gil: https://beyblade.fandom.com/wiki/Face_Bolt_-_Gil | `data/parts/faces/gil.ts` | não |
| `faces.hades.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_Hades | `data/parts/faces/hades.ts` | não |
| `faces.herculeo.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Herculeo: https://beyblade.fandom.com/wiki/Face_Bolt_-_Herculeo | `data/parts/faces/herculeo.ts` | não |
| `faces.horuseus-v2.massa` | 0.00111 | kg | 1.11 g | — | fandom: Face Bolt - Horuseus: https://beyblade.fandom.com/wiki/Face_Bolt_-_Horuseus | `data/parts/faces/horuseus-v2.ts` | não |
| `faces.horuseus.massa` | 0.00111 | kg | 1.11 g | — | fandom: Face Bolt - Horuseus: https://beyblade.fandom.com/wiki/Face_Bolt_-_Horuseus | `data/parts/faces/horuseus.ts` | não |
| `faces.ifrit.massa` | 0.0012 | kg | 1.2 g | — | fandom: Shogun Face Bolt Ifrit: https://beyblade.fandom.com/wiki/Shogun_Face_Bolt_-_Ifrit | `data/parts/faces/ifrit.ts` | não |
| `faces.ionis.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Ionis: https://beyblade.fandom.com/wiki/Face_Bolt_-_Ionis | `data/parts/faces/ionis.ts` | não |
| `faces.jupiter.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt Jupiter: https://beyblade.fandom.com/wiki/Face_Bolt_-_Jupiter | `data/parts/faces/jupiter.ts` | não |
| `faces.kerbecs-v2.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Kerbecs: https://beyblade.fandom.com/wiki/Face_Bolt_-_Kerbecs | `data/parts/faces/kerbecs-v2.ts` | não |
| `faces.kerbecs.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Kerbecs: https://beyblade.fandom.com/wiki/Face_Bolt_-_Kerbecs | `data/parts/faces/kerbecs.ts` | não |
| `faces.kronos.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Kronos: https://beyblade.fandom.com/wiki/Face_Bolt_-_Kronos | `data/parts/faces/kronos.ts` | não |
| `faces.l-drago-i.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_L-Drago_I | `data/parts/faces/l-drago-i.ts` | não |
| `faces.l-drago-iii.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - L-Drago III: https://beyblade.fandom.com/wiki/Face_Bolt_-_L-Drago_III | `data/parts/faces/l-drago-iii.ts` | não |
| `faces.l-drago-meteo-v2.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt L-Drago II: https://beyblade.fandom.com/wiki/Face_Bolt_-_L-Drago_II | `data/parts/faces/l-drago-meteo-v2.ts` | não |
| `faces.l-drago.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt L-Drago II: https://beyblade.fandom.com/wiki/Face_Bolt_-_L-Drago_II | `data/parts/faces/l-drago.ts` | não |
| `faces.lacerta.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Lacerta: https://beyblade.fandom.com/wiki/Face_Bolt_-_Lacerta | `data/parts/faces/lacerta.ts` | não |
| `faces.leone-ii.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Leone II: https://beyblade.fandom.com/wiki/Face_Bolt_-_Leone_II | `data/parts/faces/leone-ii.ts` | não |
| `faces.leone.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt Leone I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Leone_I | `data/parts/faces/leone.ts` | não |
| `faces.libra.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt Libra: https://beyblade.fandom.com/wiki/Face_Bolt_-_Libra | `data/parts/faces/libra.ts` | não |
| `faces.lynx.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_Lynx | `data/parts/faces/lynx.ts` | não |
| `faces.lyre.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Lyre: https://beyblade.fandom.com/wiki/Face_Bolt_-_Lyre | `data/parts/faces/lyre.ts` | não |
| `faces.mac-ds.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Big_Mac_320YEN | `data/parts/faces/mac-ds.ts` | não |
| `faces.nemesis-x.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_Nemesis_X | `data/parts/faces/nemesis-x.ts` | não |
| `faces.nemesis.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolts com peso publicado: 1,0 g em todas (Pegasus I, L-Drago II, Leone I, Libra, Wolf, Sagittario I, Bull, Unicorno) | `data/parts/faces/nemesis.ts` | não |
| `faces.orion.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_Orion | `data/parts/faces/orion.ts` | não |
| `faces.orso.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Orso: https://beyblade.fandom.com/wiki/Face_Bolt_-_Orso | `data/parts/faces/orso.ts` | não |
| `faces.pegasus-galaxy-v2.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt Pegasus I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Pegasus_I | `data/parts/faces/pegasus-galaxy-v2.ts` | não |
| `faces.pegasus-iii.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolts com peso publicado: 1,0 g em todas (Pegasus I, L-Drago II, Leone I, Libra, Wolf, Sagittario I, Bull, Unicorno) | `data/parts/faces/pegasus-iii.ts` | não |
| `faces.pegasus-v2.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_Pegasus | `data/parts/faces/pegasus-v2.ts` | não |
| `faces.pegasus.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt Pegasus I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Pegasus_I | `data/parts/faces/pegasus.ts` | não |
| `faces.quetzalcoatl.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Death_Quetzalcoatl_125RDF | `data/parts/faces/quetzalcoatl.ts` | não |
| `faces.rex.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Rex: https://beyblade.fandom.com/wiki/Face_Bolt_-_Rex | `data/parts/faces/rex.ts` | não |
| `faces.sagittario-ii.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_Sagittario_II | `data/parts/faces/sagittario-ii.ts` | não |
| `faces.sagittario.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Sagittario I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Sagittario_I | `data/parts/faces/sagittario.ts` | não |
| `faces.scorpio.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Scorpio: https://beyblade.fandom.com/wiki/Face_Bolt_-_Scorpio | `data/parts/faces/scorpio.ts` | não |
| `faces.serpent.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Serpent: https://beyblade.fandom.com/wiki/Face_Bolt_-_Serpent | `data/parts/faces/serpent.ts` | não |
| `faces.striker-ii.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_Striker_II | `data/parts/faces/striker-ii.ts` | não |
| `faces.susanow.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt Susanow: https://beyblade.fandom.com/wiki/Face_Bolt_-_Susanow | `data/parts/faces/susanow.ts` | não |
| `faces.tempo.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_Tempo | `data/parts/faces/tempo.ts` | não |
| `faces.unicorno-v2.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Striker I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Striker_I | `data/parts/faces/unicorno-v2.ts` | não |
| `faces.unicorno.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Striker I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Striker_I | `data/parts/faces/unicorno.ts` | não |
| `faces.uranus.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_Uranus | `data/parts/faces/uranus.ts` | não |
| `faces.variares.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Face_Bolt_-_Variares | `data/parts/faces/variares.ts` | não |
| `faces.virgo.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt Virgo: https://beyblade.fandom.com/wiki/Face_Bolt_-_Virgo | `data/parts/faces/virgo.ts` | não |
| `faces.wolf.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Wolf: https://beyblade.fandom.com/wiki/Face_Bolt_-_Wolf | `data/parts/faces/wolf.ts` | não |
| `faces.zurafa.massa` | 0.001 | kg | 1 g | — | fandom: Face Bolt - Zurafa: https://beyblade.fandom.com/wiki/Face_Bolt_-_Zurafa | `data/parts/faces/zurafa.ts` | não |
| `fang-leone-130w2d.alturaDaRoda` | 0.014007 | m | 14.007 mm [13.887–14.127] | [0.013887, 0.014127] | stl: montagem do STL do dono (acervo/modelagem/fang-leone-130w2d/montagem.json) | `data/beys/fang-leone-130w2d.ts` | sim |
| `fang-leone-w105r2f.alturaDaRoda` | 0.013202 | m | 13.202 mm [12.907–13.497] | [0.012907, 0.013497] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/fang-leone-w105r2f.ts` | sim |
| `flame-aquila-100es.alturaDaRoda` | 0.015545 | m | 15.545 mm [15.25–15.84] | [0.01525, 0.01584] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/flame-aquila-100es.ts` | sim |
| `flame-aries-h145fs.alturaDaRoda` | 0.019813 | m | 19.813 mm [19.518–20.108] | [0.019518, 0.020108] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/flame-aries-h145fs.ts` | sim |
| `flame-bull-100f.alturaDaRoda` | 0.012425 | m | 12.425 mm [12.13–12.72] | [0.01213, 0.01272] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/flame-bull-100f.ts` | sim |
| `flame-bull-105wb.alturaDaRoda` | 0.014155 | m | 14.155 mm [13.86–14.45] | [0.01386, 0.01445] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/flame-bull-105wb.ts` | sim |
| `flame-byxis-230wd-v2.alturaDaRoda` | 0.025452 | m | 25.452 mm [25.332–25.572] | [0.025332, 0.025572] | stl: montagem do STL do dono (acervo/modelagem/flame-byxis-230wd-v2/montagem.json) | `data/beys/flame-byxis-230wd-v2.ts` | sim |
| `flame-byxis-230wd.alturaDaRoda` | 0.025452 | m | 25.452 mm [25.332–25.572] | [0.025332, 0.025572] | stl: montagem do STL do dono (acervo/modelagem/flame-byxis-230wd/montagem.json) | `data/beys/flame-byxis-230wd.ts` | sim |
| `flame-cancer-d125rf.alturaDaRoda` | 0.01744 | m | 17.44 mm [17.145–17.735] | [0.017145, 0.017735] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/flame-cancer-d125rf.ts` | sim |
| `flame-capricorne-t125hf.alturaDaRoda` | 0.015865 | m | 15.865 mm [15.57–16.16] | [0.01557, 0.01616] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/flame-capricorne-t125hf.ts` | sim |
| `flame-libra-t125es.alturaDaRoda` | 0.018 | m | 18 mm | — | stl: Flame_Libra.STL | `data/beys/flame-libra-t125es.ts` | não |
| `flame-sagittario-c145s-v2.alturaDaRoda` | 0.01813 | m | 18.13 mm [17.83–18.43] | [0.01783, 0.01843] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/flame-sagittario-c145s-v2.ts` | sim |
| `flame-sagittario-c145s.alturaDaRoda` | 0.01813 | m | 18.13 mm [17.83–18.43] | [0.01783, 0.01843] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/flame-sagittario-c145s.ts` | sim |
| `flame-serpent-sw145f.alturaDaRoda` | 0.017279 | m | 17.279 mm [16.984–17.574] | [0.016984, 0.017574] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/flame-serpent-sw145f.ts` | sim |
| `flame-wolf-h145s.alturaDaRoda` | 0.018025 | m | 18.025 mm [17.73–18.32] | [0.01773, 0.01832] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/flame-wolf-h145s.ts` | sim |
| `flash-sagittario-230wd.alturaDaRoda` | 0.024661 | m | 24.661 mm [24.541–24.781] | [0.024541, 0.024781] | stl: montagem do STL do dono (acervo/modelagem/flash-sagittario-230wd/medidas-montagem.json) | `data/beys/flash-sagittario-230wd.ts` | sim |
| `flash-sagittario-230wd.clearWheelSobARoda` | -0.00258 | m | -2.58 mm | — | stl: montagem do STL do dono (acervo/modelagem/flash-sagittario-230wd), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/flash-sagittario-230wd.ts` | não |
| `flash-sagittario-230wd.faceSobARoda` | 0.001407 | m | 1.407 mm | — | stl: montagem do STL do dono (acervo/modelagem/flash-sagittario-230wd), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/flash-sagittario-230wd.ts` | não |
| `flash-sagittario-230wd.trackSobARoda` | 0.01911 | m | 19.11 mm | — | stl: montagem do STL do dono (acervo/modelagem/flash-sagittario-230wd), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/flash-sagittario-230wd.ts` | não |
| `forbidden-ionis-130d.alturaDaRoda` | 0.015035 | m | 15.035 mm [14–16.07] | [0.014, 0.01607] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/forbidden-ionis-130d.ts` | sim |
| `forbidden-ionis-ed145fb.alturaDaRoda` | 0.016705 | m | 16.705 mm [16.3–17.11] | [0.0163, 0.01711] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/forbidden-ionis-ed145fb.ts` | sim |
| `fusion-hades-ad145swd.alturaDaRoda` | 0.01449 | m | 14.49 mm [14.37–14.61] | [0.01437, 0.01461] | stl: montagem do STL do dono (acervo/modelagem/fusion-hades-ad145swd/ficha.json, hR_mm) | `data/beys/fusion-hades-ad145swd.ts` | sim |
| `fusion-hades-ad145swd.clearWheelSobARoda` | -0.003985 | m | -3.985 mm | — | stl: montagem do STL do dono (acervo/modelagem/fusion-hades-ad145swd), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/fusion-hades-ad145swd.ts` | não |
| `fusion-hades-ad145swd.faceSobARoda` | -0.000188 | m | -0.188 mm | — | stl: montagem do STL do dono (acervo/modelagem/fusion-hades-ad145swd), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/fusion-hades-ad145swd.ts` | não |
| `fusion-hades-ad145swd.trackSobARoda` | 0.009183 | m | 9.183 mm | — | stl: montagem do STL do dono (acervo/modelagem/fusion-hades-ad145swd), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/fusion-hades-ad145swd.ts` | não |
| `galaxy-cancer-d125hf.alturaDaRoda` | 0.011726 | m | 11.726 mm [11.431–12.021] | [0.011431, 0.012021] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/galaxy-cancer-d125hf.ts` | sim |
| `galaxy-pegasus-w105r2f-v2.alturaDaRoda` | 0.013072 | m | 13.072 mm [12.952–13.192] | [0.012952, 0.013192] | stl: montagem do STL do dono (acervo/modelagem/galaxy-pegasus-w105r2f-v2/medidas-montagem.json) | `data/beys/galaxy-pegasus-w105r2f-v2.ts` | sim |
| `galaxy-pegasus-w105r2f.alturaDaRoda` | 0.012515 | m | 12.515 mm [12.22–12.81] | [0.01222, 0.01281] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/galaxy-pegasus-w105r2f.ts` | sim |
| `galaxy-sagittario-145cs.alturaDaRoda` | 0.01698 | m | 16.98 mm [16.685–17.275] | [0.016685, 0.017275] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/galaxy-sagittario-145cs.ts` | sim |
| `grand-capricorn-145d.alturaDaRoda` | 0.015995 | m | 15.995 mm [15.7–16.29] | [0.0157, 0.01629] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/grand-capricorn-145d.ts` | sim |
| `grand-cetus-t125rs.alturaDaRoda` | 0.015675 | m | 15.675 mm [15.38–15.97] | [0.01538, 0.01597] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/grand-cetus-t125rs.ts` | sim |
| `grand-cetus-wd145rs.alturaDaRoda` | 0.017954 | m | 17.954 mm [17.834–18.074] | [0.017834, 0.018074] | stl: montagem do STL do dono (acervo/modelagem/grand-cetus-wd145rs/montagem.json) | `data/beys/grand-cetus-wd145rs.ts` | sim |
| `gravity-destroyer-ad145wd-v2.alturaDaRoda` | 0.013813 | m | 13.813 mm [13.693–13.933] | [0.013693, 0.013933] | stl: montagem do STL do dono (acervo/modelagem/gravity-destroyer-ad145wd-v2/medidas-montagem.json) | `data/beys/gravity-destroyer-ad145wd-v2.ts` | sim |
| `gravity-destroyer-ad145wd-v2.modos.direita-defense.giroDaClear` | 3.14159 | rad | 180 ° | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Gravity | `data/beys/gravity-destroyer-ad145wd-v2.ts` | não |
| `gravity-destroyer-ad145wd-v2.modos.esquerda-defense.giroDaClear` | 3.14159 | rad | 180 ° | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Gravity | `data/beys/gravity-destroyer-ad145wd-v2.ts` | não |
| `gravity-destroyer-ad145wd.alturaDaRoda` | 0.013215 | m | 13.215 mm [12.92–13.51] | [0.01292, 0.01351] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/gravity-destroyer-ad145wd.ts` | sim |
| `gravity-destroyer-ad145wd.modos.direita-defense.giroDaClear` | 3.14159 | rad | 180 ° | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Gravity | `data/beys/gravity-destroyer-ad145wd.ts` | não |
| `gravity-destroyer-ad145wd.modos.esquerda-defense.giroDaClear` | 3.14159 | rad | 180 ° | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Gravity | `data/beys/gravity-destroyer-ad145wd.ts` | não |
| `hades-gil-100r2f.alturaDaRoda` | 0.014615 | m | 14.615 mm [14.32–14.91] | [0.01432, 0.01491] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/hades-gil-100r2f.ts` | sim |
| `hades-kerbecs-bd145ds-v2.alturaDaRoda` | 0.016415 | m | 16.415 mm [16.12–16.71] | [0.01612, 0.01671] | estimativa: encaixe ponta × track dos beys com STL, com o BD145 na altura publicada | `data/beys/hades-kerbecs-bd145ds-v2.ts` | sim |
| `hades-kerbecs-bd145ds.alturaDaRoda` | 0.016415 | m | 16.415 mm [16.12–16.71] | [0.01612, 0.01671] | estimativa: encaixe ponta × track dos beys com STL, com o BD145 na altura publicada | `data/beys/hades-kerbecs-bd145ds.ts` | sim |
| `hell-beelzeb-125xf.alturaDaRoda` | 0.01243 | m | 12.43 mm [11.93–12.93] | [0.01193, 0.01293] | estimativa: hR pela folga ponta × track corrigido pelos beys do dono que dividem o track 125 e a ponta XF | `data/beys/hell-beelzeb-125xf.ts` | sim |
| `hell-crown-130fb.alturaDaRoda` | 0.015528 | m | 15.528 mm [15.233–15.823] | [0.015233, 0.015823] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/hell-crown-130fb.ts` | sim |
| `hell-herculeo-100xf.alturaDaRoda` | 0.010896 | m | 10.896 mm [10.601–11.191] | [0.010601, 0.011191] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/hell-herculeo-100xf.ts` | sim |
| `hell-horuseus-85rs.alturaDaRoda` | 0.012052 | m | 12.052 mm [11.757–12.347] | [0.011757, 0.012347] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/hell-horuseus-85rs.ts` | sim |
| `hell-kerbecs-bd145ewd.alturaDaRoda` | 0.01644 | m | 16.44 mm [16.145–16.735] | [0.016145, 0.016735] | estimativa: encaixe ponta × track, com o BD145 na altura publicada | `data/beys/hell-kerbecs-bd145ewd.ts` | sim |
| `killer-escolpio-100d.alturaDaRoda` | 0.011632 | m | 11.632 mm [11.337–11.927] | [0.011337, 0.011927] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/killer-escolpio-100d.ts` | sim |
| `kreis-cygnus-145wd.alturaDaRoda` | 0.016691 | m | 16.691 mm [16.571–16.811] | [0.016571, 0.016811] | stl: montagem do STL do dono (acervo/modelagem/kreis-cygnus-145wd/medidas-montagem.json) | `data/beys/kreis-cygnus-145wd.ts` | sim |
| `kreis-cygnus-145wd.clearWheelSobARoda` | -0.003115 | m | -3.115 mm | — | stl: montagem do STL do dono (acervo/modelagem/kreis-cygnus-145wd), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/kreis-cygnus-145wd.ts` | não |
| `kreis-cygnus-145wd.faceSobARoda` | 0.000834 | m | 0.834 mm | — | stl: montagem do STL do dono (acervo/modelagem/kreis-cygnus-145wd), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/kreis-cygnus-145wd.ts` | não |
| `l-drago-destroy-f-s.alturaDaRoda` | 0.016482 | m | 16.482 mm [16.362–16.602] | [0.016362, 0.016602] | estimativa: montagem do STL do dono (acervo/modelagem/l-drago-destroy/materiais.json, fundo_no_bey) | `data/beys/l-drago-destroy-f-s.ts` | sim |
| `l-drago-destroy-f-s.clearWheelSobARoda` | 0.001823 | m | 1.823 mm | — | stl: montagem do STL do dono (acervo/modelagem/l-drago-destroy/materiais.json, fundo_no_bey) | `data/beys/l-drago-destroy-f-s.ts` | não |
| `l-drago-destroy-f-s.modos.absorcao.giroDaRoda` | 3.14159 | rad | 180 ° | — | fandom: Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor | `data/beys/l-drago-destroy-f-s.ts` | não |
| `lightning-l-drago-100hf.alturaDaRoda` | 0.01085 | m | 10.85 mm [10.73–10.97] | [0.01073, 0.01097] | stl: montagem do STL do dono (acervo/modelagem/lightning-l-drago-100hf/medidas-montagem.json) | `data/beys/lightning-l-drago-100hf.ts` | sim |
| `lightning-l-drago-100hf.modos.rapid-hit.giroDaRoda` | 3.14159 | rad | 180 ° | — | fandom: Fusion Wheel - Lightning: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Lightning | `data/beys/lightning-l-drago-100hf.ts` | não |
| `mercury-anubis-85xf.alturaDaRoda` | 0.010836 | m | 10.836 mm [10.716–10.956] | [0.010716, 0.010956] | stl: montagem do STL do dono (acervo/modelagem/mercury-anubis-85xf/ficha.json, hR_mm) | `data/beys/mercury-anubis-85xf.ts` | sim |
| `metalWheels.ancient-ds.massa` | 0.04555 | kg | 45.55 g | — | medicao: volume da malha (pipeline:geometria) × 6,35 g/cm³ (média das 8 rodas fundidas do DS com peso publicado: 4,98 a 8,56) | `data/parts/metal-wheels/ancient-ds.ts` | não |
| `metalWheels.aquario-ds.massa` | 0.0355 | kg | 35.5 g | — | fandom: https://beyblade.fandom.com/wiki/Wheel_-_Aquario | `data/parts/metal-wheels/aquario-ds.ts` | não |
| `metalWheels.bakushin.massa` | 0.0323 | kg | 32.3 g | — | fandom: Fusion Wheel Bakushin: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Bakushin | `data/parts/metal-wheels/bakushin.ts` | não |
| `metalWheels.beat.massa` | 0.0386 | kg | 38.6 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Beat | `data/parts/metal-wheels/beat.ts` | não |
| `metalWheels.big-ds.massa` | 0.07436 | kg | 74.36 g | — | medicao: volume da malha (pipeline:geometria) × 6,35 g/cm³ (média das 8 rodas fundidas do DS com peso publicado: 4,98 a 8,56) | `data/parts/metal-wheels/big-ds.ts` | não |
| `metalWheels.blitz.massa` | 0.0437 | kg | 43.7 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Blitz | `data/parts/metal-wheels/blitz.ts` | não |
| `metalWheels.bull-ds.massa` | 0.0355 | kg | 35.5 g | — | fandom: https://beyblade.fandom.com/wiki/Wheel_-_Bull | `data/parts/metal-wheels/bull-ds.ts` | não |
| `metalWheels.burn.massa` | 0.0315 | kg | 31.5 g | — | fandom: Fusion Wheel - Burn: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Burn | `data/parts/metal-wheels/burn.ts` | não |
| `metalWheels.byakko.massa` | 0.03043 | kg | 30.43 g | — | medicao: volume da malha (pipeline:geometria) × zamak 6,6 g/cm³ | `data/parts/metal-wheels/byakko.ts` | não |
| `metalWheels.clay.massa` | 0.006 | kg | 6 g | — | beywiki: http://wiki.worldbeyblade.org/index.php?title=Light_Wheel | `data/parts/metal-wheels/clay.ts` | não |
| `metalWheels.cosmic.massa` | 0.0418 | kg | 41.8 g | — | fandom: Fusion Wheel - Cosmic: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Cosmic | `data/parts/metal-wheels/cosmic.ts` | não |
| `metalWheels.counter.massa` | 0.0292 | kg | 29.2 g | — | fandom: Fusion Wheel Counter: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Counter | `data/parts/metal-wheels/counter.ts` | não |
| `metalWheels.cyber.massa` | 0.02946 | kg | 29.46 g | — | beywiki: http://wiki.worldbeyblade.org/index.php?title=Metal_Fight_Beyblade_-_Wheel_List | `data/parts/metal-wheels/cyber.ts` | não |
| `metalWheels.cyclone.massa` | 0.0326 | kg | 32.6 g | — | fandom: Fusion Wheel - Cyclone: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Cyclone | `data/parts/metal-wheels/cyclone.ts` | não |
| `metalWheels.dark.massa` | 0.0314 | kg | 31.4 g | — | fandom: Fusion Wheel - Dark: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Dark | `data/parts/metal-wheels/dark.ts` | não |
| `metalWheels.death.massa` | 0.0436 | kg | 43.6 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Death | `data/parts/metal-wheels/death.ts` | não |
| `metalWheels.diablo.massa` | 0.0514 | kg | 51.4 g | — | fandom: Fusion Wheel - Diablo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Diablo | `data/parts/metal-wheels/diablo.ts` | não |
| `metalWheels.disaster-ds.massa` | 0.04958 | kg | 49.58 g | — | medicao: volume da malha (pipeline:geometria) × 6,35 g/cm³ (média das 8 rodas fundidas do DS com peso publicado: 4,98 a 8,56) | `data/parts/metal-wheels/disaster-ds.ts` | não |
| `metalWheels.divine.massa` | 0.0305 | kg | 30.5 g | — | fandom: Fusion Wheel - Divine: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Divine | `data/parts/metal-wheels/divine.ts` | não |
| `metalWheels.duo.massa` | 0.0423 | kg | 42.3 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Duo | `data/parts/metal-wheels/duo.ts` | não |
| `metalWheels.earth.massa` | 0.0308 | kg | 30.8 g | — | fandom: Fusion Wheel - Earth: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Earth | `data/parts/metal-wheels/earth.ts` | não |
| `metalWheels.evil.massa` | 0.0312 | kg | 31.2 g | — | fandom: Fusion Wheel - Evil: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Evil | `data/parts/metal-wheels/evil.ts` | não |
| `metalWheels.fang.massa` | 0.0392 | kg | 39.2 g | — | fandom: Fusion Wheel - Fang: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Fang | `data/parts/metal-wheels/fang.ts` | não |
| `metalWheels.fenrir.massa` | 0.03159 | kg | 31.59 g | — | medicao: volume da malha (pipeline:geometria) × zamak 6,6 g/cm³ | `data/parts/metal-wheels/fenrir.ts` | não |
| `metalWheels.flame.massa` | 0.0325 | kg | 32.5 g | — | fandom: Fusion Wheel - Flame: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Flame | `data/parts/metal-wheels/flame.ts` | não |
| `metalWheels.flash.massa` | 0.0456 | kg | 45.6 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Flash | `data/parts/metal-wheels/flash.ts` | não |
| `metalWheels.forbidden.massa` | 0.0317 | kg | 31.7 g | — | fandom: Fusion Wheel - Forbidden: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Forbidden | `data/parts/metal-wheels/forbidden.ts` | não |
| `metalWheels.fusion.massa` | 0.0441 | kg | 44.1 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Fusion | `data/parts/metal-wheels/fusion.ts` | não |
| `metalWheels.galaxy.massa` | 0.0294 | kg | 29.4 g | — | fandom: Fusion Wheel - Galaxy: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Galaxy | `data/parts/metal-wheels/galaxy.ts` | não |
| `metalWheels.garudas.massa` | 0.02808 | kg | 28.08 g | — | medicao: volume da malha (pipeline:geometria) × zamak 6,6 g/cm³ | `data/parts/metal-wheels/garudas.ts` | não |
| `metalWheels.grand.massa` | 0.0293 | kg | 29.3 g | — | fandom: Fusion Wheel - Grand: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Grand | `data/parts/metal-wheels/grand.ts` | não |
| `metalWheels.gravity.massa` | 0.0338 | kg | 33.8 g | — | fandom: Fusion Wheel - Gravity: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Gravity | `data/parts/metal-wheels/gravity.ts` | não |
| `metalWheels.hades.massa` | 0.0396 | kg | 39.6 g | — | fandom: Fusion Wheel - Hades: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Hades | `data/parts/metal-wheels/hades.ts` | não |
| `metalWheels.ifrit.massa` | 0.0304 | kg | 30.4 g | — | fandom: Warrior Wheel Ifrit (Crystal Up Mode): https://beyblade.fandom.com/wiki/Warrior_Wheel_-_Ifrit | `data/parts/metal-wheels/ifrit.ts` | não |
| `metalWheels.jade.massa` | 0.0392 | kg | 39.2 g | — | fandom: Fusion Wheel Jade: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Jade | `data/parts/metal-wheels/jade.ts` | não |
| `metalWheels.khaosx.massa` | 0.0365 | kg | 36.5 g | — | stl: volume da malha (acervo/modelagem/fisica/thingiverse/mw-khaosx--metal.stl): 5,529 cm³ × 6,6 g/cm³ (zamak) | `data/parts/metal-wheels/khaosx.ts` | não |
| `metalWheels.kreis.massa` | 0.0429 | kg | 42.9 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Kreis | `data/parts/metal-wheels/kreis.ts` | não |
| `metalWheels.l-drago-destroy.massa` | 0.0379 | kg | 37.9 g | — | fandom: Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor | `data/parts/metal-wheels/l-drago-destroy.ts` | não |
| `metalWheels.l-drago-destructor-dump.massa` | 0.0379 | kg | 37.9 g | — | fandom: Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor | `data/parts/metal-wheels/l-drago-destructor-dump.ts` | não |
| `metalWheels.leone-ds.massa` | 0.0344 | kg | 34.4 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Rock (31,4 g) + https://beyblade.fandom.com/wiki/Energy_Ring_-_Leone_I (3,0 g), Fandom 06-10-2026 | `data/parts/metal-wheels/leone-ds.ts` | não |
| `metalWheels.lightning.massa` | 0.03 | kg | 30 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Lightning | `data/parts/metal-wheels/lightning.ts` | não |
| `metalWheels.mad.massa` | 0.006 | kg | 6 g | — | fandom: https://beyblade.fandom.com/wiki/Light_Wheel_-_Mad | `data/parts/metal-wheels/mad.ts` | não |
| `metalWheels.mercury.massa` | 0.029 | kg | 29 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Mercury | `data/parts/metal-wheels/mercury.ts` | não |
| `metalWheels.meteo.massa` | 0.0283 | kg | 28.3 g | — | fandom: Fusion Wheel - Meteo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo | `data/parts/metal-wheels/meteo.ts` | não |
| `metalWheels.nightmare.massa` | 0.03281 | kg | 32.81 g | — | fandom: Fusion Wheel - Nightmare: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Nightmare | `data/parts/metal-wheels/nightmare.ts` | não |
| `metalWheels.omega.massa` | 0.0378 | kg | 37.8 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Omega | `data/parts/metal-wheels/omega.ts` | não |
| `metalWheels.pegasus-ds.massa` | 0.0333 | kg | 33.3 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Storm (30,4 g) + https://beyblade.fandom.com/wiki/Energy_Ring_-_Pegasus_I (2,9 g), Fandom 06-10-2026 | `data/parts/metal-wheels/pegasus-ds.ts` | não |
| `metalWheels.phantom.massa` | 0.0428 | kg | 42.8 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Phantom | `data/parts/metal-wheels/phantom.ts` | não |
| `metalWheels.pisces-ds.massa` | 0.0354 | kg | 35.4 g | — | fandom: https://beyblade.fandom.com/wiki/Wheel_-_Pisces | `data/parts/metal-wheels/pisces-ds.ts` | não |
| `metalWheels.poison.massa` | 0.0298 | kg | 29.8 g | — | fandom: Fusion Wheel - Poison: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Poison | `data/parts/metal-wheels/poison.ts` | não |
| `metalWheels.proto.massa` | 0.0295 | kg | 29.5 g | — | fandom: https://beyblade.fandom.com/wiki/Energy_Ring_-_Nemesis_X | `data/parts/metal-wheels/proto.ts` | não |
| `metalWheels.quetzalcoatl-ds.massa` | 0.0345 | kg | 34.5 g | — | fandom: https://beyblade.fandom.com/wiki/Wheel_-_Quetzalcoatl | `data/parts/metal-wheels/quetzalcoatl-ds.ts` | não |
| `metalWheels.ray.massa` | 0.0294 | kg | 29.4 g | — | fandom: Fusion Wheel - Ray: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Ray | `data/parts/metal-wheels/ray.ts` | não |
| `metalWheels.rock.massa` | 0.0314 | kg | 31.4 g | — | fandom: Fusion Wheel - Rock: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Rock | `data/parts/metal-wheels/rock.ts` | não |
| `metalWheels.sagittario-ds.massa` | 0.0329 | kg | 32.9 g | — | fandom: https://beyblade.fandom.com/wiki/Wheel_-_Sagittario | `data/parts/metal-wheels/sagittario-ds.ts` | não |
| `metalWheels.scythe.massa` | 0.0402 | kg | 40.2 g | — | fandom: Fusion Wheel - Scythe: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Scythe | `data/parts/metal-wheels/scythe.ts` | não |
| `metalWheels.sol.massa` | 0.0336 | kg | 33.6 g | — | fandom: Fusion Wheel - Sol: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Sol | `data/parts/metal-wheels/sol.ts` | não |
| `metalWheels.spiral.massa` | 0.0342 | kg | 34.2 g | — | fandom: Fusion Wheel - Spiral: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Spiral | `data/parts/metal-wheels/spiral.ts` | não |
| `metalWheels.storm-aquario-v2.massa` | 0.0304 | kg | 30.4 g | — | fandom: Fusion Wheel - Storm: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Storm | `data/parts/metal-wheels/storm-aquario-v2.ts` | não |
| `metalWheels.storm.massa` | 0.0304 | kg | 30.4 g | — | fandom: Fusion Wheel - Storm: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Storm | `data/parts/metal-wheels/storm.ts` | não |
| `metalWheels.thermal.massa` | 0.0304 | kg | 30.4 g | — | fandom: Fusion Wheel - Thermal: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Thermal | `data/parts/metal-wheels/thermal.ts` | não |
| `metalWheels.twisted.massa` | 0.0476 | kg | 47.6 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Twisted | `data/parts/metal-wheels/twisted.ts` | não |
| `metalWheels.variares-frame.massa` | 0.0397 | kg | 39.7 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Variares | `data/parts/metal-wheels/variares-frame.ts` | não |
| `metalWheels.virgo-ds.massa` | 0.037 | kg | 37 g | — | fandom: https://beyblade.fandom.com/wiki/Wheel_-_Virgo | `data/parts/metal-wheels/virgo-ds.ts` | não |
| `metalWheels.vulcan.massa` | 0.0331 | kg | 33.1 g | — | fandom: Fusion Wheel - Vulcan: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Vulcan | `data/parts/metal-wheels/vulcan.ts` | não |
| `metalWheels.wing.massa` | 0.0451 | kg | 45.1 g | — | fandom: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Wing | `data/parts/metal-wheels/wing.ts` | não |
| `meteo-l-drago-lw105lf-v2.alturaDaRoda` | 0.011948 | m | 11.948 mm [11.828–12.068] | [0.011828, 0.012068] | stl: montagem do STL do dono (acervo/modelagem/meteo-l-drago-lw105lf-v2/medidas-montagem.json) | `data/beys/meteo-l-drago-lw105lf-v2.ts` | sim |
| `meteo-l-drago-lw105lf-v2.modos.assault.giroDaRoda` | 3.14159 | rad | 180 ° | — | fandom: Fusion Wheel - Meteo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo | `data/beys/meteo-l-drago-lw105lf-v2.ts` | não |
| `meteo-l-drago-lw105lf.alturaDaRoda` | 0.015 | m | 15 mm [14.5–15.5] | [0.0145, 0.0155] | estimativa: sem STL; igual ao Storm | `data/beys/meteo-l-drago-lw105lf.ts` | sim |
| `meteo-l-drago-lw105lf.modos.assault.giroDaRoda` | 3.14159 | rad | 180 ° | — | fandom: Fusion Wheel - Meteo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo | `data/beys/meteo-l-drago-lw105lf.ts` | não |
| `nightmare-rex-sw145sd.alturaDaRoda` | 0.01517 | m | 15.17 mm [14.9–15.44] | [0.0149, 0.01544] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/nightmare-rex-sw145sd.ts` | sim |
| `nightmare-rex-uw145ewd.alturaDaRoda` | 0.015412 | m | 15.412 mm [15.117–15.707] | [0.015117, 0.015707] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/nightmare-rex-uw145ewd.ts` | sim |
| `omega-dragonis-85xf.alturaDaRoda` | 0.00864 | m | 8.64 mm [8.52–8.76] | [0.00852, 0.00876] | stl: montagem do STL do dono (acervo/modelagem/omega-dragonis-85xf/ficha.json, hR_mm) | `data/beys/omega-dragonis-85xf.ts` | sim |
| `omega-dragonis-85xf.faceSobARoda` | -0.000507 | m | -0.507 mm | — | stl: montagem do STL do dono (acervo/modelagem/omega-dragonis-85xf), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/omega-dragonis-85xf.ts` | não |
| `omega-dragonis-85xf.trackSobARoda` | 0.002698 | m | 2.698 mm | — | stl: montagem do STL do dono (acervo/modelagem/omega-dragonis-85xf), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/omega-dragonis-85xf.ts` | não |
| `phantom-orion-b-d.alturaDaRoda` | 0.017039 | m | 17.039 mm [16.919–17.159] | [0.016919, 0.017159] | stl: montagem do STL do dono (acervo/modelagem/phantom-orion-b-d/ficha.json, hR_mm) | `data/beys/phantom-orion-b-d.ts` | sim |
| `poison-pegasus-ed145jb.alturaDaRoda` | 0.015008 | m | 15.008 mm [14.713–15.303] | [0.014713, 0.015303] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/poison-pegasus-ed145jb.ts` | sim |
| `poison-phoenix-wa130sd.alturaDaRoda` | 0.016279 | m | 16.279 mm [15.279–17.279] | [0.015279, 0.017279] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/poison-phoenix-wa130sd.ts` | sim |
| `poison-scorpio-m145q.alturaDaRoda` | 0.016082 | m | 16.082 mm [15.082–17.082] | [0.015082, 0.017082] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/poison-scorpio-m145q.ts` | sim |
| `poison-serpent-sw145sd.alturaDaRoda` | 0.01517 | m | 15.17 mm [14.9–15.44] | [0.0149, 0.01544] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/poison-serpent-sw145sd.ts` | sim |
| `poison-serpent-sw145sd.clearWheelSobARoda` | -0.006616 | m | -6.616 mm | — | medicao: montagem do modelo do Codex (acervo/modelagem/poison-serpent-sw145sd/medidas-fisica.json), fundo da roda menos fundo da peça | `data/beys/poison-serpent-sw145sd.ts` | não |
| `poison-serpent-sw145sd.faceSobARoda` | -0.004916 | m | -4.916 mm | — | medicao: montagem do modelo do Codex (acervo/modelagem/poison-serpent-sw145sd/medidas-fisica.json), fundo da roda menos fundo da peça | `data/beys/poison-serpent-sw145sd.ts` | não |
| `poison-unicorno-130hf.alturaDaRoda` | 0.013794 | m | 13.794 mm [13.499–14.089] | [0.013499, 0.014089] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/poison-unicorno-130hf.ts` | sim |
| `poison-virgo-ed145es.alturaDaRoda` | 0.017205 | m | 17.205 mm [16.91–17.5] | [0.01691, 0.0175] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/poison-virgo-ed145es.ts` | sim |
| `proto-nemesis-ad145d.alturaDaRoda` | 0.017198 | m | 17.198 mm [17.078–17.318] | [0.017078, 0.017318] | stl: montagem do STL do dono (acervo/modelagem/proto-nemesis-ad145d/ficha.json, hR_mm) | `data/beys/proto-nemesis-ad145d.ts` | sim |
| `proto-nemesis-ad145d.clearWheelSobARoda` | 0.004132 | m | 4.132 mm | — | stl: montagem do STL do dono (acervo/modelagem/proto-nemesis-ad145d), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/proto-nemesis-ad145d.ts` | não |
| `proto-nemesis-ad145d.faceSobARoda` | 0.003501 | m | 3.501 mm | — | stl: montagem do STL do dono (acervo/modelagem/proto-nemesis-ad145d), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/proto-nemesis-ad145d.ts` | não |
| `ray-gil-100rsf.alturaDaRoda` | 0.01126 | m | 11.26 mm [10.9–11.62] | [0.0109, 0.01162] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/ray-gil-100rsf.ts` | sim |
| `ray-serpent-m145ms.alturaDaRoda` | 0.018255 | m | 18.255 mm [17.96–18.55] | [0.01796, 0.01855] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/ray-serpent-m145ms.ts` | sim |
| `ray-unicorno-d125cs-v2.alturaDaRoda` | 0.016668 | m | 16.668 mm [16.548–16.788] | [0.016548, 0.016788] | stl: montagem do STL do dono (acervo/modelagem/ray-unicorno-d125cs-v2/medidas-montagem.json) | `data/beys/ray-unicorno-d125cs-v2.ts` | sim |
| `ray-unicorno-d125cs.alturaDaRoda` | 0.01582 | m | 15.82 mm [15.52–16.12] | [0.01552, 0.01612] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/ray-unicorno-d125cs.ts` | sim |
| `rock-aquario-125sf.alturaDaRoda` | 0.012755 | m | 12.755 mm [12.46–13.05] | [0.01246, 0.01305] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-aquario-125sf.ts` | sim |
| `rock-aries-145d.alturaDaRoda` | 0.014725 | m | 14.725 mm [14.43–15.02] | [0.01443, 0.01502] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-aries-145d.ts` | sim |
| `rock-aries-ed145b.alturaDaRoda` | 0.014615 | m | 14.615 mm [14.32–14.91] | [0.01432, 0.01491] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-aries-ed145b.ts` | sim |
| `rock-aries-ed145d.alturaDaRoda` | 0.014735 | m | 14.735 mm [14.44–15.03] | [0.01444, 0.01503] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-aries-ed145d.ts` | sim |
| `rock-bull-wd145hf.alturaDaRoda` | 0.014505 | m | 14.505 mm [14.21–14.8] | [0.01421, 0.0148] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-bull-wd145hf.ts` | sim |
| `rock-capricorne-t125d.alturaDaRoda` | 0.012645 | m | 12.645 mm [12.35–12.94] | [0.01235, 0.01294] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-capricorne-t125d.ts` | sim |
| `rock-gasher-df145wb.alturaDaRoda` | 0.014855 | m | 14.855 mm [14.56–15.15] | [0.01456, 0.01515] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-gasher-df145wb.ts` | sim |
| `rock-leone-145wb-v2.alturaDaRoda` | 0.01575 | m | 15.75 mm [14.5–17] | [0.0145, 0.017] | stl: Rock_Leone.STL | `data/beys/rock-leone-145wb-v2.ts` | sim |
| `rock-leone-145wb.alturaDaRoda` | 0.01575 | m | 15.75 mm [14.5–17] | [0.0145, 0.017] | stl: Rock_Leone.STL | `data/beys/rock-leone-145wb.ts` | sim |
| `rock-orso-d125b.alturaDaRoda` | 0.01233 | m | 12.33 mm [11.33–13.33] | [0.01133, 0.01333] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-orso-d125b.ts` | sim |
| `rock-orso-ed145d.alturaDaRoda` | 0.014735 | m | 14.735 mm [14.44–15.03] | [0.01444, 0.01503] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-orso-ed145d.ts` | sim |
| `rock-scorpio-t125jb.alturaDaRoda` | 0.012315 | m | 12.315 mm [12.02–12.61] | [0.01202, 0.01261] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-scorpio-t125jb.ts` | sim |
| `rock-wolf-h145b.alturaDaRoda` | 0.014685 | m | 14.685 mm [14.39–14.98] | [0.01439, 0.01498] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-wolf-h145b.ts` | sim |
| `rock-zurafa-r145wb.alturaDaRoda` | 0.014605 | m | 14.605 mm [14.31–14.9] | [0.01431, 0.0149] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/rock-zurafa-r145wb.ts` | sim |
| `samurai-ifrit-w145cf.alturaDaRoda` | 0.01497 | m | 14.97 mm [14.67–15.27] | [0.01467, 0.01527] | estimativa: encaixe ponta × track dos beys do dump (topo da ponta − fundo do track: 3,45 a 4,0 mm, 3,76 no meio) | `data/beys/samurai-ifrit-w145cf.ts` | sim |
| `scythe-kronos-t125eds-v2.alturaDaRoda` | 0.013943 | m | 13.943 mm [13.823–14.063] | [0.013823, 0.014063] | stl: montagem do STL do dono (acervo/modelagem/scythe-kronos-t125eds-v2/montagem.json) | `data/beys/scythe-kronos-t125eds-v2.ts` | sim |
| `scythe-kronos-t125eds.alturaDaRoda` | 0.013943 | m | 13.943 mm [13.823–14.063] | [0.013823, 0.014063] | stl: montagem do STL do dono (acervo/modelagem/scythe-kronos-t125eds/montagem.json) | `data/beys/scythe-kronos-t125eds.ts` | sim |
| `sol-blaze-v145as.alturaDaRoda` | 0.016924 | m | 16.924 mm [16.804–17.044] | [0.016804, 0.017044] | estimativa: montagem do Blender (acervo/modelagem/sol-blaze/sol-blaze-v145as.glb) | `data/beys/sol-blaze-v145as.ts` | sim |
| `sol-pegasis-v145r2f.alturaDaRoda` | 0.017895 | m | 17.895 mm [17.6–18.19] | [0.0176, 0.01819] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/sol-pegasis-v145r2f.ts` | sim |
| `spiral-capricorn-90mf.alturaDaRoda` | 0.012805 | m | 12.805 mm [12.51–13.1] | [0.01251, 0.0131] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/spiral-capricorn-90mf.ts` | sim |
| `spiral-fox-130d.alturaDaRoda` | 0.015125 | m | 15.125 mm [14.83–15.42] | [0.01483, 0.01542] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/spiral-fox-130d.ts` | sim |
| `spiral-fox-tr145w2d.alturaDaRoda` | 0.016585 | m | 16.585 mm [16.29–16.88] | [0.01629, 0.01688] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/spiral-fox-tr145w2d.ts` | sim |
| `spiral-herculeo-s130wd.alturaDaRoda` | 0.014905 | m | 14.905 mm [14.61–15.2] | [0.01461, 0.0152] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/spiral-herculeo-s130wd.ts` | sim |
| `spiral-lyre-ed145mf-v2.alturaDaRoda` | 0.018294 | m | 18.294 mm [18.174–18.414] | [0.018174, 0.018414] | stl: montagem do STL do dono (acervo/modelagem/spiral-lyre-ed145mf-v2/montagem.json) | `data/beys/spiral-lyre-ed145mf-v2.ts` | sim |
| `spiral-lyre-ed145mf.alturaDaRoda` | 0.018294 | m | 18.294 mm [18.174–18.414] | [0.018174, 0.018414] | stl: montagem do STL do dono (acervo/modelagem/spiral-lyre-ed145mf/montagem.json) | `data/beys/spiral-lyre-ed145mf.ts` | sim |
| `spiral-tempo-s130mf.alturaDaRoda` | 0.016915 | m | 16.915 mm [16.62–17.21] | [0.01662, 0.01721] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/spiral-tempo-s130mf.ts` | sim |
| `storm-aquario-100hf-s-v2.alturaDaRoda` | 0.015547 | m | 15.547 mm [15.427–15.667] | [0.015427, 0.015667] | stl: montagem do STL do dono (acervo/modelagem/storm-aquario-100hf-s-v2/medidas-montagem.json) | `data/beys/storm-aquario-100hf-s-v2.ts` | sim |
| `storm-aquario-100hf-s.alturaDaRoda` | 0.015275 | m | 15.275 mm [14.98–15.57] | [0.01498, 0.01557] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-aquario-100hf-s.ts` | sim |
| `storm-aquario-m145q.alturaDaRoda` | 0.016995 | m | 16.995 mm [16.7–17.29] | [0.0167, 0.01729] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-aquario-m145q.ts` | sim |
| `storm-aquila-145hf.alturaDaRoda` | 0.016495 | m | 16.495 mm [16.2–16.79] | [0.0162, 0.01679] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-aquila-145hf.ts` | sim |
| `storm-aries-125s.alturaDaRoda` | 0.014665 | m | 14.665 mm [14.37–14.96] | [0.01437, 0.01496] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-aries-125s.ts` | sim |
| `storm-capricorn-m145q-v2.alturaDaRoda` | 0.017367 | m | 17.367 mm [17.247–17.487] | [0.017247, 0.017487] | stl: montagem do STL do dono (acervo/modelagem/storm-capricorn-m145q-v2/medidas-montagem.json) | `data/beys/storm-capricorn-m145q-v2.ts` | sim |
| `storm-capricorn-m145q.alturaDaRoda` | 0.016995 | m | 16.995 mm [16.7–17.29] | [0.0167, 0.01729] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-capricorn-m145q.ts` | sim |
| `storm-l-drago-wd145b.alturaDaRoda` | 0.016595 | m | 16.595 mm [16.3–16.89] | [0.0163, 0.01689] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-l-drago-wd145b.ts` | sim |
| `storm-leone-100hf.alturaDaRoda` | 0.012055 | m | 12.055 mm [11.76–12.35] | [0.01176, 0.01235] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-leone-100hf.ts` | sim |
| `storm-libra-145s.alturaDaRoda` | 0.016635 | m | 16.635 mm [16.34–16.93] | [0.01634, 0.01693] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-libra-145s.ts` | sim |
| `storm-pegasis-100hf.alturaDaRoda` | 0.012055 | m | 12.055 mm [11.76–12.35] | [0.01176, 0.01235] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-pegasis-100hf.ts` | sim |
| `storm-pegasis-100rf.alturaDaRoda` | 0.014205 | m | 14.205 mm [13.91–14.5] | [0.01391, 0.0145] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-pegasis-100rf.ts` | sim |
| `storm-pegasis-105hf.alturaDaRoda` | 0.012565 | m | 12.565 mm [12.27–12.86] | [0.01227, 0.01286] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-pegasis-105hf.ts` | sim |
| `storm-pegasis-c145wf.alturaDaRoda` | 0.016815 | m | 16.815 mm [16.52–17.11] | [0.01652, 0.01711] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-pegasis-c145wf.ts` | sim |
| `storm-pegasus-105rf-v2.alturaDaRoda` | 0.014778 | m | 14.778 mm [14.658–14.898] | [0.014658, 0.014898] | stl: montagem do STL do dono (acervo/modelagem/storm-pegasus-105rf-v2/medidas-montagem.json) | `data/beys/storm-pegasus-105rf-v2.ts` | sim |
| `storm-pegasus-105rf.alturaDaRoda` | 0.015 | m | 15 mm | — | stl: thingiverse 6543894 Storm_Pegasus.STL | `data/beys/storm-pegasus-105rf.ts` | não |
| `storm-phoenix-130b.alturaDaRoda` | 0.015515 | m | 15.515 mm [15.22–15.81] | [0.01522, 0.01581] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-phoenix-130b.ts` | sim |
| `storm-sagittario-145sd.alturaDaRoda` | 0.016645 | m | 16.645 mm [16.35–16.94] | [0.01635, 0.01694] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-sagittario-145sd.ts` | sim |
| `storm-serpent-t125hf.alturaDaRoda` | 0.014385 | m | 14.385 mm [14.09–14.68] | [0.01409, 0.01468] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/storm-serpent-t125hf.ts` | sim |
| `thermal-lacerta-wa130hf.alturaDaRoda` | 0.014095 | m | 14.095 mm [13.8–14.39] | [0.0138, 0.01439] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/thermal-lacerta-wa130hf.ts` | sim |
| `tips.as.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/as.ts` | sim |
| `tips.as.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip - Around Sharp: https://beyblade.fandom.com/wiki/Performance_Tip_-_Around_Sharp | `data/parts/tips/as.ts` | não |
| `tips.as.raio` | 0.001 | m | 1 mm [0.5–1.5] | [0.0005, 0.0015] | stl: modelagem Blender (03-10-2026): bo-as.stl | `data/parts/tips/as.ts` | sim |
| `tips.as.raioGiro` | 0.0000319463 | m | 0.0319463 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/as.ts` | sim, com tuning |
| `tips.b.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/b.ts` | sim |
| `tips.b.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Ball | `data/parts/tips/b.ts` | não |
| `tips.b.raio` | 0.002985 | m | 2.985 mm [2.97–3] | [0.00297, 0.003] | dump-3ds: BO_B | `data/parts/tips/b.ts` | sim |
| `tips.b.raioGiro` | 0.00017 | m | 0.17 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/b.ts` | sim, com tuning |
| `tips.bd.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/bd.ts` | sim |
| `tips.bd.estabilidadeLivre` | 0.407427 | – | — | [0.407427, 0.407427] | design: atributos v3: bônus de estabilidade da antiga ponta solta | `data/parts/tips/bd.ts` | sim |
| `tips.bd.fundo4d.contornoAcimaDe` | 0.0035 | m | 3.5 mm | — | stl: bo-bd-corpo--plastico.stl | `data/parts/tips/bd.ts` | não |
| `tips.bd.massa` | 0.0035 | kg | 3.5 g | — | fandom: https://beyblade.fandom.com/wiki/Performance_Tip_-_Bearing_Drive | `data/parts/tips/bd.ts` | não |
| `tips.bd.raio` | 0.00795 | m | 7.95 mm [3.4–12.5] | [0.0034, 0.0125] | stl: STL do dono (acervo/modelagem/fisica/phantom-orion-b-d/bo-bd-ponta--plastico.stl) | `data/parts/tips/bd.ts` | sim |
| `tips.bd.raioGiro` | 0.0000863029 | m | 0.0863029 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/bd.ts` | sim, com tuning |
| `tips.bs.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/bs.ts` | sim, sem uso (chave morta) |
| `tips.bs.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Bottom Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Bottom_Spike | `data/parts/tips/bs.ts` | não |
| `tips.bs.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: a mesma faixa da S e da ES (Beywiki: "quite similar to Spike") | `data/parts/tips/bs.ts` | sim, sem uso (chave morta) |
| `tips.bs.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/bs.ts` | sim, sem uso (chave morta) |
| `tips.bsf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/bsf.ts` | sim, sem uso (chave morta) |
| `tips.bsf.massa` | 0.0012 | kg | 1.2 g | — | fandom: https://beyblade.fandom.com/wiki/Performance_Tip_-_Blade_Semi-Flat | `data/parts/tips/bsf.ts` | não |
| `tips.bsf.raio` | 0.00126 | m | 1.26 mm [1.23–1.29] | [0.00123, 0.00129] | stl: luanste BSF.stl (Thingiverse 7138790) | `data/parts/tips/bsf.ts` | sim, sem uso (chave morta) |
| `tips.bsf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/bsf.ts` | sim, sem uso (chave morta) |
| `tips.bwd.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/bwd.ts` | sim, sem uso (chave morta) |
| `tips.bwd.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Performance_Tip_-_Big_Wide_Defense | `data/parts/tips/bwd.ts` | não |
| `tips.bwd.raio` | 0.00715 | m | 7.15 mm [5.7–8.6] | [0.0057, 0.0086] | stl: luanste BWD.stl (Thingiverse 7138790) | `data/parts/tips/bwd.ts` | sim, sem uso (chave morta) |
| `tips.bwd.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/bwd.ts` | sim, sem uso (chave morta) |
| `tips.cf-thingiverse.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/cf-thingiverse.ts` | sim, sem uso (chave morta) |
| `tips.cf-thingiverse.massa` | 0.0025 | kg | 2.5 g | — | fandom: https://beyblade.fandom.com/wiki/Performance_Tip_-_Circle_Flat | `data/parts/tips/cf-thingiverse.ts` | não |
| `tips.cf-thingiverse.raio` | 0.002185 | m | 2.185 mm [2.17–2.2] | [0.00217, 0.0022] | stl: luanste CF.stl (Thingiverse 7138790) | `data/parts/tips/cf-thingiverse.ts` | sim, sem uso (chave morta) |
| `tips.cf-thingiverse.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/cf-thingiverse.ts` | sim, sem uso (chave morta) |
| `tips.cf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/cf.ts` | sim |
| `tips.cf.massa` | 0.0025 | kg | 2.5 g | — | fandom: Performance Tip - Circle Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Circle_Flat | `data/parts/tips/cf.ts` | não |
| `tips.cf.raio` | 0.002355 | m | 2.355 mm [2.17–2.54] | [0.00217, 0.00254] | dump-3ds: BO_CF | `data/parts/tips/cf.ts` | sim |
| `tips.cf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/cf.ts` | sim |
| `tips.cs.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/cs.ts` | sim |
| `tips.cs.composta.anel.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/cs.ts` | sim |
| `tips.cs.composta.anel.correcaoMaxima` | 0.05 | m/s | — | [0.03, 0.07] | design: teto da correção de penetração do anel (m/s); o da física nova é 0,05 | `data/parts/tips/cs.ts` | sim |
| `tips.cs.composta.anel.folga` | 0.0006 | m | 0.6 mm | — | beywiki: Bottom - Coat Sharp, via rascunhos/pesquisa-ponta-cs.md §1.4 | `data/parts/tips/cs.ts` | não |
| `tips.cs.composta.anel.raio` | 0.00273 | m | 2.73 mm | — | beywiki: Bottom - Coat Sharp: http://wiki.worldbeyblade.org/index.php/Bottom_-_Coat_Sharp | `data/parts/tips/cs.ts` | não |
| `tips.cs.composta.anel.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/cs.ts` | sim |
| `tips.cs.composta.atritoApice` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/cs.ts` | sim |
| `tips.cs.composta.raioGiroApice` | 0.00001 | m | 0.01 mm [0.005–0.015] | [0.000005, 0.000015] | design: o raioGiro da S calibrada (0,01 mm) | `data/parts/tips/cs.ts` | sim |
| `tips.cs.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip - Coating Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Coating_Spike | `data/parts/tips/cs.ts` | não |
| `tips.cs.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump BO_CS: ápice de plástico (malha CS0a) e anel em r 1,50, y 0,35; a borracha (CS1a) é o anel de r 1,50 a 2,48 a 0,35 mm do ápice | `data/parts/tips/cs.ts` | sim |
| `tips.cs.raioGiro` | 0.0003 | m | 0.3 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/cs.ts` | sim, com tuning |
| `tips.d.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/d.ts` | sim |
| `tips.d.massa` | 0.0007 | kg | 0.7 g | — | fandom: Performance Tip - Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Defense | `data/parts/tips/d.ts` | não |
| `tips.d.raio` | 0.00826 | m | 8.26 mm [8.18–8.34] | [0.00818, 0.00834] | dump-3ds: BO_D | `data/parts/tips/d.ts` | sim |
| `tips.d.raioGiro` | 0.000111923 | m | 0.111923 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/d.ts` | sim, com tuning |
| `tips.dd.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/dd.ts` | sim |
| `tips.dd.fundo4d.contornoAcimaDe` | 0.00275 | m | 2.75 mm | — | stl: bo-dd-corpo--plastico.stl | `data/parts/tips/dd.ts` | não |
| `tips.dd.massa` | 0.0055 | kg | 5.5 g | — | fandom: https://beyblade.fandom.com/wiki/Performance_Tip_-_Delta_Drive | `data/parts/tips/dd.ts` | não |
| `tips.dd.raio` | 0.00435 | m | 4.35 mm [4.2–4.5] | [0.0042, 0.0045] | stl: STL do dono (acervo/modelagem/fisica/variares-d-d/bo-dd-ponta--wide-ball--plastico.stl) | `data/parts/tips/dd.ts` | sim |
| `tips.dd.raioGiro` | 0.00017 | m | 0.17 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/dd.ts` | sim, com tuning |
| `tips.dd.variantes.flat.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/dd.ts` | sim |
| `tips.dd.variantes.flat.raio` | 0.00275 | m | 2.75 mm [2–3.5] | [0.002, 0.0035] | estimativa: Flat do D:D: altura 20,25 mm na Fandom, sem raio publicado | `data/parts/tips/dd.ts` | sim |
| `tips.dd.variantes.flat.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/dd.ts` | sim |
| `tips.dd.variantes.sharp.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/dd.ts` | sim |
| `tips.dd.variantes.sharp.raio` | 0.00065 | m | 0.65 mm [0.3–1] | [0.0003, 0.001] | estimativa: Sharp do D:D: altura 21,19 mm e ângulo de 40° na Fandom, o raio do ápice não é publicado | `data/parts/tips/dd.ts` | sim |
| `tips.dd.variantes.sharp.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/dd.ts` | sim |
| `tips.ds.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/ds.ts` | sim |
| `tips.ds.massa` | 0.0007 | kg | 0.7 g | — | fandom: Performance Tip - Defense Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Defense_Spike | `data/parts/tips/ds.ts` | não |
| `tips.ds.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump BO_DS: ápice e 1º anel em r 0,94, y 0,29 (como na ES) | `data/parts/tips/ds.ts` | sim |
| `tips.ds.raioGiro` | 0.0000516667 | m | 0.0516667 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/ds.ts` | sim, com tuning |
| `tips.eds.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/eds.ts` | sim |
| `tips.eds.estabilidadeLivre` | 0.103714 | – | — | [0.103714, 0.103714] | design: atributos v3: bônus de estabilidade da antiga ponta solta | `data/parts/tips/eds.ts` | sim |
| `tips.eds.massa` | 0.0011 | kg | 1.1 g | — | fandom: Performance Tip - Eternal Defense Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Eternal_Defense_Sharp | `data/parts/tips/eds.ts` | não |
| `tips.eds.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump BO_EDS: ápice e 1º anel em r 0,54, y 0,46 (esfera de 0,55 mm); 2º anel em r 1,13, y 0,72 (1,25 mm) | `data/parts/tips/eds.ts` | sim |
| `tips.eds.raioGiro` | 0.0000516667 | m | 0.0516667 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/eds.ts` | sim, com tuning |
| `tips.es.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/es.ts` | sim, com tuning |
| `tips.es.estabilidadeLivre` | 0.103714 | – | — | [0.103714, 0.103714] | design: atributos v3: bônus de estabilidade da antiga ponta solta | `data/parts/tips/es.ts` | sim |
| `tips.es.massa` | 0.001 | kg | 1 g | — | fandom: Performance Tip ES (Eternal Sharp): https://beyblade.fandom.com/wiki/Performance_Tip_-_Eternal_Spike | `data/parts/tips/es.ts` | não |
| `tips.es.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump: r ≈ 0,7 mm no fundo | `data/parts/tips/es.ts` | sim |
| `tips.es.raioGiro` | 0.0000182574 | m | 0.0182574 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/es.ts` | sim, com tuning |
| `tips.ewd.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/ewd.ts` | sim |
| `tips.ewd.estabilidadeLivre` | 0.407427 | – | — | [0.407427, 0.407427] | design: atributos v3: bônus de estabilidade da antiga ponta solta | `data/parts/tips/ewd.ts` | sim |
| `tips.ewd.massa` | 0.0012 | kg | 1.2 g | — | fandom: Performance Tip - Eternal Wide Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Eternal_Wide_Defense | `data/parts/tips/ewd.ts` | não |
| `tips.ewd.raio` | 0.01035 | m | 10.35 mm [7.1–13.6] | [0.0071, 0.0136] | stl: STL do dono (acervo/modelagem/fisica/evil-befall-uw145ewd/bo-ewd--plastico.stl) | `data/parts/tips/ewd.ts` | sim |
| `tips.ewd.raioGiro` | 0.0000566667 | m | 0.0566667 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/ewd.ts` | sim, com tuning |
| `tips.f-d.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.fundo4d.contornoAcimaDe` | 0.003 | m | 3 mm | — | dump-3ds: BO_X_D escalado (bo-f-d) | `data/parts/tips/f-d.ts` | não |
| `tips.f-d.massa` | 0.0059 | kg | 5.9 g | — | fandom: Performance Tip - Final Drive: https://beyblade.fandom.com/wiki/Performance_Tip_-_Final_Drive | `data/parts/tips/f-d.ts` | não |
| `tips.f-d.raio` | 0.00101 | m | 1.01 mm [0.99–1.03] | [0.00099, 0.00103] | dump-3ds: BO_SF | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-d.ts` | sim, com tuning |
| `tips.f-d.troca.abaixoDe` | 261.799 | rad/s | 2500 rpm [2500–2500] | [261.799, 261.799] | design: sem número publicado; 2500 rpm por decisão do dono (03-10-2026) | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.troca.ponta.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.troca.ponta.raio` | 0.001905 | m | 1.905 mm [1.8–2.01] | [0.0018, 0.00201] | dump-3ds: BO_HF | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.troca.ponta.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-d.ts` | sim |
| `tips.f-s.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.fundo4d.contornoAcimaDe` | 0.004 | m | 4 mm | — | stl: bo-f-s-estado-s--plastico.stl | `data/parts/tips/f-s.ts` | não |
| `tips.f-s.massa` | 0.0057 | kg | 5.7 g | — | fandom: Performance Tip - Final Survive: https://beyblade.fandom.com/wiki/Performance_Tip_-_Final_Survive | `data/parts/tips/f-s.ts` | não |
| `tips.f-s.raio` | 0.002765 | m | 2.765 mm [2.73–2.8] | [0.00273, 0.0028] | stl: acervo/modelagem/fisica/l-drago-destroy-f-s/bo-f-s-estado-hf--plastico.stl | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.raioGiro` | 0.0000288889 | m | 0.0288889 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-s.ts` | sim, com tuning |
| `tips.f-s.troca.abaixoDe` | 104.72 | rad/s | 1000 rpm [800–1200] | [83.7758, 125.664] | design: sem número publicado; decisão do dono (03-10-2026, noite): a S só sai lá pelos 1000 rpm, 2500 era cedo demais e deixava o L-Drago Destroy fraco | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.troca.ponta.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.troca.ponta.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: a S do F:S: cone de meio-ângulo ~64° até r 1,52 mm a 0,75 mm de altura; o ápice é um vértice e a malha não resolve o raio | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.troca.ponta.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-s.ts` | sim |
| `tips.f.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/f.ts` | sim |
| `tips.f.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Flat | `data/parts/tips/f.ts` | não |
| `tips.f.raio` | 0.0017 | m | 1.7 mm | — | dump-3ds: BO_F | `data/parts/tips/f.ts` | não |
| `tips.f.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f.ts` | sim |
| `tips.fb.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/fb.ts` | sim |
| `tips.fb.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Flat Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Flat_Ball | `data/parts/tips/fb.ts` | não |
| `tips.fb.raio` | 0.00195 | m | 1.95 mm [1.8–2.1] | [0.0018, 0.0021] | dump-3ds: BO_FB | `data/parts/tips/fb.ts` | sim |
| `tips.fb.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/fb.ts` | sim |
| `tips.fs.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/fs.ts` | sim |
| `tips.fs.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Flat Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Flat_Spike | `data/parts/tips/fs.ts` | não |
| `tips.fs.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump BO_FS: ápice e 1º anel em r 0,79, y 0,33 (como na ES) | `data/parts/tips/fs.ts` | sim |
| `tips.fs.raioGiro` | 0.0000245884 | m | 0.0245884 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/fs.ts` | sim, com tuning |
| `tips.gf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/gf.ts` | sim, sem uso (chave morta) |
| `tips.gf.massa` | 0.0008 | kg | 0.8 g | — | fandom: https://beyblade.fandom.com/wiki/Performance_Tip_-_Giga_Flat | `data/parts/tips/gf.ts` | não |
| `tips.gf.raio` | 0.004375 | m | 4.375 mm [4.26–4.49] | [0.00426, 0.00449] | stl: luanste GF_Hasbro.stl (Thingiverse 7138790) | `data/parts/tips/gf.ts` | sim, sem uso (chave morta) |
| `tips.gf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/gf.ts` | sim, sem uso (chave morta) |
| `tips.hf-s-v2.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/hf-s-v2.ts` | sim |
| `tips.hf-s-v2.massa` | 0.0009 | kg | 0.9 g | — | fandom: Performance Tip - Hole Flat/Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Hole_Flat/Spike | `data/parts/tips/hf-s-v2.ts` | não |
| `tips.hf-s-v2.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: perfil do STL do dono (bo-hf-s-v2--plastico.stl): cone de meio-ângulo ~69° (z 0,17 a r 0,5; 0,38 a r 1,0; 0,57 a r 1,5) com o ápice arredondado | `data/parts/tips/hf-s-v2.ts` | sim |
| `tips.hf-s-v2.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf-s-v2.ts` | sim |
| `tips.hf-s-v2.variantes.hf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/hf-s-v2.ts` | sim |
| `tips.hf-s-v2.variantes.hf.raio` | 0.00219 | m | 2.19 mm | — | dump-3ds: BO_HF_S_HF | `data/parts/tips/hf-s-v2.ts` | não |
| `tips.hf-s-v2.variantes.hf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf-s-v2.ts` | sim |
| `tips.hf-s.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/hf-s.ts` | sim |
| `tips.hf-s.massa` | 0.0009 | kg | 0.9 g | — | fandom: Performance Tip - Hole Flat/Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Hole_Flat/Spike | `data/parts/tips/hf-s.ts` | não |
| `tips.hf-s.raio` | 0.00219 | m | 2.19 mm | — | dump-3ds: BO_HF_S_HF | `data/parts/tips/hf-s.ts` | não |
| `tips.hf-s.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf-s.ts` | sim, com tuning |
| `tips.hf-s.variantes.s.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/hf-s.ts` | sim |
| `tips.hf-s.variantes.s.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: perfil do STL do dono (bo-hf-s-v2--plastico.stl): cone de meio-ângulo ~69° com o ápice arredondado; a malha BO_HF_S_S do dump tem a mesma afiada | `data/parts/tips/hf-s.ts` | sim |
| `tips.hf-s.variantes.s.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf-s.ts` | sim |
| `tips.hf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/hf.ts` | sim |
| `tips.hf.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Hole Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Hole_Flat | `data/parts/tips/hf.ts` | não |
| `tips.hf.raio` | 0.0018 | m | 1.8 mm | — | dump-3ds: BO_HF | `data/parts/tips/hf.ts` | não |
| `tips.hf.raioGiro` | 0.0005 | m | 0.5 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf.ts` | sim, com tuning |
| `tips.jb.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/jb.ts` | sim |
| `tips.jb.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Jog Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Jog_Ball | `data/parts/tips/jb.ts` | não |
| `tips.jb.raio` | 0.00431 | m | 4.31 mm [4–4.62] | [0.004, 0.00462] | dump-3ds: BO_JB | `data/parts/tips/jb.ts` | sim |
| `tips.jb.raioGiro` | 0.00017 | m | 0.17 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/jb.ts` | sim, com tuning |
| `tips.lf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/lf.ts` | sim, com tuning |
| `tips.lf.massa` | 0.0007 | kg | 0.7 g | — | fandom: Performance Tip LF (Left Flat): https://beyblade.fandom.com/wiki/Performance_Tip_-_Left_Flat | `data/parts/tips/lf.ts` | não |
| `tips.lf.raio` | 0.00266 | m | 2.66 mm | — | dump-3ds: BO_LF | `data/parts/tips/lf.ts` | não |
| `tips.lf.raioGiro` | 0.0003 | m | 0.3 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/lf.ts` | sim, com tuning |
| `tips.lrf.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/lrf.ts` | sim, sem uso (chave morta) |
| `tips.lrf.massa` | 0.0008 | kg | 0.8 g | — | fandom: https://beyblade.fandom.com/wiki/Performance_Tip_-_Left_Rubber_Flat | `data/parts/tips/lrf.ts` | não |
| `tips.lrf.raio` | 0.002315 | m | 2.315 mm [2.01–2.62] | [0.00201, 0.00262] | stl: luanste LRF_Rubber.stl + R2F__LRF_Tip_Hasbro.stl (Thingiverse 7138790) | `data/parts/tips/lrf.ts` | sim, sem uso (chave morta) |
| `tips.lrf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/lrf.ts` | sim, sem uso (chave morta) |
| `tips.mb.atrito` | 0.3 | – | — | [0.15, 0.45] | literatura: aço × ABS 0,2–0,45 (o mesmo de data/estadios/bb10.ts); aço × PA ~0,15–0,4 | `data/parts/tips/mb.ts` | sim, sem uso (chave morta) |
| `tips.mb.massa` | 0.0015 | kg | 1.5 g | — | fandom: Performance Tip - Metal Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Metal_Ball | `data/parts/tips/mb.ts` | não |
| `tips.mb.raio` | 0.00345 | m | 3.45 mm [3.4–3.5] | [0.0034, 0.0035] | beywiki: Poison_Giraffe_S130MB: http://wiki.worldbeyblade.org/index.php?title=Poison_Giraffe_S130MB | `data/parts/tips/mb.ts` | sim, sem uso (chave morta) |
| `tips.mb.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/mb.ts` | sim, sem uso (chave morta) |
| `tips.mf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/mf.ts` | sim |
| `tips.mf.massa` | 0.0011 | kg | 1.1 g | — | fandom: Performance Tip - Metal Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Metal_Flat | `data/parts/tips/mf.ts` | não |
| `tips.mf.raio` | 0.00154 | m | 1.54 mm | — | dump-3ds: BO_MF | `data/parts/tips/mf.ts` | não |
| `tips.mf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/mf.ts` | sim, com tuning |
| `tips.ms.atrito` | 0.3 | – | — | [0.15, 0.45] | literatura: aço × ABS 0,2–0,45 (o mesmo de data/estadios/bb10.ts); aço × PA ~0,15–0,4 | `data/parts/tips/ms.ts` | sim |
| `tips.ms.massa` | 0.0013 | kg | 1.3 g | — | fandom: Performance Tip - Metal Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Metal_Spike | `data/parts/tips/ms.ts` | não |
| `tips.ms.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump BO_MS: ápice e 1º anel em r 0,52, y 0,14; cone de ~45° depois (Beywiki: Tip Angle 45°) | `data/parts/tips/ms.ts` | sim |
| `tips.ms.raioGiro` | 0.0000249769 | m | 0.0249769 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/ms.ts` | sim, com tuning |
| `tips.pf-thingiverse.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/pf-thingiverse.ts` | sim, sem uso (chave morta) |
| `tips.pf-thingiverse.massa` | 0.00064 | kg | 0.64 g | — | stl: volume da malha 612 mm³ × 1,05 g/cm³ (ABS) | `data/parts/tips/pf-thingiverse.ts` | não |
| `tips.pf-thingiverse.raio` | 0.00035 | m | 0.35 mm [0.25–0.45] | [0.00025, 0.00045] | stl: luanste PF.stl (Thingiverse 7138790) | `data/parts/tips/pf-thingiverse.ts` | sim, sem uso (chave morta) |
| `tips.pf-thingiverse.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/pf-thingiverse.ts` | sim, sem uso (chave morta) |
| `tips.pf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/pf.ts` | sim, sem uso (chave morta) |
| `tips.pf.massa` | 0.00064 | kg | 0.64 g | — | medicao: volume da malha (pipeline:geometria) × plástico 1,1 g/cm³ (PC/ABS 1,05–1,2) | `data/parts/tips/pf.ts` | não |
| `tips.pf.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: malha PF do Evolution: ápice r 0,22 mm, ombro r 2,71 mm em y 0,75 (como na FS e na ES) | `data/parts/tips/pf.ts` | sim, sem uso (chave morta) |
| `tips.pf.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/pf.ts` | sim, sem uso (chave morta) |
| `tips.q.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/q.ts` | sim |
| `tips.q.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Quake (Metal Saga): https://beyblade.fandom.com/wiki/Performance_Tip_-_Quake_(Metal_Saga) | `data/parts/tips/q.ts` | não |
| `tips.q.raio` | 0.00275 | m | 2.75 mm [2.5–3] | [0.0025, 0.003] | dump-3ds: BO_Q | `data/parts/tips/q.ts` | sim |
| `tips.q.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/q.ts` | sim, com tuning |
| `tips.r2f.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/r2f.ts` | sim |
| `tips.r2f.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip - Right Rubber Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Right_Rubber_Flat | `data/parts/tips/r2f.ts` | não |
| `tips.r2f.raio` | 0.00266 | m | 2.66 mm | — | dump-3ds: BO_R2F | `data/parts/tips/r2f.ts` | não |
| `tips.r2f.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/r2f.ts` | sim, com tuning |
| `tips.rb.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/rb.ts` | sim, sem uso (chave morta) |
| `tips.rb.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip - Rubber Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Ball | `data/parts/tips/rb.ts` | não |
| `tips.rb.raio` | 0.0034 | m | 3.4 mm [3.2–3.6] | [0.0032, 0.0036] | estimativa: a bola da MB (Beywiki, Poison_Giraffe_S130MB: 3,457 mm) | `data/parts/tips/rb.ts` | sim, sem uso (chave morta) |
| `tips.rb.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rb.ts` | sim, sem uso (chave morta) |
| `tips.rdf.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/rdf.ts` | sim |
| `tips.rdf.massa` | 0.0011 | kg | 1.1 g | — | fandom: https://beyblade.fandom.com/wiki/Death_Quetzalcoatl_125RDF | `data/parts/tips/rdf.ts` | não |
| `tips.rdf.raio` | 0.001445 | m | 1.445 mm [1.2–1.69] | [0.0012, 0.00169] | stl: STL do dono (acervo/modelagem/fisica/death-quetzalcoatl-125rdf/bo-rdf--plastico-e-borracha.stl) | `data/parts/tips/rdf.ts` | sim |
| `tips.rdf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rdf.ts` | sim, com tuning |
| `tips.rf-v2.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/rf-v2.ts` | sim |
| `tips.rf-v2.massa` | 0.0008 | kg | 0.8 g | — | fandom: https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Flat | `data/parts/tips/rf-v2.ts` | não |
| `tips.rf-v2.raio` | 0.002395 | m | 2.395 mm [2.13–2.66] | [0.00213, 0.00266] | stl: STL do dono (acervo/modelagem/fisica/storm-pegasus-105rf-v2/bo-rf-v2--plastico-e-borracha.stl) | `data/parts/tips/rf-v2.ts` | sim |
| `tips.rf-v2.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rf-v2.ts` | sim, com tuning |
| `tips.rf.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/rf.ts` | sim, com tuning |
| `tips.rf.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip RF (Rubber Flat): https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Flat | `data/parts/tips/rf.ts` | não |
| `tips.rf.raio` | 0.00189 | m | 1.89 mm [1.73–2.05] | [0.00173, 0.00205] | stl: malhas Hjekydell (1,73) e WeldedMetal (2,05, arco da borda 0,6 mm) | `data/parts/tips/rf.ts` | sim |
| `tips.rf.raioGiro` | 0.0001 | m | 0.1 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rf.ts` | sim, com tuning |
| `tips.rs.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/rs.ts` | sim |
| `tips.rs.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip - Rubber Spike (RS, Rubber Sharp): https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Sharp | `data/parts/tips/rs.ts` | não |
| `tips.rs.raio` | 0.001215 | m | 1.215 mm [1–1.43] | [0.001, 0.00143] | stl: STL do dono (acervo/modelagem/fisica/grand-cetus-wd145rs/bo-rs--borracha.stl) | `data/parts/tips/rs.ts` | sim |
| `tips.rs.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rs.ts` | sim, com tuning |
| `tips.rsf.atrito` | 0.8 | – | — | [0.6, 1] | estimativa: borracha × plástico | `data/parts/tips/rsf.ts` | sim |
| `tips.rsf.massa` | 0.0008 | kg | 0.8 g | — | fandom: https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Semi-Flat | `data/parts/tips/rsf.ts` | não |
| `tips.rsf.raio` | 0.0011255 | m | 1.1255 mm [1.026–1.225] | [0.001026, 0.001225] | stl: STL do dono (acervo/modelagem/fisica/blitz-striker-100rsf/bo-rsf--borracha.stl) e BO_RSF do dump | `data/parts/tips/rsf.ts` | sim |
| `tips.rsf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rsf.ts` | sim, com tuning |
| `tips.s.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/s.ts` | sim |
| `tips.s.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Spike | `data/parts/tips/s.ts` | não |
| `tips.s.raio` | 0.00075 | m | 0.75 mm [0.5–1] | [0.0005, 0.001] | estimativa: dump BO_S: ápice e 1º anel em r 0,81, y 0,24 (como na ES) | `data/parts/tips/s.ts` | sim |
| `tips.s.raioGiro` | 0.00001 | m | 0.01 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/s.ts` | sim, com tuning |
| `tips.sb.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/sb.ts` | sim, sem uso (chave morta) |
| `tips.sb.massa` | 0.0006 | kg | 0.6 g | — | fandom: https://beyblade.fandom.com/wiki/Performance_Tip_-_Spike_Ball | `data/parts/tips/sb.ts` | não |
| `tips.sb.raio` | 0.00273 | m | 2.73 mm [2.35–3.11] | [0.00235, 0.00311] | stl: luanste SB.stl (Thingiverse 7138790) | `data/parts/tips/sb.ts` | sim, sem uso (chave morta) |
| `tips.sb.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/sb.ts` | sim, sem uso (chave morta) |
| `tips.sd.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/sd.ts` | sim |
| `tips.sd.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Semi-Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Semi-Defense | `data/parts/tips/sd.ts` | não |
| `tips.sd.raio` | 0.0065 | m | 6.5 mm [6.32–6.68] | [0.00632, 0.00668] | dump-3ds: BO_SD | `data/parts/tips/sd.ts` | sim |
| `tips.sd.raioGiro` | 0.00017 | m | 0.17 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/sd.ts` | sim, com tuning |
| `tips.sf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/sf.ts` | sim |
| `tips.sf.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip - Semi-Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Semi-Flat | `data/parts/tips/sf.ts` | não |
| `tips.sf.raio` | 0.001 | m | 1 mm [0.97–1.03] | [0.00097, 0.00103] | dump-3ds: BO_SF | `data/parts/tips/sf.ts` | sim |
| `tips.sf.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/sf.ts` | sim |
| `tips.swd.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/swd.ts` | sim |
| `tips.swd.massa` | 0.0008 | kg | 0.8 g | — | fandom: https://beyblade.fandom.com/wiki/Performance_Tip_-_Sharp_Wide_Defense | `data/parts/tips/swd.ts` | não |
| `tips.swd.raio` | 0.0023 | m | 2.3 mm [1.9–2.7] | [0.0019, 0.0027] | stl: STL do dono (acervo/modelagem/fisica/fusion-hades-ad145swd/bo-swd--plastico.stl) | `data/parts/tips/swd.ts` | sim |
| `tips.swd.raioGiro` | 0.0000516667 | m | 0.0516667 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/swd.ts` | sim, com tuning |
| `tips.w2d.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/w2d.ts` | sim |
| `tips.w2d.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip - Wave Wide Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Wave_Wide_Defense | `data/parts/tips/w2d.ts` | não |
| `tips.w2d.raio` | 0.00945 | m | 9.45 mm [6–12.9] | [0.006, 0.0129] | stl: STL do dono (acervo/modelagem/fisica/fang-leone-130w2d/bo-w2d--plastico.stl) | `data/parts/tips/w2d.ts` | sim |
| `tips.w2d.raioGiro` | 0.00017 | m | 0.17 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/w2d.ts` | sim, com tuning |
| `tips.wb.atrito` | 0.10745 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/wb.ts` | sim, com tuning |
| `tips.wb.massa` | 0.0006 | kg | 0.6 g | — | fandom: Performance Tip WB (Wide Ball): https://beyblade.fandom.com/wiki/Performance_Tip_-_Wide_Ball | `data/parts/tips/wb.ts` | não |
| `tips.wb.raio` | 0.0045975 | m | 4.5975 mm [4.475–4.72] | [0.004475, 0.00472] | fandom: Performance Tip - Wide Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Wide_Ball | `data/parts/tips/wb.ts` | sim |
| `tips.wb.raioGiro` | 0.000267362 | m | 0.267362 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/wb.ts` | sim, com tuning |
| `tips.wd.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/wd.ts` | sim |
| `tips.wd.massa` | 0.0008 | kg | 0.8 g | — | fandom: Performance Tip - Wide Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Wide_Defense | `data/parts/tips/wd.ts` | não |
| `tips.wd.raio` | 0.008625 | m | 8.625 mm [6.45–10.8] | [0.00645, 0.0108] | dump-3ds: BO_WD | `data/parts/tips/wd.ts` | sim |
| `tips.wd.raioGiro` | 0.00017 | m | 0.17 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/wd.ts` | sim, com tuning |
| `tips.wf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/wf.ts` | sim |
| `tips.wf.massa` | 0.0006 | kg | 0.6 g | — | fandom: https://beyblade.fandom.com/wiki/Wing_Pegasus_90WF | `data/parts/tips/wf.ts` | não |
| `tips.wf.raio` | 0.002395 | m | 2.395 mm [2.25–2.54] | [0.00225, 0.00254] | dump-3ds: BO_WF | `data/parts/tips/wf.ts` | sim |
| `tips.wf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/wf.ts` | sim, com tuning |
| `tips.wsf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/wsf.ts` | sim, sem uso (chave morta) |
| `tips.wsf.massa` | 0.0007 | kg | 0.7 g | — | fandom: https://beyblade.fandom.com/wiki/Performance_Tip_-_Wide_Semi-Flat | `data/parts/tips/wsf.ts` | não |
| `tips.wsf.raio` | 0.00205 | m | 2.05 mm [2.03–2.07] | [0.00203, 0.00207] | stl: luanste WSF.stl (Thingiverse 7138790) | `data/parts/tips/wsf.ts` | sim, sem uso (chave morta) |
| `tips.wsf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/wsf.ts` | sim, sem uso (chave morta) |
| `tips.x-d.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.fundo4d.contornoAcimaDe` | 0.003 | m | 3 mm | — | dump-3ds: BO_X_D | `data/parts/tips/x-d.ts` | não |
| `tips.x-d.massa` | 0.0072 | kg | 7.2 g | — | fandom: Performance Tip - X Drive: https://beyblade.fandom.com/wiki/Performance_Tip_-_X_Drive | `data/parts/tips/x-d.ts` | não |
| `tips.x-d.raio` | 0.0027 | m | 2.7 mm [2.62–2.78] | [0.00262, 0.00278] | dump-3ds: BO_X_D | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim, com tuning |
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
| `tips.xf.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/xf.ts` | sim |
| `tips.xf.massa` | 0.00068 | kg | 0.68 g | — | fandom: https://beyblade.fandom.com/wiki/Omega_Dragonis_85XF | `data/parts/tips/xf.ts` | não |
| `tips.xf.raio` | 0.002915 | m | 2.915 mm [2.87–2.96] | [0.00287, 0.00296] | stl: STL do dono (acervo/modelagem/fisica/omega-dragonis-85xf/bo-xf--plastico.stl) | `data/parts/tips/xf.ts` | sim |
| `tips.xf.raioGiro` | 0.00002 | m | 0.02 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/xf.ts` | sim, com tuning |
| `tips.yen-ds.atrito` | 0.275 | – | — | [0.1, 0.45] | literatura: POM × PA; ABS × aço | `data/parts/tips/yen-ds.ts` | sim, sem uso (chave morta) |
| `tips.yen-ds.massa` | 0.00633 | kg | 6.33 g | — | medicao: volume da malha (pipeline:geometria) × plástico 1,1 g/cm³ (PC/ABS 1,05–1,2) | `data/parts/tips/yen-ds.ts` | não |
| `tips.yen-ds.raio` | 0.0206 | m | 20.6 mm [20.2–21] | [0.0202, 0.021] | medicao: malha Yen do DS: raio 20,2 mm no fundo (y ≤ 0,15 mm) a 21,0 mm (borda) | `data/parts/tips/yen-ds.ts` | sim, sem uso (chave morta) |
| `tips.yen-ds.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/yen-ds.ts` | sim, sem uso (chave morta) |
| `tornado-horuseus-130rsf.alturaDaRoda` | 0.015555 | m | 15.555 mm [15.26–15.85] | [0.01526, 0.01585] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/tornado-horuseus-130rsf.ts` | sim |
| `tracks.100-aquario-v2.altura` | 0.009994 | m | 9.994 mm | — | stl: STL do dono (acervo/modelagem/fisica/storm-aquario-100hf-s-v2/tr-100-aquario-v2--plastico.stl) | `data/parts/tracks/100-aquario-v2.ts` | não |
| `tracks.100-aquario-v2.massa` | 0.001 | kg | 1 g | — | fandom: Spin Track - 100: https://beyblade.fandom.com/wiki/Spin_Track_-_100 | `data/parts/tracks/100-aquario-v2.ts` | não |
| `tracks.100.altura` | 0.01 | m | 10 mm | — | dump-3ds: TR_100 | `data/parts/tracks/100.ts` | não |
| `tracks.100.massa` | 0.001 | kg | 1 g | — | fandom: Spin Track - 100: https://beyblade.fandom.com/wiki/Spin_Track_-_100 | `data/parts/tracks/100.ts` | não |
| `tracks.105.altura` | 0.0105 | m | 10.5 mm | — | dump-3ds: TR_105 | `data/parts/tracks/105.ts` | não |
| `tracks.105.massa` | 0.0011 | kg | 1.1 g | — | fandom: Spin Track 105: https://beyblade.fandom.com/wiki/Spin_Track_-_105 | `data/parts/tracks/105.ts` | não |
| `tracks.125.altura` | 0.0125 | m | 12.5 mm | — | fandom: https://beyblade.fandom.com/wiki/Death_Quetzalcoatl_125RDF | `data/parts/tracks/125.ts` | não |
| `tracks.125.massa` | 0.001 | kg | 1 g | — | fandom: https://beyblade.fandom.com/wiki/Death_Quetzalcoatl_125RDF | `data/parts/tracks/125.ts` | não |
| `tracks.130.altura` | 0.013 | m | 13 mm | — | fandom: Spin Track - 130: https://beyblade.fandom.com/wiki/Spin_Track_-_130 | `data/parts/tracks/130.ts` | não |
| `tracks.130.massa` | 0.0013 | kg | 1.3 g | — | fandom: Spin Track - 130: https://beyblade.fandom.com/wiki/Spin_Track_-_130 | `data/parts/tracks/130.ts` | não |
| `tracks.135.altura` | 0.0135 | m | 13.5 mm | — | dump-3ds: TR_135 | `data/parts/tracks/135.ts` | não |
| `tracks.135.massa` | 0.0014 | kg | 1.4 g | — | fandom: Spin Track - 135: https://beyblade.fandom.com/wiki/Spin_Track_-_135 | `data/parts/tracks/135.ts` | não |
| `tracks.145.altura` | 0.0145 | m | 14.5 mm | — | dump-3ds: TR_145 | `data/parts/tracks/145.ts` | não |
| `tracks.145.massa` | 0.0014 | kg | 1.4 g | — | fandom: Spin Track 145: https://beyblade.fandom.com/wiki/Spin_Track_-_145 | `data/parts/tracks/145.ts` | não |
| `tracks.160.altura` | 0.016 | m | 16 mm | — | fandom: https://beyblade.fandom.com/wiki/Spin_Track_-_160 | `data/parts/tracks/160.ts` | não |
| `tracks.160.massa` | 0.0021 | kg | 2.1 g | — | fandom: https://beyblade.fandom.com/wiki/Spin_Track_-_160 | `data/parts/tracks/160.ts` | não |
| `tracks.230.altura` | 0.023 | m | 23 mm | — | fandom: Spin Track - 230: https://beyblade.fandom.com/wiki/Spin_Track_-_230 | `data/parts/tracks/230.ts` | não |
| `tracks.230.massa` | 0.0041 | kg | 4.1 g | — | fandom: Spin Track - 230: https://beyblade.fandom.com/wiki/Spin_Track_-_230 | `data/parts/tracks/230.ts` | não |
| `tracks.320-ds.altura` | 0.0084 | m | 8.4 mm | — | medicao: malha 320 do DS na escala 12,52 mm/unidade: 0,673 u = 8,43 mm | `data/parts/tracks/320-ds.ts` | não |
| `tracks.320-ds.massa` | 0.00869 | kg | 8.69 g | — | medicao: volume da malha (pipeline:geometria) × plástico 1,1 g/cm³ (PC/ABS 1,05–1,2) | `data/parts/tracks/320-ds.ts` | não |
| `tracks.85.altura` | 0.0085 | m | 8.5 mm | — | fandom: http://wiki.worldbeyblade.org/index.php?title=Mercury_Anubis_85XF | `data/parts/tracks/85.ts` | não |
| `tracks.85.massa` | 0.00086 | kg | 0.86 g | — | worldbeyblade: http://wiki.worldbeyblade.org/index.php?title=Mercury_Anubis_85XF | `data/parts/tracks/85.ts` | não |
| `tracks.90.altura` | 0.009 | m | 9 mm | — | fandom: https://beyblade.fandom.com/wiki/Wing_Pegasus_90WF | `data/parts/tracks/90.ts` | não |
| `tracks.90.massa` | 0.0009 | kg | 0.9 g | — | fandom: https://beyblade.fandom.com/wiki/Wing_Pegasus_90WF | `data/parts/tracks/90.ts` | não |
| `tracks.ad145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Gravity_Perseus_AD145WD: http://wiki.worldbeyblade.org/index.php?title=Gravity_Perseus_AD145WD | `data/parts/tracks/ad145.ts` | não |
| `tracks.ad145.massa` | 0.0028 | kg | 2.8 g | — | fandom: Spin Track - Armor Defense 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Armor_Defense_145 | `data/parts/tracks/ad145.ts` | não |
| `tracks.bd145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Hell_Kerbecs_BD145DS: http://wiki.worldbeyblade.org/index.php?title=Hell_Kerbecs_BD145DS | `data/parts/tracks/bd145.ts` | não |
| `tracks.bd145.massa` | 0.008 | kg | 8 g | — | fandom: Spin Track - Boost Disk 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Boost_Disk_145 | `data/parts/tracks/bd145.ts` | não |
| `tracks.c145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Flame_Sagittario_C145S: http://wiki.worldbeyblade.org/index.php?title=Flame_Sagittario_C145S | `data/parts/tracks/c145.ts` | não |
| `tracks.c145.massa` | 0.0032 | kg | 3.2 g | — | fandom: Spin Track - Claw 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Claw_145 | `data/parts/tracks/c145.ts` | não |
| `tracks.ch120.altura` | 0.012 | m | 12 mm | — | beywiki: Dark_Cancer_CH120SF: http://wiki.worldbeyblade.org/index.php?title=Dark_Cancer_CH120SF | `data/parts/tracks/ch120.ts` | não |
| `tracks.ch120.massa` | 0.0027 | kg | 2.7 g | — | fandom: Spin Track - Change Height 120: https://beyblade.fandom.com/wiki/Spin_Track_-_Change_Height_120 | `data/parts/tracks/ch120.ts` | não |
| `tracks.d125.altura` | 0.0125 | m | 12.5 mm | — | beywiki: Ray_Unicorno_D125CS: http://wiki.worldbeyblade.org/index.php?title=Ray_Unicorno_D125CS | `data/parts/tracks/d125.ts` | não |
| `tracks.d125.massa` | 0.0017 | kg | 1.7 g | — | fandom: Spin Track - Defense 125: https://beyblade.fandom.com/wiki/Spin_Track_-_Defense_125 | `data/parts/tracks/d125.ts` | não |
| `tracks.df105.altura` | 0.0105 | m | 10.5 mm | — | literatura: convenção de nome das Spin Tracks: o número é a altura em décimos de mm (105 = 10,5 mm) | `data/parts/tracks/df105.ts` | não |
| `tracks.df105.massa` | 0.0013 | kg | 1.3 g | — | fandom: Spin Track - Down Force 105: https://beyblade.fandom.com/wiki/Spin_Track_-_Down_Force_105 | `data/parts/tracks/df105.ts` | não |
| `tracks.df145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Dark_Wolf_DF145FS: http://wiki.worldbeyblade.org/index.php?title=Dark_Wolf_DF145FS | `data/parts/tracks/df145.ts` | não |
| `tracks.df145.massa` | 0.0017 | kg | 1.7 g | — | fandom: Spin Track - Down Force 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Down_Force_145 | `data/parts/tracks/df145.ts` | não |
| `tracks.ed145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Clay_Aries_ED145B: http://wiki.worldbeyblade.org/index.php?title=Clay_Aries_ED145B | `data/parts/tracks/ed145.ts` | não |
| `tracks.ed145.massa` | 0.0036 | kg | 3.6 g | — | fandom: Spin Track - Eternal Defense 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Eternal_Defense_145 | `data/parts/tracks/ed145.ts` | não |
| `tracks.gb145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Earth_Virgo_GB145BS: http://wiki.worldbeyblade.org/index.php?title=Earth_Virgo_GB145BS | `data/parts/tracks/gb145.ts` | não |
| `tracks.gb145.massa` | 0.0045 | kg | 4.5 g | — | fandom: Spin Track - Gravity Ball 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Gravity_Ball_145 | `data/parts/tracks/gb145.ts` | não |
| `tracks.h145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Dark_Bull_H145SD: http://wiki.worldbeyblade.org/index.php?title=Dark_Bull_H145SD | `data/parts/tracks/h145.ts` | não |
| `tracks.h145.massa` | 0.004 | kg | 4 g | — | fandom: Spin Track - Horn 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Horn_145 | `data/parts/tracks/h145.ts` | não |
| `tracks.lw105.altura` | 0.0105 | m | 10.5 mm | — | dump-3ds: TR_LW105 | `data/parts/tracks/lw105.ts` | não |
| `tracks.lw105.massa` | 0.0015 | kg | 1.5 g | — | fandom: Spin Track Left Wing 105: https://beyblade.fandom.com/wiki/Spin_Track_-_Left_Wing_105 | `data/parts/tracks/lw105.ts` | não |
| `tracks.m145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Storm_Capricorne_M145Q: http://wiki.worldbeyblade.org/index.php?title=Storm_Capricorne_M145Q | `data/parts/tracks/m145.ts` | não |
| `tracks.m145.massa` | 0.0042 | kg | 4.2 g | — | fandom: Spin Track - Move 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Move_145 | `data/parts/tracks/m145.ts` | não |
| `tracks.r145.altura` | 0.0145 | m | 14.5 mm | — | dump-3ds: TR_R145 | `data/parts/tracks/r145.ts` | não |
| `tracks.r145.massa` | 0.0047 | kg | 4.7 g | — | fandom: Spin Track - Rubber 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Rubber_145 | `data/parts/tracks/r145.ts` | não |
| `tracks.s130.altura` | 0.013 | m | 13 mm | — | beywiki: Jade_Jupiter_S130RB: http://wiki.worldbeyblade.org/index.php?title=Jade_Jupiter_S130RB | `data/parts/tracks/s130.ts` | não |
| `tracks.s130.massa` | 0.0033 | kg | 3.3 g | — | fandom: Spin Track - Shield 130: https://beyblade.fandom.com/wiki/Spin_Track_-_Shield_130 | `data/parts/tracks/s130.ts` | não |
| `tracks.sd160.altura` | 0.016 | m | 16 mm | — | medicao: malha SD160 do Evolution (3DS): 16,0 mm de altura | `data/parts/tracks/sd160.ts` | não |
| `tracks.sd160.massa` | 0.00275 | kg | 2.75 g | — | medicao: volume da malha (pipeline:geometria) × plástico 1,1 g/cm³ (PC/ABS 1,05–1,2) | `data/parts/tracks/sd160.ts` | não |
| `tracks.sr200.altura` | 0.02 | m | 20 mm | — | fandom: https://beyblade.fandom.com/wiki/Spin_Track_-_Stamina_Ring_200 | `data/parts/tracks/sr200.ts` | não |
| `tracks.sr200.massa` | 0.0033 | kg | 3.3 g | — | fandom: https://beyblade.fandom.com/wiki/Spin_Track_-_Stamina_Ring_200 | `data/parts/tracks/sr200.ts` | não |
| `tracks.sw145.altura` | 0.0145 | m | 14.5 mm | — | dump-3ds: TR_SW145 | `data/parts/tracks/sw145.ts` | não |
| `tracks.sw145.massa` | 0.0042 | kg | 4.2 g | — | fandom: Spin Track - Switch 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Switch_145 | `data/parts/tracks/sw145.ts` | não |
| `tracks.t125.altura` | 0.0125 | m | 12.5 mm | — | dump-3ds: TR_T125 | `data/parts/tracks/t125.ts` | não |
| `tracks.t125.massa` | 0.0017 | kg | 1.7 g | — | fandom: Spin Track Tornado 125: https://beyblade.fandom.com/wiki/Spin_Track_-_Tornado_125 | `data/parts/tracks/t125.ts` | não |
| `tracks.th170.altura` | 0.017 | m | 17 mm | — | fandom: https://beyblade.fandom.com/wiki/Spin_Track_-_Triple_Height_170 | `data/parts/tracks/th170.ts` | não |
| `tracks.th170.faixaDeAltura.ate` | 0.022 | m | 22 mm | — | fandom: https://beyblade.fandom.com/wiki/Beat_Lynx_TH170WD | `data/parts/tracks/th170.ts` | não |
| `tracks.th170.faixaDeAltura.de` | 0.017 | m | 17 mm | — | fandom: https://beyblade.fandom.com/wiki/Beat_Lynx_TH170WD | `data/parts/tracks/th170.ts` | não |
| `tracks.th170.massa` | 0.0044 | kg | 4.4 g | — | fandom: https://beyblade.fandom.com/wiki/Spin_Track_-_Triple_Height_170 | `data/parts/tracks/th170.ts` | não |
| `tracks.tr145.altura` | 0.0145 | m | 14.5 mm | — | dump-3ds: TR_TR145 | `data/parts/tracks/tr145.ts` | não |
| `tracks.tr145.massa` | 0.0035 | kg | 3.5 g | — | fandom: Spin Track - Triple Roller 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Triple_Roller_145 | `data/parts/tracks/tr145.ts` | não |
| `tracks.uw145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Killer_Beafowl_UW145EWD: http://wiki.worldbeyblade.org/index.php?title=Killer_Beafowl_UW145EWD | `data/parts/tracks/uw145.ts` | não |
| `tracks.uw145.massa` | 0.0035 | kg | 3.5 g | — | fandom: Spin Track - Upper Wing 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Upper_Wing_145 | `data/parts/tracks/uw145.ts` | não |
| `tracks.v145.altura` | 0.0145 | m | 14.5 mm | — | stl: modelagem Blender (03-10-2026): tr-v145.stl | `data/parts/tracks/v145.ts` | não |
| `tracks.v145.massa` | 0.0039 | kg | 3.9 g | — | fandom: Spin Track - Variable 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Variable_145 | `data/parts/tracks/v145.ts` | não |
| `tracks.w105.altura` | 0.0105 | m | 10.5 mm | — | dump-3ds: TR_W105 | `data/parts/tracks/w105.ts` | não |
| `tracks.w105.massa` | 0.0011 | kg | 1.1 g | — | fandom: Spin Track - Wing 105: https://beyblade.fandom.com/wiki/Spin_Track_-_Wing_105 | `data/parts/tracks/w105.ts` | não |
| `tracks.w145.altura` | 0.0145 | m | 14.5 mm | — | dump-3ds: TR_W145 | `data/parts/tracks/w145.ts` | não |
| `tracks.w145.massa` | 0.0022 | kg | 2.2 g | — | fandom: Spin Track - Wing 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Wing_145 | `data/parts/tracks/w145.ts` | não |
| `tracks.wa130.altura` | 0.013 | m | 13 mm | — | beywiki: Thermal_Lacerta_WA130HF: http://wiki.worldbeyblade.org/index.php?title=Thermal_Lacerta_WA130HF | `data/parts/tracks/wa130.ts` | não |
| `tracks.wa130.massa` | 0.0023 | kg | 2.3 g | — | fandom: Spin Track - Wing Attack 130: https://beyblade.fandom.com/wiki/Spin_Track_-_Wing_Attack_130 | `data/parts/tracks/wa130.ts` | não |
| `tracks.wd145.altura` | 0.0145 | m | 14.5 mm | — | beywiki: Grand_Ketos_T125/WD145RS: http://wiki.worldbeyblade.org/index.php?title=Grand_Ketos_T125/WD145RS | `data/parts/tracks/wd145.ts` | não |
| `tracks.wd145.massa` | 0.0036 | kg | 3.6 g | — | fandom: Spin Track - Wide Defense 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Wide_Defense_145 | `data/parts/tracks/wd145.ts` | não |
| `twisted-befall-bd145rsf.alturaDaRoda` | 0.018955 | m | 18.955 mm [18.66–19.25] | [0.01866, 0.01925] | estimativa: encaixe ponta × track, com o BD145 na altura publicada | `data/beys/twisted-befall-bd145rsf.ts` | sim |
| `twisted-tempo-145wd.alturaDaRoda` | 0.014605 | m | 14.605 mm [14.485–14.725] | [0.014485, 0.014725] | stl: montagem do STL do dono (acervo/modelagem/twisted-tempo-145wd/ficha.json, hR_mm) | `data/beys/twisted-tempo-145wd.ts` | sim |
| `ultimate-meteo-l-drago-assault-85xf-bb123.alturaDaRoda` | 0.008494 | m | 8.494 mm [8.344–8.644] | [0.008344, 0.008644] | medicao: acervo/modelagem/ultimate-meteo-l-drago-assault-85xf/medidas-montagem.json | `data/beys/ultimate-meteo-l-drago-assault-85xf-bb123.ts` | sim |
| `ultimate-meteo-l-drago-assault-85xf-bb123.modos.rapid-hit.giroDaRoda` | 3.14159 | rad | 180 ° | — | fandom: Fusion Wheel - Meteo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo | `data/beys/ultimate-meteo-l-drago-assault-85xf-bb123.ts` | não |
| `ultimate-meteo-l-drago-assault-85xf-supreme.alturaDaRoda` | 0.008494 | m | 8.494 mm [8.344–8.644] | [0.008344, 0.008644] | medicao: acervo/modelagem/ultimate-meteo-l-drago-assault-85xf/medidas-montagem.json | `data/beys/ultimate-meteo-l-drago-assault-85xf-supreme.ts` | sim |
| `ultimate-meteo-l-drago-assault-85xf-supreme.modos.rapid-hit.giroDaRoda` | 3.14159 | rad | 180 ° | — | fandom: Fusion Wheel - Meteo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo | `data/beys/ultimate-meteo-l-drago-assault-85xf-supreme.ts` | não |
| `ultimate-meteo-l-drago-assault-85xf.alturaDaRoda` | 0.008494 | m | 8.494 mm [8.344–8.644] | [0.008344, 0.008644] | medicao: acervo/modelagem/ultimate-meteo-l-drago-assault-85xf/medidas-montagem.json | `data/beys/ultimate-meteo-l-drago-assault-85xf.ts` | sim |
| `ultimate-meteo-l-drago-assault-85xf.modos.rapid-hit.giroDaRoda` | 3.14159 | rad | 180 ° | — | fandom: Fusion Wheel - Meteo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo | `data/beys/ultimate-meteo-l-drago-assault-85xf.ts` | não |
| `variares-d-d.alturaDaRoda` | 0.016572 | m | 16.572 mm [16.452–16.692] | [0.016452, 0.016692] | stl: montagem do STL do dono (acervo/modelagem/variares-d-d/ficha.json, hR_mm) | `data/beys/variares-d-d.ts` | sim |
| `variares-d-d.clearWheelSobARoda` | 0.001 | m | 1 mm | — | stl: montagem do STL do dono (acervo/modelagem/variares-d-d), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/variares-d-d.ts` | não |
| `variares-d-d.faceSobARoda` | 0.001949 | m | 1.949 mm | — | stl: montagem do STL do dono (acervo/modelagem/variares-d-d), fundo da roda menos fundo da peça na pose de fábrica | `data/beys/variares-d-d.ts` | não |
| `vulcan-cetus-r145ds.alturaDaRoda` | 0.015015 | m | 15.015 mm [14.72–15.31] | [0.01472, 0.01531] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/vulcan-cetus-r145ds.ts` | sim |
| `vulcan-herculeo-130ds.alturaDaRoda` | 0.013935 | m | 13.935 mm [13.64–14.23] | [0.01364, 0.01423] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/vulcan-herculeo-130ds.ts` | sim |
| `vulcan-horogium-bd145rs.alturaDaRoda` | 0.021075 | m | 21.075 mm [20.78–21.37] | [0.02078, 0.02137] | estimativa: encaixe ponta × track, com o BD145 na altura publicada | `data/beys/vulcan-horogium-bd145rs.ts` | sim |
| `vulcan-horuseus-145d-v2.alturaDaRoda` | 0.015458 | m | 15.458 mm [15.338–15.578] | [0.015338, 0.015578] | stl: montagem do STL do dono (acervo/modelagem/vulcan-horuseus-145d-v2/medidas-montagem.json) | `data/beys/vulcan-horuseus-145d-v2.ts` | sim |
| `vulcan-horuseus-145d.alturaDaRoda` | 0.015205 | m | 15.205 mm [14.91–15.5] | [0.01491, 0.0155] | estimativa: encaixe ponta × track dos beys com STL | `data/beys/vulcan-horuseus-145d.ts` | sim |
| `wing-pegasis-90wf.alturaDaRoda` | 0.010267 | m | 10.267 mm [10.147–10.387] | [0.010147, 0.010387] | stl: montagem do STL do dono (acervo/modelagem/wing-pegasis-90wf/ficha.json, hR_mm) | `data/beys/wing-pegasis-90wf.ts` | sim |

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
| `estadios.arena.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/arena.ts` | sim |
| `estadios.arena.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/arena.ts` | sim |
| `estadios.arena.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/arena.ts` | sim |
| `estadios.arena.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/arena.ts` | sim |
| `estadios.arena.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/arena.ts` | sim |
| `estadios.arena.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/arena.ts` | sim |
| `estadios.arena.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/arena.ts` | sim |
| `estadios.arena.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/arena.ts` | sim |
| `estadios.arena.escala` | 1 | – | — | — | medicao: pipeline/alturas-arena.ts | `data/estadios/arena.ts` | não |
| `estadios.arena.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: beyblade-arena src/sim/constants.ts:19 | `data/estadios/arena.ts` | sim |
| `estadios.arena.soleira` | 0.005 | m | 5 mm [0–6] | [0, 0.006] | design: trilha soleira-ajuste: pedido do dono (04-10-2026), subir ou descer a soleira | `data/estadios/arena.ts` | sim, com tuning |
| `estadios.bb10-liso.bacia.profundidade` | 0.0034 | m | 3.4 mm [1.5–5.3] | [0.0015, 0.0053] | design: nenhuma fonte mede a profundidade | `data/estadios/bb10-liso.ts` | sim |
| `estadios.bb10-liso.bacia.raio` | 0.11 | m | 110 mm [100–120] | [0.1, 0.12] | design: nenhuma fonte mede a tigela do BB-10 | `data/estadios/bb10-liso.ts` | sim |
| `estadios.bb10-liso.bacia.raioDisco` | 0.095 | m | 95 mm | — | dump-3ds: bb_1 | `data/estadios/bb10-liso.ts` | não |
| `estadios.bb10-liso.contato.borracha.atrito` | 0.244949 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/bb10-liso.ts` | sim, com tuning |
| `estadios.bb10-liso.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/bb10-liso.ts` | sim |
| `estadios.bb10-liso.contato.metal.atrito` | 0.0374684 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/bb10-liso.ts` | sim, com tuning |
| `estadios.bb10-liso.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/bb10-liso.ts` | sim |
| `estadios.bb10-liso.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/bb10-liso.ts` | sim |
| `estadios.bb10-liso.contato.plastico.atrito` | 0.1 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/bb10-liso.ts` | sim, com tuning |
| `estadios.bb10-liso.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/bb10-liso.ts` | sim |
| `estadios.bb10-liso.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/bb10-liso.ts` | sim |
| `estadios.bb10-liso.crista.altura` | 0.00212 | m | 2.12 mm [1.5–3] | [0.0015, 0.003] | design: worldbeyblade.org Thread-The-Tornado-Ridge-height-in-select-stadiums | `data/estadios/bb10-liso.ts` | sim, com tuning |
| `estadios.bb10-liso.crista.flancoDentro` | 0.0025 | m | 2.5 mm [2.2–3] | [0.0022, 0.003] | design: Beywiki: aresta fina do lado do centro; grade do BB-10 é de 1 mm: flanco de menos de ~2 células vira degrau serrilhado; normal da ponta a menos de 60° da vertical pede declive total < √3: 1,5·A/w + 0,28 < √3 ⇒ w > 1,5·A/(√3 − 0,28) = 2,19 mm para A = 2,12; a grade aperta | `data/estadios/bb10-liso.ts` | sim, com tuning |
| `estadios.bb10-liso.crista.flancoFora` | 0.017 | m | 17 mm [11.4–20] | [0.0114, 0.02] | design: conta: sem vale atrás da crista com o declive 0,28 da tigela; faixa acoplada à altura (validada na compilação) | `data/estadios/bb10-liso.ts` | sim, com tuning |
| `estadios.bb10-liso.crista.raio` | 0.125 | m | 125 mm | — | fandom: Beystadium Attack Type | `data/estadios/bb10-liso.ts` | não |
| `estadios.bb10-liso.escala` | 1 | – | — | — | dump-3ds: bb_1 | `data/estadios/bb10-liso.ts` | não |
| `estadios.bb10-liso.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: arcade: margem além da parede até contar como fora | `data/estadios/bb10-liso.ts` | sim |
| `estadios.bb10-sem-bacia.contato.borracha.atrito` | 0.244949 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/bb10-sem-bacia.ts` | sim, com tuning |
| `estadios.bb10-sem-bacia.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/bb10-sem-bacia.ts` | sim |
| `estadios.bb10-sem-bacia.contato.metal.atrito` | 0.0374684 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/bb10-sem-bacia.ts` | sim, com tuning |
| `estadios.bb10-sem-bacia.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/bb10-sem-bacia.ts` | sim |
| `estadios.bb10-sem-bacia.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/bb10-sem-bacia.ts` | sim |
| `estadios.bb10-sem-bacia.contato.plastico.atrito` | 0.1 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/bb10-sem-bacia.ts` | sim, com tuning |
| `estadios.bb10-sem-bacia.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/bb10-sem-bacia.ts` | sim |
| `estadios.bb10-sem-bacia.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/bb10-sem-bacia.ts` | sim |
| `estadios.bb10-sem-bacia.crista.altura` | 0.00212 | m | 2.12 mm [1.5–3] | [0.0015, 0.003] | design: worldbeyblade.org Thread-The-Tornado-Ridge-height-in-select-stadiums | `data/estadios/bb10-sem-bacia.ts` | sim, com tuning |
| `estadios.bb10-sem-bacia.crista.flancoDentro` | 0.0025 | m | 2.5 mm [2.2–3] | [0.0022, 0.003] | design: Beywiki: aresta fina do lado do centro; grade do BB-10 é de 1 mm: flanco de menos de ~2 células vira degrau serrilhado; normal da ponta a menos de 60° da vertical pede declive total < √3: 1,5·A/w + 0,28 < √3 ⇒ w > 1,5·A/(√3 − 0,28) = 2,19 mm para A = 2,12; a grade aperta | `data/estadios/bb10-sem-bacia.ts` | sim, com tuning |
| `estadios.bb10-sem-bacia.crista.flancoFora` | 0.017 | m | 17 mm [11.4–20] | [0.0114, 0.02] | design: conta: sem vale atrás da crista com o declive 0,28 da tigela; faixa acoplada à altura (validada na compilação) | `data/estadios/bb10-sem-bacia.ts` | sim, com tuning |
| `estadios.bb10-sem-bacia.crista.raio` | 0.125 | m | 125 mm | — | fandom: Beystadium Attack Type | `data/estadios/bb10-sem-bacia.ts` | não |
| `estadios.bb10-sem-bacia.escala` | 1 | – | — | — | dump-3ds: bb_1 | `data/estadios/bb10-sem-bacia.ts` | não |
| `estadios.bb10-sem-bacia.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: arcade: margem além da parede até contar como fora | `data/estadios/bb10-sem-bacia.ts` | sim |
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
| `estadios.burst-custom.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/burst-custom.ts` | sim |
| `estadios.burst-custom.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/burst-custom.ts` | sim |
| `estadios.burst-custom.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/burst-custom.ts` | sim |
| `estadios.burst-custom.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/burst-custom.ts` | sim |
| `estadios.burst-custom.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/burst-custom.ts` | sim |
| `estadios.burst-custom.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/burst-custom.ts` | sim |
| `estadios.burst-custom.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/burst-custom.ts` | sim |
| `estadios.burst-custom.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/burst-custom.ts` | sim |
| `estadios.burst-custom.escala` | 1 | – | — | — | stl: assets-usuario/downloads-2026-10-03/Custom BeyBlade Burst Stadium/tinker.obj | `data/estadios/burst-custom.ts` | não |
| `estadios.burst-custom.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/burst-custom.ts` | sim |
| `estadios.caneruyank-octogono.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/caneruyank-octogono.ts` | sim |
| `estadios.caneruyank-octogono.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/caneruyank-octogono.ts` | sim |
| `estadios.caneruyank-octogono.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/caneruyank-octogono.ts` | sim |
| `estadios.caneruyank-octogono.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/caneruyank-octogono.ts` | sim |
| `estadios.caneruyank-octogono.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/caneruyank-octogono.ts` | sim |
| `estadios.caneruyank-octogono.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/caneruyank-octogono.ts` | sim |
| `estadios.caneruyank-octogono.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/caneruyank-octogono.ts` | sim |
| `estadios.caneruyank-octogono.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/caneruyank-octogono.ts` | sim |
| `estadios.caneruyank-octogono.escala` | 1 | – | — | — | stl: malhas-imprimiveis/thingiverse-4257097-beyblade-stadium/Beyblade_Stadium_.stl | `data/estadios/caneruyank-octogono.ts` | não |
| `estadios.caneruyank-octogono.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/caneruyank-octogono.ts` | sim |
| `estadios.ds-dead-or-alive.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/ds-dead-or-alive.ts` | sim |
| `estadios.ds-dead-or-alive.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/ds-dead-or-alive.ts` | sim |
| `estadios.ds-dead-or-alive.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/ds-dead-or-alive.ts` | sim |
| `estadios.ds-dead-or-alive.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/ds-dead-or-alive.ts` | sim |
| `estadios.ds-dead-or-alive.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/ds-dead-or-alive.ts` | sim |
| `estadios.ds-dead-or-alive.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/ds-dead-or-alive.ts` | sim |
| `estadios.ds-dead-or-alive.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/ds-dead-or-alive.ts` | sim |
| `estadios.ds-dead-or-alive.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/ds-dead-or-alive.ts` | sim |
| `estadios.ds-dead-or-alive.escala` | 1 | – | — | — | medicao: rips-jogos/ds_metal-fusion-cyber-pegasus/modelos/294094_Stages_Dead_or_Alive | `data/estadios/ds-dead-or-alive.ts` | não |
| `estadios.ds-dead-or-alive.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/ds-dead-or-alive.ts` | sim |
| `estadios.ds-gravel.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/ds-gravel.ts` | sim |
| `estadios.ds-gravel.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/ds-gravel.ts` | sim |
| `estadios.ds-gravel.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/ds-gravel.ts` | sim |
| `estadios.ds-gravel.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/ds-gravel.ts` | sim |
| `estadios.ds-gravel.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/ds-gravel.ts` | sim |
| `estadios.ds-gravel.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/ds-gravel.ts` | sim |
| `estadios.ds-gravel.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/ds-gravel.ts` | sim |
| `estadios.ds-gravel.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/ds-gravel.ts` | sim |
| `estadios.ds-gravel.escala` | 1 | – | — | — | medicao: rips-jogos/ds_metal-fusion-cyber-pegasus/modelos/294096_Stages_Gravel | `data/estadios/ds-gravel.ts` | não |
| `estadios.ds-gravel.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/ds-gravel.ts` | sim |
| `estadios.ds-ice.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/ds-ice.ts` | sim |
| `estadios.ds-ice.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/ds-ice.ts` | sim |
| `estadios.ds-ice.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/ds-ice.ts` | sim |
| `estadios.ds-ice.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/ds-ice.ts` | sim |
| `estadios.ds-ice.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/ds-ice.ts` | sim |
| `estadios.ds-ice.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/ds-ice.ts` | sim |
| `estadios.ds-ice.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/ds-ice.ts` | sim |
| `estadios.ds-ice.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/ds-ice.ts` | sim |
| `estadios.ds-ice.escala` | 1 | – | — | — | medicao: rips-jogos/ds_metal-fusion-cyber-pegasus/modelos/294097_Stages_Ice | `data/estadios/ds-ice.ts` | não |
| `estadios.ds-ice.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/ds-ice.ts` | sim |
| `estadios.ds-normal.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/ds-normal.ts` | sim |
| `estadios.ds-normal.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/ds-normal.ts` | sim |
| `estadios.ds-normal.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/ds-normal.ts` | sim |
| `estadios.ds-normal.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/ds-normal.ts` | sim |
| `estadios.ds-normal.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/ds-normal.ts` | sim |
| `estadios.ds-normal.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/ds-normal.ts` | sim |
| `estadios.ds-normal.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/ds-normal.ts` | sim |
| `estadios.ds-normal.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/ds-normal.ts` | sim |
| `estadios.ds-normal.escala` | 1 | – | — | — | medicao: rips-jogos/ds_metal-fusion-cyber-pegasus/modelos/294093_Stages_Normal | `data/estadios/ds-normal.ts` | não |
| `estadios.ds-normal.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/ds-normal.ts` | sim |
| `estadios.ds-tournament.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/ds-tournament.ts` | sim |
| `estadios.ds-tournament.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/ds-tournament.ts` | sim |
| `estadios.ds-tournament.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/ds-tournament.ts` | sim |
| `estadios.ds-tournament.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/ds-tournament.ts` | sim |
| `estadios.ds-tournament.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/ds-tournament.ts` | sim |
| `estadios.ds-tournament.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/ds-tournament.ts` | sim |
| `estadios.ds-tournament.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/ds-tournament.ts` | sim |
| `estadios.ds-tournament.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/ds-tournament.ts` | sim |
| `estadios.ds-tournament.escala` | 1 | – | — | — | medicao: rips-jogos/ds_metal-fusion-cyber-pegasus/modelos/294095_Stages_Tournament | `data/estadios/ds-tournament.ts` | não |
| `estadios.ds-tournament.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/ds-tournament.ts` | sim |
| `estadios.dump-bb2.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/dump-bb2.ts` | sim |
| `estadios.dump-bb2.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/dump-bb2.ts` | sim |
| `estadios.dump-bb2.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/dump-bb2.ts` | sim |
| `estadios.dump-bb2.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/dump-bb2.ts` | sim |
| `estadios.dump-bb2.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/dump-bb2.ts` | sim |
| `estadios.dump-bb2.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/dump-bb2.ts` | sim |
| `estadios.dump-bb2.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/dump-bb2.ts` | sim |
| `estadios.dump-bb2.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/dump-bb2.ts` | sim |
| `estadios.dump-bb2.escala` | 1 | – | — | — | dump-3ds: bb_2 | `data/estadios/dump-bb2.ts` | não |
| `estadios.dump-bb2.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/dump-bb2.ts` | sim |
| `estadios.dump-bb3.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/dump-bb3.ts` | sim |
| `estadios.dump-bb3.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/dump-bb3.ts` | sim |
| `estadios.dump-bb3.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/dump-bb3.ts` | sim |
| `estadios.dump-bb3.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/dump-bb3.ts` | sim |
| `estadios.dump-bb3.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/dump-bb3.ts` | sim |
| `estadios.dump-bb3.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/dump-bb3.ts` | sim |
| `estadios.dump-bb3.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/dump-bb3.ts` | sim |
| `estadios.dump-bb3.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/dump-bb3.ts` | sim |
| `estadios.dump-bb3.escala` | 1 | – | — | — | dump-3ds: bb_3 | `data/estadios/dump-bb3.ts` | não |
| `estadios.dump-bb3.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/dump-bb3.ts` | sim |
| `estadios.dump-bb4-sem-bolsos.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/dump-bb4-sem-bolsos.ts` | sim |
| `estadios.dump-bb4-sem-bolsos.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/dump-bb4-sem-bolsos.ts` | sim |
| `estadios.dump-bb4-sem-bolsos.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/dump-bb4-sem-bolsos.ts` | sim |
| `estadios.dump-bb4-sem-bolsos.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/dump-bb4-sem-bolsos.ts` | sim |
| `estadios.dump-bb4-sem-bolsos.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/dump-bb4-sem-bolsos.ts` | sim |
| `estadios.dump-bb4-sem-bolsos.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/dump-bb4-sem-bolsos.ts` | sim |
| `estadios.dump-bb4-sem-bolsos.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/dump-bb4-sem-bolsos.ts` | sim |
| `estadios.dump-bb4-sem-bolsos.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/dump-bb4-sem-bolsos.ts` | sim |
| `estadios.dump-bb4-sem-bolsos.escala` | 1 | – | — | — | dump-3ds: bb_4 | `data/estadios/dump-bb4-sem-bolsos.ts` | não |
| `estadios.dump-bb4-sem-bolsos.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/dump-bb4-sem-bolsos.ts` | sim |
| `estadios.dump-bb4.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/dump-bb4.ts` | sim |
| `estadios.dump-bb4.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/dump-bb4.ts` | sim |
| `estadios.dump-bb4.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/dump-bb4.ts` | sim |
| `estadios.dump-bb4.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/dump-bb4.ts` | sim |
| `estadios.dump-bb4.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/dump-bb4.ts` | sim |
| `estadios.dump-bb4.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/dump-bb4.ts` | sim |
| `estadios.dump-bb4.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/dump-bb4.ts` | sim |
| `estadios.dump-bb4.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/dump-bb4.ts` | sim |
| `estadios.dump-bb4.escala` | 1 | – | — | — | dump-3ds: bb_4 | `data/estadios/dump-bb4.ts` | não |
| `estadios.dump-bb4.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/dump-bb4.ts` | sim |
| `estadios.dump-bb5.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/dump-bb5.ts` | sim |
| `estadios.dump-bb5.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/dump-bb5.ts` | sim |
| `estadios.dump-bb5.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/dump-bb5.ts` | sim |
| `estadios.dump-bb5.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/dump-bb5.ts` | sim |
| `estadios.dump-bb5.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/dump-bb5.ts` | sim |
| `estadios.dump-bb5.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/dump-bb5.ts` | sim |
| `estadios.dump-bb5.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/dump-bb5.ts` | sim |
| `estadios.dump-bb5.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/dump-bb5.ts` | sim |
| `estadios.dump-bb5.escala` | 1 | – | — | — | dump-3ds: bb_5 | `data/estadios/dump-bb5.ts` | não |
| `estadios.dump-bb5.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/dump-bb5.ts` | sim |
| `estadios.dump-bb6.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/dump-bb6.ts` | sim |
| `estadios.dump-bb6.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/dump-bb6.ts` | sim |
| `estadios.dump-bb6.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/dump-bb6.ts` | sim |
| `estadios.dump-bb6.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/dump-bb6.ts` | sim |
| `estadios.dump-bb6.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/dump-bb6.ts` | sim |
| `estadios.dump-bb6.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/dump-bb6.ts` | sim |
| `estadios.dump-bb6.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/dump-bb6.ts` | sim |
| `estadios.dump-bb6.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/dump-bb6.ts` | sim |
| `estadios.dump-bb6.escala` | 1 | – | — | — | dump-3ds: bb_6 | `data/estadios/dump-bb6.ts` | não |
| `estadios.dump-bb6.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/dump-bb6.ts` | sim |
| `estadios.estadio-cardavid3234.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/estadio-cardavid3234.ts` | sim |
| `estadios.estadio-cardavid3234.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/estadio-cardavid3234.ts` | sim |
| `estadios.estadio-cardavid3234.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/estadio-cardavid3234.ts` | sim |
| `estadios.estadio-cardavid3234.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/estadio-cardavid3234.ts` | sim |
| `estadios.estadio-cardavid3234.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/estadio-cardavid3234.ts` | sim |
| `estadios.estadio-cardavid3234.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/estadio-cardavid3234.ts` | sim |
| `estadios.estadio-cardavid3234.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/estadio-cardavid3234.ts` | sim |
| `estadios.estadio-cardavid3234.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/estadio-cardavid3234.ts` | sim |
| `estadios.estadio-cardavid3234.escala` | 1.8 | – | — | — | stl: acervo/modelagem/estadio-cardavid3234/ficha.json; fator de design pedido pelo dono, 04-10-2026: "são muito pequenos" | `data/estadios/estadio-cardavid3234.ts` | não |
| `estadios.estadio-cardavid3234.escalaAltura` | 1.25 | – | — | — | stl: acervo/modelagem/estadio-cardavid3234/ficha.json; fator de design pedido pelo dono, 04-10-2026: "mais inclinados" | `data/estadios/estadio-cardavid3234.ts` | não |
| `estadios.estadio-cardavid3234.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/estadio-cardavid3234.ts` | sim |
| `estadios.estadio-ikpoo-modular.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/estadio-ikpoo-modular.ts` | sim |
| `estadios.estadio-ikpoo-modular.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/estadio-ikpoo-modular.ts` | sim |
| `estadios.estadio-ikpoo-modular.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/estadio-ikpoo-modular.ts` | sim |
| `estadios.estadio-ikpoo-modular.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/estadio-ikpoo-modular.ts` | sim |
| `estadios.estadio-ikpoo-modular.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/estadio-ikpoo-modular.ts` | sim |
| `estadios.estadio-ikpoo-modular.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/estadio-ikpoo-modular.ts` | sim |
| `estadios.estadio-ikpoo-modular.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/estadio-ikpoo-modular.ts` | sim |
| `estadios.estadio-ikpoo-modular.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/estadio-ikpoo-modular.ts` | sim |
| `estadios.estadio-ikpoo-modular.escala` | 1.85 | – | — | — | stl: acervo/modelagem/estadio-ikpoo-modular/ficha.json; fator de design pedido pelo dono, 04-10-2026: "são muito pequenos" | `data/estadios/estadio-ikpoo-modular.ts` | não |
| `estadios.estadio-ikpoo-modular.escalaAltura` | 1.8 | – | — | — | stl: acervo/modelagem/estadio-ikpoo-modular/ficha.json; fator de design pedido pelo dono, 04-10-2026: "mais inclinados" | `data/estadios/estadio-ikpoo-modular.ts` | não |
| `estadios.estadio-ikpoo-modular.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/estadio-ikpoo-modular.ts` | sim |
| `estadios.hexagono-fixed.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/hexagono-fixed.ts` | sim |
| `estadios.hexagono-fixed.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/hexagono-fixed.ts` | sim |
| `estadios.hexagono-fixed.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/hexagono-fixed.ts` | sim |
| `estadios.hexagono-fixed.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/hexagono-fixed.ts` | sim |
| `estadios.hexagono-fixed.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/hexagono-fixed.ts` | sim |
| `estadios.hexagono-fixed.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/hexagono-fixed.ts` | sim |
| `estadios.hexagono-fixed.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/hexagono-fixed.ts` | sim |
| `estadios.hexagono-fixed.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/hexagono-fixed.ts` | sim |
| `estadios.hexagono-fixed.escala` | 1 | – | — | — | stl: malhas-imprimiveis/thingiverse-3340304-beyblade-metal-fight-hexagon-stadium/BeyStadium_Fixed.stl | `data/estadios/hexagono-fixed.ts` | não |
| `estadios.hexagono-fixed.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/hexagono-fixed.ts` | sim |
| `estadios.hexagono-flatbottom.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/hexagono-flatbottom.ts` | sim |
| `estadios.hexagono-flatbottom.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/hexagono-flatbottom.ts` | sim |
| `estadios.hexagono-flatbottom.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/hexagono-flatbottom.ts` | sim |
| `estadios.hexagono-flatbottom.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/hexagono-flatbottom.ts` | sim |
| `estadios.hexagono-flatbottom.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/hexagono-flatbottom.ts` | sim |
| `estadios.hexagono-flatbottom.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/hexagono-flatbottom.ts` | sim |
| `estadios.hexagono-flatbottom.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/hexagono-flatbottom.ts` | sim |
| `estadios.hexagono-flatbottom.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/hexagono-flatbottom.ts` | sim |
| `estadios.hexagono-flatbottom.escala` | 1 | – | — | — | stl: malhas-imprimiveis/thingiverse-3340374-beyblade-metal-fight-hexagon-stadium-2/BeyStadium_Fixed_FlatBottom.stl | `data/estadios/hexagono-flatbottom.ts` | não |
| `estadios.hexagono-flatbottom.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/hexagono-flatbottom.ts` | sim |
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
| `estadios.pigworthy-centro.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/pigworthy-centro.ts` | sim |
| `estadios.pigworthy-centro.contato.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | estimativa: borracha amortece o impacto | `data/estadios/pigworthy-centro.ts` | sim |
| `estadios.pigworthy-centro.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/pigworthy-centro.ts` | sim |
| `estadios.pigworthy-centro.contato.metal.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/pigworthy-centro.ts` | sim |
| `estadios.pigworthy-centro.contato.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | literatura: aço × ABS/POM | `data/estadios/pigworthy-centro.ts` | sim |
| `estadios.pigworthy-centro.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/pigworthy-centro.ts` | sim |
| `estadios.pigworthy-centro.contato.plastico.escoamento` | 0.275 | m/s | — | [0.05, 0.5] | estimativa: plástico duro: viscoelástico, deforma em choque forte; ordem de grandeza | `data/estadios/pigworthy-centro.ts` | sim |
| `estadios.pigworthy-centro.contato.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | estimativa: plástico duro contra plástico duro | `data/estadios/pigworthy-centro.ts` | sim |
| `estadios.pigworthy-centro.escala` | 1 | – | — | — | stl: malhas-imprimiveis/thingiverse-4150726-beyblade-stadium/Bey_Stadium2_Center.stl | `data/estadios/pigworthy-centro.ts` | não |
| `estadios.pigworthy-centro.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/pigworthy-centro.ts` | sim |

## Física

Coeficientes globais (`data/fisica.ts`).

| Chave | Valor (SI) | Unidade | Em unidade humana | Faixa (SI) | Fonte | Origem | Calibrável |
|---|---|---|---|---|---|---|---|
| `fisica.arFormato` | 1 | – | — | [1, 8] | design: multiplicador de formato sobre o disco liso (limite inferior) | `data/fisica.ts` | sim, com tuning |
| `fisica.arSoNoEixo` | 0 | 0/1 | — | [0, 1] | design: arrasto do ar só na componente axial de L (contato-chao.ts, aplicarArrasto) | `data/fisica.ts` | sim, com tuning |
| `fisica.choqueFechamentoGeometrico` | 0 | 0/1 | — | [0, 1] | design: a folga do choque bey × bey fecha pela geometria dos dois contornos girados, não pela velocidade de um ponto no ar | `data/fisica.ts` | sim, com tuning |
| `fisica.choqueNormalLimitada` | 0.5 | 0/1 | — | [0, 1] | design: limite do ângulo da normal do choque bey × bey (normal-contato.ts) | `data/fisica.ts` | sim |
| `fisica.choqueNormalPorForca` | 0.5 | 0/1 | — | [0, 1] | design: normal limitada pela força da pancada: toque leve quase radial, golpe forte com o flanco (smash) | `data/fisica.ts` | sim |
| `fisica.choqueQuiqueGeometrico` | 0.5 | 0/1 | — | [0, 1] | design: o especulativo bey × bey quica pela aproximação dos centros, não pela velocidade do ponto girando | `data/fisica.ts` | sim |
| `fisica.choqueSemQuiqueEspeculativo` | 0 | 0/1 | — | [0, 1] | design: o choque bey × bey só quica quando os contornos se tocam (src/sim/preparar.ts) | `data/fisica.ts` | sim, com tuning |
| `fisica.choqueTangenteMax` | 0.25 | – | — | [0, 0.5] | design: tan do ângulo máximo normal × radial no choque | `data/fisica.ts` | sim |
| `fisica.choqueVelocidadeForte` | 1.1 | m/s | — | [0.2, 2] | design: aproximação dos centros (m/s) a partir da qual vale a normal do flanco inteira | `data/fisica.ts` | sim |
| `fisica.contatoBolaExato` | 1 | 0/1 | — | [0, 1] | design: contato exato esfera × relevo da ponta bola (tips/bola.ts) | `data/fisica.ts` | sim, com tuning |
| `fisica.correcaoChaoMaxima` | 1 | m/s | — | [0.01, 1] | design: teto da correção de penetração da ponta e da roda × estádio (preparar.ts) | `data/fisica.ts` | sim, com tuning |
| `fisica.cristaSegura` | 0.5 | 0/1 | — | [0, 1] | design: a Tornado Ridge real prende a ponta (pedido do dono, 05-10-2026) | `data/fisica.ts` | sim |
| `fisica.cristaSeguraVelocidade` | 0.6 | m/s | — | [0.2, 1] | design: velocidade radial a partir da qual o bey passa a crista (abaixo dela, para antes do pico) | `data/fisica.ts` | sim |
| `fisica.mesa.largura` | 1.2 | m | 1200 mm [1000–1400] | [1, 1.4] | design: mesa em volta do estádio (decisão do dono, 03-10-2026) | `data/fisica.ts` | sim |
| `fisica.mesa.profundidade` | 0.8 | m | 800 mm [600–1000] | [0.6, 1] | design: mesa em volta do estádio (decisão do dono, 03-10-2026) | `data/fisica.ts` | sim |
| `fisica.mesa.queda` | 0.75 | m | 750 mm [700–800] | [0.7, 0.8] | design: altura de mesa comum | `data/fisica.ts` | sim |
| `fisica.normalGradienteExato` | 0 | 0/1 | — | [0, 1] | design: normal do chão de grade = gradiente exato da altura bilinear (src/sim/chao-grade.ts) | `data/fisica.ts` | sim, com tuning |
| `fisica.paradoSegue` | 0.5 | 0/1 | — | [0, 1] | design: o bey parado (sem giro ou tombado) segue simulado e desliza até assentar (pedido do dono, 05-10-2026) | `data/fisica.ts` | sim |
| `fisica.pontaCsComposta` | 0.5 | 0/1 | — | [0, 1] | design: ponta composta da CS: ápice de plástico (μ e raioGiro da S) e anel de borracha que toca só inclinado (sim/tips/composta.ts) | `data/fisica.ts` | sim |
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
| `arcade.atracao.familia` | 0 | – | — | [0, 1] | design: claude---(busca-familia) toggle: 1 = cada bey busca o outro pelo peso da forma da ponta (ataque busca, stamina e defesa quase não; src/content/busca-familia.ts); 0 = a atração de hoje, igual nos dois | `data/arcade.ts` | sim, com tuning |
| `arcade.atracao.forca` | 0.02 | N | — | [0, 0.1] | design: arcade: os beys se atraem sempre um pouco (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.atkBase` | 0.1 | – | — | [0, 0.5] | design: arcade: ATK bruto que vira o piso | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.atkTopo` | 2.3 | – | — | [1.2, 3] | design: arcade: ATK bruto que vira o teto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.coiceBase` | 1 | – | — | [1, 5] | design: v3: ganho base g do coice: o Δv horizontal × g no 1º passo do impacto; 1 = desligado | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.coiceRearme` | 6 | passos | — | [1, 60] | design: v3: passos sem impulso para o par rearmar o coice base (6 passos = 3 ms a 2 kHz) | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.coiceVmin` | 0.3 | m/s | — | [0, 3] | design: v3: aproximação mínima (m/s) para o coice base disparar; abaixo, o contato não conta como impacto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.defBase` | 0.75 | – | — | [0.6, 1] | design: arcade: DEF bruto que vira o piso | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.defTopo` | 1.6 | – | — | [1.2, 2] | design: arcade: DEF bruto que vira o teto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.empurraoTipo` | 0.2 | – | — | [0, 0.3] | design: arcade: o tipo oficial (Beywiki) soma isto no atributo dele (equilíbrio: um terço em cada) | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.escalaAtk` | 0.4135 | – | — | [0.4135, 0.4135] | design: arcade: a escala (IQR/1,349) do ATK bruto, catálogo de 46 beys, 04-10-2026 | `data/arcade.ts` | sim |
| `arcade.atributos.escalaDef` | 0.3044 | – | — | [0.3044, 0.3044] | design: arcade: a escala (IQR/1,349) do DEF bruto, catálogo de 46 beys, 04-10-2026 | `data/arcade.ts` | sim |
| `arcade.atributos.escalaSta` | 4.7025 | s | — | [4.7025, 4.7025] | design: arcade: a escala (IQR/1,349) do STA bruto (vida em s), catálogo de 46 beys, 04-10-2026 | `data/arcade.ts` | sim |
| `arcade.atributos.limiteMax` | 3 | – | — | [2, 4] | design: arcade: o maior valor que o ajuste do dono aceita | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.limiteMin` | 0.3 | – | — | [0.2, 0.6] | design: arcade: o menor valor que o ajuste do dono aceita | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.medianaAtk` | 0.7521 | – | — | [0.7521, 0.7521] | design: arcade: a mediana do ATK bruto, catálogo de 46 beys, 04-10-2026 | `data/arcade.ts` | sim |
| `arcade.atributos.medianaDef` | 1.1338 | – | — | [1.1338, 1.1338] | design: arcade: a mediana do DEF bruto, catálogo de 46 beys, 04-10-2026 | `data/arcade.ts` | sim |
| `arcade.atributos.medianaSta` | 33.0682 | s | — | [33.0682, 33.0682] | design: arcade: a mediana do STA bruto (vida em s), catálogo de 46 beys, 04-10-2026 | `data/arcade.ts` | sim |
| `arcade.atributos.modelo` | 1 | 0/1/2 | — | [0, 2] | design: atributos: 0 = atual; 1 = v3 (notas das peças e aplicação corrigida); 2 = v4: v3 + choque dinâmico, coice por tipo, tombo protegido e triângulo v4 | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.notaK` | 0.1 | 1/nota | — | [0, 0.18] | design: v3: mult = 1 + (nota - 5) × k; padrão 0,1, faixa mantém mult positivo | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoBorracha` | 1 | – | — | [0, 2] | design: arcade: a borracha do contorno absorve a batida | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoForma` | 0.2 | – | — | [0, 0.5] | design: arcade: a ponta de bola segura o centro; a afiada cede | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoRedonda` | 0.3 | – | — | [0, 1] | design: arcade: quanto a ponta de bola ou afiada conta como agressão | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoSmash` | 3 | – | — | [0, 10] | design: arcade: quanto os dentes da roda somam no ATK | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pisoAtributo` | 0.6 | – | — | [0.5, 0.8] | design: arcade: o menor atributo | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.staBase` | 25 | s | — | [20, 30] | design: arcade: vida (s) que vira o piso | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.staRelativa` | 0 | – | — | [0, 1] | design: claude---(sta-relativa) arcade: STA relativo ao elenco, independente da calibração (src/content/atributos-arcade.ts) (decisão do dono, 05-10-2026: "STA relativo ao elenco") | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.staTopo` | 45 | s | — | [40, 50] | design: arcade: vida (s) que vira o teto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.tetoAtributo` | 1.6 | – | — | [1.4, 2] | design: arcade: o maior atributo | `data/arcade.ts` | sim, com tuning |
| `arcade.cenario.escolha` | 0 | 0 a 7 | — | [0, 7] | design: tela: cenário bg1 a bg6 ou o bg da demo do 3DS em volta do estádio; 0 = nenhum, 1 a 7 = o cenário | `data/arcade.ts` | sim, com tuning |
| `arcade.choque.forca` | 45 | N | — | [40, 125] | design: arcade: a porrada do 1º choque (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.dano.escalaDano` | 500 | rad/s/(N·s) | — | [0, 6000] | design: arcade: o ataque tira mais giro do que leva (pedido dele em 03-10-2026: "o libra vai tomar mais") | `data/arcade.ts` | sim, com tuning |
| `arcade.dano.rampa` | 1.25 | s | — | [0.5, 2] | design: arcade: o 1º choque não decide a rodada | `data/arcade.ts` | sim, com tuning |
| `arcade.dano.tetoDano` | 0.2 | – | — | [0.1, 0.3] | design: arcade: ninguém morre numa batida só | `data/arcade.ts` | sim, com tuning |
| `arcade.ds3.efeitos` | 0 | 0/1 | — | [0, 1] | design: tela: os 13 efeitos do 3DS (faíscas, onda de choque, vento, rastro, aura) por cima do look de impacto (0 = desligado, 1 = ligado); só vira padrão depois que ele aprovar | `data/arcade.ts` | sim, com tuning |
| `arcade.ds3.sons` | 0 | 0/1 | — | [0, 1] | design: som: o conjunto de sons do 3DS no lugar dos do Gemini (0 = desligado, 1 = ligado); só vira padrão depois que ele aprovar | `data/arcade.ts` | sim, com tuning |
| `arcade.equilibrio.elastico` | 0 | 1/s | — | [0, 50] | design: toggle em teste (04-10-2026): κ (1/s) do teto de vantagem: quem passa do teto de giro sobre o outro perde giro; 0 = hoje | `data/arcade.ts` | sim, com tuning |
| `arcade.equilibrio.inclinacao` | 0 | – | — | [0, 4] | design: toggle em teste (04-10-2026): β do ΔL horizontal do choque, g = 1 + β·(\|L_i\| − \|L_j\|)/(\|L_i\| + \|L_j\|); 0 = hoje | `data/arcade.ts` | sim, com tuning |
| `arcade.equilibrio.recuo` | 0 | – | — | [0, 4] | design: toggle em teste (04-10-2026): β do Δv horizontal do choque, f = 1 + β·(m_i − m_j)/(m_i + m_j); 0 = hoje | `data/arcade.ts` | sim, com tuning |
| `arcade.equilibrio.tetoElastico` | 0.1 | – | — | [0, 1] | design: fração acima do giro médio dos outros a partir da qual o elástico age | `data/arcade.ts` | sim, com tuning |
| `arcade.estabilidade.amortecimento` | 100 | 1/s | — | [0, 300] | design: arcade: o bey não cambaleia (pedido dele em 04-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.estabilidade.firmeza` | 3 | 1/s | — | [0, 6] | design: arcade: o bey inclina e balança menos (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.ar` | 0.6 | – | — | [0.2, 1] | design: arcade: o giro dura mais (pedido dele em 03-10-2026: "o rpm cai muito rápido") | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.pancada` | 0.6 | – | — | [0, 1] | design: arcade: as batidas drenam menos giro (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.parede` | 0 | – | — | [0, 1] | design: arcade: a raspada da roda no talude drena menos giro (0 = desligado, como antes) | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.ponta` | 0.6 | – | — | [0.2, 1] | design: arcade: a ponta gasta menos giro (pedido dele em 03-10-2026: o Galaxy de ponta de borracha morre rápido) | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.teto` | 0 | – | — | [0, 1] | design: arcade: nenhuma devolução (ponta, parede, batida) deixa o giro de um bey subir no passo (0 = desligado, como antes) | `data/arcade.ts` | sim, com tuning |
| `arcade.imaCentro.aceleracao` | 4 | m/s² | — | [0, 40] | design: arcade: o puxão para o centro na parede (queixa dele em 04-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.imaCentro.inicio` | 0.6 | – | — | [0.3, 0.9] | design: arcade: onde o ímã começa, fração do raio do estádio | `data/arcade.ts` | sim, com tuning |
| `arcade.imaCentro.ligado` | 0 | 0/1 | — | [0, 1] | design: arcade: liga o ímã do centro (0 = desligado, 1 = ligado); só vira padrão depois que ele aprovar | `data/arcade.ts` | sim, com tuning |
| `arcade.imaCentro.vReferencia` | 0.3 | m/s | — | [0.3, 3] | design: arcade: a força cresce com a velocidade em volta do centro | `data/arcade.ts` | sim, com tuning |
| `arcade.jogo.velocidade` | 1 | – | — | [1, 1.5] | design: arcade: o jogo mais rápido (pedido dele em 03-10-2026: anda devagar pela arena) | `data/arcade.ts` | sim, com tuning |
| `arcade.lancador.forcaJogador` | 1 | – | — | [0.6, 1.2] | design: arcade: a força que o jogador escolhe no lançamento (ajuste simples até a tela existir) | `data/arcade.ts` | sim, com tuning |
| `arcade.lancador.forcaMax` | 1 | – | — | [0.8, 1.2] | design: arcade: puxão mais forte do lançador | `data/arcade.ts` | sim |
| `arcade.lancador.forcaMin` | 0.6 | – | — | [0.3, 0.9] | design: arcade: puxão mais fraco do lançador | `data/arcade.ts` | sim |
| `arcade.lancador.ligado` | 0 | 0/1 | — | [0, 1] | design: toggle em teste (04-10-2026): 0 = desligado, como antes; 1 = a força do lançamento vale | `data/arcade.ts` | sim, com tuning |
| `arcade.lancador3d.ligado` | 0 | 0/1 | — | [0, 1] | design: tela: o lançador 3D (Thingiverse 6092199) segura cada bey na contagem e recua no GO; 0 = desligado, como antes | `data/arcade.ts` | sim, com tuning |
| `arcade.oficina.ligado` | 1 | 0/1 | — | [0, 1] | design: tela: liga a Oficina de combos na seleção (0 = desligada, 1 = ligada); só vira padrão depois que ele aprovar | `data/arcade.ts` | sim, com tuning |
| `arcade.partida.folgaGiro` | 0.03 | – | — | [0.01, 0.2] | design: diferença mínima entre as barras de giro para o relógio dar vitória (fração do giro do começo); abaixo disso é empate e a rodada se repete | `data/arcade.ts` | sim, com tuning |
| `arcade.partida.relogioS` | 0 | s | — | [0, 75] | design: tempo máximo da rodada, s (0 = sem relógio); acabado o tempo, vence a maior barra de giro (ω ÷ ω do começo) com folga, senão empate | `data/arcade.ts` | sim, com tuning |
| `arcade.partida.serie` | 0 | 0/1 | — | [0, 1] | design: tela: a batalha vira série (placar entre rodadas, fim da série, revanche); 0 = uma rodada e R recomeça, como antes | `data/arcade.ts` | sim, com tuning |
| `arcade.ponta.tracao` | 1 | – | — | [0.5, 2] | design: arcade: a ponta agarra mais o chão (pedido dele em 03-10-2026: anda devagar) | `data/arcade.ts` | sim, com tuning |
| `arcade.selecao.comparacao3d` | 0 | 0/1 | — | [0, 1] | design: tela: na comparação do Tab, cada bey em vista de lado (corpo inteiro) girando, do glb real; 0 = desligado, a imagem de antes | `data/arcade.ts` | sim, com tuning |
| `arcade.selecao.paleta` | 1 | 1 a 3 | — | [1, 3] | design: tela: as cores da tela de seleção (1 = neon ciano, 2 = brasa, 3 = galáxia) | `data/arcade.ts` | sim, com tuning |
| `arcade.selecao.variacoes` | 0 | 0/1 | — | [0, 1] | design: tela: variações na grade da seleção: 0 = soltas (cada bey no seu cartão), 1 = agrupadas por besta com o dropdown | `data/arcade.ts` | sim, com tuning |
| `arcade.som.banco` | 0 | 0 ou 1 | — | [0, 1] | design: som: o banco de sons da batalha; 0 = os de hoje, 1 = o banco CC0 da Kenney; só vale depois de npm run sfx | `data/arcade.ts` | sim, com tuning |
| `arcade.triangulo.desgaste` | 0 | – | — | [0, 1] | design: triângulo: fração do dano de giro que o contato lento tira de cada lado × DEF própria; 0 = desligada | `data/arcade.ts` | sim, com tuning |
| `arcade.triangulo.ganho` | 1 | – | — | [0, 4] | design: triângulo: quanto a velocidade de aproximação soma no dano de giro (0 = nada) | `data/arcade.ts` | sim, com tuning |
| `arcade.triangulo.janela` | 1.5 | s | — | [0.3, 4] | design: triângulo: s em que um choque tomado ainda conta na pressão | `data/arcade.ts` | sim, com tuning |
| `arcade.triangulo.ligado` | 0 | 0/1 | — | [0, 1] | design: toggle em teste (04-10-2026): 0 = desligado, como antes; 1 = o triângulo ataque > stamina > defesa > ataque | `data/arcade.ts` | sim, com tuning |
| `arcade.triangulo.pressao` | 0 | – | — | [0, 2] | design: triângulo: ganho do dano por choque recente tomado (×(1 + ganho·choques na janela, até 3)); 0 = desligada | `data/arcade.ts` | sim, com tuning |
| `arcade.triangulo.vReferencia` | 0.5 | m/s | — | [0.2, 2] | design: triângulo: m/s de aproximação que somam `ganho` no dano | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.aberturaS` | 0 | s | — | [0, 3] | design: v4: s do começo da rodada em que todo choque fica em fAbertura (0 = só o 1º de cada par) | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.fAbertura` | 45 | N | — | [30, 60] | design: v4: o teto no 1º impacto de cada par e antes de aberturaS (45 N: 8% de ring-out no 1º choque) | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.fMax` | 125 | N | — | [100, 125] | design: v4: o teto do choque natural; a triagem escolhe entre 100 e 125 N (spec §3.1) | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.fMin` | 30 | N | — | [5, 30] | design: v4: o mínimo de segurança do piso; 30 N, o menor que passou na segurança pela velocidade (seg-*, ef730a19) | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.fRef` | 45 | N | — | [30, 60] | design: v4: a força do choque de hoje (arcade.choque.forca, 45 N); também o piso: nenhum choque fica mais fraco | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.muRef` | 0.0219 | kg | 21.9 g [21.9–21.9] | [0.0219, 0.0219] | design: v4: μ_red de referência, a mediana medida (21,9 g; medida A no v3, cfdef915); congelado | `data/arcade.ts` | sim |
| `arcade.v4.choque.piso` | 0 | 0/1 | — | [0, 1] | design: v4: 1 = a lei do T1 também abaixo do fRef, presa em fMin; 0 = desligado (quebra "nenhum choque mais fraco") | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.vRef` | 0.252 | m/s | — | [0.252, 0.252] | design: v4: aproximação de referência e mínima do impacto, a mediana medida (0,252 m/s; medida A, cfdef915); congelado | `data/arcade.ts` | sim |
| `arcade.v4.coice.kE` | 1 | – | — | [0, 2] | design: v4: ataque → stamina +16% (1) ou +33% (2): os ±10–20% do triângulo do Fire Emblem; varredura {1, 2}; 0 = sem o T2 | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.coice.kR` | 0.5 | – | — | [0, 1] | design: v4: o rebote do ataque na defesa mediana, +12% (0,5) ou +23% (1); varredura {0,5, 1}; 0 = sem o rebote | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.notaKSta` | 0.1 | 1/nota | — | [0.1, 0.14] | design: v4: a STA dura mais; varredura {0,1, 0,14} | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.tombo.gMax` | 1.5 | – | — | [1, 2.24] | design: v4: o teto do g = fatorEquilibrio × fatorDefesa; 1,5 corta só a cauda; 2,24 = sem teto | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.tombo.inclinacao` | 1 | – | — | [0, 4] | design: v4: β_I, a mesma conta e faixa do arcade.equilibrio.inclinacao; 1 pela regra do β_I (REGRA-BETA.md) | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.tombo.kD` | 0.5 | – | — | [0, 0.5] | design: v4: quanto a DEF tira do tombo; 0,5 com a DEF mediana da defesa (1,231) dá −12% (spec §3.3); varredura {0,5, 0} | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.triangulo.desgaste` | 0.5 | – | — | [0.3, 0.5] | design: v4: o desgaste do contato lento; 0,3 medido na final (52,7%), 0,5 na triagem (70,8%); varredura {0,5, 0,3} | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.triangulo.ganho` | 0 | – | — | [0, 1.5] | design: v4: o ganho do dano pela velocidade; o T1 já põe a velocidade no jn (até 2,5×); varredura {0, 1,5} | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.triangulo.janela` | 1.5 | s | — | [1.5, 1.5] | design: v4: s da janela da pressão, a medida (triangulo-tipos-2-resultado.md) | `data/arcade.ts` | sim |
| `arcade.v4.triangulo.pressao` | 0.4 | – | — | [0.4, 0.4] | design: v4: a pressão de choques seguidos, a medida; com 1, defesa > ataque cai a 42% (triagem c1) | `data/arcade.ts` | sim |
| `arcade.v4.triangulo.vRef` | 0.5 | m/s | — | [0.5, 0.5] | design: v4: aproximação de referência do triângulo, a medida (triangulo-tipos-2-resultado.md) | `data/arcade.ts` | sim |
| `arcade.vida.hp` | 1 | – | — | [1, 3] | design: arcade: mais HP para os beys (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.visual.cameraOrbital` | 1 | 0/1 | — | [0, 1] | design: tela: a câmera orbital (a câmera viva da tecla O) dá a volta no estádio e segue os beys; 1 = ligada, como hoje; 0 = câmera parada | `data/arcade.ts` | sim, com tuning |
| `arcade.visual.efeito` | 0 | 0 a 20 | — | [0, 20] | design: tela: o efeito visual da batalha; 0 = o padrão (impacto arena), 1 em diante = a lista da tecla V (vfx/efeitos-lista.ts) | `data/arcade.ts` | sim, com tuning |
| `controles.barra.enchePorSegundo` | 0.3 | 1/s | — | [0.1, 0.4] | design: beyblade-arena: constants.ts METER_GAIN_PER_SECOND | `data/controles.ts` | sim, com tuning |
| `controles.barra.inicial` | 0.7 | – | — | [0, 1] | design: escolha de design (04-10-2026): o arena começa com a barra vazia | `data/controles.ts` | sim, com tuning |
| `controles.barra.porBatida` | 0.11 | – | — | [0.05, 0.2] | design: beyblade-arena: constants.ts METER_GAIN_PER_HIT | `data/controles.ts` | sim, com tuning |
| `controles.barra.vazia` | 0 | 0/1 | — | [0, 1] | design: gameplay v2, batalha ativa (04-10-2026): o arena começa com a barra vazia; regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.ataque` | 0.35 | – | — | [0.1, 1] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.atrito` | 4 | – | — | [1, 4] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.coice` | 0.15 | – | — | [0.1, 1] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.custo` | 0.65 | – | — | [0.3, 1] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.custoGiro` | 0.04 | – | — | [0, 0.1] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.defesa` | 3 | – | — | [1, 4] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.devolve` | 1.35 | – | — | [0, 3] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.duracao` | 2 | s | — | [1, 3] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.ligado` | 0 | 0/1 | — | [0, 1] | design: plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.perfeitoMult` | 2.2 | – | — | [1, 4] | design: beyblade-arena: constants.ts PERFECT_BLOCK_REFLECT_MULT | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.perfeitoS` | 0.3 | s | — | [0.1, 0.6] | design: beyblade-arena: constants.ts PERFECT_BLOCK_WINDOW | `data/controles.ts` | sim, com tuning |
| `controles.cpu.alcance` | 0.12 | m | 120 mm [50–300] | [0.05, 0.3] | design: beyblade-arena: ai.ts (ataca quando o rival está perto) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.cadencia` | 0.35 | s | — | [0.12, 0.85] | design: beyblade-arena: ai.ts (decide a cada 0,85/0,35/0,12 s: novato, blader, campeão) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.cedeS` | 3 | s | — | [1, 10] | design: beyblade-arena: escolha de design (03-10-2026) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.erroDificil` | 0.03 | – | — | [0, 0.6] | design: beyblade-arena: ai.ts (erra a leitura 45/18/3%) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.erroFacil` | 0.45 | – | — | [0, 0.6] | design: beyblade-arena: ai.ts (erra a leitura 45/18/3%) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.erroLeitura` | 0.18 | – | — | [0, 0.5] | design: beyblade-arena: ai.ts (erra a leitura 45/18/3%) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.erroMedio` | 0.18 | – | — | [0, 0.6] | design: beyblade-arena: ai.ts (erra a leitura 45/18/3%) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.ligado` | 0 | 0/1 | — | [0, 1] | design: plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.cpu.nivel` | 0 | – | — | [0, 3] | design: plano gameplay v2 + brief cpu-esperta (04-10-2026); regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.cpu.pBloqueio` | 0.6 | – | — | [0, 1] | design: beyblade-arena: ai.ts (contra-golpe ao golpe do rival) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.perdendo` | 0.85 | – | — | [0.5, 1] | design: beyblade-arena: ai.ts (esquiva quando está perdendo) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.reacaoDificil` | 0.12 | s | — | [0.05, 1] | design: beyblade-arena: ai.ts (decide a cada 0,12 s: campeão) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.reacaoFacil` | 0.85 | s | — | [0.1, 1] | design: beyblade-arena: ai.ts (decide a cada 0,85 s: novato) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.reacaoMedio` | 0.35 | s | — | [0.1, 1] | design: beyblade-arena: ai.ts (decide a cada 0,35 s: blader) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.velLenta` | 0.15 | m/s | — | [0.02, 1] | design: plano gameplay v2, brief cpu-esperta: Investida quando o rival está lento | `data/controles.ts` | sim, com tuning |
| `controles.cpu.velRapida` | 0.6 | m/s | — | [0.1, 2] | design: plano gameplay v2, brief cpu-esperta: Desvio quando o rival vem rápido | `data/controles.ts` | sim, com tuning |
| `controles.desvio.afastar` | 0.6 | – | — | [0, 1] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.ataque` | 0.5 | – | — | [0.1, 1] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.atrito` | 0.45 | – | — | [0.2, 1] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.bordaFracao` | 0.72 | – | — | [0.5, 0.95] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.coice` | 1.1 | – | — | [0.5, 2] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.custo` | 0.45 | – | — | [0.2, 1] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.defesa` | 2 | – | — | [1, 4] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.duracao` | 1.6 | s | — | [0.8, 3] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.giroPonta` | 0.5 | – | — | [0.2, 1] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.impulso` | 0.7 | m/s | — | [0.1, 0.8] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.ligado` | 0 | 0/1 | — | [0, 1] | design: plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.desvio.puxadaCentro` | 0.55 | – | — | [0, 1] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.velocidadeMax` | 1.2 | m/s | — | [0.4, 1.5] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.especial.ataque` | 1.6 | – | — | [1, 3] | design: gameplay v2, batalha ativa, proposta D: ataque 1,6 | `data/controles.ts` | sim, com tuning |
| `controles.especial.custoGiro` | 0.08 | – | — | [0, 0.3] | design: gameplay v2, batalha ativa, proposta D: gasta ~8% do giro | `data/controles.ts` | sim, com tuning |
| `controles.especial.giroMin` | 0.6 | – | — | [0.3, 1] | design: gameplay v2, batalha ativa, proposta D: só destrava com ≥ 60% do giro | `data/controles.ts` | sim, com tuning |
| `controles.especial.ligado` | 0 | 0/1 | — | [0, 1] | design: gameplay v2, batalha ativa, proposta D; regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.especial.preparacaoS` | 0.45 | s | — | [0.1, 1] | design: gameplay v2, batalha ativa, proposta D: preparação mais longa, 0,45 s | `data/controles.ts` | sim, com tuning |
| `controles.especial.tetoChoque` | 5 | – | — | [1, 10] | design: gameplay v2, batalha ativa, proposta D: teto do choque ×5 | `data/controles.ts` | sim, com tuning |
| `controles.investida.ataque` | 1.3 | – | — | [1, 2] | design: beyblade-arena: constants.ts MOVES.charge | `data/controles.ts` | sim, com tuning |
| `controles.investida.coneCos` | 0.966 | – | — | [0.5, 1] | design: gameplay v2, batalha ativa, proposta A: cone de ±15° da mira | `data/controles.ts` | sim, com tuning |
| `controles.investida.custo` | 1 | – | — | [0.5, 1] | design: beyblade-arena: constants.ts MOVES.charge | `data/controles.ts` | sim, com tuning |
| `controles.investida.custoGiro` | 0.01 | – | — | [0, 0.05] | design: beyblade-arena: constants.ts MOVES.charge | `data/controles.ts` | sim, com tuning |
| `controles.investida.defesa` | 1 | – | — | [0.4, 1] | design: beyblade-arena: constants.ts MOVES.charge | `data/controles.ts` | sim, com tuning |
| `controles.investida.duasFases` | 0 | 0/1 | — | [0, 1] | design: gameplay v2, batalha ativa, proposta A; regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.investida.duracao` | 0.7 | s | — | [0.3, 4] | design: constants.ts MOVES.charge (duration 2,2 s) + plano gameplay v2 §6 | `data/controles.ts` | sim, com tuning |
| `controles.investida.guiaAceleracao` | 2 | m/s² | — | [0, 30] | design: gameplay v2, investida teleguiada: limite para o Desvio ainda escapar | `data/controles.ts` | sim, com tuning |
| `controles.investida.guiaCadaS` | 0.01 | s | — | [0.0025, 0.05] | design: gameplay v2, investida teleguiada: um impulso de correção a cada tanto, não por tick (a fila de comandos é o replay) | `data/controles.ts` | sim, com tuning |
| `controles.investida.impulso` | 0.7 | m/s | — | [0.1, 0.8] | design: beyblade-arena: constants.ts MOVES.charge | `data/controles.ts` | sim, com tuning |
| `controles.investida.ligado` | 0 | 0/1 | — | [0, 1] | design: plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.investida.preparacaoS` | 0.25 | s | — | [0.1, 0.5] | design: plano gameplay v2 §6: preparação ~0,25 s | `data/controles.ts` | sim, com tuning |
| `controles.investida.previsao` | 0.3 | s | — | [0, 0.6] | design: beyblade-arena: constants.ts SEEK (previsão da interceptação) | `data/controles.ts` | sim, com tuning |
| `controles.investida.puxada` | 0.55 | – | — | [0, 1] | design: beyblade-arena: constants.ts SEEK (puxada para o ponto de interceptação) | `data/controles.ts` | sim, com tuning |
| `controles.investida.recuperacaoAtrito` | 0.5 | – | — | [0.2, 1] | design: plano gameplay v2 §6: recuperação solta | `data/controles.ts` | sim, com tuning |
| `controles.investida.recuperacaoDefesa` | 0.85 | – | — | [0.4, 1] | design: plano gameplay v2 §6: o arena dá defesa 0,8 a quem investe | `data/controles.ts` | sim, com tuning |
| `controles.investida.recuperacaoErroDefesa` | 0.6 | – | — | [0.3, 1] | design: plano gameplay v2 §6: errar deixa o bey exposto | `data/controles.ts` | sim, com tuning |
| `controles.investida.recuperacaoErroS` | 1.1 | s | — | [0.3, 2.5] | design: plano gameplay v2 §6: errar deixa o bey exposto | `data/controles.ts` | sim, com tuning |
| `controles.investida.recuperacaoS` | 0.6 | s | — | [0.2, 1.5] | design: plano gameplay v2 §6: recuperação ~0,6 s | `data/controles.ts` | sim, com tuning |
| `controles.investida.statusGolpe` | 0 | 0/1 | — | [0, 1] | design: gameplay v2, batalha ativa, §3 dos status por golpe; regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.investida.statusK` | 0.25 | – | — | [0, 0.25] | design: gameplay v2, batalha ativa, §3: k pequeno (≤ 0,25), a curva M do dano já comprime | `data/controles.ts` | sim, com tuning |
| `controles.investida.statusPrepS` | 0.06 | s | — | [0, 0.1] | design: gameplay v2, batalha ativa, §3: SPD encurta a preparação até 0,06 s | `data/controles.ts` | sim, com tuning |
| `controles.investida.teleguiada` | 0 | 0/1 | — | [0, 1] | design: gameplay v2, investida teleguiada (pedido do dono, 04-10-2026): a estocada segue o rival; regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.investida.tetoChoque` | 3 | – | — | [1, 6] | design: gameplay v2, patch dos golpes (04-10-2026): o dono não via a Investida fazer nada | `data/controles.ts` | sim, com tuning |
| `controles.investida.toqueCusto` | 0.15 | – | — | [0, 1] | design: gameplay v2, batalha ativa, proposta A: o toque gasta 0,15 da barra | `data/controles.ts` | sim, com tuning |
| `controles.investida.toqueSen` | 0.342 | – | — | [0.05, 0.7] | design: gameplay v2, batalha ativa, proposta A: o toque gira a direção até 20° | `data/controles.ts` | sim, com tuning |
| `controles.investida.travaS` | 0.08 | s | — | [0.02, 0.25] | design: gameplay v2, batalha ativa, proposta A: a mira trava 0,08 s antes da estocada | `data/controles.ts` | sim, com tuning |
| `controles.orbita.aceleracao` | 0.15 | m/s² | — | [0.02, 0.6] | design: gameplay v2, batalha ativa, proposta C: ~0,15 m/s², sem anular o ímã do centro | `data/controles.ts` | sim, com tuning |
| `controles.orbita.cadaS` | 0.01 | s | — | [0.0025, 0.05] | design: gameplay v2, batalha ativa, proposta C: limite de taxa dos comandos (a fila é o replay) | `data/controles.ts` | sim, com tuning |
| `controles.orbita.ligado` | 0 | 0/1 | — | [0, 1] | design: gameplay v2, batalha ativa, proposta C; regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `fisica.lancadorRpm`<br>= `arcade.lancador.rpmMax` | 497.419 | rad/s | 4750 rpm [4000–5500] | [418.879, 575.959] | wbo: tacômetro laser WBO; pesquisa-codex | `data/arcade.ts` | sim |

## Botões de jogo (fonte `design` ou em `data/arcade.ts`)

Escolhas de jogo, não medidas. Moram nos arquivos de origem; esta seção só os junta (410).

| Chave | Valor (SI) | Unidade | Em unidade humana | Faixa (SI) | Fonte | Origem | Calibrável |
|---|---|---|---|---|---|---|---|
| `diablo-nemesis-x-d.modos.ub.frameLivre` | 0.3 | – | — | [0.1, 0.5] | design: frame que gira solto (Beywiki: "decreased attack power due to the free-spinning nature of the Metal Frame") | `data/beys/diablo-nemesis-x-d.ts` | sim |
| `tips.as.raioGiro` | 0.0000319463 | m | 0.0319463 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/as.ts` | sim, com tuning |
| `tips.b.raioGiro` | 0.00017 | m | 0.17 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/b.ts` | sim, com tuning |
| `tips.bd.estabilidadeLivre` | 0.407427 | – | — | [0.407427, 0.407427] | design: atributos v3: bônus de estabilidade da antiga ponta solta | `data/parts/tips/bd.ts` | sim |
| `tips.bd.raioGiro` | 0.0000863029 | m | 0.0863029 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/bd.ts` | sim, com tuning |
| `tips.bs.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/bs.ts` | sim, sem uso (chave morta) |
| `tips.bsf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/bsf.ts` | sim, sem uso (chave morta) |
| `tips.bwd.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/bwd.ts` | sim, sem uso (chave morta) |
| `tips.cf-thingiverse.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/cf-thingiverse.ts` | sim, sem uso (chave morta) |
| `tips.cf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/cf.ts` | sim |
| `tips.cs.composta.anel.correcaoMaxima` | 0.05 | m/s | — | [0.03, 0.07] | design: teto da correção de penetração do anel (m/s); o da física nova é 0,05 | `data/parts/tips/cs.ts` | sim |
| `tips.cs.composta.anel.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/cs.ts` | sim |
| `tips.cs.composta.raioGiroApice` | 0.00001 | m | 0.01 mm [0.005–0.015] | [0.000005, 0.000015] | design: o raioGiro da S calibrada (0,01 mm) | `data/parts/tips/cs.ts` | sim |
| `tips.cs.raioGiro` | 0.0003 | m | 0.3 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/cs.ts` | sim, com tuning |
| `tips.d.raioGiro` | 0.000111923 | m | 0.111923 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/d.ts` | sim, com tuning |
| `tips.dd.raioGiro` | 0.00017 | m | 0.17 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/dd.ts` | sim, com tuning |
| `tips.dd.variantes.flat.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/dd.ts` | sim |
| `tips.dd.variantes.sharp.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/dd.ts` | sim |
| `tips.ds.raioGiro` | 0.0000516667 | m | 0.0516667 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/ds.ts` | sim, com tuning |
| `tips.eds.estabilidadeLivre` | 0.103714 | – | — | [0.103714, 0.103714] | design: atributos v3: bônus de estabilidade da antiga ponta solta | `data/parts/tips/eds.ts` | sim |
| `tips.eds.raioGiro` | 0.0000516667 | m | 0.0516667 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/eds.ts` | sim, com tuning |
| `tips.es.estabilidadeLivre` | 0.103714 | – | — | [0.103714, 0.103714] | design: atributos v3: bônus de estabilidade da antiga ponta solta | `data/parts/tips/es.ts` | sim |
| `tips.es.raioGiro` | 0.0000182574 | m | 0.0182574 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/es.ts` | sim, com tuning |
| `tips.ewd.estabilidadeLivre` | 0.407427 | – | — | [0.407427, 0.407427] | design: atributos v3: bônus de estabilidade da antiga ponta solta | `data/parts/tips/ewd.ts` | sim |
| `tips.ewd.raioGiro` | 0.0000566667 | m | 0.0566667 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/ewd.ts` | sim, com tuning |
| `tips.f-d.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-d.ts` | sim, com tuning |
| `tips.f-d.troca.abaixoDe` | 261.799 | rad/s | 2500 rpm [2500–2500] | [261.799, 261.799] | design: sem número publicado; 2500 rpm por decisão do dono (03-10-2026) | `data/parts/tips/f-d.ts` | sim |
| `tips.f-d.troca.ponta.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-d.ts` | sim |
| `tips.f-s.raioGiro` | 0.0000288889 | m | 0.0288889 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-s.ts` | sim, com tuning |
| `tips.f-s.troca.abaixoDe` | 104.72 | rad/s | 1000 rpm [800–1200] | [83.7758, 125.664] | design: sem número publicado; decisão do dono (03-10-2026, noite): a S só sai lá pelos 1000 rpm, 2500 era cedo demais e deixava o L-Drago Destroy fraco | `data/parts/tips/f-s.ts` | sim |
| `tips.f-s.troca.ponta.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f-s.ts` | sim |
| `tips.f.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/f.ts` | sim |
| `tips.fb.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/fb.ts` | sim |
| `tips.fs.raioGiro` | 0.0000245884 | m | 0.0245884 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/fs.ts` | sim, com tuning |
| `tips.gf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/gf.ts` | sim, sem uso (chave morta) |
| `tips.hf-s-v2.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf-s-v2.ts` | sim |
| `tips.hf-s-v2.variantes.hf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf-s-v2.ts` | sim |
| `tips.hf-s.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf-s.ts` | sim, com tuning |
| `tips.hf-s.variantes.s.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf-s.ts` | sim |
| `tips.hf.raioGiro` | 0.0005 | m | 0.5 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/hf.ts` | sim, com tuning |
| `tips.jb.raioGiro` | 0.00017 | m | 0.17 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/jb.ts` | sim, com tuning |
| `tips.lf.raioGiro` | 0.0003 | m | 0.3 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/lf.ts` | sim, com tuning |
| `tips.lrf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/lrf.ts` | sim, sem uso (chave morta) |
| `tips.mb.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/mb.ts` | sim, sem uso (chave morta) |
| `tips.mf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/mf.ts` | sim, com tuning |
| `tips.ms.raioGiro` | 0.0000249769 | m | 0.0249769 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/ms.ts` | sim, com tuning |
| `tips.pf-thingiverse.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/pf-thingiverse.ts` | sim, sem uso (chave morta) |
| `tips.pf.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/pf.ts` | sim, sem uso (chave morta) |
| `tips.q.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/q.ts` | sim, com tuning |
| `tips.r2f.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/r2f.ts` | sim, com tuning |
| `tips.rb.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rb.ts` | sim, sem uso (chave morta) |
| `tips.rdf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rdf.ts` | sim, com tuning |
| `tips.rf-v2.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rf-v2.ts` | sim, com tuning |
| `tips.rf.raioGiro` | 0.0001 | m | 0.1 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rf.ts` | sim, com tuning |
| `tips.rs.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rs.ts` | sim, com tuning |
| `tips.rsf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/rsf.ts` | sim, com tuning |
| `tips.s.raioGiro` | 0.00001 | m | 0.01 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/s.ts` | sim, com tuning |
| `tips.sb.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/sb.ts` | sim, sem uso (chave morta) |
| `tips.sd.raioGiro` | 0.00017 | m | 0.17 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/sd.ts` | sim, com tuning |
| `tips.sf.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/sf.ts` | sim |
| `tips.swd.raioGiro` | 0.0000516667 | m | 0.0516667 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/swd.ts` | sim, com tuning |
| `tips.w2d.raioGiro` | 0.00017 | m | 0.17 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/w2d.ts` | sim, com tuning |
| `tips.wb.raioGiro` | 0.000267362 | m | 0.267362 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/wb.ts` | sim, com tuning |
| `tips.wd.raioGiro` | 0.00017 | m | 0.17 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/wd.ts` | sim, com tuning |
| `tips.wf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/wf.ts` | sim, com tuning |
| `tips.wsf.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/wsf.ts` | sim, sem uso (chave morta) |
| `tips.x-d.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim, com tuning |
| `tips.x-d.variantes.s.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.s2d.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.abaixoDe` | 314.159 | rad/s | 3000 rpm [2500–3500] | [261.799, 366.519] | design: sem número publicado | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.ponta.raioGiro` | 0.00051 | m | 0.51 mm [0.02–1] | [0.00002, 0.001] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.ponta.troca.abaixoDe` | 167.552 | rad/s | 1600 rpm [1200–2000] | [125.664, 209.44] | design: sem número publicado | `data/parts/tips/x-d.ts` | sim |
| `tips.x-d.variantes.ub.troca.ponta.troca.ponta.raioGiro` | 0.000155 | m | 0.155 mm [0.01–0.3] | [0.00001, 0.0003] | design: arcade: a ponta gasta menos giro | `data/parts/tips/x-d.ts` | sim |
| `tips.xf.raioGiro` | 0.00002 | m | 0.02 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/xf.ts` | sim, com tuning |
| `tips.yen-ds.raioGiro` | 0.00026 | m | 0.26 mm [0.02–0.5] | [0.00002, 0.0005] | design: arcade: a ponta gasta menos giro | `data/parts/tips/yen-ds.ts` | sim, sem uso (chave morta) |
| `fisica.madeira.borracha.restituicao` | 0.25 | – | — | [0.1, 0.4] | design: sem tabela de restituição contra madeira | `data/fisica.ts` | sim |
| `fisica.madeira.metal.restituicao` | 0.45 | – | — | [0.3, 0.6] | design: sem tabela de restituição contra madeira | `data/fisica.ts` | sim |
| `fisica.madeira.plastico.restituicao` | 0.45 | – | — | [0.3, 0.6] | design: sem tabela de restituição contra madeira | `data/fisica.ts` | sim |
| `estadios.arena.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/arena.ts` | sim |
| `estadios.arena.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/arena.ts` | sim |
| `estadios.arena.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/arena.ts` | sim |
| `estadios.arena.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: beyblade-arena src/sim/constants.ts:19 | `data/estadios/arena.ts` | sim |
| `estadios.arena.soleira` | 0.005 | m | 5 mm [0–6] | [0, 0.006] | design: trilha soleira-ajuste: pedido do dono (04-10-2026), subir ou descer a soleira | `data/estadios/arena.ts` | sim, com tuning |
| `estadios.bb10-liso.bacia.profundidade` | 0.0034 | m | 3.4 mm [1.5–5.3] | [0.0015, 0.0053] | design: nenhuma fonte mede a profundidade | `data/estadios/bb10-liso.ts` | sim |
| `estadios.bb10-liso.bacia.raio` | 0.11 | m | 110 mm [100–120] | [0.1, 0.12] | design: nenhuma fonte mede a tigela do BB-10 | `data/estadios/bb10-liso.ts` | sim |
| `estadios.bb10-liso.contato.borracha.atrito` | 0.244949 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/bb10-liso.ts` | sim, com tuning |
| `estadios.bb10-liso.contato.metal.atrito` | 0.0374684 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/bb10-liso.ts` | sim, com tuning |
| `estadios.bb10-liso.contato.plastico.atrito` | 0.1 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/bb10-liso.ts` | sim, com tuning |
| `estadios.bb10-liso.crista.altura` | 0.00212 | m | 2.12 mm [1.5–3] | [0.0015, 0.003] | design: worldbeyblade.org Thread-The-Tornado-Ridge-height-in-select-stadiums | `data/estadios/bb10-liso.ts` | sim, com tuning |
| `estadios.bb10-liso.crista.flancoDentro` | 0.0025 | m | 2.5 mm [2.2–3] | [0.0022, 0.003] | design: Beywiki: aresta fina do lado do centro; grade do BB-10 é de 1 mm: flanco de menos de ~2 células vira degrau serrilhado; normal da ponta a menos de 60° da vertical pede declive total < √3: 1,5·A/w + 0,28 < √3 ⇒ w > 1,5·A/(√3 − 0,28) = 2,19 mm para A = 2,12; a grade aperta | `data/estadios/bb10-liso.ts` | sim, com tuning |
| `estadios.bb10-liso.crista.flancoFora` | 0.017 | m | 17 mm [11.4–20] | [0.0114, 0.02] | design: conta: sem vale atrás da crista com o declive 0,28 da tigela; faixa acoplada à altura (validada na compilação) | `data/estadios/bb10-liso.ts` | sim, com tuning |
| `estadios.bb10-liso.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: arcade: margem além da parede até contar como fora | `data/estadios/bb10-liso.ts` | sim |
| `estadios.bb10-sem-bacia.contato.borracha.atrito` | 0.244949 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/bb10-sem-bacia.ts` | sim, com tuning |
| `estadios.bb10-sem-bacia.contato.metal.atrito` | 0.0374684 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/bb10-sem-bacia.ts` | sim, com tuning |
| `estadios.bb10-sem-bacia.contato.plastico.atrito` | 0.1 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/bb10-sem-bacia.ts` | sim, com tuning |
| `estadios.bb10-sem-bacia.crista.altura` | 0.00212 | m | 2.12 mm [1.5–3] | [0.0015, 0.003] | design: worldbeyblade.org Thread-The-Tornado-Ridge-height-in-select-stadiums | `data/estadios/bb10-sem-bacia.ts` | sim, com tuning |
| `estadios.bb10-sem-bacia.crista.flancoDentro` | 0.0025 | m | 2.5 mm [2.2–3] | [0.0022, 0.003] | design: Beywiki: aresta fina do lado do centro; grade do BB-10 é de 1 mm: flanco de menos de ~2 células vira degrau serrilhado; normal da ponta a menos de 60° da vertical pede declive total < √3: 1,5·A/w + 0,28 < √3 ⇒ w > 1,5·A/(√3 − 0,28) = 2,19 mm para A = 2,12; a grade aperta | `data/estadios/bb10-sem-bacia.ts` | sim, com tuning |
| `estadios.bb10-sem-bacia.crista.flancoFora` | 0.017 | m | 17 mm [11.4–20] | [0.0114, 0.02] | design: conta: sem vale atrás da crista com o declive 0,28 da tigela; faixa acoplada à altura (validada na compilação) | `data/estadios/bb10-sem-bacia.ts` | sim, com tuning |
| `estadios.bb10-sem-bacia.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: arcade: margem além da parede até contar como fora | `data/estadios/bb10-sem-bacia.ts` | sim |
| `estadios.bb10.bacia.profundidade` | 0.0034 | m | 3.4 mm [1.5–5.3] | [0.0015, 0.0053] | design: nenhuma fonte mede a profundidade | `data/estadios/bb10.ts` | sim |
| `estadios.bb10.bacia.raio` | 0.11 | m | 110 mm [100–120] | [0.1, 0.12] | design: nenhuma fonte mede a tigela do BB-10 | `data/estadios/bb10.ts` | sim |
| `estadios.bb10.contato.borracha.atrito` | 0.244949 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.contato.metal.atrito` | 0.0374684 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.contato.plastico.atrito` | 0.1 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.crista.altura` | 0.00212 | m | 2.12 mm [1.5–3] | [0.0015, 0.003] | design: worldbeyblade.org Thread-The-Tornado-Ridge-height-in-select-stadiums | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.crista.flancoDentro` | 0.0025 | m | 2.5 mm [2.2–3] | [0.0022, 0.003] | design: Beywiki: aresta fina do lado do centro; grade do BB-10 é de 1 mm: flanco de menos de ~2 células vira degrau serrilhado; normal da ponta a menos de 60° da vertical pede declive total < √3: 1,5·A/w + 0,28 < √3 ⇒ w > 1,5·A/(√3 − 0,28) = 2,19 mm para A = 2,12; a grade aperta | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.crista.flancoFora` | 0.017 | m | 17 mm [11.4–20] | [0.0114, 0.02] | design: conta: sem vale atrás da crista com o declive 0,28 da tigela; faixa acoplada à altura (validada na compilação) | `data/estadios/bb10.ts` | sim, com tuning |
| `estadios.bb10.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: arcade: margem além da parede até contar como fora | `data/estadios/bb10.ts` | sim |
| `estadios.burst-custom.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/burst-custom.ts` | sim |
| `estadios.burst-custom.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/burst-custom.ts` | sim |
| `estadios.burst-custom.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/burst-custom.ts` | sim |
| `estadios.burst-custom.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/burst-custom.ts` | sim |
| `estadios.caneruyank-octogono.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/caneruyank-octogono.ts` | sim |
| `estadios.caneruyank-octogono.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/caneruyank-octogono.ts` | sim |
| `estadios.caneruyank-octogono.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/caneruyank-octogono.ts` | sim |
| `estadios.caneruyank-octogono.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/caneruyank-octogono.ts` | sim |
| `estadios.ds-dead-or-alive.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/ds-dead-or-alive.ts` | sim |
| `estadios.ds-dead-or-alive.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/ds-dead-or-alive.ts` | sim |
| `estadios.ds-dead-or-alive.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/ds-dead-or-alive.ts` | sim |
| `estadios.ds-dead-or-alive.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/ds-dead-or-alive.ts` | sim |
| `estadios.ds-gravel.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/ds-gravel.ts` | sim |
| `estadios.ds-gravel.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/ds-gravel.ts` | sim |
| `estadios.ds-gravel.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/ds-gravel.ts` | sim |
| `estadios.ds-gravel.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/ds-gravel.ts` | sim |
| `estadios.ds-ice.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/ds-ice.ts` | sim |
| `estadios.ds-ice.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/ds-ice.ts` | sim |
| `estadios.ds-ice.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/ds-ice.ts` | sim |
| `estadios.ds-ice.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/ds-ice.ts` | sim |
| `estadios.ds-normal.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/ds-normal.ts` | sim |
| `estadios.ds-normal.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/ds-normal.ts` | sim |
| `estadios.ds-normal.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/ds-normal.ts` | sim |
| `estadios.ds-normal.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/ds-normal.ts` | sim |
| `estadios.ds-tournament.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/ds-tournament.ts` | sim |
| `estadios.ds-tournament.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/ds-tournament.ts` | sim |
| `estadios.ds-tournament.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/ds-tournament.ts` | sim |
| `estadios.ds-tournament.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/ds-tournament.ts` | sim |
| `estadios.dump-bb2.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/dump-bb2.ts` | sim |
| `estadios.dump-bb2.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/dump-bb2.ts` | sim |
| `estadios.dump-bb2.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/dump-bb2.ts` | sim |
| `estadios.dump-bb2.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/dump-bb2.ts` | sim |
| `estadios.dump-bb3.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/dump-bb3.ts` | sim |
| `estadios.dump-bb3.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/dump-bb3.ts` | sim |
| `estadios.dump-bb3.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/dump-bb3.ts` | sim |
| `estadios.dump-bb3.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/dump-bb3.ts` | sim |
| `estadios.dump-bb4-sem-bolsos.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/dump-bb4-sem-bolsos.ts` | sim |
| `estadios.dump-bb4-sem-bolsos.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/dump-bb4-sem-bolsos.ts` | sim |
| `estadios.dump-bb4-sem-bolsos.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/dump-bb4-sem-bolsos.ts` | sim |
| `estadios.dump-bb4-sem-bolsos.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/dump-bb4-sem-bolsos.ts` | sim |
| `estadios.dump-bb4.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/dump-bb4.ts` | sim |
| `estadios.dump-bb4.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/dump-bb4.ts` | sim |
| `estadios.dump-bb4.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/dump-bb4.ts` | sim |
| `estadios.dump-bb4.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/dump-bb4.ts` | sim |
| `estadios.dump-bb5.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/dump-bb5.ts` | sim |
| `estadios.dump-bb5.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/dump-bb5.ts` | sim |
| `estadios.dump-bb5.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/dump-bb5.ts` | sim |
| `estadios.dump-bb5.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/dump-bb5.ts` | sim |
| `estadios.dump-bb6.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/dump-bb6.ts` | sim |
| `estadios.dump-bb6.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/dump-bb6.ts` | sim |
| `estadios.dump-bb6.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/dump-bb6.ts` | sim |
| `estadios.dump-bb6.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/dump-bb6.ts` | sim |
| `estadios.estadio-cardavid3234.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/estadio-cardavid3234.ts` | sim |
| `estadios.estadio-cardavid3234.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/estadio-cardavid3234.ts` | sim |
| `estadios.estadio-cardavid3234.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/estadio-cardavid3234.ts` | sim |
| `estadios.estadio-cardavid3234.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/estadio-cardavid3234.ts` | sim |
| `estadios.estadio-ikpoo-modular.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/estadio-ikpoo-modular.ts` | sim |
| `estadios.estadio-ikpoo-modular.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/estadio-ikpoo-modular.ts` | sim |
| `estadios.estadio-ikpoo-modular.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/estadio-ikpoo-modular.ts` | sim |
| `estadios.estadio-ikpoo-modular.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/estadio-ikpoo-modular.ts` | sim |
| `estadios.hexagono-fixed.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/hexagono-fixed.ts` | sim |
| `estadios.hexagono-fixed.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/hexagono-fixed.ts` | sim |
| `estadios.hexagono-fixed.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/hexagono-fixed.ts` | sim |
| `estadios.hexagono-fixed.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/hexagono-fixed.ts` | sim |
| `estadios.hexagono-flatbottom.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/hexagono-flatbottom.ts` | sim |
| `estadios.hexagono-flatbottom.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/hexagono-flatbottom.ts` | sim |
| `estadios.hexagono-flatbottom.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/hexagono-flatbottom.ts` | sim |
| `estadios.hexagono-flatbottom.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/hexagono-flatbottom.ts` | sim |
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
| `estadios.pigworthy-centro.contato.borracha.atrito` | 0.625 | – | — | [0.05, 1.2] | design: arcade: borda desliza; real borracha × plástico 0,6–1,2 | `data/estadios/pigworthy-centro.ts` | sim |
| `estadios.pigworthy-centro.contato.metal.atrito` | 0.235 | – | — | [0.02, 0.45] | design: arcade: borda desliza; real aço × ABS 0,2–0,45 | `data/estadios/pigworthy-centro.ts` | sim |
| `estadios.pigworthy-centro.contato.plastico.atrito` | 0.26 | – | — | [0.02, 0.5] | design: arcade: borda desliza; real ABS × ABS 0,25–0,5 | `data/estadios/pigworthy-centro.ts` | sim |
| `estadios.pigworthy-centro.margemFora` | 0.0064 | m | 6.4 mm [2.8–10] | [0.0028, 0.01] | design: a mesma margem do BB-10: arcade, além da parede até contar como fora | `data/estadios/pigworthy-centro.ts` | sim |
| `fisica.arFormato` | 1 | – | — | [1, 8] | design: multiplicador de formato sobre o disco liso (limite inferior) | `data/fisica.ts` | sim, com tuning |
| `fisica.arSoNoEixo` | 0 | 0/1 | — | [0, 1] | design: arrasto do ar só na componente axial de L (contato-chao.ts, aplicarArrasto) | `data/fisica.ts` | sim, com tuning |
| `fisica.choqueFechamentoGeometrico` | 0 | 0/1 | — | [0, 1] | design: a folga do choque bey × bey fecha pela geometria dos dois contornos girados, não pela velocidade de um ponto no ar | `data/fisica.ts` | sim, com tuning |
| `fisica.choqueNormalLimitada` | 0.5 | 0/1 | — | [0, 1] | design: limite do ângulo da normal do choque bey × bey (normal-contato.ts) | `data/fisica.ts` | sim |
| `fisica.choqueNormalPorForca` | 0.5 | 0/1 | — | [0, 1] | design: normal limitada pela força da pancada: toque leve quase radial, golpe forte com o flanco (smash) | `data/fisica.ts` | sim |
| `fisica.choqueQuiqueGeometrico` | 0.5 | 0/1 | — | [0, 1] | design: o especulativo bey × bey quica pela aproximação dos centros, não pela velocidade do ponto girando | `data/fisica.ts` | sim |
| `fisica.choqueSemQuiqueEspeculativo` | 0 | 0/1 | — | [0, 1] | design: o choque bey × bey só quica quando os contornos se tocam (src/sim/preparar.ts) | `data/fisica.ts` | sim, com tuning |
| `fisica.choqueTangenteMax` | 0.25 | – | — | [0, 0.5] | design: tan do ângulo máximo normal × radial no choque | `data/fisica.ts` | sim |
| `fisica.choqueVelocidadeForte` | 1.1 | m/s | — | [0.2, 2] | design: aproximação dos centros (m/s) a partir da qual vale a normal do flanco inteira | `data/fisica.ts` | sim |
| `fisica.contatoBolaExato` | 1 | 0/1 | — | [0, 1] | design: contato exato esfera × relevo da ponta bola (tips/bola.ts) | `data/fisica.ts` | sim, com tuning |
| `fisica.correcaoChaoMaxima` | 1 | m/s | — | [0.01, 1] | design: teto da correção de penetração da ponta e da roda × estádio (preparar.ts) | `data/fisica.ts` | sim, com tuning |
| `fisica.cristaSegura` | 0.5 | 0/1 | — | [0, 1] | design: a Tornado Ridge real prende a ponta (pedido do dono, 05-10-2026) | `data/fisica.ts` | sim |
| `fisica.cristaSeguraVelocidade` | 0.6 | m/s | — | [0.2, 1] | design: velocidade radial a partir da qual o bey passa a crista (abaixo dela, para antes do pico) | `data/fisica.ts` | sim |
| `fisica.mesa.largura` | 1.2 | m | 1200 mm [1000–1400] | [1, 1.4] | design: mesa em volta do estádio (decisão do dono, 03-10-2026) | `data/fisica.ts` | sim |
| `fisica.mesa.profundidade` | 0.8 | m | 800 mm [600–1000] | [0.6, 1] | design: mesa em volta do estádio (decisão do dono, 03-10-2026) | `data/fisica.ts` | sim |
| `fisica.mesa.queda` | 0.75 | m | 750 mm [700–800] | [0.7, 0.8] | design: altura de mesa comum | `data/fisica.ts` | sim |
| `fisica.normalGradienteExato` | 0 | 0/1 | — | [0, 1] | design: normal do chão de grade = gradiente exato da altura bilinear (src/sim/chao-grade.ts) | `data/fisica.ts` | sim, com tuning |
| `fisica.paradoSegue` | 0.5 | 0/1 | — | [0, 1] | design: o bey parado (sem giro ou tombado) segue simulado e desliza até assentar (pedido do dono, 05-10-2026) | `data/fisica.ts` | sim |
| `fisica.pontaCsComposta` | 0.5 | 0/1 | — | [0, 1] | design: ponta composta da CS: ápice de plástico (μ e raioGiro da S) e anel de borracha que toca só inclinado (sim/tips/composta.ts) | `data/fisica.ts` | sim |
| `vfx.deslizamentoMinimoMs` | 0.154 | m/s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.forcaEstadio.forte` | 1.561 | N | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.forcaEstadio.fortissimo` | 16.92 | N | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.forcaEstadio.leve` | 0.218 | N | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.forcaEstadio.medio` | 0.2889 | N | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.impulsoBeyBey.forte` | 0.1202 | N·s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.impulsoBeyBey.fortissimo` | 0.1343 | N·s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.impulsoBeyBey.leve` | 0.01199 | N·s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `vfx.impulsoBeyBey.medio` | 0.04567 | N·s | — | — | design: src/tools/diag/impactos-vfx.ts | `data/vfx/impactos.ts` | não |
| `arcade.atracao.familia` | 0 | – | — | [0, 1] | design: claude---(busca-familia) toggle: 1 = cada bey busca o outro pelo peso da forma da ponta (ataque busca, stamina e defesa quase não; src/content/busca-familia.ts); 0 = a atração de hoje, igual nos dois | `data/arcade.ts` | sim, com tuning |
| `arcade.atracao.forca` | 0.02 | N | — | [0, 0.1] | design: arcade: os beys se atraem sempre um pouco (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.atkBase` | 0.1 | – | — | [0, 0.5] | design: arcade: ATK bruto que vira o piso | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.atkTopo` | 2.3 | – | — | [1.2, 3] | design: arcade: ATK bruto que vira o teto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.coiceBase` | 1 | – | — | [1, 5] | design: v3: ganho base g do coice: o Δv horizontal × g no 1º passo do impacto; 1 = desligado | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.coiceRearme` | 6 | passos | — | [1, 60] | design: v3: passos sem impulso para o par rearmar o coice base (6 passos = 3 ms a 2 kHz) | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.coiceVmin` | 0.3 | m/s | — | [0, 3] | design: v3: aproximação mínima (m/s) para o coice base disparar; abaixo, o contato não conta como impacto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.defBase` | 0.75 | – | — | [0.6, 1] | design: arcade: DEF bruto que vira o piso | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.defTopo` | 1.6 | – | — | [1.2, 2] | design: arcade: DEF bruto que vira o teto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.empurraoTipo` | 0.2 | – | — | [0, 0.3] | design: arcade: o tipo oficial (Beywiki) soma isto no atributo dele (equilíbrio: um terço em cada) | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.escalaAtk` | 0.4135 | – | — | [0.4135, 0.4135] | design: arcade: a escala (IQR/1,349) do ATK bruto, catálogo de 46 beys, 04-10-2026 | `data/arcade.ts` | sim |
| `arcade.atributos.escalaDef` | 0.3044 | – | — | [0.3044, 0.3044] | design: arcade: a escala (IQR/1,349) do DEF bruto, catálogo de 46 beys, 04-10-2026 | `data/arcade.ts` | sim |
| `arcade.atributos.escalaSta` | 4.7025 | s | — | [4.7025, 4.7025] | design: arcade: a escala (IQR/1,349) do STA bruto (vida em s), catálogo de 46 beys, 04-10-2026 | `data/arcade.ts` | sim |
| `arcade.atributos.limiteMax` | 3 | – | — | [2, 4] | design: arcade: o maior valor que o ajuste do dono aceita | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.limiteMin` | 0.3 | – | — | [0.2, 0.6] | design: arcade: o menor valor que o ajuste do dono aceita | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.medianaAtk` | 0.7521 | – | — | [0.7521, 0.7521] | design: arcade: a mediana do ATK bruto, catálogo de 46 beys, 04-10-2026 | `data/arcade.ts` | sim |
| `arcade.atributos.medianaDef` | 1.1338 | – | — | [1.1338, 1.1338] | design: arcade: a mediana do DEF bruto, catálogo de 46 beys, 04-10-2026 | `data/arcade.ts` | sim |
| `arcade.atributos.medianaSta` | 33.0682 | s | — | [33.0682, 33.0682] | design: arcade: a mediana do STA bruto (vida em s), catálogo de 46 beys, 04-10-2026 | `data/arcade.ts` | sim |
| `arcade.atributos.modelo` | 1 | 0/1/2 | — | [0, 2] | design: atributos: 0 = atual; 1 = v3 (notas das peças e aplicação corrigida); 2 = v4: v3 + choque dinâmico, coice por tipo, tombo protegido e triângulo v4 | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.notaK` | 0.1 | 1/nota | — | [0, 0.18] | design: v3: mult = 1 + (nota - 5) × k; padrão 0,1, faixa mantém mult positivo | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoBorracha` | 1 | – | — | [0, 2] | design: arcade: a borracha do contorno absorve a batida | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoForma` | 0.2 | – | — | [0, 0.5] | design: arcade: a ponta de bola segura o centro; a afiada cede | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoRedonda` | 0.3 | – | — | [0, 1] | design: arcade: quanto a ponta de bola ou afiada conta como agressão | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pesoSmash` | 3 | – | — | [0, 10] | design: arcade: quanto os dentes da roda somam no ATK | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.pisoAtributo` | 0.6 | – | — | [0.5, 0.8] | design: arcade: o menor atributo | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.staBase` | 25 | s | — | [20, 30] | design: arcade: vida (s) que vira o piso | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.staRelativa` | 0 | – | — | [0, 1] | design: claude---(sta-relativa) arcade: STA relativo ao elenco, independente da calibração (src/content/atributos-arcade.ts) (decisão do dono, 05-10-2026: "STA relativo ao elenco") | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.staTopo` | 45 | s | — | [40, 50] | design: arcade: vida (s) que vira o teto | `data/arcade.ts` | sim, com tuning |
| `arcade.atributos.tetoAtributo` | 1.6 | – | — | [1.4, 2] | design: arcade: o maior atributo | `data/arcade.ts` | sim, com tuning |
| `arcade.cenario.escolha` | 0 | 0 a 7 | — | [0, 7] | design: tela: cenário bg1 a bg6 ou o bg da demo do 3DS em volta do estádio; 0 = nenhum, 1 a 7 = o cenário | `data/arcade.ts` | sim, com tuning |
| `arcade.choque.forca` | 45 | N | — | [40, 125] | design: arcade: a porrada do 1º choque (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.dano.escalaDano` | 500 | rad/s/(N·s) | — | [0, 6000] | design: arcade: o ataque tira mais giro do que leva (pedido dele em 03-10-2026: "o libra vai tomar mais") | `data/arcade.ts` | sim, com tuning |
| `arcade.dano.rampa` | 1.25 | s | — | [0.5, 2] | design: arcade: o 1º choque não decide a rodada | `data/arcade.ts` | sim, com tuning |
| `arcade.dano.tetoDano` | 0.2 | – | — | [0.1, 0.3] | design: arcade: ninguém morre numa batida só | `data/arcade.ts` | sim, com tuning |
| `arcade.ds3.efeitos` | 0 | 0/1 | — | [0, 1] | design: tela: os 13 efeitos do 3DS (faíscas, onda de choque, vento, rastro, aura) por cima do look de impacto (0 = desligado, 1 = ligado); só vira padrão depois que ele aprovar | `data/arcade.ts` | sim, com tuning |
| `arcade.ds3.sons` | 0 | 0/1 | — | [0, 1] | design: som: o conjunto de sons do 3DS no lugar dos do Gemini (0 = desligado, 1 = ligado); só vira padrão depois que ele aprovar | `data/arcade.ts` | sim, com tuning |
| `arcade.equilibrio.elastico` | 0 | 1/s | — | [0, 50] | design: toggle em teste (04-10-2026): κ (1/s) do teto de vantagem: quem passa do teto de giro sobre o outro perde giro; 0 = hoje | `data/arcade.ts` | sim, com tuning |
| `arcade.equilibrio.inclinacao` | 0 | – | — | [0, 4] | design: toggle em teste (04-10-2026): β do ΔL horizontal do choque, g = 1 + β·(\|L_i\| − \|L_j\|)/(\|L_i\| + \|L_j\|); 0 = hoje | `data/arcade.ts` | sim, com tuning |
| `arcade.equilibrio.recuo` | 0 | – | — | [0, 4] | design: toggle em teste (04-10-2026): β do Δv horizontal do choque, f = 1 + β·(m_i − m_j)/(m_i + m_j); 0 = hoje | `data/arcade.ts` | sim, com tuning |
| `arcade.equilibrio.tetoElastico` | 0.1 | – | — | [0, 1] | design: fração acima do giro médio dos outros a partir da qual o elástico age | `data/arcade.ts` | sim, com tuning |
| `arcade.estabilidade.amortecimento` | 100 | 1/s | — | [0, 300] | design: arcade: o bey não cambaleia (pedido dele em 04-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.estabilidade.firmeza` | 3 | 1/s | — | [0, 6] | design: arcade: o bey inclina e balança menos (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.ar` | 0.6 | – | — | [0.2, 1] | design: arcade: o giro dura mais (pedido dele em 03-10-2026: "o rpm cai muito rápido") | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.pancada` | 0.6 | – | — | [0, 1] | design: arcade: as batidas drenam menos giro (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.parede` | 0 | – | — | [0, 1] | design: arcade: a raspada da roda no talude drena menos giro (0 = desligado, como antes) | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.ponta` | 0.6 | – | — | [0.2, 1] | design: arcade: a ponta gasta menos giro (pedido dele em 03-10-2026: o Galaxy de ponta de borracha morre rápido) | `data/arcade.ts` | sim, com tuning |
| `arcade.giro.teto` | 0 | – | — | [0, 1] | design: arcade: nenhuma devolução (ponta, parede, batida) deixa o giro de um bey subir no passo (0 = desligado, como antes) | `data/arcade.ts` | sim, com tuning |
| `arcade.imaCentro.aceleracao` | 4 | m/s² | — | [0, 40] | design: arcade: o puxão para o centro na parede (queixa dele em 04-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.imaCentro.inicio` | 0.6 | – | — | [0.3, 0.9] | design: arcade: onde o ímã começa, fração do raio do estádio | `data/arcade.ts` | sim, com tuning |
| `arcade.imaCentro.ligado` | 0 | 0/1 | — | [0, 1] | design: arcade: liga o ímã do centro (0 = desligado, 1 = ligado); só vira padrão depois que ele aprovar | `data/arcade.ts` | sim, com tuning |
| `arcade.imaCentro.vReferencia` | 0.3 | m/s | — | [0.3, 3] | design: arcade: a força cresce com a velocidade em volta do centro | `data/arcade.ts` | sim, com tuning |
| `arcade.jogo.velocidade` | 1 | – | — | [1, 1.5] | design: arcade: o jogo mais rápido (pedido dele em 03-10-2026: anda devagar pela arena) | `data/arcade.ts` | sim, com tuning |
| `arcade.lancador.forcaJogador` | 1 | – | — | [0.6, 1.2] | design: arcade: a força que o jogador escolhe no lançamento (ajuste simples até a tela existir) | `data/arcade.ts` | sim, com tuning |
| `arcade.lancador.forcaMax` | 1 | – | — | [0.8, 1.2] | design: arcade: puxão mais forte do lançador | `data/arcade.ts` | sim |
| `arcade.lancador.forcaMin` | 0.6 | – | — | [0.3, 0.9] | design: arcade: puxão mais fraco do lançador | `data/arcade.ts` | sim |
| `arcade.lancador.ligado` | 0 | 0/1 | — | [0, 1] | design: toggle em teste (04-10-2026): 0 = desligado, como antes; 1 = a força do lançamento vale | `data/arcade.ts` | sim, com tuning |
| `arcade.lancador3d.ligado` | 0 | 0/1 | — | [0, 1] | design: tela: o lançador 3D (Thingiverse 6092199) segura cada bey na contagem e recua no GO; 0 = desligado, como antes | `data/arcade.ts` | sim, com tuning |
| `arcade.oficina.ligado` | 1 | 0/1 | — | [0, 1] | design: tela: liga a Oficina de combos na seleção (0 = desligada, 1 = ligada); só vira padrão depois que ele aprovar | `data/arcade.ts` | sim, com tuning |
| `arcade.partida.folgaGiro` | 0.03 | – | — | [0.01, 0.2] | design: diferença mínima entre as barras de giro para o relógio dar vitória (fração do giro do começo); abaixo disso é empate e a rodada se repete | `data/arcade.ts` | sim, com tuning |
| `arcade.partida.relogioS` | 0 | s | — | [0, 75] | design: tempo máximo da rodada, s (0 = sem relógio); acabado o tempo, vence a maior barra de giro (ω ÷ ω do começo) com folga, senão empate | `data/arcade.ts` | sim, com tuning |
| `arcade.partida.serie` | 0 | 0/1 | — | [0, 1] | design: tela: a batalha vira série (placar entre rodadas, fim da série, revanche); 0 = uma rodada e R recomeça, como antes | `data/arcade.ts` | sim, com tuning |
| `arcade.ponta.tracao` | 1 | – | — | [0.5, 2] | design: arcade: a ponta agarra mais o chão (pedido dele em 03-10-2026: anda devagar) | `data/arcade.ts` | sim, com tuning |
| `arcade.selecao.comparacao3d` | 0 | 0/1 | — | [0, 1] | design: tela: na comparação do Tab, cada bey em vista de lado (corpo inteiro) girando, do glb real; 0 = desligado, a imagem de antes | `data/arcade.ts` | sim, com tuning |
| `arcade.selecao.paleta` | 1 | 1 a 3 | — | [1, 3] | design: tela: as cores da tela de seleção (1 = neon ciano, 2 = brasa, 3 = galáxia) | `data/arcade.ts` | sim, com tuning |
| `arcade.selecao.variacoes` | 0 | 0/1 | — | [0, 1] | design: tela: variações na grade da seleção: 0 = soltas (cada bey no seu cartão), 1 = agrupadas por besta com o dropdown | `data/arcade.ts` | sim, com tuning |
| `arcade.som.banco` | 0 | 0 ou 1 | — | [0, 1] | design: som: o banco de sons da batalha; 0 = os de hoje, 1 = o banco CC0 da Kenney; só vale depois de npm run sfx | `data/arcade.ts` | sim, com tuning |
| `arcade.triangulo.desgaste` | 0 | – | — | [0, 1] | design: triângulo: fração do dano de giro que o contato lento tira de cada lado × DEF própria; 0 = desligada | `data/arcade.ts` | sim, com tuning |
| `arcade.triangulo.ganho` | 1 | – | — | [0, 4] | design: triângulo: quanto a velocidade de aproximação soma no dano de giro (0 = nada) | `data/arcade.ts` | sim, com tuning |
| `arcade.triangulo.janela` | 1.5 | s | — | [0.3, 4] | design: triângulo: s em que um choque tomado ainda conta na pressão | `data/arcade.ts` | sim, com tuning |
| `arcade.triangulo.ligado` | 0 | 0/1 | — | [0, 1] | design: toggle em teste (04-10-2026): 0 = desligado, como antes; 1 = o triângulo ataque > stamina > defesa > ataque | `data/arcade.ts` | sim, com tuning |
| `arcade.triangulo.pressao` | 0 | – | — | [0, 2] | design: triângulo: ganho do dano por choque recente tomado (×(1 + ganho·choques na janela, até 3)); 0 = desligada | `data/arcade.ts` | sim, com tuning |
| `arcade.triangulo.vReferencia` | 0.5 | m/s | — | [0.2, 2] | design: triângulo: m/s de aproximação que somam `ganho` no dano | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.aberturaS` | 0 | s | — | [0, 3] | design: v4: s do começo da rodada em que todo choque fica em fAbertura (0 = só o 1º de cada par) | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.fAbertura` | 45 | N | — | [30, 60] | design: v4: o teto no 1º impacto de cada par e antes de aberturaS (45 N: 8% de ring-out no 1º choque) | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.fMax` | 125 | N | — | [100, 125] | design: v4: o teto do choque natural; a triagem escolhe entre 100 e 125 N (spec §3.1) | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.fMin` | 30 | N | — | [5, 30] | design: v4: o mínimo de segurança do piso; 30 N, o menor que passou na segurança pela velocidade (seg-*, ef730a19) | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.fRef` | 45 | N | — | [30, 60] | design: v4: a força do choque de hoje (arcade.choque.forca, 45 N); também o piso: nenhum choque fica mais fraco | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.muRef` | 0.0219 | kg | 21.9 g [21.9–21.9] | [0.0219, 0.0219] | design: v4: μ_red de referência, a mediana medida (21,9 g; medida A no v3, cfdef915); congelado | `data/arcade.ts` | sim |
| `arcade.v4.choque.piso` | 0 | 0/1 | — | [0, 1] | design: v4: 1 = a lei do T1 também abaixo do fRef, presa em fMin; 0 = desligado (quebra "nenhum choque mais fraco") | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.choque.vRef` | 0.252 | m/s | — | [0.252, 0.252] | design: v4: aproximação de referência e mínima do impacto, a mediana medida (0,252 m/s; medida A, cfdef915); congelado | `data/arcade.ts` | sim |
| `arcade.v4.coice.kE` | 1 | – | — | [0, 2] | design: v4: ataque → stamina +16% (1) ou +33% (2): os ±10–20% do triângulo do Fire Emblem; varredura {1, 2}; 0 = sem o T2 | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.coice.kR` | 0.5 | – | — | [0, 1] | design: v4: o rebote do ataque na defesa mediana, +12% (0,5) ou +23% (1); varredura {0,5, 1}; 0 = sem o rebote | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.notaKSta` | 0.1 | 1/nota | — | [0.1, 0.14] | design: v4: a STA dura mais; varredura {0,1, 0,14} | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.tombo.gMax` | 1.5 | – | — | [1, 2.24] | design: v4: o teto do g = fatorEquilibrio × fatorDefesa; 1,5 corta só a cauda; 2,24 = sem teto | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.tombo.inclinacao` | 1 | – | — | [0, 4] | design: v4: β_I, a mesma conta e faixa do arcade.equilibrio.inclinacao; 1 pela regra do β_I (REGRA-BETA.md) | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.tombo.kD` | 0.5 | – | — | [0, 0.5] | design: v4: quanto a DEF tira do tombo; 0,5 com a DEF mediana da defesa (1,231) dá −12% (spec §3.3); varredura {0,5, 0} | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.triangulo.desgaste` | 0.5 | – | — | [0.3, 0.5] | design: v4: o desgaste do contato lento; 0,3 medido na final (52,7%), 0,5 na triagem (70,8%); varredura {0,5, 0,3} | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.triangulo.ganho` | 0 | – | — | [0, 1.5] | design: v4: o ganho do dano pela velocidade; o T1 já põe a velocidade no jn (até 2,5×); varredura {0, 1,5} | `data/arcade.ts` | sim, com tuning |
| `arcade.v4.triangulo.janela` | 1.5 | s | — | [1.5, 1.5] | design: v4: s da janela da pressão, a medida (triangulo-tipos-2-resultado.md) | `data/arcade.ts` | sim |
| `arcade.v4.triangulo.pressao` | 0.4 | – | — | [0.4, 0.4] | design: v4: a pressão de choques seguidos, a medida; com 1, defesa > ataque cai a 42% (triagem c1) | `data/arcade.ts` | sim |
| `arcade.v4.triangulo.vRef` | 0.5 | m/s | — | [0.5, 0.5] | design: v4: aproximação de referência do triângulo, a medida (triangulo-tipos-2-resultado.md) | `data/arcade.ts` | sim |
| `arcade.vida.hp` | 1 | – | — | [1, 3] | design: arcade: mais HP para os beys (pedido dele em 03-10-2026) | `data/arcade.ts` | sim, com tuning |
| `arcade.visual.cameraOrbital` | 1 | 0/1 | — | [0, 1] | design: tela: a câmera orbital (a câmera viva da tecla O) dá a volta no estádio e segue os beys; 1 = ligada, como hoje; 0 = câmera parada | `data/arcade.ts` | sim, com tuning |
| `arcade.visual.efeito` | 0 | 0 a 20 | — | [0, 20] | design: tela: o efeito visual da batalha; 0 = o padrão (impacto arena), 1 em diante = a lista da tecla V (vfx/efeitos-lista.ts) | `data/arcade.ts` | sim, com tuning |
| `controles.barra.enchePorSegundo` | 0.3 | 1/s | — | [0.1, 0.4] | design: beyblade-arena: constants.ts METER_GAIN_PER_SECOND | `data/controles.ts` | sim, com tuning |
| `controles.barra.inicial` | 0.7 | – | — | [0, 1] | design: escolha de design (04-10-2026): o arena começa com a barra vazia | `data/controles.ts` | sim, com tuning |
| `controles.barra.porBatida` | 0.11 | – | — | [0.05, 0.2] | design: beyblade-arena: constants.ts METER_GAIN_PER_HIT | `data/controles.ts` | sim, com tuning |
| `controles.barra.vazia` | 0 | 0/1 | — | [0, 1] | design: gameplay v2, batalha ativa (04-10-2026): o arena começa com a barra vazia; regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.ataque` | 0.35 | – | — | [0.1, 1] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.atrito` | 4 | – | — | [1, 4] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.coice` | 0.15 | – | — | [0.1, 1] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.custo` | 0.65 | – | — | [0.3, 1] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.custoGiro` | 0.04 | – | — | [0, 0.1] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.defesa` | 3 | – | — | [1, 4] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.devolve` | 1.35 | – | — | [0, 3] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.duracao` | 2 | s | — | [1, 3] | design: beyblade-arena: constants.ts MOVES.block | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.ligado` | 0 | 0/1 | — | [0, 1] | design: plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.perfeitoMult` | 2.2 | – | — | [1, 4] | design: beyblade-arena: constants.ts PERFECT_BLOCK_REFLECT_MULT | `data/controles.ts` | sim, com tuning |
| `controles.bloqueio.perfeitoS` | 0.3 | s | — | [0.1, 0.6] | design: beyblade-arena: constants.ts PERFECT_BLOCK_WINDOW | `data/controles.ts` | sim, com tuning |
| `controles.cpu.alcance` | 0.12 | m | 120 mm [50–300] | [0.05, 0.3] | design: beyblade-arena: ai.ts (ataca quando o rival está perto) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.cadencia` | 0.35 | s | — | [0.12, 0.85] | design: beyblade-arena: ai.ts (decide a cada 0,85/0,35/0,12 s: novato, blader, campeão) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.cedeS` | 3 | s | — | [1, 10] | design: beyblade-arena: escolha de design (03-10-2026) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.erroDificil` | 0.03 | – | — | [0, 0.6] | design: beyblade-arena: ai.ts (erra a leitura 45/18/3%) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.erroFacil` | 0.45 | – | — | [0, 0.6] | design: beyblade-arena: ai.ts (erra a leitura 45/18/3%) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.erroLeitura` | 0.18 | – | — | [0, 0.5] | design: beyblade-arena: ai.ts (erra a leitura 45/18/3%) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.erroMedio` | 0.18 | – | — | [0, 0.6] | design: beyblade-arena: ai.ts (erra a leitura 45/18/3%) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.ligado` | 0 | 0/1 | — | [0, 1] | design: plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.cpu.nivel` | 0 | – | — | [0, 3] | design: plano gameplay v2 + brief cpu-esperta (04-10-2026); regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.cpu.pBloqueio` | 0.6 | – | — | [0, 1] | design: beyblade-arena: ai.ts (contra-golpe ao golpe do rival) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.perdendo` | 0.85 | – | — | [0.5, 1] | design: beyblade-arena: ai.ts (esquiva quando está perdendo) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.reacaoDificil` | 0.12 | s | — | [0.05, 1] | design: beyblade-arena: ai.ts (decide a cada 0,12 s: campeão) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.reacaoFacil` | 0.85 | s | — | [0.1, 1] | design: beyblade-arena: ai.ts (decide a cada 0,85 s: novato) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.reacaoMedio` | 0.35 | s | — | [0.1, 1] | design: beyblade-arena: ai.ts (decide a cada 0,35 s: blader) | `data/controles.ts` | sim, com tuning |
| `controles.cpu.velLenta` | 0.15 | m/s | — | [0.02, 1] | design: plano gameplay v2, brief cpu-esperta: Investida quando o rival está lento | `data/controles.ts` | sim, com tuning |
| `controles.cpu.velRapida` | 0.6 | m/s | — | [0.1, 2] | design: plano gameplay v2, brief cpu-esperta: Desvio quando o rival vem rápido | `data/controles.ts` | sim, com tuning |
| `controles.desvio.afastar` | 0.6 | – | — | [0, 1] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.ataque` | 0.5 | – | — | [0.1, 1] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.atrito` | 0.45 | – | — | [0.2, 1] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.bordaFracao` | 0.72 | – | — | [0.5, 0.95] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.coice` | 1.1 | – | — | [0.5, 2] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.custo` | 0.45 | – | — | [0.2, 1] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.defesa` | 2 | – | — | [1, 4] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.duracao` | 1.6 | s | — | [0.8, 3] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.giroPonta` | 0.5 | – | — | [0.2, 1] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.impulso` | 0.7 | m/s | — | [0.1, 0.8] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.ligado` | 0 | 0/1 | — | [0, 1] | design: plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.desvio.puxadaCentro` | 0.55 | – | — | [0, 1] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.desvio.velocidadeMax` | 1.2 | m/s | — | [0.4, 1.5] | design: beyblade-arena: constants.ts MOVES.dodge | `data/controles.ts` | sim, com tuning |
| `controles.especial.ataque` | 1.6 | – | — | [1, 3] | design: gameplay v2, batalha ativa, proposta D: ataque 1,6 | `data/controles.ts` | sim, com tuning |
| `controles.especial.custoGiro` | 0.08 | – | — | [0, 0.3] | design: gameplay v2, batalha ativa, proposta D: gasta ~8% do giro | `data/controles.ts` | sim, com tuning |
| `controles.especial.giroMin` | 0.6 | – | — | [0.3, 1] | design: gameplay v2, batalha ativa, proposta D: só destrava com ≥ 60% do giro | `data/controles.ts` | sim, com tuning |
| `controles.especial.ligado` | 0 | 0/1 | — | [0, 1] | design: gameplay v2, batalha ativa, proposta D; regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.especial.preparacaoS` | 0.45 | s | — | [0.1, 1] | design: gameplay v2, batalha ativa, proposta D: preparação mais longa, 0,45 s | `data/controles.ts` | sim, com tuning |
| `controles.especial.tetoChoque` | 5 | – | — | [1, 10] | design: gameplay v2, batalha ativa, proposta D: teto do choque ×5 | `data/controles.ts` | sim, com tuning |
| `controles.investida.ataque` | 1.3 | – | — | [1, 2] | design: beyblade-arena: constants.ts MOVES.charge | `data/controles.ts` | sim, com tuning |
| `controles.investida.coneCos` | 0.966 | – | — | [0.5, 1] | design: gameplay v2, batalha ativa, proposta A: cone de ±15° da mira | `data/controles.ts` | sim, com tuning |
| `controles.investida.custo` | 1 | – | — | [0.5, 1] | design: beyblade-arena: constants.ts MOVES.charge | `data/controles.ts` | sim, com tuning |
| `controles.investida.custoGiro` | 0.01 | – | — | [0, 0.05] | design: beyblade-arena: constants.ts MOVES.charge | `data/controles.ts` | sim, com tuning |
| `controles.investida.defesa` | 1 | – | — | [0.4, 1] | design: beyblade-arena: constants.ts MOVES.charge | `data/controles.ts` | sim, com tuning |
| `controles.investida.duasFases` | 0 | 0/1 | — | [0, 1] | design: gameplay v2, batalha ativa, proposta A; regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.investida.duracao` | 0.7 | s | — | [0.3, 4] | design: constants.ts MOVES.charge (duration 2,2 s) + plano gameplay v2 §6 | `data/controles.ts` | sim, com tuning |
| `controles.investida.guiaAceleracao` | 2 | m/s² | — | [0, 30] | design: gameplay v2, investida teleguiada: limite para o Desvio ainda escapar | `data/controles.ts` | sim, com tuning |
| `controles.investida.guiaCadaS` | 0.01 | s | — | [0.0025, 0.05] | design: gameplay v2, investida teleguiada: um impulso de correção a cada tanto, não por tick (a fila de comandos é o replay) | `data/controles.ts` | sim, com tuning |
| `controles.investida.impulso` | 0.7 | m/s | — | [0.1, 0.8] | design: beyblade-arena: constants.ts MOVES.charge | `data/controles.ts` | sim, com tuning |
| `controles.investida.ligado` | 0 | 0/1 | — | [0, 1] | design: plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.investida.preparacaoS` | 0.25 | s | — | [0.1, 0.5] | design: plano gameplay v2 §6: preparação ~0,25 s | `data/controles.ts` | sim, com tuning |
| `controles.investida.previsao` | 0.3 | s | — | [0, 0.6] | design: beyblade-arena: constants.ts SEEK (previsão da interceptação) | `data/controles.ts` | sim, com tuning |
| `controles.investida.puxada` | 0.55 | – | — | [0, 1] | design: beyblade-arena: constants.ts SEEK (puxada para o ponto de interceptação) | `data/controles.ts` | sim, com tuning |
| `controles.investida.recuperacaoAtrito` | 0.5 | – | — | [0.2, 1] | design: plano gameplay v2 §6: recuperação solta | `data/controles.ts` | sim, com tuning |
| `controles.investida.recuperacaoDefesa` | 0.85 | – | — | [0.4, 1] | design: plano gameplay v2 §6: o arena dá defesa 0,8 a quem investe | `data/controles.ts` | sim, com tuning |
| `controles.investida.recuperacaoErroDefesa` | 0.6 | – | — | [0.3, 1] | design: plano gameplay v2 §6: errar deixa o bey exposto | `data/controles.ts` | sim, com tuning |
| `controles.investida.recuperacaoErroS` | 1.1 | s | — | [0.3, 2.5] | design: plano gameplay v2 §6: errar deixa o bey exposto | `data/controles.ts` | sim, com tuning |
| `controles.investida.recuperacaoS` | 0.6 | s | — | [0.2, 1.5] | design: plano gameplay v2 §6: recuperação ~0,6 s | `data/controles.ts` | sim, com tuning |
| `controles.investida.statusGolpe` | 0 | 0/1 | — | [0, 1] | design: gameplay v2, batalha ativa, §3 dos status por golpe; regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.investida.statusK` | 0.25 | – | — | [0, 0.25] | design: gameplay v2, batalha ativa, §3: k pequeno (≤ 0,25), a curva M do dano já comprime | `data/controles.ts` | sim, com tuning |
| `controles.investida.statusPrepS` | 0.06 | s | — | [0, 0.1] | design: gameplay v2, batalha ativa, §3: SPD encurta a preparação até 0,06 s | `data/controles.ts` | sim, com tuning |
| `controles.investida.teleguiada` | 0 | 0/1 | — | [0, 1] | design: gameplay v2, investida teleguiada (pedido do dono, 04-10-2026): a estocada segue o rival; regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `controles.investida.tetoChoque` | 3 | – | — | [1, 6] | design: gameplay v2, patch dos golpes (04-10-2026): o dono não via a Investida fazer nada | `data/controles.ts` | sim, com tuning |
| `controles.investida.toqueCusto` | 0.15 | – | — | [0, 1] | design: gameplay v2, batalha ativa, proposta A: o toque gasta 0,15 da barra | `data/controles.ts` | sim, com tuning |
| `controles.investida.toqueSen` | 0.342 | – | — | [0.05, 0.7] | design: gameplay v2, batalha ativa, proposta A: o toque gira a direção até 20° | `data/controles.ts` | sim, com tuning |
| `controles.investida.travaS` | 0.08 | s | — | [0.02, 0.25] | design: gameplay v2, batalha ativa, proposta A: a mira trava 0,08 s antes da estocada | `data/controles.ts` | sim, com tuning |
| `controles.orbita.aceleracao` | 0.15 | m/s² | — | [0.02, 0.6] | design: gameplay v2, batalha ativa, proposta C: ~0,15 m/s², sem anular o ímã do centro | `data/controles.ts` | sim, com tuning |
| `controles.orbita.cadaS` | 0.01 | s | — | [0.0025, 0.05] | design: gameplay v2, batalha ativa, proposta C: limite de taxa dos comandos (a fila é o replay) | `data/controles.ts` | sim, com tuning |
| `controles.orbita.ligado` | 0 | 0/1 | — | [0, 1] | design: gameplay v2, batalha ativa, proposta C; regra do dono: toggle em teste | `data/controles.ts` | sim, com tuning |
| `fisica.lancadorRpm`<br>= `arcade.lancador.rpmMax` | 497.419 | rad/s | 4750 rpm [4000–5500] | [418.879, 575.959] | wbo: tacômetro laser WBO; pesquisa-codex | `data/arcade.ts` | sim |

## Lacunas

- **Sem fonte** (3): `regras.pontosParaVencer`, `regras.pontosRingOut`, `regras.pontosSleepOut`.
- **Escolha de jogo sem faixa** (11): `estadios.lab-padrao.parede.aberturas.numero`, `estadios.lab-padrao.parede.blocos.numero`, `vfx.deslizamentoMinimoMs`, `vfx.forcaEstadio.forte`, `vfx.forcaEstadio.fortissimo`, `vfx.forcaEstadio.leve`, `vfx.forcaEstadio.medio`, `vfx.impulsoBeyBey.forte`, `vfx.impulsoBeyBey.fortissimo`, `vfx.impulsoBeyBey.leve`, `vfx.impulsoBeyBey.medio`.
- Medidas únicas (fonte real, sem faixa) não são lacuna: o valor é o medido.
- Geradas pelo pipeline, fora desta lista: 303 geometrias, 186 contornos, 21 mapa(s) de altura.
