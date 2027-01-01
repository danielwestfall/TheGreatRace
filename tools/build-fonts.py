#!/usr/bin/env python3
"""Builds the site's extra fonts into assets/fonts/ and the end of css/fonts.css.

The site asks for three families: Fredoka (headings, buttons, race picture), Nunito (text) and Ma Shan Zheng (brush
characters). None of them has Thai, Korean, Tibetan and so on, so this script lends each family the missing scripts from
fonts that look alike. The borrowed letters are declared under the same family name with a unicode-range, so every page
and every canvas picks them up by itself, and a browser only downloads the scripts that are on the screen.

Chinese, Japanese, Korean and Tibetan files hold only the characters the site uses: run this again after adding text.
    pip install fonttools brotli uharfbuzz
    python3 tools/build-fonts.py [folder for the downloaded fonts]
"""
import glob, io, os, re, subprocess, sys, unicodedata, urllib.request
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = ROOT + '/assets/fonts/'
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/greatrace-fonts'; os.makedirs(SRC, exist_ok=True)
GF = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
FONTS = {
    'fredoka': 'fredoka/Fredoka%5Bwdth,wght%5D.ttf', 'atkinson': 'atkinsonhyperlegiblenext/AtkinsonHyperlegibleNext%5Bwght%5D.ttf',
    'mitr300': 'mitr/Mitr-Light.ttf', 'mitr400': 'mitr/Mitr-Regular.ttf', 'mitr500': 'mitr/Mitr-Medium.ttf', 'mitr600': 'mitr/Mitr-SemiBold.ttf',
    'jua': 'jua/Jua-Regular.ttf', 'chiron': 'chirongoroundtc/ChironGoRoundTC%5Bwght%5D.ttf', 'sc': 'notosanssc/NotoSansSC%5Bwght%5D.ttf', 'yuji': 'yujisyuku/YujiSyuku-Regular.ttf',
    'tibetan': 'notoseriftibetan/NotoSerifTibetan%5Bwght%5D.ttf', 'baloo': 'baloo2/Baloo2%5Bwght%5D.ttf', 'thambi': 'baloothambi2/BalooThambi2%5Bwght%5D.ttf'}
def src(k):
    p = SRC + '/' + k + '.ttf'
    if not os.path.exists(p): print('downloading', k); urllib.request.urlretrieve(GF + FONTS[k], p)
    return p

def read(files): return ''.join(re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m[1], 16)), open(f, encoding='utf8').read()) for f in files)
text = read(glob.glob(ROOT + '/js/*.js') + [ROOT + '/index.html', ROOT + '/tools/lucky-data.js']); langs = read(glob.glob(ROOT + '/js/lang/*.js')) # the translations' extra characters go in a file of their own, fetched only when one is on
simp = read([ROOT + '/js/lang/zh-Hans.js']) # Simplified characters in one file, the Traditional ones the other languages add in another
used = {c for c in text if ord(c) > 0x7e and not 0xD800 <= ord(c) < 0xE000}
kind = lambda c: unicodedata.name(c, '?').split()[0]
han = {ord(c) for c in used if kind(c) in ('CJK', 'HIRAGANA', 'KATAKANA', 'KATAKANA-HIRAGANA', 'IDEOGRAPHIC', 'FULLWIDTH')} | set(range(0x3041, 0x3097)) | set(range(0x30A1, 0x30FD))
hangul = {ord(c) for c in used if kind(c) == 'HANGUL'}
tib = {ord(c) for c in used if kind(c) == 'TIBETAN'} | {0x0F0B, 0x0F0D}
SCP = {0x3001, 0x3002, 0xFF0C, 0xFF01, 0xFF1A, 0xFF1B, 0xFF1F, 0xFF08, 0xFF09} # Chiron centres these, as Hong Kong and Taiwan do; Simplified Chinese and Japanese set them at the lower left
THAI = set(range(0x0E01, 0x0E3B)) | set(range(0x0E3F, 0x0E5C)); DEVA = set(range(0x0900, 0x0980)); TAMIL = set(range(0x0B80, 0x0C00))
CYR = set(range(0x0400, 0x0530)); LATIN = set(range(0x20, 0x7F)) | set(range(0xA0, 0x250)) | set(range(0x1E00, 0x1F00))
MARKS = {0x300, 0x301, 0x302, 0x303, 0x304, 0x306, 0x308, 0x309, 0x30C, 0x31B, 0x323, 0x329}; PUNCT = set(range(0x2010, 0x2028)) | set(range(0x2030, 0x203B)) | {0x2044, 0x20AB, 0x20AC, 0x2122, 0x2190, 0x2191, 0x2192, 0x2193, 0x2212, 0x2215}

