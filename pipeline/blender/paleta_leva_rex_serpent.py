# claude---(leva-rex-serpent)
# Cores de arte do Nightmare Rex SW145SD, por cima das texturas do dump (as chaves são as de paleta.py).
# Fontes: fotos da Fandom da Hasbro B-132 (beyblade.fandom.com: NightmareRex1.jpg, Nightmare_Rex.jpg, NightmareRexMFContents.jpg):
# face laranja com o T-Rex preto (a recoloração B do dump; a A é a verde do anime), Energy Ring amarela translúcida com o
# contorno verde (a A do dump, mais a estampa _S verde), roda de zinco cinza-prata e track e ponta laranja-avermelhados.
LARANJA = (0.93, 0.32, 0.06)

PALETA_LEVA_REX_SERPENT = {
    "nightmare-rex-sw145sd": {
        "fo-rex": {"textura": "B"},
        "mw-nightmare": {"cor": (0.66, 0.67, 0.69), "rug": 0.3},
        "tr-sw145": {"cor": LARANJA},
        "bo-sd": {"cor": LARANJA},
    },
    # Cyclone Herculeo 105F (BB-94): ainda sem bey no jogo (a ponta F não está nos dados); a paleta serve ao render de conferência das peças.
    # Fotos da Fandom: TornadoHeracleo.jpg, HERCULEO_BB94_36495.png, Facebolt_HERCULEO_BB94_36495.png: face azul-turquesa com o leão preto
    # (a recoloração B do dump), Energy Ring vermelho-alaranjada translúcida (a A), roda de zinco cinza-prata.
    "cyclone-herculeo-105f": {
        "fo-herculeo": {"textura": "B"},
        "mw-cyclone": {"cor": (0.66, 0.67, 0.69), "rug": 0.3},
    },
}
