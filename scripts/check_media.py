#!/usr/bin/env python3
"""Check references, embedded scripts, shared settings bindings and audio format."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote
import json, re, subprocess, tempfile, wave, array, xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parent.parent
errors=[];scripts=0;pages=0
settings=json.loads((ROOT/'assets/church-settings.js').read_text().split('window.KICC_DEFAULTS = ',1)[1].strip().rstrip(';'))
bindings=set(settings)|{'doors','serviceTime','eventDate','eventTime','eventShortDate','fullVenue','postcode','facebookDisplayUrl'}
for path in ROOT.rglob('*.html'):
    if '.git' in path.parts or 'bible-overlay' in path.parts: continue
    pages+=1
    class Check(HTMLParser):
        def __init__(self):super().__init__();self.ids=set()
        def handle_starttag(self,tag,attributes):
            attributes=dict(attributes)
            if 'id' in attributes:
                value=attributes['id']
                if value in self.ids: errors.append(f'{path.relative_to(ROOT)}: duplicate id {value}')
                self.ids.add(value)
            if 'data-church' in attributes and attributes['data-church'] not in bindings:errors.append(f'{path.name}: unknown binding')
            for key in ['src','href']:
                value=attributes.get(key,'')
                if value and not re.match(r'^(https?:|#|mailto:|data:)',value):
                    destination=path.parent/unquote(value.split('?')[0].split('#')[0])
                    if not destination.exists():errors.append(f'{path.relative_to(ROOT)}: missing {value}')
    text=path.read_text();Check().feed(text)
    title=re.search(r'<title>(.*?)</title>',text,re.S)
    if title and '<span' in title[1]:errors.append(f'{path.name}: markup inside title')
    for attrs,script in re.findall(r'<script([^>]*)>(.*?)</script>',text,re.S):
        if 'application/json' in attrs or not script.strip():continue
        with tempfile.NamedTemporaryFile(suffix='.js',mode='w') as f:
            f.write(script);f.flush();result=subprocess.run(['node','--check',f.name],capture_output=True,text=True)
            if result.returncode:errors.append(f'{path.relative_to(ROOT)}: {result.stderr}')
        scripts+=1
for path in (ROOT/'assets').glob('*.js'):
    result=subprocess.run(['node','--check',str(path)],capture_output=True,text=True)
    if result.returncode:errors.append(result.stderr)
for path in ROOT.rglob('*.css'):
    if 'bible-overlay' in path.parts:continue
    text=path.read_text()
    for value in re.findall(r'url\([\'"]?([^\)\'\"]+)',text):
        if not value.startswith(('http','data:')) and not (path.parent/value).exists():errors.append(f'{path.name}: missing {value}')
for path in (ROOT/'assets').glob('*.svg'):ET.parse(path)
with wave.open(str(ROOT/'assets/audio/christmas-peace-original.wav')) as audio:
    duration=audio.getnframes()/audio.getframerate()
    samples=array.array('h',audio.readframes(audio.getnframes()))
    if duration!=288 or max(abs(sample) for sample in samples)>=32767:errors.append('Audio duration/clipping failure')
    print(f'Audio: {duration:.0f}s; peak {max(abs(s) for s in samples)}/32767; loop seam delta {abs(samples[0]-samples[-1])}')
print(f'Checked {pages} HTML files, {scripts} inline scripts, shared JS, CSS asset references and SVG files.')
if errors:
    print('\n'.join(errors));raise SystemExit(1)
print('All checks passed.')
