# claude---(oraculo-mujoco)
# Apoio dos cenários do oráculo: lê oraculo/parametros.json (gerado do TS), grava os resultados e
# monta os pedaços de MJCF que todos usam. Eixo z para cima no MuJoCo (o nosso sim usa y).
import json
import math
import sys
from pathlib import Path

import mujoco
import numpy as np

sys.dont_write_bytecode = True
sys.stdout.reconfigure(encoding="utf-8")  # o console do Windows não é UTF-8

RAIZ = Path(__file__).resolve().parents[1]
PARAMETROS = RAIZ / "parametros.json"
RESULTADOS = RAIZ / "resultados"


def parametros():
    if not PARAMETROS.exists():
        raise SystemExit("falta oraculo/parametros.json: rode `npm run oraculo -- --parametros` antes")
    return json.loads(PARAMETROS.read_text(encoding="utf-8"))


def gravar(nome, dados):
    """Grava oraculo/resultados/<nome>.json com a versão do MuJoCo e os parâmetros usados."""
    RESULTADOS.mkdir(exist_ok=True)
    p = parametros()
    saida = {"cenario": nome, "mujoco": mujoco.__version__, "corpo": p["corpo"], "parametros": p["cenarios"][nome], **dados}
    caminho = RESULTADOS / f"{nome}.json"
    caminho.write_text(json.dumps(saida, indent=1, ensure_ascii=False, allow_nan=False), encoding="utf-8")
    print(f"gravado {caminho.relative_to(RAIZ.parent)}")


def opcao(dt, integrador, gravidade=True):
    g = "0 0 -9.81" if gravidade else "0 0 0"
    return f'<option timestep="{dt}" integrator="{integrador}" cone="elliptic" gravity="{g}"/>'


def corpo_livre(nome, corpo, pos, quat, geoms):
    """Corpo livre com a inércia explícita do corpo do oráculo (centro de massa na origem do corpo)."""
    I1, I3 = corpo["I1"], corpo["I3"]
    return (
        f'<body name="{nome}" pos="{pos[0]} {pos[1]} {pos[2]}" quat="{quat[0]} {quat[1]} {quat[2]} {quat[3]}">'
        f'<freejoint/><inertial pos="0 0 0" mass="{corpo["massa"]}" diaginertia="{I1} {I1} {I3}"/>{geoms}</body>'
    )


def par(g1, g2, condim, atrito, solref, solimp):
    """Contato explícito: sem isso o MuJoCo usa o maior atrito dos dois geoms (o padrão é 1)."""
    f = " ".join(str(x) for x in atrito)
    return (
        f'<pair geom1="{g1}" geom2="{g2}" condim="{condim}" friction="{f}" '
        f'solref="{solref[0]} {solref[1]}" solimp="{solimp[0]} {solimp[1]} {solimp[2]}"/>'
    )


def modelo(opcao_xml, mundo, contatos):
    xml = f"<mujoco>{opcao_xml}<worldbody>{mundo}</worldbody><contact>{contatos}</contact></mujoco>"
    m = mujoco.MjModel.from_xml_string(xml)
    return m, mujoco.MjData(m)


def eixo_z(d, corpo_id):
    """Eixo de simetria (z do corpo) no mundo."""
    return d.xmat[corpo_id].reshape(3, 3)[:, 2].copy()


def forcas_contato(m, d):
    """Soma das forças de contato no quadro do contato: [normal, t1, t2, torção, ...]."""
    total = np.zeros(6)
    f = np.zeros(6)
    for i in range(d.ncon):
        mujoco.mj_contactForce(m, d, i, f)
        total += f
    return total


def nutacao(serie, dt, th0):
    """Primeira oscilação da inclinação (série desde o primeiro passo); mesma conta do lado TS
    (medirNutacao). Amostra a cada 1 ms, acha o primeiro mínimo e o máximo seguinte (tempo refinado por parábola):
    excursão = mínimo − inicial, picoAPico = máximo − mínimo, frequência = π / (meio período)."""
    k = max(1, round(0.001 / dt))
    s = np.asarray(serie)[k - 1 :: k]
    ext = lambda i, sinal: sinal * s[i] < sinal * s[i - 1] and sinal * s[i] <= sinal * s[i + 1]  # noqa: E731
    i_min = next((i for i in range(1, len(s) - 1) if ext(i, 1)), None)
    i_max = next((i for i in range(i_min + 1, len(s) - 1) if ext(i, -1)), None) if i_min else None
    if i_min is None or i_max is None:
        return {"excursao": float(s.min() - th0), "picoAPico": None, "frequencia": None}
    # vértice da parábola por três pontos: o extremo entre amostras
    vert = lambda i: (i + 0.5 * (s[i - 1] - s[i + 1]) / (s[i - 1] - 2 * s[i] + s[i + 1]))  # noqa: E731
    return {
        "excursao": float(s[i_min] - th0),
        "picoAPico": float(s[i_max] - s[i_min]),
        "frequencia": math.pi / ((vert(i_max) - vert(i_min)) * k * dt),
    }
