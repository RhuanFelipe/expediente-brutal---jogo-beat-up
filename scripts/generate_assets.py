import os
import math
from PIL import Image, ImageDraw

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS_DIR = os.path.join(BASE_DIR, "assets")

DIRS = [
    os.path.join(ASSETS_DIR, "sprites", "player"),
    os.path.join(ASSETS_DIR, "sprites", "enemies"),
    os.path.join(ASSETS_DIR, "sprites", "bosses"),
    os.path.join(ASSETS_DIR, "backgrounds"),
    os.path.join(ASSETS_DIR, "objects"),
    os.path.join(ASSETS_DIR, "effects"),
]
for d in DIRS:
    os.makedirs(d, exist_ok=True)


def hex_rgba(h, a=255):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


OUTLINE = hex_rgba("#0c0a14")


def add_outline_and_rim(img, rim_color=None):
    w, h = img.size
    src = img.load()
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dst = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = src[x, y]
            if a > 0:
                if rim_color and y > 0 and src[x, y - 1][3] == 0 and a > 200:
                    dst[x, y] = (
                        min(255, int(r * 0.78 + rim_color[0] * 0.22)),
                        min(255, int(g * 0.78 + rim_color[1] * 0.22)),
                        min(255, int(b * 0.78 + rim_color[2] * 0.22)),
                        a,
                    )
                else:
                    dst[x, y] = (r, g, b, a)
            else:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] > 140:
                        dst[x, y] = OUTLINE
                        break
    return out


def capsule(d, x1, y1, x2, y2, radius, color, shadow=None):
    """Draw a thick articulated limb segment with optional shadow edge."""
    dx, dy = x2 - x1, y2 - y1
    length = max(1.0, math.hypot(dx, dy))
    nx, ny = -dy / length, dx / length
    pts = [
        (x1 + nx * radius, y1 + ny * radius),
        (x2 + nx * radius, y2 + ny * radius),
        (x2 - nx * radius, y2 - ny * radius),
        (x1 - nx * radius, y1 - ny * radius),
    ]
    d.polygon(pts, fill=color)
    d.ellipse([x1 - radius, y1 - radius, x1 + radius, y1 + radius], fill=color)
    d.ellipse([x2 - radius, y2 - radius, x2 + radius, y2 + radius], fill=color)
    if shadow:
        # Shade lower/back edge
        s_pts = [
            (x1, y1),
            (x2, y2),
            (x2 - nx * radius, y2 - ny * radius),
            (x1 - nx * radius, y1 - ny * radius),
        ]
        d.polygon(s_pts, fill=shadow)


def poly_box(d, cx, cy, w, h, angle_deg, color, shadow=None):
    rad = math.radians(angle_deg)
    ca, sa = math.cos(rad), math.sin(rad)
    hw, hh = w / 2.0, h / 2.0
    corners = [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)]
    pts = [(cx + px * ca - py * sa, cy + px * sa + py * ca) for px, py in corners]
    d.polygon(pts, fill=color)
    if shadow:
        s_corners = [(-hw, -hh), (-hw * 0.2, -hh), (-hw * 0.2, hh), (-hw, hh)]
        s_pts = [(cx + px * ca - py * sa, cy + px * sa + py * ca) for px, py in s_corners]
        d.polygon(s_pts, fill=shadow)


def rect(d, x, y, w, h, color):
    if w <= 0 or h <= 0:
        return
    d.rectangle([int(x), int(y), int(x + w - 1), int(y + h - 1)], fill=color)


def line(d, x1, y1, x2, y2, color, width=1):
    d.line([int(x1), int(y1), int(x2), int(y2)], fill=color, width=width)


