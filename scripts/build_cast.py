"""Изрязва водещите (мъж/жена) от оригиналите в comicsVisuals на прозрачен фон.

Пускане:  uv run --no-project --with opencv-python-headless --with numpy \
              python scripts/build_cast.py [изходна_папка]
Всички герои гледат надясно, към балона. Английските балони и водните знаци
не се ретушират: изрезът ги заобикаля, а при smile_woman косата под балона се
взима от същата рисунка в download.png.
"""
import sys
from pathlib import Path
import cv2
import numpy as np

SRC = Path.home() / "projects/comicsVisuals"
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent.parent / "public/visuals"
EXT = "-e-x-t-e-r-n-a-l_-i-m-a-g-e_-t-o_-i-m-a-g-e-"
HAPPENED_MAN = EXT + "3be1236f-d044-469a-9d93-1848e8143f33.png"
TWO_WOMEN = EXT + "de4b9d69-f427-4fca-a08b-d206e2e5e518.png"
HEIGHT = 1100


def load(name):
    img = cv2.imdecode(np.fromfile(SRC / name, np.uint8), cv2.IMREAD_COLOR)
    if img is None:
        raise FileNotFoundError(name)
    return img


def blonde_frames():
    """Една и съща глава с две усти: (тревожна, усмихната), в общ кадър.

    Главата идва от download.png, където няма балон върху косата; от втората
    картина се присажда само усмивката. Така кадрите съвпадат навсякъде освен
    в устата и стават готови виземи за анимация (виж LIPSYNC.md).
    """
    base, donor = load(TWO_WOMEN)[:, 1400:], load("download.png")
    sift = cv2.SIFT_create(6000)
    gray = lambda x: cv2.cvtColor(x, cv2.COLOR_BGR2GRAY)
    kd, dd = sift.detectAndCompute(gray(donor), None)
    kb, db = sift.detectAndCompute(gray(base), None)
    good = [p for p, q in cv2.BFMatcher().knnMatch(dd, db, k=2) if p.distance < .72 * q.distance]
    cv2.setRNGSeed(1)
    M, _ = cv2.estimateAffinePartial2D(
        np.float32([kd[p.queryIdx].pt for p in good]),
        np.float32([kb[p.trainIdx].pt for p in good]), ransacReprojThreshold=5)
    warped = cv2.warpAffine(donor, M, base.shape[1::-1], flags=cv2.INTER_CUBIC)
    face = lambda pts: (np.float32(pts) / .8 + (408, 146)).astype(np.int32)
    mouth = face([[366, 738], [420, 738], [470, 722], [530, 735], [620, 735], [620, 884], [545, 884], [440, 884], [366, 800]])
    mask = np.zeros(base.shape[:2], np.uint8)
    cv2.fillPoly(mask, [mouth], 255)
    a = cv2.GaussianBlur(mask, (0, 0), 2)[..., None] / 255.
    smile = (warped * (1 - a) + base * a).astype(np.uint8)
    frame = np.s_[146:1490, 418:1170]
    worried, smile = warped[frame], smile[frame].copy()
    for a, b in [((691, 905), (686, 932)), ((646, 1090), (648, 1118))]:  # контурът при шевовете
        cv2.line(smile, a, b, (0, 0, 0), 8, cv2.LINE_AA)
    return worried, smile


YELLOW, RED, DARK = (25, 190, 245), (25, 35, 208), (0, 0, 0)


