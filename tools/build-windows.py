# The window pictures of Paper-cut windows (js/papercut.js): the animals of the decorating game's paper cuttings, set in a square with flowers, clouds and a border.
# They are drawn from assets/cuts/ into assets/windows/:  python3 tools/build-windows.py [animals]
import math, os, sys
from PIL import Image, ImageDraw, ImageChops, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC, OUT = ROOT + '/assets/cuts', ROOT + '/assets/windows'; os.makedirs(OUT, exist_ok=True); N = 1120; c = N / 2
def smooth(m, r): return m.filter(ImageFilter.GaussianBlur(r)).point(lambda v: max(0, min(255, int((v - 118) * 14))))
def flower(d, x, y, r, f, petals=5, turn=0, hole=None):
    for i in range(petals):
        t = turn + i * 2 * math.pi / petals; X, Y = x + r * .58 * math.cos(t), y + r * .58 * math.sin(t); q = r * (.42 if petals < 7 else .3); d.ellipse((X - q, Y - q, X + q, Y + q), fill=f)
    if hole is not None: d.ellipse((x - r * .2, y - r * .2, x + r * .2, y + r * .2), fill=hole)
def drop(d, x, y, L, w, t, f): # a curved sliver, the crescent cut of paper cutters
    p = []
    for i in range(13): a = i / 12; p.append((a, math.sin(a * math.pi) * w))
    for i in range(12, -1, -1): a = i / 12; p.append((a, math.sin(a * math.pi) * w * .25))
    d.polygon([(x + (a * L - L / 2) * math.cos(t) - b * math.sin(t), y + (a * L - L / 2) * math.sin(t) + b * math.cos(t)) for a, b in p], fill=f)
def thick(m): # how far each point is inside, on a small copy
    s = m.resize((140, 140), Image.BILINEAR).point(lambda v: 255 if v > 128 else 0); D = [0] * 19600; k = 0
    while s.getbbox() and k < 60:
        k += 1
        for i, v in enumerate(s.tobytes()): D[i] += v > 0
        s = s.filter(ImageFilter.MinFilter(3))
    return D
