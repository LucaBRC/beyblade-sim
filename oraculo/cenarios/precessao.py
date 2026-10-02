# claude---(oraculo-mujoco)
# Cenário 1: precessão e nutação do pião pesado na ponta de bola, no MuJoCo.
# Corpo do Storm Pegasus compilado, bola de raio R no fundo, inclinado 10°, ω3 = 500 rad/s, solto
# parado. Contato bola × plano com condim 3 (sem atrito de giro, como raioGiro = 0 no nosso),
# μ = 0,8. Roda com RK4 e implicitfast a 0,5 ms (o pedido) e a 0,1 ms (a referência convergida).
# Medida igual à do portão do nosso sim.
import math
import sys

sys.dont_write_bytecode = True
import mujoco  # noqa: E402
import numpy as np  # noqa: E402

import analitico  # noqa: E402
from comum import corpo_livre, eixo_z, gravar, modelo, nutacao, opcao, par, parametros  # noqa: E402

SOLREF = (0.002, 1.0)  # constante de tempo ≥ 2·timestep (o MuJoCo limita), amortecimento crítico
SOLIMP = (0.95, 0.99, 0.0001)


def rodar(corpo, P, raio, integrador, dt):
    th = math.radians(P["inclinacaoGraus"])
    l = corpo["l"]
    # eixo inclinado para +x; centro da bola a R do chão
    q = (math.cos(th / 2), 0.0, math.sin(th / 2), 0.0)
    braco = l - raio
    pos = (braco * math.sin(th), 0.0, raio + braco * math.cos(th))
    bola = f'<geom name="bola" type="sphere" size="{raio}" pos="0 0 {-braco}" mass="0"/>'
    mundo = '<geom name="chao" type="plane" size="1 1 0.1"/>' + corpo_livre("piao", corpo, pos, q, bola)
    contato = par("chao", "bola", 3, (P["atrito"], P["atrito"], 0, 0, 0), SOLREF, SOLIMP)
    m, d = modelo(opcao(dt, integrador), mundo, contato)
    d.qvel[3:6] = (0.0, 0.0, P["omega"])  # velocidade angular do joint livre: quadro do corpo
    bid = m.body("piao").id
    gid = m.geom("bola").id

    passos, descarte = round(P["segundos"] / dt), round(P["descarte"] / dt)
    azimute, anterior, w3, cont = 0.0, math.nan, 0.0, 0
    incl, serie = [], []
    inicio = None
    vel = np.zeros(6)
    for i in range(1, passos + 1):
        mujoco.mj_step(m, d)
        u = eixo_z(d, bid)
        fundo = d.geom_xpos[gid] - raio * u
        if i == 1:
            inicio = fundo[:2].copy()
        if i % round(0.01 / dt) == 0:
            serie.append([round(i * dt, 4), round(math.atan2(u[1], u[0]), 6), round(math.acos(min(1, u[2])), 7)])
        if i <= descarte:
            incl.append(math.acos(min(1.0, u[2])))
            continue
        a = math.atan2(u[1], u[0])
        if anterior == anterior:
            dd = a - anterior
            dd -= 2 * math.pi if dd > math.pi else 0
            dd += 2 * math.pi if dd < -math.pi else 0
            azimute += dd
        anterior = a
        mujoco.mj_objectVelocity(m, d, mujoco.mjtObj.mjOBJ_BODY, bid, vel, 0)  # [ω, v] no mundo
        w3 += abs(float(np.dot(vel[:3], u)))
        cont += 1
    fim = d.geom_xpos[gid] - raio * eixo_z(d, bid)
    return {
        "integrador": integrador,
        "dt": dt,
        "precessao": abs(azimute) / ((cont - 1) * dt),
        "omega3": w3 / cont,
        "nutacao": nutacao(incl, dt, th),
        "deriva": float(np.linalg.norm(fim[:2] - inicio)),
        "serie": serie,
    }


def main():
    p = parametros()
    corpo, P = p["corpo"], p["cenarios"]["precessao"]
    th = math.radians(P["inclinacaoGraus"])
    linhas = []
    for raio in P["raios"]:
        ref = analitico.precessao(corpo, raio, P["omega"], th)
        for dt in P["dtsMujoco"]:
            for integ in ("RK4", "implicitfast"):
                r = rodar(corpo, P, raio, integ, dt)
                f = r["nutacao"]["frequencia"]
                print(f"R={raio*1e3:.1f} mm dt={dt*1e3:.1f} ms {integ:12s} Ω={r['precessao']:.5f} (lenta {ref['lenta']:.5f}) "
                      f"ω3={r['omega3']:.3f} nut {math.degrees(r['nutacao']['excursao']):+.4f}° pp {math.degrees(r['nutacao']['picoAPico'] or 0):.4f}° {f and round(f, 1)} rad/s "
                      f"(teoria {ref['nutacaoFrequencia']:.1f}) deriva={r['deriva']*1e3:.2f} mm")
                if (integ, dt) != ("RK4", P["dtsMujoco"][-1]):
                    r.pop("serie")
                linhas.append({"raio": raio, "analitico": ref, **r})
    gravar("precessao", {
        "contato": {"condim": 3, "atrito": P["atrito"], "solref": SOLREF, "solimp": SOLIMP, "cone": "elliptic"},
        "referencia": {"integrador": "RK4", "dt": P["dtsMujoco"][-1]},
        "linhas": linhas,
    })


if __name__ == "__main__":
    main()
