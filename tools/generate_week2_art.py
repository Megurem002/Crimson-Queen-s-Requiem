#!/usr/bin/env python3
"""Original week 2 placeholder art: crusader, ward sets, bolts, telegraphs."""

from __future__ import annotations

import os
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SPR = os.path.join(ROOT, "assets", "sprites")
TILES = os.path.join(ROOT, "assets", "tiles")
BLD = os.path.join(ROOT, "assets", "buildings")
VFX = os.path.join(ROOT, "assets", "vfx")

CLEAR = (0, 0, 0, 0)
INK = (18, 12, 16, 255)
STEEL = (120, 124, 132, 255)
STEEL_D = (72, 76, 86, 255)
STEEL_L = (168, 172, 180, 255)
CLOTH = (48, 42, 58, 255)
BANNER = (120, 28, 42, 255)
GOLD = (196, 154, 72, 255)
SKIN = (196, 164, 150, 255)
LANTERN = (232, 176, 72, 255)
STONE = (70, 64, 68, 255)
STONE_D = (42, 38, 44, 255)
WOOD = (78, 52, 40, 255)
SHUTTER = (36, 28, 30, 255)
WINE = (112, 24, 40, 255)
BLOOD = (140, 16, 32, 255)
TELL = (210, 64, 48, 180)
BOLT = (210, 200, 170, 255)


def new_img(w: int, h: int) -> Image.Image:
    return Image.new("RGBA", (w, h), CLEAR)


def save(img: Image.Image, folder: str, name: str) -> None:
    os.makedirs(folder, exist_ok=True)
    img.save(os.path.join(folder, name))


def crusader_frame(pose: str) -> Image.Image:
    img = new_img(192, 192)
    d = ImageDraw.Draw(img)
    # Large armored church champion, original placeholder.
    d.ellipse([70, 150, 122, 178], fill=(20, 16, 18, 90))
    d.rectangle([78, 118, 92, 158], fill=STEEL_D)
    d.rectangle([100, 118, 114, 158], fill=STEEL_D)
    d.polygon([(62, 70), (130, 70), (138, 128), (54, 128)], fill=STEEL)
    d.rectangle([70, 78, 122, 112], fill=STEEL_L)
    d.rectangle([88, 84, 104, 108], fill=BANNER)
    d.polygon([(58, 68), (96, 42), (134, 68), (96, 58)], fill=STEEL_D)  # helm
    d.rectangle([86, 54, 106, 64], fill=SKIN)
    d.rectangle([90, 56, 94, 60], fill=BANNER)
    d.rectangle([100, 56, 104, 60], fill=BANNER)
    # Banner pole
    d.rectangle([136, 28, 142, 120], fill=STEEL_D)
    d.polygon([(142, 30), (176, 44), (142, 60)], fill=BANNER)
    if pose == "idle":
        d.rectangle([40, 78, 62, 124], fill=STEEL_D)  # shield
        d.rectangle([118, 96, 150, 104], fill=STEEL_L)  # sword
    elif pose == "arc":
        d.pieslice([20, 70, 120, 160], 200, 340, outline=STEEL_L, width=6)
        d.rectangle([40, 90, 70, 120], fill=STEEL_D)
    elif pose == "charge":
        d.rectangle([28, 86, 70, 130], fill=STEEL)
        d.rectangle([120, 100, 168, 110], fill=STEEL_L)
    elif pose == "slam":
        d.rectangle([84, 40, 108, 96], fill=STEEL_L)
        d.ellipse([60, 140, 132, 176], outline=GOLD, width=3)
    elif pose == "hit":
        d.rectangle([70, 90, 122, 104], fill=BLOOD)
    elif pose == "death":
        d.polygon([(40, 140), (150, 132), (156, 160), (36, 166)], fill=STEEL_D)
    return img


def make_crusader() -> None:
    poses = ["idle", "idle", "arc", "charge", "slam", "hit", "death"]
    sheet = new_img(192 * len(poses), 192)
    for i, pose in enumerate(poses):
        sheet.paste(crusader_frame(pose), (i * 192, 0), crusader_frame(pose))
    save(sheet, SPR, "crusader.png")


