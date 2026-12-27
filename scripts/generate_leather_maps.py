"""Generate seamless PBR leather maps for the MARE WebGL bag.

Produces tileable normal, roughness and grain-variation maps with pebbled
full-grain character, fine pores and slow hide-level undulation.
"""
from pathlib import Path
import numpy as np
from PIL import Image

SIZE = 1024
OUT = Path(__file__).resolve().parents[1] / "public" / "textures"
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(41)


def tileable_noise(size: int, cells: int) -> np.ndarray:
    grid = rng.random((cells, cells), dtype=np.float32)
    coords = np.linspace(0, cells, size, endpoint=False, dtype=np.float32)
    i0 = np.floor(coords).astype(np.int32) % cells
    i1 = (i0 + 1) % cells
    f = coords - np.floor(coords)
    u = f * f * (3 - 2 * f)
    v = u[:, None]
    a = grid[np.ix_(i0, i0)]
    b = grid[np.ix_(i0, i1)]
    c = grid[np.ix_(i1, i0)]
    d = grid[np.ix_(i1, i1)]
    top = a * (1 - v) + b * v
    bottom = c * (1 - v) + d * v
    return top * (1 - u[None, :]) + bottom * u[None, :]


def fbm(size: int, octaves: list[tuple[int, float]]) -> np.ndarray:
    out = np.zeros((size, size), dtype=np.float32)
    total = 0.0
    for cells, weight in octaves:
        out += tileable_noise(size, cells) * weight
        total += weight
    return out / total


def pebbles(size: int, cells: int) -> np.ndarray:
    """Tileable jittered Worley field; returns dome height in 0..1."""
    jitter = rng.uniform(0.18, 0.82, (cells, cells, 2)).astype(np.float32)
    grid_y, grid_x = np.mgrid[0:cells, 0:cells].astype(np.float32)
    pts_x = grid_x + jitter[:, :, 0]
    pts_y = grid_y + jitter[:, :, 1]
    coords = np.linspace(0, cells, size, endpoint=False, dtype=np.float32)
    cx = coords[None, :]
    cy = coords[:, None]
    cell_x = np.floor(cx).astype(np.int32)
    cell_y = np.floor(cy).astype(np.int32)
    best = np.full((size, size), 1e6, dtype=np.float32)
    second = np.full((size, size), 1e6, dtype=np.float32)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            nx = (cell_x + dx) % cells
            ny = (cell_y + dy) % cells
            px = pts_x[ny, nx] + (cell_x + dx - nx)
            py = pts_y[ny, nx] + (cell_y + dy - ny)
            dist = np.sqrt((cx - px) ** 2 + (cy - py) ** 2)
            closer = dist < best
            second = np.where(closer, best, np.minimum(second, dist))
            best = np.where(closer, dist, best)
    # F2 - F1 gives fine creases between pebbles; combine with smooth domes.
    ridge = np.clip((second - best) * 2.2, 0, 1)
    dome = np.clip(1 - best * 1.35, 0, 1)
    return dome * 0.72 + ridge * 0.28


macro = fbm(SIZE, [(4, 0.55), (8, 0.3), (16, 0.15)])
grain = pebbles(SIZE, 92)
fine = fbm(SIZE, [(128, 0.55), (256, 0.3), (512, 0.15)])

height = macro * 0.22 + grain * 0.62 + fine * 0.16
height = (height - height.min()) / (height.max() - height.min())

# Periodic central differences -> tangent-space normal map.
dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 3.4
dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 3.4
nx, ny, nz = -dx, dy, np.ones_like(height)
norm = np.sqrt(nx * nx + ny * ny + nz * nz)
normal = np.stack([(nx / norm * 0.5 + 0.5), (ny / norm * 0.5 + 0.5), (nz / norm * 0.5 + 0.5)], axis=2)
Image.fromarray((np.clip(normal, 0, 1) * 255).astype(np.uint8), "RGB").save(
    OUT / "leather-normal.webp", quality=88, method=6
)

# Raised pebble crowns catch a little more light; valleys stay slightly matte.
rough = np.clip(0.48 + (1 - grain) * 0.24 + (fine - 0.5) * 0.1, 0.3, 0.88)
Image.fromarray((rough * 255).astype(np.uint8), "L").save(
    OUT / "leather-roughness.webp", quality=86, method=6
)

# Gentle tonal variation so large panels never read as flat plastic.
tone = np.clip(0.84 + macro * 0.12 + grain * 0.08 + (fine - 0.5) * 0.04, 0.75, 1.0)
Image.fromarray((tone * 255).astype(np.uint8), "L").save(
    OUT / "leather-grain.webp", quality=86, method=6
)

for old in OUT.glob("leather-*.png"):
    old.unlink()

print("Generated:", *[p.name for p in sorted(OUT.glob("leather-*.webp"))])
