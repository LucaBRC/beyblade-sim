# claude---(metal-d)
# Cor de arte dos 8 beys oficiais da trilha metal-d e do Counter Tempo 130RS (hybrid-regra): os combos Hybrid Wheel System que a metal-b deixou de fora, com peças que o jogo já tinha. Fonte de cada cor: a foto
# de produto da página do bey na Fandom (beyblade.fandom.com, lida pela API do MediaWiki em 06-10-2026; o arquivo vem citado em cada bey) e a foto da peça na mesma página.
# As faces e clear wheels do dump trazem textura (recoloração A; `textura` troca a letra; `fundo` leva o fundo do adesivo a outra cor, ver paleta.py). A roda Grand já cai
# sozinha em RODAS_PRATA (paleta_combos_extras.py); a Poison e a Evil (a Killer da Takara) são zinco nas fotos e ganham a prata aqui.
from paleta_metal_c import AZUL_TEMPO, FACE_PEGASUS_VERMELHA, PRETO

PRATA_POISON = {"cor": (0.66, 0.68, 0.71), "rug": 0.25}  # Poison_Virgo_ED145ES.jpg, Poison_Phoenix_WA130SD.jpg: roda de zinco com as 15 lâminas cromadas
PRATA_EVIL = {"cor": (0.68, 0.69, 0.72), "rug": 0.22}    # KILLER.jpg e Incompetent_fools.jpg: roda de zinco prata

AZUL_EMBLEMA_TEMPO = (0.04, 0.12, 0.55)  # CounterTempoFacebolt.jpg: o emblema azul escuro sobre a prata holográfica
AZUL_ALGARISMOS_TEMPO = (0.25, 0.60, 0.88)  # CounterTempoOverall.jpg: os algarismos romanos azul-claros do anel

PALETA = {
    # claude---(hybrid-regra) CounterTempoOverall.jpg, CounterTempoFacebolt.jpg e BefallRipper2PackContents.jpg (Hasbro B-165): face de prata holográfica com o emblema
    # azul e a moldura azul translúcida (a A do dump: emblema preto levado ao azul pelo `fundo`), Energy Ring preto-violeta translúcido com os algarismos azul-claros
    # (a estampa cinza do dump levada ao azul pelo `fundo`), roda de zinco fosco (Counter-CounterTempo.jpg) e track azul-claro opaco (130-CounterTempo.jpg)
    "counter-tempo-130rs": {
        "fo-tempo": {"cor": AZUL_TEMPO, "fundo": ((35 / 255, 31 / 255, 32 / 255), AZUL_EMBLEMA_TEMPO)},
        "cw-tempo": {"cor": (0.05, 0.03, 0.10), "transl": True, "fundo": ((223 / 255, 223 / 255, 223 / 255), AZUL_ALGARISMOS_TEMPO)},
        "mw-counter": {"cor": (0.58, 0.60, 0.62), "rug": 0.40},
        "tr-130": {"cor": (0.10, 0.52, 0.82)},
    },
    # Spin_prod_747709212.jpeg (Rex Wreck Attack 2-Pack): face e Energy Ring verde-azulados, o emblema do Kerbecs preto (a B do dump, fundo amarelo levado ao verde-azulado)
    "evil-kerbecs-230xf": {
        "mw-evil": PRATA_EVIL,
        "cw-kerbecs": {"cor": (0.05, 0.55, 0.52), "transl": True},
        "fo-kerbecs": {"textura": "B", "cor": (0.06, 0.50, 0.48), "fundo": ((218 / 255, 216 / 255, 7 / 255), (0.06, 0.50, 0.48))},
    },
    # GrandCapricornHasbro.jpg: Energy Ring vermelho translúcido (Clearwheel_capricorne.jpg), face preta com o bode dourado (a B do dump, amarelo sobre lavanda, fundo levado ao preto)
    "grand-capricorn-145d": {
        "cw-capricorn": {"cor": (0.80, 0.06, 0.06), "transl": True},
        "fo-capricorn": {"textura": "B", "cor": PRETO, "fundo": ((132 / 255, 118 / 255, 197 / 255), PRETO)},
    },
    # Incompetent_fools.jpg (Takara Tomy, Killer Beafowl): Energy Ring verde-escuro fumê translúcido, face escura com o escorpião verde-limão (a B do dump, fundo cinza levado ao quase preto)
    "killer-escolpio-100d": {
        "mw-evil": PRATA_EVIL,
        "cw-scorpio": {"cor": (0.07, 0.22, 0.17), "transl": True},
        "fo-scorpio": {"textura": "B", "cor": (0.07, 0.05, 0.04), "fundo": ((74 / 255, 69 / 255, 66 / 255), (0.07, 0.05, 0.04))},
    },
    # Poisonpegasus145jogbal.jpg e PEGASUS_B112_31832.png: Energy Ring vermelho-escuro translúcido, face vermelha com o cavalo branco (a mesma face das levas Gold Red de paleta_metal_c.py)
    "poison-pegasus-ed145jb": {
        "mw-poison": PRATA_POISON,
        "fo-pegasus": FACE_PEGASUS_VERMELHA,
        "cw-pegasus-i": {"cor": (0.70, 0.04, 0.06), "transl": True},
    },
    # Poison_Phoenix_WA130SD.jpg: Energy Ring violeta translúcido (PHOENIX.jpg), face creme com a fênix laranja de contorno escuro (a A do dump)
    "poison-phoenix-wa130sd": {
        "mw-poison": PRATA_POISON,
        "fo-fireblaze": {"textura": "A"},
        "cw-fireblaze": {"cor": (0.30, 0.12, 0.72), "transl": True},
    },
    # PoisonScorpioM145Qbeyblade.jpg (Hasbro B-110, Energy Ring cinza-escura opaca; a Fandom e a WBO concordam): face escura com o escorpião vermelho e azul (a C do dump, fundo oliva levado ao preto)
    "poison-scorpio-m145q": {
        "mw-poison": PRATA_POISON,
        "cw-scorpio": {"cor": (0.05, 0.05, 0.06), "opaca": True},
        "fo-scorpio": {"textura": "C", "cor": (0.03, 0.04, 0.04), "fundo": ((82 / 255, 81 / 255, 41 / 255), (0.03, 0.04, 0.04))},
    },
    # Poison_Unicorno.jpg: Energy Ring amarelo-esverdeado translúcido, face azul-marinho com o unicórnio dourado (a A do dump, fundo azul levado ao marinho)
    "poison-unicorno-130hf": {
        "mw-poison": PRATA_POISON,
        "cw-unicorno": {"cor": (0.86, 0.88, 0.12), "transl": True},
        "fo-unicorno": {"textura": "A", "cor": (0.05, 0.10, 0.42), "fundo": ((86 / 255, 103 / 255, 176 / 255), (0.05, 0.10, 0.42))},
    },
    # PoisonVirgoED145ES.jpg e PoisonVirgoBlue.jpg (Hasbro B-117): Energy Ring azul translúcido, face preta com o emblema amarelo (a C do dump: emblema cinza-claro sobre preto,
    # levado ao amarelo pelo `fundo`: o `recolor` pula pixel de saturação < 0,12 e o emblema é cinza-esverdeado)
    "poison-virgo-ed145es": {
        "mw-poison": PRATA_POISON,
        "cw-virgo": {"cor": (0.05, 0.28, 0.88), "transl": True},
        "fo-virgo": {"textura": "C", "fundo": ((198 / 255, 211 / 255, 189 / 255), (0.95, 0.80, 0.10))},
    },
}
