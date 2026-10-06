# claude---(cores-3)
# Emblema do face bolt em face sem textura no dump (STL do dono: Serpent, Cetus). Copia os triângulos do plano mais alto da face, sobe 0,05 mm e liga um
# adesivo com alfa (PNG de 16,05 mm de lado, u = x / 16,05 + 0,5 e v = z / 16,05 + 0,5 com v para baixo, a convenção do dump e de pipeline/cores/glb_cores.py).
# No Blender (z para cima, o glTF vira z -> -y): u = x / L + 0,5, v = 1 - (z_gltf / L + 0,5) = y / L + 0,5.
import bmesh

import materiais

LADO_MM = 16.05
ELEVA_MM = 0.05
MM = 0.001


def por(obj, png):
    """Acrescenta a primitiva do emblema no objeto `obj` (a face, em metros, já limpa e com a base em z = 0).
    claude---(metal-c) `png` também pode ser {"png": caminho, "fundo": (de, para), "recolor": regras}, as chaves do decalque da paleta."""
    opcoes = png if isinstance(png, dict) else {"png": png}
    mat = materiais.decalque(f"{obj.name}-emblema", opcoes["png"], opcoes.get("fundo"), opcoes.get("recolor"))
    obj.data.materials.append(mat)
    k = len(obj.data.materials) - 1
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.normal_update()
    topo = max(v.co.z for v in bm.verts)
    alvo = [f for f in bm.faces if f.normal.z > 0.9 and min(v.co.z for v in f.verts) > topo - 0.1 * MM]
    if not alvo:
        raise ValueError(f"{obj.name}: sem triângulos no topo para o emblema")
    copia = bmesh.ops.duplicate(bm, geom=alvo)["geom"]
    novas = [g for g in copia if isinstance(g, bmesh.types.BMFace)]
    for v in [g for g in copia if isinstance(g, bmesh.types.BMVert)]:
        v.co.z += ELEVA_MM * MM
    uv = bm.loops.layers.uv.verify()
    for f in novas:
        f.material_index = k
        for lo in f.loops:
            lo[uv].uv = (lo.vert.co.x / (LADO_MM * MM) + 0.5, lo.vert.co.y / (LADO_MM * MM) + 0.5)
    bm.to_mesh(obj.data)
    bm.free()