# ---------------------------------------------------------------------------
# PALETTES (Huntdown-inspired gritty contrast + Estagiário identity preserved)
# ---------------------------------------------------------------------------
PALETTES = {
    "player": {
        "hair": hex_rgba("#3d2214"),
        "hair_dark": hex_rgba("#1e0f08"),
        "hair_hi": hex_rgba("#6e432a"),
        "skin": hex_rgba("#f0be96"),
        "skin_sh": hex_rgba("#b87c56"),
        "shirt": hex_rgba("#ffffff"),
        "shirt_sh": hex_rgba("#d2d5d7"),
        "tie": hex_rgba("#1d4ed8"),
        "tie_hi": hex_rgba("#38bdf8"),
        "pants": hex_rgba("#233044"),
        "pants_sh": hex_rgba("#182233"),
        "shoes": hex_rgba("#111118"),
        "sole": hex_rgba("#cbd5e1"),
        "pack": hex_rgba("#273740"),
        "pack_hi": hex_rgba("#466e64"),
        "badge_strap": hex_rgba("#ef4444"),
        "badge": hex_rgba("#ffffff"),
        "eye": hex_rgba("#0f172a"),
        "rim": hex_rgba("#38bdf8"),
        "smear": hex_rgba("#38bdf8", 210),
    },
    "coworker": {
        "hair": hex_rgba("#c99438"),
        "hair_dark": hex_rgba("#7a5214"),
        "hair_hi": hex_rgba("#f0c467"),
        "skin": hex_rgba("#e3b38d"),
        "skin_sh": hex_rgba("#ad7a56"),
        "shirt": hex_rgba("#e05a47"),
        "shirt_sh": hex_rgba("#992f22"),
        "tie": hex_rgba("#f59e0b"),
        "tie_hi": hex_rgba("#fde047"),
        "pants": hex_rgba("#47423c"),
        "pants_sh": hex_rgba("#26221e"),
        "shoes": hex_rgba("#1c1714"),
        "sole": hex_rgba("#a8a29e"),
        "pack": None,
        "badge_strap": hex_rgba("#38bdf8"),
        "badge": hex_rgba("#f8fafc"),
        "eye": hex_rgba("#11111a"),
        "rim": hex_rgba("#f43f5e"),
        "smear": hex_rgba("#fb7185", 200),
        "prop": "mug",
    },
    "supervisor": {
        "hair": hex_rgba("#1a1b26"),
        "hair_dark": hex_rgba("#090a10"),
        "hair_hi": hex_rgba("#414868"),
        "skin": hex_rgba("#dba580"),
        "skin_sh": hex_rgba("#9e6846"),
        "shirt": hex_rgba("#7c3aed"),
        "shirt_sh": hex_rgba("#4c1d95"),
        "tie": hex_rgba("#e11d48"),
        "tie_hi": hex_rgba("#fb7185"),
        "pants": hex_rgba("#181822"),
        "pants_sh": hex_rgba("#09090e"),
        "shoes": hex_rgba("#0e0e14"),
        "sole": hex_rgba("#64748b"),
        "pack": None,
        "badge_strap": hex_rgba("#facc15"),
        "badge": hex_rgba("#f8fafc"),
        "eye": hex_rgba("#0f0f1a"),
        "rim": hex_rgba("#c084fc"),
        "smear": hex_rgba("#c084fc", 200),
        "glasses": True,
        "visor": hex_rgba("#22d3ee", 190),
    },
    "hr_analyst": {
        "hair": hex_rgba("#6b102d"),
        "hair_dark": hex_rgba("#380616"),
        "hair_hi": hex_rgba("#a6214b"),
        "skin": hex_rgba("#e8ba96"),
        "skin_sh": hex_rgba("#b07f5a"),
        "shirt": hex_rgba("#0d9488"),
        "shirt_sh": hex_rgba("#064e48"),
        "tie": hex_rgba("#fbbf24"),
        "tie_hi": hex_rgba("#fef08a"),
        "pants": hex_rgba("#162a33"),
        "pants_sh": hex_rgba("#0b161c"),
        "shoes": hex_rgba("#12121a"),
        "sole": hex_rgba("#64748b"),
        "pack": None,
        "badge_strap": hex_rgba("#fb7185"),
        "badge": hex_rgba("#f8fafc"),
        "eye": hex_rgba("#0f0f1a"),
        "rim": hex_rgba("#2dd4bf"),
        "smear": hex_rgba("#2dd4bf", 200),
        "glasses": True,
        "visor": hex_rgba("#ff2a85", 190),
    },
    "director": {
        "hair": hex_rgba("#474c5c"),
        "hair_dark": hex_rgba("#22252e"),
        "hair_hi": hex_rgba("#94a3b8"),
        "skin": hex_rgba("#dba078"),
        "skin_sh": hex_rgba("#9c633f"),
        "shirt": hex_rgba("#1e2230"),
        "shirt_sh": hex_rgba("#0b0d14"),
        "tie": hex_rgba("#f59e0b"),
        "tie_hi": hex_rgba("#fde047"),
        "pants": hex_rgba("#11131c"),
        "pants_sh": hex_rgba("#07080d"),
        "shoes": hex_rgba("#09090d"),
        "sole": hex_rgba("#f59e0b"),
        "pack": None,
        "badge_strap": hex_rgba("#f59e0b"),
        "badge": hex_rgba("#fef08a"),
        "eye": hex_rgba("#ff2a6d"),
        "rim": hex_rgba("#fbbf24"),
        "smear": hex_rgba("#f59e0b", 210),
        "prop": "briefcase",
    },
}


