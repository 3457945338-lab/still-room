from concurrent.futures import ThreadPoolExecutor, as_completed
from io import BytesIO
from pathlib import Path
import json
import math
import time
import urllib.request

import numpy as np
from PIL import Image


ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "work" / "dem-tiles"
OUT = ROOT / "public" / "terrain"
ZOOM = 13
X0, X1 = 6250, 6262
Y0, Y1 = 3386, 3398
OUTPUT_WIDTH = 1600
TILE_SIZE = 256


def tile_path(x: int, y: int) -> Path:
    return CACHE / str(ZOOM) / str(x) / f"{y}.png"


def fetch_tile(x: int, y: int) -> Path:
    target = tile_path(x, y)
    if target.exists() and target.stat().st_size > 0:
        return target
    target.parent.mkdir(parents=True, exist_ok=True)
    url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{ZOOM}/{x}/{y}.png"
    last_error = None
    for attempt in range(5):
        try:
            request = urllib.request.Request(
                url, headers={"User-Agent": "StillRoomTerrainBuild/1.0"}
            )
            with urllib.request.urlopen(request, timeout=20) as response:
                payload = response.read()
            target.write_bytes(payload)
            return target
        except Exception as error:
            last_error = error
            time.sleep(0.8 * (attempt + 1))
    raise RuntimeError(f"failed tile {x}/{y}: {last_error}")
    return target


def decode_terrarium(image: Image.Image) -> np.ndarray:
    rgb = np.asarray(image.convert("RGB"), dtype=np.float32)
    return rgb[:, :, 0] * 256.0 + rgb[:, :, 1] + rgb[:, :, 2] / 256.0 - 32768.0


def tile_lon(x: int) -> float:
    return x / (2**ZOOM) * 360.0 - 180.0


def tile_lat(y: int) -> float:
    n = math.pi - (2.0 * math.pi * y) / (2**ZOOM)
    return math.degrees(math.atan(math.sinh(n)))


def main() -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)

    coords = [(x, y) for y in range(Y0, Y1 + 1) for x in range(X0, X1 + 1)]
    with ThreadPoolExecutor(max_workers=4) as executor:
        futures = {executor.submit(fetch_tile, x, y): (x, y) for x, y in coords}
        for index, future in enumerate(as_completed(futures), 1):
            future.result()
            if index % 25 == 0 or index == len(futures):
                print(f"downloaded {index}/{len(futures)}")

    width = (X1 - X0 + 1) * TILE_SIZE
    height = (Y1 - Y0 + 1) * TILE_SIZE
    stitched = np.empty((height, width), dtype=np.float32)

    for y in range(Y0, Y1 + 1):
        for x in range(X0, X1 + 1):
            image = Image.open(tile_path(x, y))
            tile = decode_terrarium(image)
            py = (y - Y0) * TILE_SIZE
            px = (x - X0) * TILE_SIZE
            stitched[py : py + TILE_SIZE, px : px + TILE_SIZE] = tile

    valid = np.isfinite(stitched) & (stitched > -1200) & (stitched < 10000)
    if not valid.all():
        median = float(np.median(stitched[valid]))
        stitched[~valid] = median

    output_height = round(OUTPUT_WIDTH * height / width)
    resized = np.asarray(
        Image.fromarray(stitched.astype(np.float32), mode="F").resize(
            (OUTPUT_WIDTH, output_height), resample=Image.Resampling.BILINEAR
        ),
        dtype=np.float32,
    )
    resized.astype("<f4").tofile(OUT / "namcha-heights.bin")

    peak_row, peak_col = np.unravel_index(np.argmax(resized), resized.shape)
    bounds = {
        "north": tile_lat(Y0),
        "south": tile_lat(Y1 + 1),
        "west": tile_lon(X0),
        "east": tile_lon(X1 + 1),
    }
    peak_lat = bounds["north"] + (bounds["south"] - bounds["north"]) * peak_row / (output_height - 1)
    peak_lon = bounds["west"] + (bounds["east"] - bounds["west"]) * peak_col / (OUTPUT_WIDTH - 1)
    height_min = float(resized.min())
    height_max = float(resized.max())
    metadata = {
        "name": "Namcha Barwa / terrarium DEM",
        "source": "AWS Terrain Tiles (Terrarium encoding)",
        "zoom": ZOOM,
        "tileRange": {"x0": X0, "x1": X1, "y0": Y0, "y1": Y1},
        "bounds": bounds,
        "terrainBounds": bounds,
        "rows": output_height,
        "cols": OUTPUT_WIDTH,
        "heightMin": height_min,
        "heightMax": height_max,
        "sampleSpacingMeters": round(111_320 * 360 / (2**ZOOM * TILE_SIZE), 2),
        "peak": {
            "lat": round(float(peak_lat), 7),
            "lon": round(float(peak_lon), 7),
            "height": round(float(height_max), 2),
            "officialHeight": 7782,
        },
        "camera": {
            "lat": 29.55,
            "lon": 94.78,
            "elevation": 3500,
            "label": "open reference-side meadow",
        },
    }
    (OUT / "namcha-metadata.json").write_text(
        json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    normalized = np.clip((resized - height_min) / max(1.0, height_max - height_min), 0, 1)
    preview = Image.fromarray((normalized * 255).astype(np.uint8), mode="L").convert("RGB")
    preview.save(ROOT / "work" / "namcha-height-preview.jpg", quality=88)
    print(
        json.dumps(
            {
                "output": str(OUT / "namcha-heights.bin"),
                "rows": output_height,
                "cols": OUTPUT_WIDTH,
                "heightMin": height_min,
                "heightMax": height_max,
                "bounds": bounds,
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