def cutout(img, seeds, stray=(), ink=62):
    """Фонът = несвързаните с героя области, отделени от черния контур.

    stray: (x0, y0, x1, y1, цвят) – остатъци от фона, затворени в контура.
    """
    img = img.copy()
    white = np.zeros(img.shape[:2], bool)
    for x0, y0, x1, y1, color in stray:
        near = np.abs(img[y0:y1, x0:x1].astype(int) - color).max(2) < (70 if color != DARK else 256)
        white[y0:y1, x0:x1] |= cv2.dilate(near.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    _, lab = cv2.connectedComponents((gray > ink).astype(np.uint8), connectivity=4)
    bg = np.isin(lab, [lab[y, x] for x, y in seeds if lab[y, x]]) | white
    fg = 1 - cv2.morphologyEx(bg.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    fg[white] = 0
    _, lab, st, _ = cv2.connectedComponentsWithStats(fg, connectivity=4)
    fg = (lab == 1 + st[1:, cv2.CC_STAT_AREA].argmax()).astype(np.uint8)
    fg = cv2.erode(fg, np.ones((3, 3), np.uint8), borderValue=1)
    alpha = cv2.GaussianBlur(fg * 255, (0, 0), 1.0, borderType=cv2.BORDER_REPLICATE)
    return np.dstack([img, alpha])


def humph_man():
    """Фонът е син (G > R), сакото е лилаво (G < R): делят се по цвят, не по контур.

    Надписите HMH!/HMP!! падат с фона, а кадърът свършва над пастела.
    """
    img = load("1PDi9UaRQu-l2NV-zrA8sQ.webp")[100:662, 750:1208]
    b, g, r = cv2.split(cv2.GaussianBlur(img, (3, 3), 0).astype(int))
    fg = ((g - r < 14) | (b < 40)).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    _, lab, st, _ = cv2.connectedComponentsWithStats(fg, connectivity=4)
    fg = (lab == 1 + st[1:, cv2.CC_STAT_AREA].argmax()).astype(np.uint8)
    _, lab, st, _ = cv2.connectedComponentsWithStats(1 - fg, connectivity=4)  # дупки вътре в героя
    for k in range(1, len(st)):
        if st[k, cv2.CC_STAT_AREA] < 400:
            fg[lab == k] = 1
    alpha = cv2.GaussianBlur(fg * 255, (0, 0), .8, borderType=cv2.BORDER_REPLICATE)
    return np.dstack([img, alpha])


def cast():
    """(име, картина, точки от фона, остатъци, огледално ли е)"""
    yield "surprised_man", load(HAPPENED_MAN)[0:1536, 60:1400], \
        [(20, 20), (60, 700), (1330, 700), (1330, 1400), (1325, 400)], (), False
    yield "shades_man", load("59cHrR3JTRSwB3_YH5Fz_g.webp")[10:1000, 60:960], \
        [(20, 20), (880, 20), (880, 700), (60, 600)], \
        [(740, 80, 810, 130, RED), (742, 285, 850, 360, RED), (752, 240, 850, 290, RED), (752, 250, 850, 360, YELLOW)], False
    yield "calm_woman", load("uqxco117QJa0UPvssJsCCw.webp")[20:1000, 190:1024], \
        [(10, 10), (800, 10), (10, 600), (800, 900), (20, 960)], \
        [(0, 0, 90, 240, YELLOW), (90, 0, 170, 110, YELLOW), (545, 655, 635, 708, RED), (260, 0, 284, 50, DARK),
         (672, 636, 834, 668, DARK), (0, 820, 128, 842, DARK)], True
    worried, smile = blonde_frames()
    yield "worried_woman", worried, [(740, 600), (740, 40), (740, 330), (500, 1300)], [(706, 440, 752, 530, DARK), (0, 0, 6, 22, DARK)], False
    yield "smile_woman", smile, [(740, 600), (740, 40), (740, 330), (500, 1300), (740, 1000)], [(706, 440, 752, 530, DARK), (0, 0, 6, 22, DARK)], False


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    ready = [(name, cutout(img, seeds, stray), flip) for name, img, seeds, stray, flip in cast()]
    for name, rgba, flip in [*ready, ("humph_man", humph_man(), True)]:
        if not name.endswith("_woman") or flip:  # двете блондинки пазят общия си кадър
            xs = np.where(rgba[..., 3].max(0) > 8)[0]
            rgba = rgba[:, xs[0]:xs[-1] + 1]
        if flip:
            rgba = rgba[:, ::-1]
        k = HEIGHT / rgba.shape[0]
        rgba = cv2.resize(rgba, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
        _, buf = cv2.imencode(".webp", rgba, [cv2.IMWRITE_WEBP_QUALITY, 88])
        (OUT / f"{name}.webp").write_bytes(buf.tobytes())
        print(name, rgba.shape[1], "x", rgba.shape[0], len(buf) // 1024, "KB")