def draw_articulated_character(pal, pose="idle", frame_idx=0, size=80):
    """
    Draw an 80x80 (or 96x96 for boss) Huntdown-style articulated pixel-art character.
    Every action has exaggerated, unmistakable limb angles and motion smear arcs.
    """
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(canvas)
    s = size / 80.0

    cx = size * 0.48
    gy = size - 6 * s

    # Skeletal rig defaults (relative to hip at (hx, hy))
    facing = "side"
    torso_lean = 4.0       # degrees (+ leans forward/right)
    hip_dx, hip_dy = 0.0, 0.0
    air_y = 0.0

    # Limb targets (dx, dy from hip or shoulder)
    # Back leg (knee, foot), Front leg (knee, foot)
    b_leg = [(-5, 11), (-8, 22)]
    f_leg = [(6, 11), (8, 22)]
    # Back arm (elbow, hand), Front arm (elbow, hand)
    b_arm = [(7, 4), (13, -1)]
    f_arm = [(-3, 7), (7, 4)]

    expr = "normal"
    smear = None  # ("punch", x1, y1, x2, y2) or ("kick", x, y, r)
    ko_mode = 0   # 1=air tumble, 2=flat on floor
    hair_dy = 0.0
    hair_flare = 0.0

    if pose == "idle":
        # Fighting brawler stance! Knees bent, fists up!
        bob = [0, 1.5, 2.0, 0.5][frame_idx % 4]
        hip_dy = bob
        torso_lean = 6
        b_leg = [(-6, 10 - bob * 0.3), (-10, 22)]
        f_leg = [(8, 10 - bob * 0.3), (10, 22)]
        b_arm = [(9, 2), (16, -4 + bob * 0.5)]
        f_arm = [(2, 6), (12, 1 + bob * 0.5)]

    elif pose == "walk-down":
        facing = "down"
        step = [(-3, 2), (0, 0), (3, -2), (0, 0)][frame_idx % 4]
        hip_dy = [0, -2, 0, -2][frame_idx % 4]
        b_leg = [(-5, 11 + step[0]), (-5, 22 + step[0])]
        f_leg = [(5, 11 + step[1]), (5, 22 + step[1])]
        b_arm = [(-11, 6 - step[0]), (-12, 14 - step[0])]
        f_arm = [(11, 6 - step[1]), (12, 14 - step[1])]

    elif pose == "walk-up":
        facing = "up"
        step = [(-3, 2), (0, 0), (3, -2), (0, 0)][frame_idx % 4]
        hip_dy = [0, -2, 0, -2][frame_idx % 4]
        b_leg = [(-5, 11 + step[0]), (-5, 22 + step[0])]
        f_leg = [(5, 11 + step[1]), (5, 22 + step[1])]
        b_arm = [(-11, 6 - step[0]), (-12, 14 - step[0])]
        f_arm = [(11, 6 - step[1]), (12, 14 - step[1])]

    elif pose == "walk-side":
        # Wide unmistakable stride!
        cyc = frame_idx % 4
        hip_dy = [0, -2.5, 0, -2.5][cyc]
        if cyc == 0:
            f_leg = [(10, 9), (14, 21)]
            b_leg = [(-7, 11), (-13, 22)]
            f_arm = [(-7, 7), (-12, 13)]
            b_arm = [(8, 6), (14, 10)]
        elif cyc == 1:
            f_leg = [(3, 10), (2, 22)]
            b_leg = [(0, 10), (-4, 17)]
            f_arm = [(-1, 8), (3, 14)]
            b_arm = [(2, 7), (5, 13)]
        elif cyc == 2:
            f_leg = [(-7, 11), (-13, 22)]
            b_leg = [(10, 9), (14, 21)]
            f_arm = [(8, 6), (14, 10)]
            b_arm = [(-7, 7), (-12, 13)]
        else:
            f_leg = [(0, 10), (-4, 17)]
            b_leg = [(3, 10), (2, 22)]
            f_arm = [(2, 7), (5, 13)]
            b_arm = [(-1, 8), (3, 14)]

    elif pose == "run":
        # Smooth 8-frame athletic sprint cycle
        torso_lean = 18
        cyc = frame_idx % 8
        hip_dy = [1, 0, -2, -1, 1, 0, -2, -1][cyc]
        expr = "shout"
        frames_run = [
            # (f_leg_k, f_leg_f), (b_leg_k, b_leg_f), (f_arm_e, f_arm_h), (b_arm_e, b_arm_h)
            ((12, 8), (16, 19), (-8, 11), (-16, 18), (-8, 8), (-13, 5), (5, 8), (12, 3)),
            ((9, 9), (9, 21), (-4, 10), (-11, 19), (-5, 8), (-9, 6), (4, 8), (9, 5)),
            ((4, 9), (0, 21), (1, 9), (-5, 16), (-1, 9), (3, 8), (2, 8), (6, 7)),
            ((0, 9), (-6, 17), (7, 8), (6, 16), (3, 8), (9, 5), (-4, 8), (-8, 7)),
            ((-8, 11), (-16, 18), (12, 8), (16, 19), (5, 8), (12, 3), (-8, 8), (-13, 5)),
            ((-4, 10), (-11, 19), (9, 9), (9, 21), (4, 8), (9, 5), (-5, 8), (-9, 6)),
            ((1, 9), (-5, 16), (4, 9), (0, 21), (2, 8), (6, 7), (-1, 9), (3, 8)),
            ((7, 8), (6, 16), (0, 9), (-6, 17), (-4, 8), (-8, 7), (3, 8), (9, 5)),
        ]
        fk, ff, bk, bf, fe, fh, be, bh = frames_run[cyc]
        f_leg = [fk, ff]
        b_leg = [bk, bf]
        f_arm = [fe, fh]
        b_arm = [be, bh]

    elif pose == "punch":
        # 7-frame detailed punch
        if frame_idx == 0:  # Deep coil
            torso_lean = -12
            hip_dx = -5
            b_leg = [(-8, 11), (-12, 22)]
            f_leg = [(8, 10), (11, 22)]
            f_arm = [(-10, 4), (-16, 0)]
            b_arm = [(7, 4), (12, 1)]
        elif frame_idx == 1:  # Shoulder twist
            torso_lean = -2
            hip_dx = -1
            f_arm = [(-4, 3), (-6, 0)]
            b_arm = [(4, 4), (8, 2)]
        elif frame_idx == 2:  # Snap launch
            torso_lean = 12
            hip_dx = 3
            expr = "shout"
            f_arm = [(7, 1), (18, -1)]
            b_arm = [(-3, 5), (-8, 3)]
        elif frame_idx == 3:  # Full impact + smear
            torso_lean = 22
            hip_dx = 7
            hip_dy = 2
            expr = "shout"
            b_leg = [(-10, 11), (-16, 22)]
            f_leg = [(11, 9), (14, 22)]
            f_arm = [(14, -1), (30, -2)]
            b_arm = [(-6, 5), (-12, 3)]
            smear = ("punch", 14, -2, 35, -2)
        elif frame_idx == 4:  # Impact hold
            torso_lean = 20
            hip_dx = 6
            expr = "shout"
            f_arm = [(13, 0), (26, -1)]
            b_arm = [(-5, 5), (-10, 3)]
        elif frame_idx == 5:  # Recoil
            torso_lean = 12
            hip_dx = 3
            f_arm = [(8, 2), (16, 0)]
            b_arm = [(1, 5), (5, 3)]
        else:  # Guard recovery
            torso_lean = 6
            hip_dx = 1
            f_arm = [(4, 4), (11, 1)]
            b_arm = [(6, 4), (12, 0)]

    elif pose == "punch-combo":
        # 12-frame 3-hit combo (Jab -> Cross -> Rising Uppercut)
        if frame_idx == 0:  # Jab windup
            torso_lean = 2
            f_arm = [(-4, 4), (3, 2)]
        elif frame_idx == 1:  # Jab impact + smear
            torso_lean = 16
            hip_dx = 5
            expr = "shout"
            f_arm = [(13, -1), (27, -2)]
            b_arm = [(-4, 4), (2, 1)]
            smear = ("punch", 12, -2, 32, -2)
        elif frame_idx == 2:  # Jab hold
            torso_lean = 14
            hip_dx = 4
            expr = "shout"
            f_arm = [(10, 0), (21, -1)]
        elif frame_idx == 3:  # Jab retract
            torso_lean = 8
            f_arm = [(4, 4), (11, 0)]
            b_arm = [(-6, 4), (-11, 2)]
        elif frame_idx == 4:  # Cross twist
            torso_lean = 12
            b_arm = [(-2, 4), (6, 1)]
            f_arm = [(-5, 5), (-10, 3)]
        elif frame_idx == 5:  # Cross impact + smear
            torso_lean = 24
            hip_dx = 8
            expr = "shout"
            b_arm = [(15, -2), (30, -3)]
            f_arm = [(-7, 5), (-13, 3)]
            b_leg = [(-10, 11), (-17, 22)]
            f_leg = [(12, 9), (15, 22)]
            smear = ("punch", 14, -3, 35, -3)
        elif frame_idx == 6:  # Cross hold
            torso_lean = 20
            hip_dx = 6
            expr = "shout"
            b_arm = [(12, -1), (24, -2)]
            f_arm = [(-6, 5), (-11, 3)]
        elif frame_idx == 7:  # Cross retract
            torso_lean = 10
            b_arm = [(6, 3), (12, 1)]
        elif frame_idx == 8:  # Deep crouch for Uppercut
            torso_lean = -8
            hip_dy = 6
            b_leg = [(-8, 8), (-12, 17)]
            f_leg = [(9, 7), (12, 17)]
            f_arm = [(-5, 9), (2, 13)]
        elif frame_idx == 9:  # Uppercut launch
            torso_lean = 6
            hip_dx = 4
            air_y = 3
            expr = "shout"
            f_arm = [(6, -2), (14, -12)]
            b_arm = [(-5, 6), (-10, 8)]
        elif frame_idx == 10:  # Rising Uppercut peak + smear
            torso_lean = 14
            hip_dx = 7
            air_y = 7
            expr = "shout"
            f_arm = [(10, -8), (18, -24)]
            b_arm = [(-6, 5), (-12, 9)]
            smear = ("uppercut", 14, 2, 23, -28)
        else:  # Uppercut follow-through
            torso_lean = 9
            air_y = 3
            f_arm = [(8, -4), (14, -14)]

    elif pose == "kick":
        # 8-frame detailed kick
        if frame_idx == 0:  # Knee lift
            torso_lean = -4
            b_leg = [(-4, 11), (-6, 22)]
            f_leg = [(8, 2), (5, 13)]
            f_arm = [(-3, 4), (-6, 0)]
        elif frame_idx == 1:  # High chamber
            torso_lean = -10
            b_leg = [(-4, 11), (-6, 22)]
            f_leg = [(11, -3), (6, 8)]
            f_arm = [(-5, 3), (-9, -2)]
            b_arm = [(8, 2), (14, -1)]
        elif frame_idx == 2:  # Snap start
            torso_lean = -16
            f_leg = [(13, -4), (21, -5)]
            f_arm = [(-7, 3), (-12, -3)]
        elif frame_idx == 3:  # Full extension + smear
            torso_lean = -22
            hip_dx = 4
            expr = "shout"
            b_leg = [(-4, 11), (-7, 22)]
            f_leg = [(14, -5), (30, -8)]
            f_arm = [(-9, 2), (-15, -4)]
            b_arm = [(7, 4), (12, 2)]
            smear = ("kick", 14, -6, 35, -9)
        elif frame_idx == 4:  # Impact hold
            torso_lean = -20
            hip_dx = 4
            expr = "shout"
            f_leg = [(14, -4), (28, -7)]
            f_arm = [(-8, 2), (-14, -3)]
        elif frame_idx == 5:  # Begin retract
            torso_lean = -14
            f_leg = [(11, -2), (19, 2)]
        elif frame_idx == 6:  # Knee fold
            torso_lean = -8
            f_leg = [(9, 2), (11, 12)]
        else:  # Land
            torso_lean = -2
            f_leg = [(7, 8), (9, 20)]

    elif pose == "jump":
        if frame_idx == 0:  # Rising: hair trails back/down slightly
            air_y = 2
            torso_lean = 12
            hair_dy = 1.5
            hair_flare = 1.5
            b_leg = [(-5, 9), (-8, 18)]
            f_leg = [(8, 6), (8, 16)]
            f_arm = [(-5, 6), (3, 5)]
            b_arm = [(6, 6), (11, 4)]
        elif frame_idx == 1:  # Apex: tucked knees, hair floats/flares!
            air_y = 4
            torso_lean = 10
            hair_dy = -3.0
            hair_flare = 2.8
            b_leg = [(-2, 7), (-9, 13)]
            f_leg = [(10, 4), (7, 13)]
            f_arm = [(-5, 7), (4, 5)]
            b_arm = [(7, 6), (12, 3)]
        else:  # Falling: hair lifted up by air rush!
            air_y = 2
            torso_lean = 6
            hair_dy = -4.0
            hair_flare = 3.0
            b_leg = [(-5, 9), (-7, 19)]
            f_leg = [(7, 7), (9, 18)]
            f_arm = [(-5, 7), (3, 6)]
            b_arm = [(7, 6), (11, 4)]

    elif pose == "jump-attack":
        # 5-frame flying diagonal kick!
        air_y = 3
        torso_lean = -20
        hair_dy = -2.2
        hair_flare = 2.2
        expr = "shout"
        b_leg = [(-9, 6), (-16, 12)]
        f_arm = [(-8, 1), (-14, -6)]
        b_arm = [(7, 2), (12, -3)]
        if frame_idx == 0:
            f_leg = [(9, 1), (12, 7)]
        elif frame_idx == 1:
            f_leg = [(12, 1), (21, 3)]
        elif frame_idx == 2:
            f_leg = [(14, 1), (30, 5)]
            smear = ("kick", 14, 1, 35, 6)
        elif frame_idx == 3:
            f_leg = [(13, 1), (26, 5)]
        else:
            f_leg = [(10, 2), (16, 10)]

    elif pose == "hurt":
        torso_lean = -18 if frame_idx == 0 else -10
        hip_dx = -5 if frame_idx == 0 else -2
        expr = "hurt"
        f_arm = [(-7, 2), (-14, -4)]
        b_arm = [(7, 1), (13, -5)]

    elif pose == "knockback":
        if frame_idx == 0:
            torso_lean = -28
            air_y = 8
            hip_dx = -8
            expr = "hurt"
            f_arm = [(-8, 0), (-15, -7)]
            b_arm = [(8, -1), (14, -8)]
            f_leg = [(10, 6), (17, 15)]
        elif frame_idx == 1:
            ko_mode = 1
            expr = "hurt"
        else:
            ko_mode = 2
            expr = "ko"

    elif pose == "block":
        # Crouched crossed-arm guard!
        hip_dy = 3
        torso_lean = -6
        b_leg = [(-7, 10), (-11, 20)]
        f_leg = [(7, 10), (10, 20)]
        f_arm = [(7, 2), (10, -8)]
        b_arm = [(9, 1), (12, -7)]

    elif pose == "victory":
        air_y = [0, 5, 2, 5][frame_idx % 4]
        expr = "happy"
        f_arm = [(-5, -2), (-9, -15)] if frame_idx % 2 == 1 else [(-5, 0), (-8, -10)]
        b_arm = [(8, -2), (12, -16)] if frame_idx % 2 == 1 else [(8, 0), (11, -11)]

    elif pose == "defeat":
        if frame_idx == 0:
            hip_dy = 5
            torso_lean = -16
            expr = "hurt"
        else:
            ko_mode = 2
            expr = "ko"

    rim = pal.get("rim")

    # Knocked down / airborne tumble
    if ko_mode == 2:
        y = gy - 7 * s
        capsule(d, cx - 26 * s, y, cx - 10 * s, y + 1 * s, 4 * s, pal["pants"], pal["pants_sh"])
        rect(d, cx - 30 * s, y - 3 * s, 6 * s, 7 * s, pal["shoes"])
        capsule(d, cx - 10 * s, y - 1 * s, cx + 6 * s, y - 1 * s, 6 * s, pal["shirt"], pal["shirt_sh"])
        rect(d, cx - 4 * s, y - 2 * s, 8 * s, 3 * s, pal["tie"])
        d.ellipse([cx + 7 * s, y - 8 * s, cx + 21 * s, y + 6 * s], fill=pal["skin"])
        d.ellipse([cx + 10 * s, y - 10 * s, cx + 23 * s, y - 1 * s], fill=pal["hair"])
        line(d, cx + 11 * s, y - 3 * s, cx + 14 * s, y, pal["eye"], max(1, int(s)))
        line(d, cx + 14 * s, y - 3 * s, cx + 11 * s, y, pal["eye"], max(1, int(s)))
        return add_outline_and_rim(canvas, rim)

    if ko_mode == 1:
        y = gy - 18 * s
        capsule(d, cx - 22 * s, y + 2 * s, cx - 8 * s, y, 4 * s, pal["pants"], pal["pants_sh"])
        capsule(d, cx - 8 * s, y, cx + 6 * s, y - 4 * s, 6 * s, pal["shirt"], pal["shirt_sh"])
        d.ellipse([cx + 6 * s, y - 13 * s, cx + 20 * s, y + 1 * s], fill=pal["skin"])
        d.ellipse([cx + 8 * s, y - 15 * s, cx + 21 * s, y - 6 * s], fill=pal["hair"])
        return add_outline_and_rim(canvas, rim)

    # Hip & Shoulder anchors
    hx = cx + hip_dx * s
    hy = gy - (23 - hip_dy + air_y) * s
    rad = math.radians(torso_lean)
    sx = hx + math.sin(rad) * 19 * s
    sy = hy - math.cos(rad) * 19 * s

    # --- BACKPACK (behind torso in side/up view) ---
    if pal.get("pack") and facing == "side":
        px_c = (hx + sx) / 2 - math.cos(rad) * 8 * s
        py_c = (hy + sy) / 2 - math.sin(rad) * 8 * s
        poly_box(d, px_c, py_c, 9 * s, 17 * s, torso_lean, pal["pack"], pal["pack_hi"])
    elif pal.get("pack") and facing == "up":
        poly_box(d, (hx + sx) / 2, (hy + sy) / 2, 16 * s, 18 * s, 0, pal["pack"], pal["pack_hi"])

    # --- BACK ARM ---
    if facing == "side":
        bex, bey = sx + b_arm[0][0] * s, sy + b_arm[0][1] * s
        bhx, bhy = sx + b_arm[1][0] * s, sy + b_arm[1][1] * s
        capsule(d, sx, sy + 2 * s, bex, bey, 3.2 * s, pal["shirt_sh"])
        capsule(d, bex, bey, bhx, bhy, 2.8 * s, pal["shirt_sh"])
        d.ellipse([bhx - 3.5 * s, bhy - 3.5 * s, bhx + 3.5 * s, bhy + 3.5 * s], fill=pal["skin_sh"])

    # --- BACK LEG ---
    bkx, bky = hx + b_leg[0][0] * s, hy + b_leg[0][1] * s
    bfx, bfy = hx + b_leg[1][0] * s, hy + b_leg[1][1] * s
    capsule(d, hx, hy, bkx, bky, 3.8 * s, pal["pants_sh"])
    capsule(d, bkx, bky, bfx, bfy, 3.3 * s, pal["pants_sh"])
    d.polygon([
        (bfx - 3 * s, bfy - 2 * s),
        (bfx + 6 * s, bfy + 1 * s),
        (bfx + 6 * s, bfy + 4 * s),
        (bfx - 4 * s, bfy + 4 * s),
    ], fill=pal["shoes"])

    # --- FRONT LEG ---
    fkx, fky = hx + f_leg[0][0] * s, hy + f_leg[0][1] * s
    ffx, ffy = hx + f_leg[1][0] * s, hy + f_leg[1][1] * s
    capsule(d, hx, hy, fkx, fky, 4.0 * s, pal["pants"], pal["pants_sh"])
    capsule(d, fkx, fky, ffx, ffy, 3.4 * s, pal["pants"], pal["pants_sh"])
    d.polygon([
        (ffx - 3 * s, ffy - 2 * s),
        (ffx + 7 * s, ffy + 1 * s),
        (ffx + 7 * s, ffy + 4 * s),
        (ffx - 4 * s, ffy + 4 * s),
    ], fill=pal["shoes"])
    line(d, ffx - 3 * s, ffy + 4 * s, ffx + 6 * s, ffy + 4 * s, pal["sole"], max(1, int(s)))

    # --- TORSO ---
    tcx, tcy = (hx + sx) / 2, (hy + sy) / 2
    tw = 17 * s if facing in ("down", "up") else 14 * s
    poly_box(d, tcx, tcy, tw, 21 * s, torso_lean, pal["shirt"], pal["shirt_sh"])

    # Tie & Badge
    if facing == "down":
        rect(d, tcx - 1.5 * s, sy + 2 * s, 3 * s, 12 * s, pal["tie"])
        rect(d, tcx + 3 * s, sy + 5 * s, 4 * s, 5 * s, pal["badge"])
        rect(d, tcx + 4 * s, sy + 2 * s, 2 * s, 3 * s, pal["badge_strap"])
    elif facing == "side":
        tx = sx + 4 * s
        line(d, tx, sy + 2 * s, tx + math.sin(rad) * 10 * s, sy + 13 * s, pal["tie"], max(2, int(2.5 * s)))
        rect(d, tcx + 1 * s, tcy - 2 * s, 4 * s, 5 * s, pal["badge"])
        rect(d, tcx + 2 * s, tcy - 5 * s, 2 * s, 3 * s, pal["badge_strap"])

    # --- HEAD ---
    head_x = sx + math.sin(rad) * 8 * s
    head_y = sy - math.cos(rad) * 9 * s
    if facing == "up":
        d.ellipse([head_x - 8 * s, head_y - 9 * s, head_x + 8 * s, head_y + 7 * s], fill=pal["hair"])
        d.ellipse([head_x - 6 * s, head_y - 8 * s, head_x + 4 * s, head_y - 1 * s], fill=pal["hair_hi"])
    else:
        # Face
        d.ellipse([head_x - 7 * s, head_y - 6 * s, head_x + 8 * s, head_y + 8 * s], fill=pal["skin"])
        # Voluminous messy hair: keep base dome the exact same size, add sharp upward spikes on jump!
        d.ellipse([head_x - 9 * s, head_y - 12 * s, head_x + 9 * s, head_y - 1 * s], fill=pal["hair"])
        d.polygon([
            (head_x - 9 * s, head_y - 5 * s),
            (head_x - 4 * s, head_y - 13 * s),
            (head_x + 2 * s, head_y - 11 * s),
            (head_x + 8 * s, head_y - 12 * s),
            (head_x + 10 * s, head_y - 4 * s),
            (head_x + 4 * s, head_y - 3 * s),
        ], fill=pal["hair"])
        d.ellipse([head_x - 5 * s, head_y - 10 * s, head_x + 3 * s, head_y - 5 * s], fill=pal["hair_hi"])
        if facing == "side":
            rect(d, head_x - 9 * s, head_y - 4 * s, 4 * s, 9 * s, pal["hair_dark"])

        # Subtle wind-ruffled tufts when jumping/airborne (2-3px lift, natural dark brown)
        if hair_flare > 0.5:
            sp = min(2.4, hair_flare * 0.75)
            # Small crown tuft
            d.polygon([
                (head_x - 3 * s, head_y - 11 * s),
                (head_x - 1 * s, head_y - (13 + sp) * s),
                (head_x + 2 * s, head_y - 11 * s),
            ], fill=pal["hair"])
            # Middle tuft between crown and front bang
            d.polygon([
                (head_x + 1 * s, head_y - 10 * s),
                (head_x + 3 * s, head_y - (12 + sp * 0.9) * s),
                (head_x + 5 * s, head_y - 10 * s),
            ], fill=pal["hair"])
            # Small front bang lift
            d.polygon([
                (head_x + 4 * s, head_y - 10 * s),
                (head_x + 7 * s, head_y - (12 + sp * 0.8) * s),
                (head_x + 9 * s, head_y - 9 * s),
            ], fill=pal["hair"])

        # Expressive eyes & mouth
        if facing == "down":
            rect(d, head_x - 4 * s, head_y - 1 * s, 2.5 * s, 3 * s, pal["eye"])
            rect(d, head_x + 2 * s, head_y - 1 * s, 2.5 * s, 3 * s, pal["eye"])
            if pal.get("glasses"):
                vc = pal.get("visor", (200, 240, 255, 160))
                rect(d, head_x - 6 * s, head_y - 2 * s, 12 * s, 4 * s, vc)
        else:
            ex = head_x + 3 * s
            ey = head_y - 1 * s
            rect(d, ex, ey, 3 * s, 3 * s, pal["eye"])
            if expr == "shout":
                line(d, ex - 1 * s, ey - 2 * s, ex + 3 * s, ey - 1 * s, pal["hair_dark"], max(1, int(1.5 * s)))
                rect(d, ex + 1 * s, ey + 4 * s, 3 * s, 3 * s, hex_rgba("#991b1b"))
            elif expr == "hurt":
                rect(d, ex, ey + 4 * s, 3 * s, 2 * s, hex_rgba("#991b1b"))
            elif expr == "happy":
                rect(d, ex, ey + 4 * s, 4 * s, 2 * s, hex_rgba("#e11d48"))
            if pal.get("glasses"):
                vc = pal.get("visor", (200, 240, 255, 160))
                rect(d, ex - 1 * s, ey - 1 * s, 6 * s, 4 * s, vc)

    # --- FRONT ARM ---
    if facing in ("down", "up"):
        for side_arm in (b_arm, f_arm):
            aex, aey = sx + side_arm[0][0] * s, sy + side_arm[0][1] * s
            ahx, ahy = sx + side_arm[1][0] * s, sy + side_arm[1][1] * s
            ax0 = sx - 7 * s if side_arm is b_arm else sx + 7 * s
            capsule(d, ax0, sy + 2 * s, aex, aey, 3.2 * s, pal["shirt"])
            capsule(d, aex, aey, ahx, ahy, 2.8 * s, pal["shirt"])
            d.ellipse([ahx - 3 * s, ahy - 3 * s, ahx + 3 * s, ahy + 3 * s], fill=pal["skin"])
    else:
        fex, fey = sx + f_arm[0][0] * s, sy + f_arm[0][1] * s
        fhx, fhy = sx + f_arm[1][0] * s, sy + f_arm[1][1] * s
        capsule(d, sx - 1 * s, sy + 2 * s, fex, fey, 3.5 * s, pal["shirt"], pal["shirt_sh"])
        capsule(d, fex, fey, fhx, fhy, 3.0 * s, pal["shirt"], pal["shirt_sh"])
        d.ellipse([fhx - 4 * s, fhy - 4 * s, fhx + 4 * s, fhy + 4 * s], fill=pal["skin"])

        if pal.get("prop") == "mug" and pose == "idle":
            rect(d, fhx + 2 * s, fhy - 2 * s, 5 * s, 6 * s, hex_rgba("#f8fafc"))
        elif pal.get("prop") == "briefcase" and pose in ("idle", "walk-side"):
            rect(d, fhx - 3 * s, fhy + 3 * s, 11 * s, 8 * s, hex_rgba("#5c3a21"))
            rect(d, fhx, fhy + 5 * s, 5 * s, 2 * s, hex_rgba("#fbbf24"))

    # --- MOTION SMEAR ARCS (makes punches/kicks super readable!) ---
    if smear:
        kind, x1, y1, x2, y2 = smear
        col = pal["smear"]
        if kind in ("punch", "uppercut"):
            line(d, sx + x1 * s, sy + y1 * s, sx + x2 * s, sy + y2 * s, col, max(2, int(4 * s)))
            line(d, sx + (x1 + 3) * s, sy + y1 * s, sx + x2 * s, sy + y2 * s, hex_rgba("#ffffff", 220), max(1, int(2 * s)))
        elif kind == "kick":
            line(d, hx + x1 * s, hy + y1 * s, hx + x2 * s, hy + y2 * s, col, max(2, int(4 * s)))
            line(d, hx + (x1 + 4) * s, hy + y1 * s, hx + x2 * s, hy + y2 * s, hex_rgba("#ffffff", 220), max(1, int(2 * s)))

    return add_outline_and_rim(canvas, rim)


