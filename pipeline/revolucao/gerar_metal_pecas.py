# claude---(metal-pecas)
# As 6 peças de revolução que faltam para fechar beys oficiais da saga Metal: pontas BS, MB e RB; tracks DF105, CH120 e GB145.
# python pipeline/revolucao/gerar_metal_pecas.py [pasta do acervo]  ->  <acervo>/modelagem/fisica/metal-pecas/<geometria>--<material>.stl + materiais.json
# Medidas: Beywiki (wiki.worldbeyblade.org, raw) e Fandom (API do MediaWiki), 06-10-2026; o que não é medida é `aproximação:` aqui e no dado da peça.
# Pontas: o raio interno da copa é o único número ajustado, por bissecção, até o volume que a massa pede com ABS (1,07 g/cm³, como o TR_DF145: 1,7 g
# em 1588 mm³). Tracks: perfil por raio dos tracks reais (pino, barriga em y 3,5, tubo, anel do post, flange); sem o oco interno do track real, o
# sólido é maior que a massa pede e a densidade uniforme sai menor (1,03 a 1,18 g/cm³ nos 3 tracks, medido; o piso do teste é 0,7).
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from revolver import arco, confere, escrever_stl, malha, volume  # noqa: E402

RHO = 1.07  # g/cm³, ABS
ACO = 7.85e-3  # g/mm³
TUBO, R_FURO, R_PINO = 5.4, 4.25, 5.1  # tubo do parafuso, furo central e pino de baixo (o menor raio do pino com travas, tr-df145: 5,10 a 5,91)


def bissecao(f, lo, hi, alvo, cresce=False):
    """Zero de f(x) - alvo em [lo, hi], f monótona (decrescente, ou crescente com `cresce`)."""
    for _ in range(60):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if (f(m) > alvo) != cresce else (lo, m)
    return (lo + hi) / 2


def vol(c):
    return volume(*malha(c))


def calota(rb, graus):
    pre = arco(rb, rb, 0.0, graus, 24)
    return pre + [(0.0, pre[-1][1])]


def ponta(rb, graus, r_pescoco, y_pescoco, y_f0, y_f1, r_ext, alt, alvo_mm3):
    """Ponta: calota no fundo (e cone até o pescoço, se `y_pescoco` for maior que o fim da calota), flange e parede da copa."""
    def contorno(ri):
        pre = arco(rb, rb, 0.0, graus, 24)
        if y_pescoco > pre[-1][1] + 1e-6:
            pre.append((r_pescoco, y_pescoco))
        return pre + [(r_pescoco, y_f0), (r_ext, y_f0), (r_ext, alt), (ri, alt), (ri, y_f1), (0.0, y_f1)]
    ri = bissecao(lambda x: vol(contorno(x)), r_pescoco + 0.3, r_ext - 0.3, alvo_mm3)
    return contorno(ri), ri


def track(embaixo, alt, r_post):
    """Track como os reais (perfil por raio de geometria/tr-145, tr-85, tr-s130 e tr-w105): pino de baixo (r 4,25 a 5,1, fundo em 0), barriga em y 3,5,
    tubo do parafuso (r 4,25 a 5,4, até `alt`: entra no furo do cubo da roda) e o post até `alt` - 3,3, que é o que sobe sob a roda: a folga track × roda
    do assento (tests/content/pilha-bey) dá, nos 8 tracks reais conferidos, topo efetivo = `alt` - 3,3 mm (3,27 a 3,5). `embaixo` vai de (5,1; 3,5) até
    (r_post, topo da flange)."""
    yt = alt - 3.3
    return [(R_FURO, 0.0), (R_PINO, 0.0)] + embaixo + [(r_post, yt), (TUBO, yt), (TUBO, alt), (R_FURO, alt)], yt


