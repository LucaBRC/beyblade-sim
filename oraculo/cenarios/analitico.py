# claude---(oraculo-mujoco)
# As referências analíticas dos cenários.
import math

import numpy as np

G = 9.81


# --- pião pesado (Goldstein, Classical Mechanics, §5.7) ---------------------------------------
def precessao(corpo, raio, omega3, inclinacao):
    """Precessão lenta, exata (raiz menor da quadrática do movimento uniforme) e nutação de um pião
    solto parado num pivô fixo no centro da bola (braço ℓ = l − R, I1 levado ao pivô)."""
    m, l, I1, I3 = corpo["massa"], corpo["l"] - raio, corpo["I1"], corpo["I3"]
    I1p = I1 + m * l * l
    L3 = I3 * omega3
    lenta = m * G * l / L3
    c = math.cos(inclinacao)
    exata = (L3 - math.sqrt(L3 * L3 - 4 * I1p * m * G * l * c)) / (2 * I1p * c)
    return {
        "lenta": lenta,
        "exata": exata,
        "nutacaoPicoAPico": 2 * I1p * m * G * l * math.sin(inclinacao) / (L3 * L3),
        "nutacaoFrequencia": L3 / I1p,
    }


# --- efeito Contensou: disco de raio a, pressão uniforme ----------------------------------------
def contensou_integral(u, n_r=600, n_t=1200):
    """F/(μN) e M/(μN·a) exatos, pela integral da tração de Coulomb no disco (a = 1, ω = 1, v = u).
    Ponto médio em coordenadas polares; a singularidade do centro instantâneo é integrável."""
    r = (np.arange(n_r) + 0.5) / n_r
    t = (np.arange(n_t) + 0.5) / n_t * 2 * math.pi
    R, T = np.meshgrid(r, t, indexing="ij")
    x, y = R * np.cos(T), R * np.sin(T)
    # velocidade do ponto do disco: v·x̂ + ω ẑ × (x, y) = (u − y, x)
    vx, vy = u - y, x
    mod = np.hypot(vx, vy)
    mod[mod == 0] = 1e-300
    dA = R * (1 / n_r) * (2 * math.pi / n_t)
    area = math.pi
    fx = -(vx / mod * dA).sum() / area
    fy = -(vy / mod * dA).sum() / area
    mz = -((x * vy - y * vx) / mod * dA).sum() / area
    return math.hypot(fx, fy), abs(mz)


def contensou_serie(u):
    """Série de Leine & Glocker (2003) para a força, pressão uniforme."""
    if u <= 1:
        return u - u**3 / 8 - u**5 / 64
    return 1 - 1 / (8 * u * u) - 1 / (64 * u**4)


def contensou_elipse(u, c=2 / 3):
    """Superfície-limite elíptica ideal com máxima dissipação: (F/μN)² + (M/(μN·c·a))² = 1.
    É o modelo que o cone elíptico do MuJoCo aproxima, sem a métrica do solver."""
    if math.isinf(u):
        return 1.0, 0.0
    d = math.hypot(u, c)
    return u / d, c * c / d


# --- choque de dois discos (impulso de Newton + Coulomb, choque central no plano) ---------------
def choque(corpo, raio, va, vb, wa, wb, e, mu):
    """A em x < 0 indo a +va, B em x > 0 vindo a −vb; giros wa, wb em torno de +z (com sinal).
    Desliza o choque inteiro se μ·Jn não basta para zerar o escorregamento; senão gruda (Jt menor)."""
    m, I3 = corpo["massa"], corpo["I3"]
    Jn = (1 + e) * (m / 2) * (va + vb)
    # velocidade tangencial (y) no ponto de contato: A em +R x̂, B em −R x̂; ω ẑ × r
    slip = (wa * raio) - (-wb * raio)  # (vA + ωA×rA)_y − (vB + ωB×rB)_y, sem velocidade lateral antes
    kt = 2 / m + 2 * raio * raio / I3
    gruda = abs(slip) / kt <= mu * Jn
    Jt = abs(slip) / kt if gruda else mu * Jn
    s = math.copysign(1, slip)
    # impulso tangencial em A: −s·Jt ŷ em +R x̂ → Δω_A = R·(−s·Jt)/I3; em B o oposto, em −R x̂
    return {
        "vxA": va - Jn / m,
        "vxB": -vb + Jn / m,
        "vyA": -s * Jt / m,
        "vyB": s * Jt / m,
        "wA": wa - s * raio * Jt / I3,
        "wB": wb - s * raio * Jt / I3,
        "gruda": bool(gruda),
        "Jn": Jn,
        "Jt": Jt,
    }
