#!/usr/bin/env python3
"""Original placeholder pixel art for Crimson Queen's Requiem week 1.

Sprites are drawn from code. They do not sample Pinterest pins or the
start-screen illustration.
"""

from __future__ import annotations

import math
import os
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SPR = os.path.join(ROOT, "assets", "sprites")
TILES = os.path.join(ROOT, "assets", "tiles")
BLD = os.path.join(ROOT, "assets", "buildings")
VFX = os.path.join(ROOT, "assets", "vfx")
UI = os.path.join(ROOT, "assets", "ui")

# Locked palette
CLEAR = (0, 0, 0, 0)
INK = (18, 12, 16, 255)
HAIR = (214, 208, 196, 255)
HAIR_D = (168, 160, 148, 255)
HAIR_L = (236, 232, 222, 255)
EYE = (168, 18, 36, 255)
EYE_L = (220, 48, 64, 255)
SKIN = (232, 210, 198, 255)
SKIN_D = (196, 164, 150, 255)
IVORY = (236, 226, 208, 255)
IVORY_D = (196, 182, 160, 255)
BLACK = (22, 16, 20, 255)
BLACK_L = (42, 32, 38, 255)
WINE = (112, 24, 40, 255)
WINE_D = (72, 14, 28, 255)
WINE_L = (148, 40, 56, 255)
CAPE = (28, 18, 24, 255)
CAPE_L = (64, 28, 38, 255)
TIARA = (150, 154, 162, 255)
TIARA_D = (96, 100, 110, 255)
GEM_R = (176, 28, 48, 255)
GEM_B = (24, 22, 28, 255)
LACE = (228, 216, 200, 255)
PARASOL = (20, 14, 18, 255)
PARASOL_L = (86, 28, 40, 255)
GOLD = (196, 154, 72, 255)
STONE = (78, 74, 80, 255)
STONE_L = (118, 112, 116, 255)
STONE_D = (48, 44, 50, 255)
COBBLE = (62, 58, 64, 255)
COBBLE_L = (86, 80, 86, 255)
LANTERN = (232, 176, 72, 255)
BLOOD = (140, 16, 32, 255)
BLOOD_L = (188, 36, 52, 255)
HUNTER = (36, 40, 52, 255)
HUNTER_L = (72, 78, 96, 255)
HOUND = (48, 28, 28, 255)
HOUND_L = (86, 48, 44, 255)
BONE = (210, 200, 180, 255)
WHITE = (244, 240, 232, 255)


def ensure_dirs() -> None:
    for path in (SPR, TILES, BLD, VFX, UI):
        os.makedirs(path, exist_ok=True)


def new_img(w: int, h: int) -> Image.Image:
    return Image.new("RGBA", (w, h), CLEAR)


def px(img: Image.Image, x: int, y: int, color: tuple[int, int, int, int]) -> None:
    if 0 <= x < img.width and 0 <= y < img.height and color[3] > 0:
        img.putpixel((x, y), color)


def rect(img: Image.Image, x: int, y: int, w: int, h: int, color: tuple[int, int, int, int]) -> None:
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            px(img, xx, yy, color)


def ellipse(img: Image.Image, cx: int, cy: int, rx: int, ry: int, color: tuple[int, int, int, int]) -> None:
    for yy in range(cy - ry, cy + ry + 1):
        for xx in range(cx - rx, cx + rx + 1):
            if rx == 0 or ry == 0:
                continue
            if ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1.05:
                px(img, xx, yy, color)


def outline_nonzero(img: Image.Image, color: tuple[int, int, int, int] = INK) -> None:
    src = img.copy()
    for y in range(img.height):
        for x in range(img.width):
            if src.getpixel((x, y))[3] == 0:
                continue
            for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                nx, ny = x + dx, y + dy
                if not (0 <= nx < img.width and 0 <= ny < img.height) or src.getpixel((nx, ny))[3] == 0:
                    px(img, nx, ny, color)