def pecas():
    saidas = []   # (geometria, material, contorno, ficha)
    # BS (Bottom Spike, Ball Sharp): Beywiki Earth_Virgo_GB145BS: 0,6 g, largura 15,71, largura da ponta 5,64, altura 8,78, ângulo 35°
    rb_bs, alfa = 0.75, 35.0
    phi = 90.0 - alfa
    y_cone = rb_bs * (1 - math.cos(math.radians(phi))) + (2.82 - rb_bs * math.sin(math.radians(phi))) / math.tan(math.radians(alfa))
    c, ri = ponta(rb_bs, phi, 2.82, y_cone, 4.2, 5.6, 15.71 / 2, 8.78, 0.6 / RHO * 1000)
    saidas.append(('bo-bs', 'plastico', c, dict(massa_g=0.6, material='plástico ABS', raio_interno=ri, raio_ponta=rb_bs)))
    # MB: Beywiki Poison_Giraffe_S130MB: 1,4 g (Fandom 1,5), largura 15,91, largura da ponta 6,87, altura 10,96, altura da ponta 7,90 (= 10,96 - 3,06)
    rb = (6.87 ** 2 / 4 + 3.06 ** 2) / (2 * 3.06)       # a conta da SD e da B: 3,457 mm
    graus = math.degrees(math.asin(6.87 / 2 / rb))
    cap = volume(*malha(calota(rb, graus)))
    c, ri = ponta(rb, graus, 6.87 / 2, 3.06, 3.06, 5.0, 15.91 / 2, 10.96, (1.5 - cap * ACO) / RHO * 1000 + cap)
    saidas.append(('bo-mb', 'plastico-e-metal', c, dict(massa_g=1.5, material='plástico ABS + bola de aço', raio_interno=ri, raio_bola=rb)))
    saidas.append(('bo-mb-bola', 'metal', calota(rb, graus), dict(massa_g=cap * ACO, material='aço (a bola)', raio_bola=rb)))
    # RB: o MB com a bola de borracha (Beywiki Jade_Jupiter_S130RB: "essentially a Metal Ball tip, but with rubber"); 0,8 g (Fandom)
    c, ri = ponta(rb, graus, 6.87 / 2, 3.06, 3.06, 5.0, 15.91 / 2, 10.96, 0.8 / 1.1 * 1000)
    saidas.append(('bo-rb', 'plastico-e-borracha', c, dict(massa_g=0.8, material='plástico + borracha', raio_interno=ri, raio_bola=rb)))
    saidas.append(('bo-rb-borracha', 'borracha', calota(rb, graus), dict(massa_g=None, material='borracha (a bola)', raio_bola=rb)))
    # DF105: Fandom 1,3 g; a Beywiki não tem medida: altura 10,5 pelo nome (como a W105), largura das asas 21,53 (a do DF145, Libra_DF145BS).
    # aproximação: as 4 asas rígidas viram um anel contínuo (y 5,0 a 7,0, r até 10,77), com o volume que a massa pede
    c, cav = track([(R_PINO, 3.5), (9.0, 3.5), (9.0, 5.0), (10.77, 5.0), (10.77, 7.0), (9.0, 7.0)], 10.5, 9.0)
    saidas.append(('tr-df105', 'plastico', c, dict(massa_g=1.3, material='plástico ABS', piso_do_topo_mm=cav)))
    # CH120 (modo 120): Beywiki Dark_Cancer_CH120SF: 2,7 g, largura 27,3 (máx) e 23,0 (mín), altura 12,0 a 14,5, mecanismo 5,0 mm
    c, cav = track([(R_PINO, 3.5), (13.65, 3.5), (13.65, 5.5), (11.5, 5.5), (11.5, 8.0), (9.0, 8.0)], 12.0, 9.0)
    saidas.append(('tr-ch120', 'plastico', c, dict(massa_g=2.7, material='plástico ABS', piso_do_topo_mm=cav)))
    # GB145: Beywiki Earth_Virgo_GB145BS: 4,5 g, largura 36,0 (máx) e 28,5 (mín), altura 14,5, 2 esferas de metal de 5,0 mm de diâmetro
    esfera = 4 / 3 * math.pi * 2.5 ** 3
    flange = [(R_PINO, 3.5), (9.0, 3.5), (9.0, 5.5), (14.25, 5.5), (14.25, 3.5), (18.0, 3.5), (18.0, 9.0), (14.25, 9.0), (14.25, 7.0), (9.0, 7.0)]
    c, cav = track(flange, 14.5, 9.0)
    saidas.append(('tr-gb145', 'plastico', c, dict(massa_g=4.5, material='plástico ABS + 2 esferas de aço', piso_do_topo_mm=cav,
                                                   massa_das_esferas_g=2 * esfera * ACO)))
    return saidas


if __name__ == '__main__':
    acervo = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('BEY_ACERVO', 'D:/beyblade/acervo')
    pasta = os.path.join(acervo, 'modelagem', 'fisica', 'metal-pecas')
    os.makedirs(pasta, exist_ok=True)
    fichas = []
    for geo, mat, contorno, ficha in pecas():
        v, f = malha(contorno)
        ok, ruins = confere(v, f)
        assert ok, f'{geo}: malha aberta ({ruins} arestas)'
        escrever_stl(os.path.join(pasta, f'{geo}--{mat}.stl'), v, f)
        vm, m = volume(v, f), ficha['massa_g']
        ficha.update(objeto=geo, stl_fisica=f'fisica/metal-pecas/{geo}--{mat}.stl', volume_stl_mm3=vm, triangulos=len(f),
                     altura_mm=float(v[:, 1].max() - v[:, 1].min()), diametro_mm=float(2 * np.hypot(v[:, 0], v[:, 2]).max()),
                     densidade_g_cm3=m / vm * 1000 if m else None)
        fichas.append({k: (round(x, 4) if isinstance(x, float) else x) for k, x in ficha.items()})
        print(f"{geo}: V {vm:.1f} mm3, rho {ficha['densidade_g_cm3']}, h {ficha['altura_mm']:.2f}, d {ficha['diametro_mm']:.2f}, tri {len(f)}")
    json.dump({'pecas': fichas}, open(os.path.join(pasta, 'materiais.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