for a in sys.argv[1:] or 'rat ox tiger rabbit dragon snake horse goat sheep ram monkey rooster dog pig cat'.split():
    al = Image.open(f'{SRC}/{a}.webp').convert('RGBA').getchannel('A'); keep = Image.new('L', al.size, 0); ImageDraw.Draw(keep).ellipse((34, 34, 222, 222), fill=255)
    al = ImageChops.multiply(al, keep); al = al.crop(al.point(lambda v: 255 if v > 128 else 0).getbbox()); k = min(740 / al.width, 650 / al.height); body = smooth(al.resize((int(al.width * k), int(al.height * k)), Image.LANCZOS), 3.5)
    B = Image.new('L', (N, N), 0); B.paste(body, (int(c - body.width / 2), int(c - body.height / 2 + 4))); d = ImageDraw.Draw(B)
    # flowers and slivers cut out of the body where it is thickest
    D = thick(B); e = D[:]
    for j in range(5):
        i = max(range(19600), key=lambda i: e[i]); r = e[i]
        if r < 5: break
        x, y = (i % 140 + .5) * 8, (i // 140 + .5) * 8; R = r * 8 * (.62 if j == 0 else .5)
        for z in range(19600):
            if math.hypot(z % 140 - i % 140, z // 140 - i // 140) < r * 1.7: e[z] = 0
        if x > c + 20 and (y < c - 40 or j): continue # the heads look right: leave the faces alone
        flower(d, x, y, R, 0, 5 if j == 0 else 6, -math.pi / 2, 255)
        if j == 0 and r > 10:
            for q in range(10): t = q * math.pi / 5; drop(d, x + R * 1.27 * math.cos(t), y + R * 1.27 * math.sin(t), R * .42, R * .13, t + math.pi / 2, 0)
    M = Image.new('L', (N, N), 0); d = ImageDraw.Draw(M)
    # border: a band with coins cut out and a sawtooth edge
    w = 74; d.rectangle((14, 14, N - 14, N - 14), fill=255); d.rectangle((w, w, N - w, N - w), fill=0); T = 28; st = (N - 2 * w) / T
    for i in range(T):
        for r in range(4):
            p = [(w + i * st, w - 2), (w + (i + 1) * st, w - 2), (w + (i + .5) * st, w + 22)]; d.polygon([[(x, y), (N - y, x), (N - x, N - y), (y, N - x)][r] for x, y in p], fill=255)
    for i in range(15):
        for r in range(4):
            x, y = 44 + i * (N - 88) / 14, 44; X, Y = [(x, y), (N - y, x), (N - x, N - y), (y, N - x)][r]
            if i % 2: d.polygon([(X - 17, Y), (X, Y - 17), (X + 17, Y), (X, Y + 17)], fill=0)
            else: d.ellipse((X - 17, Y - 17, X + 17, Y + 17), fill=0); d.rectangle((X - 7, Y - 7, X + 7, Y + 7), fill=255)
    # corner flowers with leaves and curls
    for sx, sy in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
        q = lambda x, y: (c + sx * (x - c), c + sy * (y - c)); X, Y = q(168, 168); flower(d, X, Y, 82, 255, 8, 0); d.ellipse((X - 26, Y - 26, X + 26, Y + 26), fill=0); d.ellipse((X - 13, Y - 13, X + 13, Y + 13), fill=255)
        for i in range(8): t = (i + .0) * math.pi / 4; d.ellipse((X + 52 * math.cos(t) - 9, Y + 52 * math.sin(t) - 9, X + 52 * math.cos(t) + 9, Y + 52 * math.sin(t) + 9), fill=0)
        for (x, y, L, t) in ((285, 118, 130, .12), (118, 285, 130, math.pi / 2 - .12), (262, 176, 84, .5), (176, 262, 84, math.pi / 2 - .5)):
            X, Y = q(x, y); t = math.atan2(sy * math.sin(t), sx * math.cos(t)); L2 = L / 2; leaf = [(X + (u * L2) * math.cos(t) - v * math.sin(t), Y + (u * L2) * math.sin(t) + v * math.cos(t)) for u, v in [(math.cos(z * math.pi / 12), 24 * math.sin(z * math.pi / 12) * abs(math.sin(z * math.pi / 12))) for z in range(24)]]; d.polygon(leaf, fill=255); d.line([(X - L2 * .55 * math.cos(t), Y - L2 * .55 * math.sin(t)), (X + L2 * .55 * math.cos(t), Y + L2 * .55 * math.sin(t))], fill=0, width=6)
    # small flowers wherever there is room left beside the animal
    P = ImageChops.lighter(M, B); inner = Image.new('L', (N, N), 0); ImageDraw.Draw(inner).rectangle((110, 110, N - 110, N - 110), fill=255); room = thick(ImageChops.subtract(inner, P))
    for j in range(9):
        i = max(range(19600), key=lambda i: room[i]); r = min(room[i], 12)
        if r < 6: break
        x, y = (i % 140 + .5) * 8, (i // 140 + .5) * 8; flower(d, x, y, r * 8 * .66, 255, 5, j * .7, 0)
        for z in range(19600):
            h = math.hypot(z % 140 - i % 140, z // 140 - i // 140); room[z] = min(room[z], max(0, h - r * .8))
    M = smooth(ImageChops.lighter(M, B), 2).resize((640, 640), Image.LANCZOS); M = M.point(lambda v: round(v / 255 * 7) * 255 // 7); o = Image.new('RGBA', (640, 640), (200, 16, 46, 0)); o.putalpha(M); o.save(f'{OUT}/{a}.webp', lossless=True, quality=100, method=6) # eight steps of see-through: a third of the size, and no difference to the eye
