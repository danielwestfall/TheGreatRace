# The eight dance poses of each animal, from the embroidered sheets to the smooth look of the site: python3 tools/build-dances.py <folder with <id>.webp sheets>
# Poses: 0 arms out, 1 left leg, 2 arms up, 3 right leg, 4 crouch, 5 hop, 6 kick right, 7 kick left. Used by the Lion dance (js/minigames.js).
import sys, os, numpy as np, cv2
from PIL import Image
S = sys.argv[1]; O = 'assets/dances'; os.makedirs(O, exist_ok=True)
for a in 'rat ox tiger rabbit dragon snake horse goat sheep ram monkey rooster dog pig'.split():
    im = np.array(Image.open(f'{S}/{a}.webp').convert('RGBA')); al = im[:, :, 3]; rgb = im[:, :, :3].copy()
    q = cv2.medianBlur(rgb, 5)
    for _ in range(3): q = cv2.bilateralFilter(q, 9, 34, 5)
    h = 220; w = round(im.shape[1] / 8 * h / im.shape[0]); out = Image.new('RGBA', (w * 8, h)); cw = im.shape[1] // 8
    x = np.dstack([q, al]).astype(np.float32); x[:, :, :3] *= x[:, :, 3:] / 255
    for i in range(8):
        c = cv2.resize(x[:, i * cw:(i + 1) * cw], (w, h), interpolation=cv2.INTER_AREA); A = c[:, :, 3:]; c[:, :, :3] = np.where(A > 0, c[:, :, :3] * 255 / np.maximum(A, 1), 0)
        out.paste(Image.fromarray(c.clip(0, 255).astype(np.uint8)), (i * w, 0))
    out.save(f'{O}/{a}.webp', quality=84, method=6)