def diamond(img: Image.Image, cx: int, cy: int, hw: int, hh: int, fill, edge=None) -> None:
    for y in range(cy - hh, cy + hh + 1):
        for x in range(cx - hw, cx + hw + 1):
            dx = abs(x - cx) / max(hw, 1)
            dy = abs(y - cy) / max(hh, 1)
            if dx + dy <= 1.0:
                px(img, x, y, fill)
            elif edge and dx + dy <= 1.12:
                px(img, x, y, edge)


def draw_queen_frame(direction: str, pose: str, frame: int) -> Image.Image:
    img = new_img(128, 128)
    bob = 0
    stride = 0
    if pose == "idle":
        bob = 1 if frame % 2 else 0
    elif pose == "walk":
        bob = 1 if frame % 2 else 0
        stride = [-2, 0, 2, 0][frame % 4]
    elif pose == "dash":
        bob = 1
        stride = 3 if direction in ("e", "s") else -3
    elif pose == "hit":
        bob = 2
    elif pose == "death":
        bob = 8 + frame * 6
    elif pose == "bite":
        bob = -1

    cx = 64 + (stride if direction in ("e", "w") else 0)
    feet = 118
    if pose == "death":
        # Fallen silhouette, still modest, still the same costume colors.
        ellipse(img, 64, 108, 28, 10, WINE_D)
        ellipse(img, 50, 100, 16, 8, HAIR)
        rect(img, 58, 96, 18, 10, IVORY)
        rect(img, 54, 104, 26, 8, BLACK)
        px(img, 48, 98, EYE)
        outline_nonzero(img)
        return img

    # Skirt volume
    skirt_top = 78 + bob
    for i, col in enumerate((WINE_D, BLACK, WINE, BLACK_L, WINE_D)):
        y = skirt_top + i * 6
        width = 18 + i * 4
        rect(img, cx - width, y, width * 2, 7, col)
        for x in range(cx - width, cx + width, 4):
            px(img, x, y + 5, LACE if i % 2 == 0 else WINE_L)
    # High-low hem
    rect(img, cx - 10, skirt_top + 28, 20, 6, WINE)

    # Legs hint under hem
    rect(img, cx - 8 + stride // 2, feet - 8, 5, 8, BLACK)
    rect(img, cx + 3 - stride // 2, feet - 8, 5, 8, BLACK)

    # Fitted waist / corset
    rect(img, cx - 10, 62 + bob, 20, 18, BLACK)
    rect(img, cx - 8, 64 + bob, 16, 14, WINE_D)
    rect(img, cx - 1, 64 + bob, 2, 14, GOLD)
    # Ivory blouse
    rect(img, cx - 12, 52 + bob, 24, 12, IVORY)
    rect(img, cx - 12, 52 + bob, 24, 3, IVORY_D)

    # High collar
    rect(img, cx - 8, 46 + bob, 16, 8, IVORY)
    rect(img, cx - 7, 45 + bob, 14, 3, LACE)
    px(img, cx, 50 + bob, GEM_R)

    # Single-shoulder capelet: covers the viewer's left shoulder and falls that side
    cape_x = cx - 22 if direction != "w" else cx + 6
    rect(img, cape_x, 50 + bob, 16, 28, CAPE)
    rect(img, cape_x + 2, 52 + bob, 12, 4, CAPE_L)
    for y in range(54 + bob, 76 + bob, 3):
        px(img, cape_x, y, WINE)

    # Arms / sleeves
    if direction == "e":
        rect(img, cx + 10, 56 + bob, 14, 6, IVORY)
        rect(img, cx - 16, 58 + bob, 8, 6, IVORY_D)
    elif direction == "w":
        rect(img, cx - 24, 56 + bob, 14, 6, IVORY)
        rect(img, cx + 8, 58 + bob, 8, 6, IVORY_D)
    else:
        rect(img, cx - 20, 56 + bob, 10, 6, IVORY)
        rect(img, cx + 10, 56 + bob, 10, 6, IVORY)

    # Head and hair
    head_y = 32 + bob
    ellipse(img, cx, head_y + 10, 16, 18, HAIR_D)
    ellipse(img, cx, head_y + 8, 14, 16, HAIR)
    ellipse(img, cx - 10, head_y + 16, 6, 12, HAIR)
    ellipse(img, cx + 10, head_y + 16, 6, 12, HAIR_L)
    # Face
    if direction != "n":
        ellipse(img, cx, head_y + 12, 9, 10, SKIN)
        if direction == "s":
            px(img, cx - 3, head_y + 12, EYE)
            px(img, cx + 3, head_y + 12, EYE)
            px(img, cx - 3, head_y + 11, EYE_L)
            px(img, cx + 3, head_y + 11, EYE_L)
            px(img, cx, head_y + 16, SKIN_D)
            if pose == "bite":
                px(img, cx - 1, head_y + 18, WHITE)
                px(img, cx + 1, head_y + 18, WHITE)
        elif direction == "e":
            px(img, cx + 4, head_y + 12, EYE)
            px(img, cx + 4, head_y + 11, EYE_L)
            px(img, cx + 6, head_y + 16, SKIN_D)
        elif direction == "w":
            px(img, cx - 4, head_y + 12, EYE)
            px(img, cx - 4, head_y + 11, EYE_L)
            px(img, cx - 6, head_y + 16, SKIN_D)
    else:
        ellipse(img, cx, head_y + 12, 12, 14, HAIR)

    # Tiara
    rect(img, cx - 8, head_y - 2, 16, 3, TIARA)
    px(img, cx - 6, head_y - 4, TIARA_D)
    px(img, cx, head_y - 5, TIARA)
    px(img, cx + 6, head_y - 4, TIARA_D)
    px(img, cx - 4, head_y - 3, GEM_R)
    px(img, cx, head_y - 4, GEM_B)
    px(img, cx + 4, head_y - 3, GEM_R)

    # Parasol
    if pose != "hit":
        if direction == "e":
            rect(img, cx + 18, 40 + bob, 2, 28, TIARA_D)
            ellipse(img, cx + 22, 38 + bob, 12, 6, PARASOL)
            ellipse(img, cx + 22, 38 + bob, 8, 4, PARASOL_L)
        elif direction == "w":
            rect(img, cx - 20, 40 + bob, 2, 28, TIARA_D)
            ellipse(img, cx - 24, 38 + bob, 12, 6, PARASOL)
            ellipse(img, cx - 24, 38 + bob, 8, 4, PARASOL_L)
        elif direction == "n":
            rect(img, cx + 14, 42 + bob, 2, 26, TIARA_D)
            ellipse(img, cx + 16, 40 + bob, 10, 5, PARASOL)
        else:
            rect(img, cx + 16, 44 + bob, 2, 26, TIARA_D)
            ellipse(img, cx + 18, 40 + bob, 12, 6, PARASOL)
            ellipse(img, cx + 18, 40 + bob, 8, 4, PARASOL_L)
            for a in range(0, 360, 45):
                px(img, cx + 18 + int(math.cos(math.radians(a)) * 10), 40 + bob + int(math.sin(math.radians(a)) * 4), LACE)

    if pose == "dash":
        # Motion flecks, still the same body, no ghost invuln read.
        for i in range(6):
            px(img, cx - 28 + i * 2, 90 + (i % 3), WINE_L)

    if pose == "hit":
        rect(img, cx - 6, 70, 12, 4, BLOOD_L)

    outline_nonzero(img)
    return img


def draw_hunter_frame(pose: str, frame: int) -> Image.Image:
    img = new_img(128, 128)
    bob = 1 if frame % 2 else 0
    if pose == "death":
        ellipse(img, 64, 110, 26, 8, HUNTER)
        rect(img, 48, 100, 30, 10, HUNTER_L)
        outline_nonzero(img)
        return img
    cx = 64
    rect(img, cx - 10, 108, 6, 10, BLACK)
    rect(img, cx + 4, 108, 6, 10, BLACK)
    rect(img, cx - 14, 78 + bob, 28, 32, HUNTER)
    rect(img, cx - 12, 80 + bob, 24, 10, HUNTER_L)
    rect(img, cx - 16, 70 + bob, 32, 12, (28, 30, 40, 255))
    ellipse(img, cx, 58 + bob, 10, 12, SKIN_D)
    rect(img, cx - 12, 48 + bob, 24, 8, (24, 22, 28, 255))  # hunter hat
    rect(img, cx - 14, 54 + bob, 28, 3, BLACK)
    px(img, cx - 3, 58 + bob, EYE)
    px(img, cx + 3, 58 + bob, EYE)
    # Stake / short blade
    rect(img, cx + 16, 64 + bob, 3, 28, BONE)
    rect(img, cx + 14, 62 + bob, 7, 4, STONE_L)
    if pose == "attack":
        rect(img, cx + 8, 70, 22, 4, BONE)
    if pose == "hit":
        rect(img, cx - 4, 86, 8, 4, BLOOD)
    outline_nonzero(img)
    return img


def draw_hound_frame(pose: str, frame: int) -> Image.Image:
    img = new_img(128, 128)
    bob = 1 if frame % 2 else 0
    if pose == "death":
        ellipse(img, 64, 112, 30, 8, HOUND)
        outline_nonzero(img)
        return img
    # Low gothic hound, still on a 128 canvas
    ellipse(img, 64, 92 + bob, 28, 14, HOUND)
    ellipse(img, 88, 84 + bob, 12, 10, HOUND_L)
    ellipse(img, 96, 80 + bob, 6, 5, HOUND)
    px(img, 98, 78 + bob, EYE)
    px(img, 100, 82 + bob, WHITE)
    rect(img, 42, 100 + bob, 6, 12, HOUND)
    rect(img, 54, 102 + bob, 6, 12, HOUND)
    rect(img, 70, 102 + bob, 6, 12, HOUND)
    rect(img, 80, 100 + bob, 6, 12, HOUND)
    ellipse(img, 40, 86 + bob, 8, 4, HOUND_L)  # tail
    if pose == "attack":
        px(img, 104, 84 + bob, BLOOD_L)
    if pose == "hit":
        rect(img, 60, 90, 8, 3, BLOOD)
    outline_nonzero(img)
    return img


def save_sheet(path: str, frames: list[Image.Image], cols: int) -> None:
    rows = math.ceil(len(frames) / cols)
    sheet = new_img(cols * 128, rows * 128)
    for i, fr in enumerate(frames):
        sheet.paste(fr, ((i % cols) * 128, (i // cols) * 128), fr)
    sheet.save(path)


def make_queen() -> None:
    frames: list[Image.Image] = []
    for direction in ("s", "n", "e", "w"):
        for i in range(2):
            frames.append(draw_queen_frame(direction, "idle", i))
        for i in range(4):
            frames.append(draw_queen_frame(direction, "walk", i))
        frames.append(draw_queen_frame(direction, "dash", 0))
        frames.append(draw_queen_frame(direction, "hit", 0))
        frames.append(draw_queen_frame(direction, "bite", 0))
        frames.append(draw_queen_frame(direction, "death", 0))
        frames.append(draw_queen_frame(direction, "death", 1))
    save_sheet(os.path.join(SPR, "queen.png"), frames, 11)
    icon = draw_queen_frame("s", "idle", 0).resize((128, 128), Image.NEAREST)
    icon.save(os.path.join(ROOT, "icon.png"))


def make_enemies() -> None:
    hunter = []
    for pose, count in (("idle", 2), ("walk", 4), ("attack", 2), ("hit", 1), ("death", 2)):
        for i in range(count):
            hunter.append(draw_hunter_frame(pose, i))
    save_sheet(os.path.join(SPR, "hunter.png"), hunter, 11)
    hound = []
    for pose, count in (("idle", 2), ("walk", 4), ("attack", 2), ("hit", 1), ("death", 2)):
        for i in range(count):
            hound.append(draw_hound_frame(pose, i))
    save_sheet(os.path.join(SPR, "hound.png"), hound, 11)


def make_tiles() -> None:
    def cobble(variant: int, stair: bool = False) -> Image.Image:
        img = new_img(64, 32)
        fill = COBBLE if variant % 2 == 0 else STONE_D
        if stair:
            fill = STONE
        diamond(img, 32, 16, 31, 15, fill, STONE_D)
        for i in range(8):
            x = 16 + (i * 7 + variant * 3) % 32
            y = 10 + (i * 5 + variant) % 12
            px(img, x, y, COBBLE_L if not stair else STONE_L)
        if stair:
            for x in range(18, 46):
                px(img, x, 16, STONE_L)
                px(img, x, 18, STONE_D)
        return img

    cobble(0).save(os.path.join(TILES, "cobble_a.png"))
    cobble(1).save(os.path.join(TILES, "cobble_b.png"))
    cobble(2, True).save(os.path.join(TILES, "stair.png"))
    plaza = new_img(64, 32)
    diamond(plaza, 32, 16, 31, 15, STONE, STONE_D)
    plaza.save(os.path.join(TILES, "plaza.png"))
    grass = new_img(64, 32)
    diamond(grass, 32, 16, 31, 15, (36, 40, 34, 255), (24, 26, 22, 255))
    grass.save(os.path.join(TILES, "edge.png"))


def iso_building(w: int, h: int, wall, wall2, roof, door=True) -> Image.Image:
    img = new_img(w, h)
    draw = ImageDraw.Draw(img)
    # Footprint diamond at bottom, two walls, roof. Original set piece, not a photo crop.
    foot_y = h - 18
    cx = w // 2
    # left wall
    draw.polygon([(cx - 54, foot_y), (cx, foot_y + 16), (cx, foot_y - 52), (cx - 54, foot_y - 68)], fill=wall)
    # right wall
    draw.polygon([(cx, foot_y + 16), (cx + 54, foot_y), (cx + 54, foot_y - 68), (cx, foot_y - 52)], fill=wall2)
    # roof
    draw.polygon([(cx - 58, foot_y - 68), (cx, foot_y - 96), (cx + 58, foot_y - 68), (cx, foot_y - 52)], fill=roof)
    # windows
    for wx, wy in ((cx - 36, foot_y - 40), (cx - 22, foot_y - 34), (cx + 16, foot_y - 36), (cx + 32, foot_y - 42)):
        draw.rectangle([wx, wy, wx + 8, wy + 12], fill=LANTERN if (wx + wy) % 2 == 0 else (40, 32, 28, 255))
        draw.rectangle([wx, wy, wx + 8, wy + 12], outline=INK)
    if door:
        draw.polygon([(cx - 8, foot_y + 8), (cx + 6, foot_y + 12), (cx + 6, foot_y - 10), (cx - 8, foot_y - 14)], fill=WINE_D)
    return img


def make_buildings() -> None:
    cathedral = new_img(320, 280)
    draw = ImageDraw.Draw(cathedral)
    # Original isometric cathedral set piece: two walls, roof, spire, door, lit windows.
    draw.polygon([(36, 250), (160, 268), (160, 118), (36, 96)], fill=STONE)
    draw.polygon([(160, 268), (284, 250), (284, 96), (160, 118)], fill=STONE_D)
    draw.polygon([(24, 104), (160, 48), (296, 104), (160, 128)], fill=(46, 34, 40, 255))
    draw.polygon([(132, 52), (160, 8), (188, 52), (160, 40)], fill=STONE_L)
    draw.rectangle([154, 2, 166, 18], fill=TIARA)
    draw.ellipse([132, 132, 188, 188], outline=GOLD, width=3)
    draw.polygon([(142, 214), (178, 222), (178, 262), (142, 254)], fill=WINE_D)
    for box in ((64, 140, 84, 172), (96, 148, 116, 180), (204, 146, 224, 178), (236, 138, 256, 170)):
        draw.rectangle(box, fill=LANTERN)
        draw.rectangle(box, outline=INK)
    cathedral.save(os.path.join(BLD, "cathedral.png"))

    iso_building(160, 150, STONE, STONE_D, (52, 36, 40, 255)).save(os.path.join(BLD, "house_a.png"))
    iso_building(160, 150, (70, 62, 66, 255), STONE, (40, 28, 32, 255)).save(os.path.join(BLD, "house_b.png"))
    iso_building(140, 130, (58, 50, 54, 255), STONE_D, WINE_D).save(os.path.join(BLD, "post.png"))

    grave = new_img(48, 64)
    d = ImageDraw.Draw(grave)
    d.rectangle([18, 20, 30, 56], fill=STONE_L)
    d.rectangle([12, 16, 36, 24], fill=STONE)
    d.rectangle([22, 8, 26, 18], fill=STONE_L)
    grave.save(os.path.join(BLD, "grave.png"))

    lamp = new_img(32, 80)
    d = ImageDraw.Draw(lamp)
    d.rectangle([14, 24, 18, 74], fill=TIARA_D)
    d.rectangle([8, 10, 24, 26], fill=LANTERN)
    d.rectangle([8, 10, 24, 26], outline=INK)
    lamp.save(os.path.join(BLD, "lamp.png"))

    coffin = new_img(64, 40)
    d = ImageDraw.Draw(coffin)
    d.polygon([(8, 20), (20, 8), (52, 10), (58, 22), (48, 32), (16, 30)], fill=(48, 32, 28, 255))
    d.line([(20, 8), (48, 32)], fill=GOLD)
    coffin.save(os.path.join(BLD, "coffin.png"))

    banner = new_img(32, 72)
    d = ImageDraw.Draw(banner)
    d.rectangle([14, 4, 18, 70], fill=TIARA_D)
    d.polygon([(18, 8), (30, 14), (18, 28)], fill=WINE)
    banner.save(os.path.join(BLD, "banner.png"))

    seal = new_img(48, 48)
    d = ImageDraw.Draw(seal)
    d.ellipse([6, 6, 42, 42], outline=TIARA, width=2)
    d.line([(12, 12), (36, 36)], fill=WINE_L, width=2)
    d.line([(36, 12), (12, 36)], fill=WINE_L, width=2)
    seal.save(os.path.join(BLD, "broken_seal.png"))


def make_vfx() -> None:
    gem = new_img(16, 16)
    diamond(gem, 8, 8, 6, 6, (180, 48, 72, 255), WINE_D)
    gem.save(os.path.join(VFX, "gem.png"))

    pool = new_img(48, 24)
    ellipse(pool, 24, 12, 20, 8, BLOOD)
    ellipse(pool, 24, 12, 12, 5, BLOOD_L)
    pool.save(os.path.join(VFX, "blood_pool.png"))

    spray = new_img(32, 32)
    for i, (x, y) in enumerate(((8, 16), (14, 10), (20, 18), (12, 22), (24, 12), (18, 8))):
        ellipse(spray, x, y, 3, 3, BLOOD_L if i % 2 == 0 else BLOOD)
    spray.save(os.path.join(VFX, "blood_spray.png"))

    arc = new_img(64, 64)
    d = ImageDraw.Draw(arc)
    d.arc([4, 8, 60, 56], 200, 340, fill=LACE, width=3)
    d.arc([10, 14, 54, 50], 210, 330, fill=WINE_L, width=2)
    arc.save(os.path.join(VFX, "parasol_arc.png"))

    bite = new_img(32, 32)
    d = ImageDraw.Draw(bite)
    d.polygon([(8, 20), (16, 6), (24, 20)], outline=WHITE)
    d.point((12, 16), fill=WHITE)
    d.point((20, 16), fill=WHITE)
    bite.save(os.path.join(VFX, "bite.png"))


def make_ui() -> None:
    bar = new_img(8, 8)
    rect(bar, 0, 0, 8, 8, WHITE)
    bar.save(os.path.join(UI, "pixel.png"))


def main() -> None:
    ensure_dirs()
    make_queen()
    make_enemies()
    make_tiles()
    make_buildings()
    make_vfx()
    make_ui()
    print("generated placeholder art")


if __name__ == "__main__":
    main()
