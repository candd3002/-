# Inserts scripts/gold-layer.src.js (with the icon set from scripts/gold-icons.js) into pages-site/radar.js,
# just before the app's boot lines. Run again after editing the source: the old block is replaced.
import re, os
R = os.path.join(os.path.dirname(__file__), '..')
src = open(os.path.join(R, 'scripts/gold-layer.src.js'), encoding='utf-8').read()
gi = open(os.path.join(R, 'scripts/gold-icons.js'), encoding='utf-8').read().strip()
gi = gi[gi.index('=')+1:].rstrip(';')
block = src.replace('__GI__', gi).strip() + '\n'
f = os.path.join(R, 'pages-site/radar.js'); s = open(f, encoding='utf-8').read()
s = re.sub(r'/\* ===== GOLD v3 LAYER.*?/\* ===== END GOLD v3 LAYER ===== \*/\n', '', s, flags=re.S)
anchor = "// files served elsewhere (for example GitHub Pages) stop here."
assert s.count(anchor) == 1
s = s.replace(anchor, block + anchor)
open(f, 'w', encoding='utf-8').write(s)
print('ok', len(block))
