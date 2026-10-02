# claude---(oraculo-mujoco)
# Cenário 2: disco girando e deslizando (efeito Contensou), no MuJoCo.
# Corpo do Storm Pegasus em pé numa ponta plana de raio a = 3 mm, ω = 500 rad/s, μ = 0,8.
# O disco vira um contato pontual no centro com condim 4 e cone elíptico: o atrito de torção entra no
# mesmo cone do deslizamento (https://mujoco.readthedocs.io/en/latest/computation.html).
# O coeficiente de torção do MuJoCo é um comprimento que já inclui μ (torque máx = coef·N); o disco
# cheio com pressão uniforme tem torque máx μ·N·(2/3)·a, então coef = μ·(2/3)·a = 1,6 mm.
# Isso é uma superfície-limite elipsoidal; a referência exata é a integral da tração no disco.
#
# Achado: com escorregamento de m/s, o contato convexo e mole do MuJoCo infla a normal e o pião pula
# ("the only way to initiate slip is to generate some motion in the normal direction", mesma página).
# Por isso não se mede desaceleração: em cada passo com contato lê-se a razão dos impulsos
# F/(μN) e M/(μN·a), que diz onde, no cone, o solver pôs a força. O primeiro pouso é o resultado;
# os seguintes conferem que não é coisa só do primeiro passo.
import math
import sys

sys.dont_write_bytecode = True
import mujoco  # noqa: E402
import numpy as np  # noqa: E402

import analitico  # noqa: E402
from comum import corpo_livre, forcas_contato, gravar, modelo, opcao, par, parametros  # noqa: E402

SOLREF = (0.002, 1.0)
SOLIMP = (0.95, 0.99, 0.0001)
RAIO_ESFERA = 0.0001  # o "disco" é um ponto: esfera minúscula no centro da ponta
INTEGRADOR = "implicitfast"  # as forças guardadas em d são as do passo (no RK4 seriam do último estágio)


def ponto(corpo, C, v, omega, impratio):
    a, mu, dt, l = C["raio"], C["atrito"], C["dtMujoco"], corpo["l"]
    mg = corpo["massa"] * 9.81
    esfera = f'<geom name="ponta" type="sphere" size="{RAIO_ESFERA}" pos="0 0 {-(l - RAIO_ESFERA)}" mass="0"/>'
    mundo = '<geom name="chao" type="plane" size="50 50 0.1"/>' + corpo_livre("piao", corpo, (0, 0, l), (1, 0, 0, 0), esfera)
    contato = par("chao", "ponta", 4, (mu, mu, mu * (2 / 3) * a, 0, 0), SOLREF, SOLIMP)
    m, d = modelo(opcao(dt, INTEGRADOR).replace("/>", f' impratio="{impratio}"/>'), mundo, contato)
    # parte encostado no chão, na vertical (assentar girando não adianta: ele já pula)
    d.qvel[0:3] = (v, 0.0, 0.0)  # linear: mundo
    d.qvel[3:6] = (0.0, 0.0, omega)  # angular: quadro do corpo
    pousos, passos, zmax, nmax = [], round(C["segundosMujoco"] / dt), 0.0, 0.0
    for _ in range(passos):
        vh, w = math.hypot(d.qvel[0], d.qvel[1]), abs(d.qvel[5])
        u = vh / (w * a) if w > 0 else math.inf
        mujoco.mj_step(m, d)
        zmax = max(zmax, d.qpos[2] - l)
        f = forcas_contato(m, d)
        if d.ncon > 1:
            raise SystemExit(f"esperava 1 contato, veio {d.ncon}")
        if f[0] > 0:
            nmax = max(nmax, f[0])
            pousos.append([None if math.isinf(u) else u, math.hypot(f[1], f[2]) / (mu * f[0]), abs(f[3]) / (mu * f[0] * a)])
    u0, F, M = pousos[0]
    return {
        "uMedio": u0, "forca": F, "torque": M,
        # no cone elíptico: (F/μN)² + (M/(μN·(2/3)a))² = 1 quando desliza
        "naBorda": math.hypot(F, M / (2 / 3)),
        "fracaoContato": len(pousos) / passos, "alturaMax": zmax, "normalMaxSobreMg": nmax / mg,
        "seguintes": [[x if x is None else round(x, 5), round(y, 5), round(z, 5)] for x, y, z in pousos[1:12]],
    }


def main():
    p = parametros()
    corpo, C = p["corpo"], p["cenarios"]["contensou"]
    w, a = C["omega"], C["raio"]
    casos = [(0.0, 0.0, w)] + [(u, u * w * a, w) for u in C["us"]] + [(math.inf, 1.5, 0.0)]
    saida = {}
    for ir in C["impratios"]:
        pontos = []
        for u, v, omega in casos:
            r = ponto(corpo, C, v, omega, ir)
            ue = math.inf if r["uMedio"] is None else r["uMedio"]
            fi, mi = (1.0, 0.0) if math.isinf(ue) else analitico.contensou_integral(ue)
            fe, me = analitico.contensou_elipse(ue)
            r = {"u": None if math.isinf(u) else u, **r, "integral": {"forca": fi, "torque": mi},
                 "serie": None if math.isinf(ue) else analitico.contensou_serie(ue), "elipse": {"forca": fe, "torque": me}}
            print(f"impratio {ir:<6} u={u:<5}: MuJoCo F/μN={r['forca']:.4f} M/μNa={r['torque']:.4f} borda={r['naBorda']:.3f} "
                  f"| integral {fi:.4f} {mi:.4f} | elipse ideal {fe:.4f} {me:.4f} | contato {r['fracaoContato']:.2f} "
                  f"altura {r['alturaMax']*1e3:.2f} mm Nmax {r['normalMaxSobreMg']:.0f}·mg")
            print(f"    pousos seguintes (u, F, M): {r['seguintes'][:4]}")
            pontos.append(r)
        saida[str(ir)] = pontos
    gravar("contensou", {
        "contato": {"condim": 4, "atrito": [C["atrito"], C["atrito"], C["atrito"] * (2 / 3) * a, 0, 0], "solref": SOLREF,
                    "solimp": SOLIMP, "cone": "elliptic", "integrador": INTEGRADOR},
        "pontos": saida["1"],
        "sensibilidadeImpratio": {k: [[q["u"], q["forca"], q["torque"]] for q in v] for k, v in saida.items() if k != "1"},
    })


if __name__ == "__main__":
    main()
