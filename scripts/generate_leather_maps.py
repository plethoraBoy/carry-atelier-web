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
    ux = u[None, :]  # weights vary along columns (x)
    uy = u[:, None]  # weights vary along rows (y)
    a = grid[np.ix_(i0, i0)]  # grid[y0, x0]
    b = grid[np.ix_(i0, i1)]  # grid[y0, x1]
    c = grid[np.ix_(i1, i0)]  # grid[y1, x0]
    d = grid[np.ix_(i1, i1)]  # grid[y1, x1]
    top = a * (1 - ux) + b * ux
    bottom = c * (1 - ux) + d * ux
    return top * (1 - uy) + bottom * uy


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
    OUT / "leather-normal.webp", quality=88, method=6, lossless=True
)

# Raised pebble crowns catch a little more light; valleys stay matte.
# Dry leather reads ~0.72–0.95 roughness (never glossy enough to look wet).
rough = np.clip(0.66 + (1 - grain) * 0.24 + (fine - 0.5) * 0.08 + macro * 0.04, 0.62, 0.96)
Image.fromarray((rough * 255).astype(np.uint8), "L").save(
    OUT / "leather-roughness.webp", quality=86, method=6
)

# Gentle tonal variation so large panels never read as flat plastic.
# Big soft hide-level patches (macro) break up flat colour without tiling.
tone = np.clip(0.8 + macro * 0.16 + grain * 0.07 + (fine - 0.5) * 0.05, 0.72, 1.0)
Image.fromarray((tone * 255).astype(np.uint8), "L").save(
    OUT / "leather-grain.webp", quality=86, method=6
)

for old in OUT.glob("leather-*.png"):
    old.unlink()

print("Generated:", *[p.name for p in sorted(OUT.glob("leather-*.webp"))])

# ---------------------------------------------------------------------------
# Woven ribbon maps (hero bag in the reference photo): over/under strips with
# domed crowns, fine strand ridges and soft tonal patches. Cell size divides
# SIZE evenly and all fields are periodic, so the maps tile seamlessly.
# ---------------------------------------------------------------------------
CELL = 32
yy, xx = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)
cell_x = (xx // CELL).astype(np.int32) % 2
cell_y = (yy // CELL).astype(np.int32) % 2
frac_x = (xx % CELL) / CELL
frac_y = (yy % CELL) / CELL
horizontal = ((cell_x + cell_y) % 2) == 0
dome_x = np.sin(np.pi * frac_x) ** 0.9
dome_y = np.sin(np.pi * frac_y) ** 0.9
weave_height = np.where(horizontal, dome_y * (0.82 + 0.18 * dome_x), dome_x * (0.82 + 0.18 * dome_y))
# Fine strand ridges running along each strip + layered soft patches.
strand = np.where(horizontal, np.sin(frac_x * np.pi * 8) * 0.05, np.sin(frac_y * np.pi * 8) * 0.05)
weave_macro = fbm(SIZE, [(6, 0.6), (18, 0.3), (54, 0.1)])
weave_fine = fbm(SIZE, [(160, 0.6), (320, 0.4)])
weave_height = np.clip(weave_height + strand + (weave_fine - 0.5) * 0.12, 0, 1)

wdx = (np.roll(weave_height, -1, axis=1) - np.roll(weave_height, 1, axis=1)) * 4.2
wdy = (np.roll(weave_height, -1, axis=0) - np.roll(weave_height, 1, axis=0)) * 4.2
wnx, wny, wnz = -wdx, wdy, np.ones_like(weave_height)
wnorm = np.sqrt(wnx * wnx + wny * wny + wnz * wnz)
weave_normal = np.stack([(wnx / wnorm * 0.5 + 0.5), (wny / wnorm * 0.5 + 0.5), (wnz / wnorm * 0.5 + 0.5)], axis=2)
Image.fromarray((np.clip(weave_normal, 0, 1) * 255).astype(np.uint8), "RGB").save(
    OUT / "weave-normal.webp", quality=88, method=6, lossless=True
)

# Ribbon crowns are smoother (satiny sheen), grooves and valleys stay rough.
weave_rough = np.clip(0.82 - weave_height * 0.34 + (weave_fine - 0.5) * 0.1 + weave_macro * 0.05, 0.38, 0.95)
Image.fromarray((weave_rough * 255).astype(np.uint8), "L").save(
    OUT / "weave-roughness.webp", quality=86, method=6
)

# Near-white tonal map tinted by the material colour: grooves shade darker,
# big soft patches stop the weave reading as one flat tone.
weave_tone = np.clip(0.68 + weave_height * 0.3 + (weave_macro - 0.5) * 0.14 + (weave_fine - 0.5) * 0.05, 0.55, 1.0)
Image.fromarray((weave_tone * 255).astype(np.uint8), "L").save(
    OUT / "weave-grain.webp", quality=86, method=6
)

print("Generated weave:", *[p.name for p in sorted(OUT.glob("weave-*.webp"))])
