# claude---(oraculo-mujoco)
# Cenário 3: choque frontal de dois discos girando, no MuJoCo, sem gravidade (em voo).
# Massa, I1, I3 e raio da roda do Storm Pegasus; o colisor é uma esfera do raio da roda centrada no
# centro de massa, para o contato ficar na altura do centro (choque central, como a faixa centrada do
# lado nosso). Cada um a 1 m/s contra o outro ao longo de x (aproximação de 2 m/s); μ = 0,3.
# O MuJoCo não tem coeficiente de restituição: com o contato sem atrito (condim 1), acha-se por
# bisseção o dampratio do solref que dá e = 0,45; depois liga o atrito (condim 3) com esse solref.
# Quadro: z para cima; o lateral do MuJoCo (y) é −z do nosso sim; o giro em z é o giro em y do nosso.
import math
import sys

sys.dont_write_bytecode = True
import mujoco  # noqa: E402
import numpy as np  # noqa: E402

import analitico  # noqa: E402
from comum import corpo_livre, forcas_contato, gravar, modelo, opcao, par, parametros  # noqa: E402

TIMECONST = 0.002
SOLIMP = (0.95, 0.99, 0.0001)
SEGUNDOS = 0.04


def rodar(corpo, K, wa, wb, condim, dampratio):
    R, dt = corpo["raioRoda"], K["dtMujoco"]
    esf = lambda n: f'<geom name="{n}" type="sphere" size="{R}" mass="0"/>'  # noqa: E731
    mundo = corpo_livre("A", corpo, (-0.03, 0, 0), (1, 0, 0, 0), esf("a")) + corpo_livre("B", corpo, (0.03, 0, 0), (1, 0, 0, 0), esf("b"))
    mu = K["atrito"] if condim > 1 else 0
    m, d = modelo(opcao(dt, "implicitfast", gravidade=False), mundo,
                  par("a", "b", condim, (max(mu, 1e-9), max(mu, 1e-9), 0, 0, 0), (TIMECONST, dampratio), SOLIMP))
    v = K["velocidade"]
    d.qvel[0:6] = (v, 0, 0, 0, 0, wa)
    d.qvel[6:12] = (-v, 0, 0, 0, 0, wb)
    passos_contato, serie = 0, []
    for i in range(1, round(SEGUNDOS / dt) + 1):
        mujoco.mj_step(m, d)
        if d.ncon > 1:
            raise SystemExit(f"esperava no máximo 1 contato, veio {d.ncon}")
        passos_contato += d.ncon
        if 0.005 <= i * dt <= 0.012:  # o choque é perto de 7 ms
            q = d.qvel
            serie.append([round(i * dt, 5)] + [round(float(x), 5) for x in (q[0], q[1], q[5], q[6], q[7], q[11], forcas_contato(m, d)[0])])
    qa, qb = d.qvel[0:6], d.qvel[6:12]
    r = {"vxA": qa[0], "vxB": qb[0], "vyA": qa[1], "vyB": qb[1], "wA": qa[5], "wB": qb[5],
         "e": (qb[0] - qa[0]) / (2 * v), "passosContato": passos_contato}
    # escorregamento que sobrou no ponto de contato (y): (vA + ωA·R) − (vB − ωB·R)
    r["escorregamentoFinal"] = (qa[1] + qa[5] * R) - (qb[1] - qb[5] * R)
    return {**{k: float(x) for k, x in r.items()}, "serie": serie}


def calibrar(corpo, K):
    lo, hi = 0.01, 3.0  # e cai com o amortecimento
    for _ in range(40):
        mid = 0.5 * (lo + hi)
        e = rodar(corpo, K, 0, 0, 1, mid)["e"]
        lo, hi = (mid, hi) if e > K["restituicao"] else (lo, mid)
    dr = 0.5 * (lo + hi)
    return {"dampratio": dr, "eSemAtrito": rodar(corpo, K, 0, 0, 1, dr)["e"]}


def main():
    p = parametros()
    corpo, K = p["corpo"], p["cenarios"]["choque"]
    cal = calibrar(corpo, K)
    print(f"calibração: dampratio {cal['dampratio']:.4f} → e sem atrito {cal['eSemAtrito']:.4f}")
    m, R, I3 = corpo["massa"], corpo["raioRoda"], corpo["I3"]
    casos = []
    for c in K["casos"]:
        wa = -c["omegaA"]  # sentido +1: horário visto de cima = −z
        wb = -c["sentidoB"] * c["omegaB"]
        mj = rodar(corpo, K, wa, wb, 3, cal["dampratio"])
        an = analitico.choque(corpo, R, K["velocidade"], K["velocidade"], wa, wb, K["restituicao"], K["atrito"])
        jn, jt = m * (K["velocidade"] - mj["vxA"]), m * abs(mj["vyA"])
        mj["JtSobreJn"] = jt / jn
        mj["dOmegaSobreJn"] = abs(mj["wA"] - wa) / jn
        an["JtSobreJn"] = an["Jt"] / an["Jn"]
        an["dOmegaSobreJn"] = R * an["Jt"] / I3 / an["Jn"]
        print(f"{c['nome']:15s} MuJoCo e={mj['e']:.4f} Jt/Jn={mj['JtSobreJn']:.4f} vy={mj['vyA']:+.4f} ωA={mj['wA']:.2f} ωB={mj['wB']:.2f} "
              f"resta {mj['escorregamentoFinal']:+.4f} m/s ({mj['passosContato']:.0f} passos) | analítico Jt/Jn={an['JtSobreJn']:.4f} "
              f"vy={an['vyA']:+.4f} ωA={an['wA']:.2f} ωB={an['wB']:.2f} {'gruda' if an['gruda'] else 'desliza'}")
        serie = mj.pop("serie")
        casos.append({"nome": c["nome"], "mujoco": mj, "analitico": an,
                      "serie": {"colunas": ["t", "vxA", "vyA", "wA", "vxB", "vyB", "wB", "N"], "linhas": serie}})
    gravar("choque", {
        "contato": {"condim": 3, "atrito": K["atrito"], "solref": [TIMECONST, cal["dampratio"]], "solimp": SOLIMP,
                    "cone": "elliptic", "integrador": "implicitfast", "colisor": "esfera do raio da roda", "gravidade": 0},
        "calibracao": cal,
        "casos": casos,
    })


if __name__ == "__main__":
    main()