def rng(cps):
    cps = sorted(cps); out = []; i = 0
    while i < len(cps):
        j = i
        while j + 1 < len(cps) and cps[j + 1] == cps[j] + 1: j += 1
        out.append('U+%X' % cps[i] + ('-%X' % cps[j] if j > i else '')); i = j + 1
    return ','.join(out)
made = []
def build(name, key, cps, axes=None, feats=['*']):
    f = TTFont(src(key)); cps = {c for c in cps if c in f.getBestCmap()}
    o = subset.Options(); o.layout_features = feats; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.notdef_outline = True; o.hinting = False; o.drop_tables += ['DSIG', 'meta']
    s = subset.Subsetter(o); s.populate(unicodes=cps | {0x20, 0x200B, 0x200C, 0x200D, 0x25CC}); s.subset(f)
    if axes: tmp = io.BytesIO(); f.flavor = None; f.save(tmp); tmp.seek(0); f = instancer.instantiateVariableFont(TTFont(tmp), axes) # after subsetting: far faster
    f.flavor = 'woff2'; f.save(OUT + name + '.woff2'); made.append(name); print('%-22s %4d letters %6.1f KB' % (name, len(cps), os.path.getsize(OUT + name + '.woff2') / 1024)); return cps

# Which Latin letters can Fredoka draw, alone or as a letter plus accents?
fr = instancer.instantiateVariableFont(TTFont(src('fredoka')), {'wdth': 100}); b = io.BytesIO(); fr.save(b); face = hb.Face(b.getvalue()); hbf = hb.Font(face)
def draws(cp):
    buf = hb.Buffer(); buf.add_str(chr(cp)); buf.guess_segment_properties(); hb.shape(hbf, buf); return all(g.codepoint for g in buf.glyph_infos)
frOwn = {c for c in LATIN | MARKS | PUNCT if unicodedata.name(chr(c), '') and draws(c)}
mitrCm = set(TTFont(src('mitr500')).getBestCmap()); lend = {c for c in LATIN | PUNCT if c in mitrCm and c not in frOwn}

decl = {} # family -> list of (weight, file, range)
def face_(family, weight, file, cps): decl.setdefault(family, []).append((weight, file, rng(cps)))
def fredoka():
    f = TTFont(io.BytesIO(b.getvalue())); o = subset.Options(); o.layout_features = ['*']; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.hinting = False; o.notdef_outline = True; o.drop_tables += ['DSIG', 'meta']
    s = subset.Subsetter(o); s.populate(unicodes=frOwn | MARKS); s.subset(f); f.flavor = 'woff2'; f.save(OUT + 'fredoka-latin-var.woff2'); made.append('fredoka-latin-var'); print('fredoka', len(frOwn), os.path.getsize(OUT + 'fredoka-latin-var.woff2') / 1024)
fredoka()
for w, m in ((300, 'light'), (400, 'regular'), (500, 'medium'), (600, 'semibold')):
    build('mitr-thai-' + m, 'mitr%d' % w, THAI)
    if w > 300: build('mitr-latin-' + m, 'mitr%d' % w, lend)
