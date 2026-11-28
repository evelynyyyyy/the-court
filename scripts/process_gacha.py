from collections import deque
from pathlib import Path
from PIL import Image, ImageSequence

SOURCE = Path("public/assets/gacha-source.gif")
OUTPUT = Path("public/assets/gacha-animated.webp")

# Only pixels that are both near-white and connected to an outer edge are removed.
# This preserves the machine's white body and internal white labels/elements.
WHITE_MIN = 242
MAX_CHROMA = 18

def is_background_candidate(pixel):
    r, g, b, a = pixel
    if a == 0:
        return True
    return min(r, g, b) >= WHITE_MIN and (max(r, g, b) - min(r, g, b)) <= MAX_CHROMA

def remove_edge_connected_background(frame):
    rgba = frame.convert("RGBA")
    px = rgba.load()
    width, height = rgba.size
    visited = bytearray(width * height)
    queue = deque()

    def enqueue(x, y):
        idx = y * width + x
        if visited[idx]:
            return
        if is_background_candidate(px[x, y]):
            visited[idx] = 1
            queue.append((x, y))

    for x in range(width):
        enqueue(x, 0)
        enqueue(x, height - 1)
    for y in range(height):
        enqueue(0, y)
        enqueue(width - 1, y)

    while queue:
        x, y = queue.popleft()
        if x > 0:
            enqueue(x - 1, y)
        if x + 1 < width:
            enqueue(x + 1, y)
        if y > 0:
            enqueue(x, y - 1)
        if y + 1 < height:
            enqueue(x, y + 1)

    out = rgba.copy()
    out_px = out.load()
    for y in range(height):
        row = y * width
        for x in range(width):
            if visited[row + x]:
                r, g, b, _ = out_px[x, y]
                out_px[x, y] = (r, g, b, 0)
    return out

def main():
    source = Image.open(SOURCE)
    frames = []
    durations = []

    for frame in ImageSequence.Iterator(source):
        frames.append(remove_edge_connected_background(frame))
        durations.append(frame.info.get("duration", source.info.get("duration", 100)))

    if not frames:
        raise RuntimeError("No frames found in gacha source GIF")

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    frames[0].save(
        OUTPUT,
        format="WEBP",
        save_all=True,
        append_images=frames[1:],
        duration=durations,
        loop=source.info.get("loop", 0),
        lossless=True,
        quality=100,
        method=6,
    )
    print(f"Wrote {OUTPUT} with {len(frames)} frames")

if __name__ == "__main__":
    main()