def build_player_sheet():
    anims = [
        ("idle", 4),
        ("walk-up", 4),
        ("walk-down", 4),
        ("walk-side", 4),
        ("run", 8),
        ("punch", 7),
        ("punch-combo", 12),
        ("kick", 8),
        ("jump", 3),
        ("jump-attack", 5),
        ("hurt", 2),
        ("knockback", 3),
        ("block", 2),
        ("victory", 4),
        ("defeat", 4),
    ]
    total = sum(c for _, c in anims)
    cols = 10
    rows = math.ceil(total / cols)
    fw, fh = 80, 80
    sheet = Image.new("RGBA", (cols * fw, rows * fh), (0, 0, 0, 0))
    idx = 0
    for pose, count in anims:
        for f in range(count):
            frame = draw_articulated_character(PALETTES["player"], pose, f, fw)
            sheet.paste(frame, ((idx % cols) * fw, (idx // cols) * fh))
            idx += 1
    sheet.save(os.path.join(ASSETS_DIR, "sprites", "player", "player_principal.png"))


def build_enemy_sheet(key, filename, folder="enemies", fw=80):
    anims = [
        ("idle", 4),
        ("walk-side", 4),
        ("punch", 7),
        ("kick", 8),
        ("hurt", 2),
        ("knockback", 3),
        ("block", 2),
        ("defeat", 4),
    ]
    total = sum(c for _, c in anims)
    cols = 8
    rows = math.ceil(total / cols)
    sheet = Image.new("RGBA", (cols * fw, rows * fw), (0, 0, 0, 0))
    idx = 0
    for pose, count in anims:
        for f in range(count):
            frame = draw_articulated_character(PALETTES[key], pose, f, fw)
            sheet.paste(frame, ((idx % cols) * fw, (idx // cols) * fw))
            idx += 1
    sheet.save(os.path.join(ASSETS_DIR, "sprites", folder, filename))


def build_npc_sheet():
    fw = 80
    sheet = Image.new("RGBA", (4 * fw, fw), (0, 0, 0, 0))
    pal = dict(PALETTES["coworker"])
    pal["shirt"] = hex_rgba("#22c55e")
    pal["shirt_sh"] = hex_rgba("#15803d")
    pal["hair"] = hex_rgba("#4a2c2a")
    pal["rim"] = hex_rgba("#4ade80")
    pal["prop"] = None
    for f in range(4):
        frame = draw_articulated_character(pal, "victory" if f % 2 == 1 else "idle", f, fw)
        sheet.paste(frame, (f * fw, 0))
    sheet.save(os.path.join(ASSETS_DIR, "sprites", "enemies", "npc_intern.png"))


def build_background(sector_idx, wall_col, carpet_col, carpet_alt, accent_col, filename):
    """Clean, readable corporate office background (restored per user preference)."""
    W, H = 1600, 450
    bg = Image.new("RGBA", (W, H), hex_rgba(wall_col))
    d = ImageDraw.Draw(bg)

    rect(d, 0, 0, W, 24, hex_rgba("#1e2433"))
    for x in range(80, W, 260):
        rect(d, x, 10, 120, 10, hex_rgba("#e0f2fe"))
        rect(d, x + 10, 12, 100, 6, hex_rgba("#ffffff"))

    for x in range(60, W, 320):
        rect(d, x, 40, 180, 120, hex_rgba("#2b3654"))
        rect(d, x + 6, 46, 168, 108, hex_rgba("#3a5a8c" if sector_idx < 3 else "#1a1f3c"))
        rect(d, x + 16, 90, 26, 64, hex_rgba("#1b263b"))
        rect(d, x + 50, 72, 34, 82, hex_rgba("#131b2b"))
        rect(d, x + 94, 84, 28, 70, hex_rgba("#1b263b"))
        rect(d, x + 130, 68, 32, 86, hex_rgba("#131b2b"))
        for wy in range(80, 145, 14):
            rect(d, x + 58, wy, 4, 4, hex_rgba("#ffd166"))
            rect(d, x + 138, wy, 4, 4, hex_rgba("#ffd166"))
        rect(d, x + 88, 46, 4, 108, hex_rgba("#2b3654"))

    for x in range(260, W, 320):
        rect(d, x, 56, 72, 86, hex_rgba("#1b1f2a"))
        rect(d, x + 4, 60, 64, 78, hex_rgba(accent_col))
        rect(d, x + 12, 72, 48, 30, hex_rgba("#ffffff"))
        rect(d, x + 14, 110, 44, 6, hex_rgba("#1b1f2a"))
        rect(d, x + 20, 122, 32, 5, hex_rgba("#1b1f2a"))

    rect(d, 0, 185, W, 15, hex_rgba("#2d3342"))
    rect(d, 0, 200, W, H - 200, hex_rgba(carpet_col))
    for y in range(200, H, 32):
        for x in range(0, W, 32):
            if ((x // 32) + (y // 32)) % 2 == 0:
                rect(d, x, y, 32, 32, hex_rgba(carpet_alt))
    for y in range(200, H, 64):
        rect(d, 0, y, W, 2, hex_rgba("#161b26", 60))

    ex = W - 130
    rect(d, ex, 68, 92, 132, hex_rgba("#495057"))
    rect(d, ex + 8, 76, 36, 124, hex_rgba("#adb5bd"))
    rect(d, ex + 48, 76, 36, 124, hex_rgba("#ced4da"))
    rect(d, ex + 42, 76, 4, 124, hex_rgba("#212529"))
    rect(d, ex + 34, 48, 24, 14, hex_rgba("#11131a"))
    rect(d, ex + 40, 52, 12, 6, hex_rgba("#38b000"))

    bg.save(os.path.join(ASSETS_DIR, "backgrounds", filename))


if __name__ == "__main__":
    build_player_sheet()
    build_enemy_sheet("coworker", "coworker.png", "enemies", 80)
    build_enemy_sheet("supervisor", "supervisor.png", "enemies", 80)
    build_enemy_sheet("hr_analyst", "hr_analyst.png", "enemies", 80)
    build_enemy_sheet("director", "director.png", "bosses", 96)
    build_npc_sheet()
    build_background(1, "#334155", "#475569", "#3f4d61", "#e63946", "office_sector1.png")
    build_background(2, "#2f3e46", "#354f52", "#2c4346", "#2a9d8f", "office_sector2.png")
    build_background(3, "#2b213a", "#3d2c4d", "#332442", "#ffb703", "office_sector3.png")
    print("ARTICULATED 80x80 CHARACTERS & BACKGROUNDS GENERATED!")
