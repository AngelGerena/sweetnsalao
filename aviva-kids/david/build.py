# Builds the self-contained player page: kits, style and both narration tracks inlined.
# usage: python3 build.py <vo_en.mp3> <vo_es.mp3> <out.html>
import base64, sys, os
here = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(os.path.join(here, p), encoding='utf-8').read()
s = rd('player.src.html')
s = s.replace('/*STAGE*/', rd('lib/stage.js')).replace('/*SOUND*/', rd('lib/sound.js')).replace('/*STYLE*/', rd('david-style.js'))
s = s.replace('/*VO_EN*/', base64.b64encode(open(sys.argv[1], 'rb').read()).decode()).replace('/*VO_ES*/', base64.b64encode(open(sys.argv[2], 'rb').read()).decode())
s = s.replace('/*LOGO*/', base64.b64encode(open(os.path.join(here, '../brand/aviva-kids-logo-cut.webp'), 'rb').read()).decode())
open(sys.argv[3], 'w', encoding='utf-8').write(s)
print(sys.argv[3], len(s))