def make_ward() -> None:
    cobble = new_img(64, 32)
    d = ImageDraw.Draw(cobble)
    d.polygon([(32, 1), (62, 16), (32, 31), (2, 16)], fill=(58, 50, 46, 255), outline=STONE_D)
    save(cobble, TILES, "ward_cobble.png")

    alley = new_img(64, 32)
    d = ImageDraw.Draw(alley)
    d.polygon([(32, 1), (62, 16), (32, 31), (2, 16)], fill=(40, 36, 38, 255), outline=STONE_D)
    save(alley, TILES, "ward_alley.png")

    square = new_img(64, 32)
    d = ImageDraw.Draw(square)
    d.polygon([(32, 1), (62, 16), (32, 31), (2, 16)], fill=(84, 74, 66, 255), outline=STONE_D)
    save(square, TILES, "ward_square.png")

    tenement = new_img(150, 170)
    d = ImageDraw.Draw(tenement)
    d.polygon([(18, 150), (75, 164), (132, 150), (132, 58), (75, 28), (18, 58)], fill=STONE)
    d.polygon([(18, 58), (75, 28), (132, 58), (75, 70)], fill=WOOD)
    for box in ((34, 78, 50, 98), (58, 84, 74, 104), (86, 82, 102, 102), (108, 76, 124, 96)):
        d.rectangle(box, fill=SHUTTER)
        d.rectangle(box, outline=INK)
    d.rectangle([66, 118, 86, 156], fill=WINE)
    save(tenement, BLD, "tenement.png")

    shuttered = new_img(140, 150)
    d = ImageDraw.Draw(shuttered)
    d.polygon([(16, 132), (70, 144), (124, 132), (124, 52), (70, 26), (16, 52)], fill=(62, 54, 56, 255))
    d.polygon([(16, 52), (70, 26), (124, 52), (70, 62)], fill=STONE_D)
    d.rectangle([30, 70, 52, 96], fill=SHUTTER)
    d.rectangle([88, 68, 110, 94], fill=SHUTTER)
    d.rectangle([60, 100, 80, 136], fill=WOOD)
    save(shuttered, BLD, "shuttered.png")

    ration = new_img(40, 56)
    d = ImageDraw.Draw(ration)
    d.rectangle([6, 8, 34, 40], fill=(214, 200, 170, 255), outline=INK)
    d.line([(10, 16), (30, 16)], fill=WINE)
    d.line([(10, 22), (28, 22)], fill=INK)
    d.line([(10, 28), (26, 28)], fill=INK)
    d.rectangle([18, 40, 22, 54], fill=STEEL_D)
    save(ration, BLD, "ration_board.png")

    lantern = new_img(48, 96)
    d = ImageDraw.Draw(lantern)
    d.rectangle([22, 28, 26, 90], fill=STEEL_D)
    d.rectangle([12, 8, 36, 32], fill=LANTERN, outline=INK)
    save(lantern, BLD, "ward_lantern.png")


def make_vfx() -> None:
    bolt = new_img(16, 8)
    d = ImageDraw.Draw(bolt)
    d.polygon([(0, 3), (12, 1), (15, 4), (12, 7)], fill=BOLT)
    save(bolt, VFX, "bolt.png")

    hexbolt = new_img(14, 14)
    d = ImageDraw.Draw(hexbolt)
    d.ellipse([2, 2, 12, 12], fill=BLOOD)
    d.ellipse([5, 5, 9, 9], fill=(220, 80, 90, 255))
    save(hexbolt, VFX, "hex_bolt.png")

    ring = new_img(128, 64)
    d = ImageDraw.Draw(ring)
    d.ellipse([4, 4, 124, 60], outline=TELL, width=4)
    d.ellipse([16, 12, 112, 52], outline=(240, 180, 80, 140), width=2)
    save(ring, VFX, "tell_ring.png")

    lane = new_img(160, 36)
    d = ImageDraw.Draw(lane)
    d.rectangle([2, 4, 158, 32], outline=TELL, width=3)
    d.rectangle([8, 10, 152, 26], fill=(180, 40, 36, 70))
    save(lane, VFX, "tell_lane.png")

    arc = new_img(128, 96)
    d = ImageDraw.Draw(arc)
    d.pieslice([8, 8, 120, 120], 200, 340, outline=TELL, width=4)
    save(arc, VFX, "tell_arc.png")


def main() -> None:
    make_crusader()
    make_ward()
    make_vfx()
    print("generated week 2 placeholder art")


if __name__ == "__main__":
    main()
