#!/usr/bin/env python3
"""Cuts one long narration recording ("take") into the files the game plays.

    python3 tools/split-narration.py 2 take-2.wav                 cut, convert and add to assets/manifest.json
    python3 tools/split-narration.py 2 take-2.wav --check         only report what it finds
    python3 tools/split-narration.py 2 take-2.wav --drop 14,37    leave out pieces 14 and 37 (false starts)
    python3 tools/split-narration.py 2 take-2.wav --lang zh-Hans  a take in another language

The lines and their order come from docs/narration_script.csv. Needs ffmpeg.
The game plays recordings only when a whole passage has them, so the manifest is updated once a take is complete.
"""
import argparse, csv, json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument('take', type=int); ap.add_argument('file'); ap.add_argument('--gap', type=float, default=1.3, help='seconds of silence that separate two lines'); ap.add_argument('--level', type=float, default=-42, help='dB below which it counts as silence')
ap.add_argument('--drop', default=''); ap.add_argument('--lang', default=''); ap.add_argument('--check', action='store_true'); a = ap.parse_args()
rows = [r for r in csv.DictReader(open(ROOT + '/docs/narration_script.csv', encoding='utf-8-sig')) if int(r['take']) == a.take]
if not rows: sys.exit('There is no take %d.' % a.take)
run = lambda *c: subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', *c], capture_output=True, text=True)
log = run('-i', a.file, '-af', 'silencedetect=noise=%gdB:d=%g' % (a.level, a.gap), '-f', 'null', '-').stderr
m = re.search(r'Duration: (\d+):(\d+):([\d.]+)', log)
if not m: sys.exit('ffmpeg could not read ' + a.file)
total = int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])
quiet = list(zip([float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', log)], [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)] + [total]))
parts, at = [], 0.0
for s, e in quiet:
    if s - at > .25: parts.append((at, s))
    at = e
if total - at > .25: parts.append((at, total))
drop = {int(x) for x in a.drop.split(',') if x}; parts = [p for i, p in enumerate(parts, 1) if i not in drop]
print('%d lines in the script, %d pieces found in %s' % (len(rows), len(parts), a.file))
secs = sum(e - s for s, e in parts); words = sum(int(r['words']) for r in rows); pace = secs / max(1, words); odd = 0
for i in range(max(len(parts), len(rows))):
    p = parts[i] if i < len(parts) else None; r = rows[i] if i < len(rows) else None
    want = int(r['words']) * pace + .3 if r else 0; got = p[1] - p[0] if p else 0
    if not p or not r or got > want * 2.2 + .6 or got < want * .4 - .2: # far from the time these words should take
        odd += 1
        if odd <= 12: print('  look at piece %d%s: %s' % (i + 1, ' (%d:%04.1f, %.1f s)' % (p[0] // 60, p[0] % 60, got) if p else ' (missing)', ('line %s "%s..."' % (r['line'], r['text'][:50])) if r else 'no line left for it'))
if len(parts) != len(rows): sys.exit('The numbers do not match, so nothing was written. Remove false starts with --drop, or try --gap 1.0 or --level -36.')
if a.check: sys.exit('Matched.' if not odd else 'The numbers match, but listen to the pieces above.')
sub = a.lang + '/' if a.lang else ''; out = ROOT + '/assets/narration/' + sub; os.makedirs(out, exist_ok=True)
for (s, e), r in zip(parts, rows):
    cut = ['-ss', '%.3f' % max(0, s - .12), '-to', '%.3f' % min(total, e + .25), '-i', a.file, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.03', '-ac', '1', '-ar', '44100']
    for ext, codec in (('.mp3', ['-c:a', 'libmp3lame', '-b:a', '64k']), ('.ogg', ['-c:a', 'libvorbis', '-q:a', '2'])):
        x = run('-y', *cut, *codec, out + r['file'] + ext)
        if x.returncode: sys.exit(x.stderr[-400:])
mf = ROOT + '/assets/manifest.json'; M = json.load(open(mf, encoding='utf8')); use = json.load(open(ROOT + '/docs/narration_map.json', encoding='utf8')); N = M.setdefault('narration', {})
mine = {r['file'] for r in rows}; added = 0
for key, file in use.items():
    if file in mine: N[sub + key] = sub + file; added += 1
json.dump(M, open(mf, 'w', encoding='utf8'), ensure_ascii=False, indent=1); open(mf, 'a').write('\n')
print('Wrote %d lines as .mp3 and .ogg in assets/narration/%s, used in %d places.' % (len(rows), sub, added))