han -= SCP; hanC = build('chiron-han', 'chiron', han, {'wght': (400, 700)}, ['locl', 'ccmp']); hanL = build('chiron-han-lang', 'chiron', {ord(c) for c in set(simp) if kind(c) in ('CJK', 'IDEOGRAPHIC', 'FULLWIDTH')} - han - SCP, {'wght': (400, 700)}, ['locl', 'ccmp']); scP = build('sc-punct', 'sc', SCP, {'wght': (400, 700)}, []); tcP = build('tc-punct', 'chiron', SCP, {'wght': (400, 700)}, ['locl', 'ccmp']);
hanT = build('chiron-han-trad', 'chiron', {ord(c) for c in set(langs) if kind(c) in ('CJK', 'IDEOGRAPHIC', 'FULLWIDTH')} - han - SCP - hanL, {'wght': (400, 700)}, ['locl', 'ccmp']); cyrC = build('chiron-cyrillic', 'chiron', CYR, {'wght': (400, 700)}, ['locl', 'ccmp'])
hangC = build('jua-korean', 'jua', hangul); hangN = build('chiron-korean', 'chiron', hangul, {'wght': (400, 700)}, ['locl', 'ccmp'])
tibC = build('noto-tibetan', 'tibetan', tib, {'wght': (400, 700)}); devC = build('baloo-devanagari', 'baloo', {ord(c) for c in used if kind(c) == 'DEVANAGARI'}, {'wght': (400, 700)})
tamC = build('baloo-tamil', 'thambi', {ord(c) for c in used if kind(c) == 'TAMIL'}, {'wght': (400, 700)}) if any(kind(c) == 'TAMIL' for c in used) else set()
atkC = build('atkinson-latin-var', 'atkinson', LATIN | PUNCT, {'wght': (400, 700)})
msz = set(TTFont(SRC + '/msz.ttf').getBestCmap()) if os.path.exists(SRC + '/msz.ttf') else None
if msz is None: urllib.request.urlretrieve(GF + 'mashanzheng/MaShanZheng-Regular.ttf', SRC + '/msz.ttf'); msz = set(TTFont(SRC + '/msz.ttf').getBestCmap())
import shutil
if not os.path.exists(SRC + '/mszown.ttf'): shutil.copy(SRC + '/msz.ttf', SRC + '/mszown.ttf')
mszC = build('ma-shan-own', 'mszown', {ord(c) for c in used if ord(c) >= 0x2E80 and ord(c) in msz}, None, ['locl']) # what the English site draws with the brush, in one small file. The slices below it stay for any other character.
brush = build('yuji-extra', 'yuji', {c for c in han if c >= 0x3400 and c not in msz}, None, ['locl'])

for w, m in ((400, 'regular'), (500, 'regular'), (600, 'medium'), (700, 'semibold')):
    F = 'Fredoka'; face_(F, w, 'fredoka-latin-var', frOwn | MARKS); face_(F, w, 'mitr-latin-' + m, lend); face_(F, w, 'mitr-thai-' + m, THAI); face_(F, w, 'chiron-han', hanC); face_(F, w, 'chiron-han-lang', hanL); face_(F, w, 'chiron-han-trad', hanT); face_(F, w, 'sc-punct', scP); face_(F, w, 'chiron-cyrillic', cyrC)
    face_(F, w, 'jua-korean', hangC); face_(F, w, 'noto-tibetan', tibC); face_(F, w, 'baloo-devanagari', devC); tamC and face_(F, w, 'baloo-tamil', tamC)
for w, m in ((400, 'light'), (600, 'medium'), (700, 'medium')):
    N = 'Nunito'; face_(N, w, 'mitr-thai-' + m, THAI); face_(N, w, 'chiron-han', hanC); face_(N, w, 'chiron-han-lang', hanL); face_(N, w, 'chiron-han-trad', hanT); face_(N, w, 'sc-punct', scP); face_(N, w, 'chiron-korean', hangN); face_(N, w, 'noto-tibetan', tibC); face_(N, w, 'baloo-devanagari', devC); tamC and face_(N, w, 'baloo-tamil', tamC)
M = 'Ma Shan Zheng'; face_(M, 400, 'ma-shan-own', mszC); face_(M, 400, 'yuji-extra', brush); face_(M, 400, 'mitr-thai-medium', THAI); face_(M, 400, 'jua-korean', hangC); face_(M, 400, 'noto-tibetan', tibC); face_(M, 400, 'baloo-devanagari', devC)
for w in (400, 700): face_('TC', w, 'tc-punct', tcP)
for w in (400, 700): face_('Atkinson', w, 'atkinson-latin-var', atkC)

css = ROOT + '/css/fonts.css'; s = open(css, encoding='utf8').read(); mark = '/* === Built by tools/build-fonts.py: do not edit below === */\n'
s = s.split(mark)[0]
s = re.sub(r"@font-face \{\n  font-family: 'Fredoka';.*?\n\}\n", '', s, flags=re.S) # replaced by one variable file
s += mark + ''.join("@font-face{font-family:'%s';font-style:normal;font-display:swap;font-weight:%d;src:url(../assets/fonts/%s.woff2) format('woff2');unicode-range:%s}\n" % (fam, w, f, r) for fam, L in decl.items() for w, f, r in L)
open(css, 'w', encoding='utf8').write(s)
for f in glob.glob(OUT + 'fredoka-latin-*-normal.woff2'): os.remove(f)
left = {c for c in used | {x for x in langs if ord(x) > 0x7e} if c.isalpha() and kind(c) not in ('LATIN',) and ord(c) not in THAI | hanC | hanL | hanT | scP | cyrC | hangN | tibC | devC | tamC}
print('letters with no font:', left or 'none', '| Latin from Mitr:', ''.join(chr(c) for c in sorted(lend) if chr(c) in used))
