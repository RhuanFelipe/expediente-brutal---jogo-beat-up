import os
import shutil
from PIL import Image

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS_DIR = os.path.join(ROOT_DIR, "assets")

SPRITE_SHEETS = [
    ("sprites/player/player_principal.png", "sprites/player", 80, 80, 74),
    ("sprites/enemies/coworker.png", "sprites/inimigo_1_coworker", 80, 80, 30),
    ("sprites/enemies/supervisor.png", "sprites/inimigo_2_supervisor", 80, 80, 30),
    ("sprites/enemies/hr_analyst.png", "sprites/inimigo_3_hr_analyst", 80, 80, 30),
    ("sprites/enemies/npc_intern.png", "sprites/npc_intern", 80, 80, 4),
    ("sprites/bosses/director.png", "sprites/boss_1_director", 96, 96, 30),
    ("effects/combat_fx.png", "effects/combat_fx", 32, 32, 4),
]


def frame_to_svg(im, ox, oy, fw, fh, out_path):
    px = im.load()
    rects = []
    for y in range(fh):
        x = 0
        while x < fw:
            r, g, b, a = px[ox + x, oy + y]
            if a == 0:
                x += 1
                continue
            run_start = x
            while x < fw and px[ox + x, oy + y] == (r, g, b, a):
                x += 1
            run_len = x - run_start
            color = f"#{r:02x}{g:02x}{b:02x}"
            if a < 255:
                op = round(a / 255.0, 3)
                rects.append(
                    f'  <rect x="{run_start}" y="{y}" width="{run_len}" height="1" fill="{color}" fill-opacity="{op}"/>'
                )
            else:
                rects.append(
                    f'  <rect x="{run_start}" y="{y}" width="{run_len}" height="1" fill="{color}"/>'
                )

    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{fw}" height="{fh}" viewBox="0 0 {fw} {fh}" shape-rendering="crispEdges">',
        *rects,
        "</svg>",
    ]
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))


def main():
    for src_rel, out_rel_dir, fw, fh, max_frames in SPRITE_SHEETS:
        src_path = os.path.join(ASSETS_DIR, src_rel)
        if not os.path.exists(src_path):
            print(f"SKIP (not found): {src_rel}")
            continue

        out_dir = os.path.join(ASSETS_DIR, out_rel_dir)
        os.makedirs(out_dir, exist_ok=True)

        im = Image.open(src_path).convert("RGBA")
        w, h = im.size
        cols = max(1, w // fw)
        rows = max(1, h // fh)

        count = 0
        for row in range(rows):
            for col in range(cols):
                if count >= max_frames:
                    break
                ox, oy = col * fw, row * fh
                out_path = os.path.join(out_dir, f"frame_{count:02d}.svg")
                frame_to_svg(im, ox, oy, fw, fh, out_path)
                count += 1
            if count >= max_frames:
                break

        print(f"OK: {out_rel_dir}/ ({count} SVGs, {fw}x{fh})")

    # Remove old PNGs and monolithic SVGs in sprites/ and effects/
    for sub in ("sprites", "effects"):
        base = os.path.join(ASSETS_DIR, sub)
        for root, dirs, files in os.walk(base):
            for fname in files:
                if fname.endswith(".png") or (fname.endswith(".svg") and not fname.startswith("frame_")):
                    fpath = os.path.join(root, fname)
                    os.remove(fpath)
                    print(f"REMOVED: {os.path.relpath(fpath, ROOT_DIR)}")

    # Clean up empty old folders (enemies, bosses)
    for old_dir in ("sprites/enemies", "sprites/bosses"):
        full = os.path.join(ASSETS_DIR, old_dir)
        if os.path.isdir(full) and not os.listdir(full):
            shutil.rmtree(full)
            print(f"REMOVED DIR: {old_dir}")


if __name__ == "__main__":
    main()
