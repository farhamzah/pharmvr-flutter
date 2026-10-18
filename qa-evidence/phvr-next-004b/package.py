"""Build task-only portable review package; no app source archive/builds/caches."""
from pathlib import Path
import json,hashlib,struct,zipfile,re,html,subprocess
q=Path(__file__).resolve().parent;r=q.parents[1]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
v=json.loads((q/'validation.json').read_text());shots=[]
for phase in ['before-complete','after','ordinary']:
 receipt=json.loads((q/'evidence'/phase/'receipt.json').read_text())
 assert not receipt['errors'] and all(x['pass'] for x in receipt['checks'])
 for x in receipt['shots']:
  p=q/'evidence'/phase/(x['name']+'-'+str(x['width'])+'.png')
  w,h=struct.unpack('>II',p.read_bytes()[16:24])
  shots.append({'path':p.relative_to(q).as_posix(),'sha256':sha(p),'width':w,'height':h,'mode':'SYNTHETIC' if receipt['synthetic'] else 'ordinary unauthenticated protected-route login','loaded_js_sha256':x['bundleSha256'],'source':'3c945cd3451c2035be6b392df7d47091365f8693 historical build, fresh capture' if phase=='before-complete' else 'f7e417105cc8c77455a752210c060b5fcd601d59'})
for p in sorted((q/'android').glob('*.png')):
 w,h=struct.unpack('>II',p.read_bytes()[16:24]);shots.append({'path':p.relative_to(q).as_posix(),'sha256':sha(p),'width':w,'height':h,'mode':('BLOCKER: emulator System UI ANR; synthetic app behind dialog' if p.name.startswith('BLOCKER') else 'SYNTHETIC native API35 ADB screencap'),'apk_sha256':v['artifacts']['android-fixture']['sha256'],'source':'f7e417105cc8c77455a752210c060b5fcd601d59'})
# Failed capture attempts are retained and separately labelled, never counted as accepted checks.
known={x['path'] for x in shots}
for p in sorted((q/'evidence').rglob('*.png')):
 if p.relative_to(q).as_posix() in known:continue
 w,h=struct.unpack('>II',p.read_bytes()[16:24]);shots.append({'path':p.relative_to(q).as_posix(),'sha256':sha(p),'width':w,'height':h,'mode':'FAILED harness attempt; historical baseline SYNTHETIC fixture; not acceptance','source':'3c945cd3451c2035be6b392df7d47091365f8693 historical build'})
(q/'screenshots.json').write_text(json.dumps(shots,indent=2)+'\n')
sections=[]
for name in ['SYNTHETIC-home-1440','SYNTHETIC-journey200-320','SYNTHETIC-compact-focus-1440','SYNTHETIC-post-intro-390']:
 sections.append('<h2>'+name+'</h2><div class="pair">'+''.join('<figure><figcaption>'+label+' — SYNTHETIC</figcaption><a href="evidence/'+phase+'/'+name+'.png"><img src="evidence/'+phase+'/'+name+'.png"></a></figure>' for phase,label in [('before-complete','Before (historical source / fresh capture)'),('after','After (unified candidate)')])+'</div>')
sections.append('<h2>Additional native/browser evidence</h2><div class="pair">'+''.join('<figure><figcaption>'+html.escape(x['mode']+' | '+x['path'])+'</figcaption><a href="'+x['path']+'"><img src="'+x['path']+'"></a></figure>' for x in shots if x['path'].startswith('android/') or 'result' in x['path'] or 'ordinary/' in x['path'])+'</div>')
(q/'VISUAL-INDEX.html').write_text('<!doctype html><meta charset="utf-8"><title>PHVR NEXT004B offline evidence</title><style>body{font:16px system-ui;margin:24px;background:#f5f7f7;color:#123642}.pair{display:flex;flex-wrap:wrap;gap:20px}figure{margin:0 0 24px;max-width:46%}img{max-width:100%;max-height:900px;object-fit:contain;border:1px solid #abc}figcaption{padding:10px;overflow-wrap:anywhere}</style><h1>PHVR-NEXT-004B — offline review</h1><p>Derived comparison layout; original PNG files are unmodified. Synthetic fixtures are not real learner acceptance. Click any image for its original dimensions. No live backend/VR or release acceptance.</p>'+''.join(sections),encoding='utf-8')
(q/'README.md').write_text('# PM review package\n\nStart with REPORT.md and VISUAL-INDEX.html. screenshots.json lists original image dimensions, hashes and source identity. Browser failure folders and logs are historical failed capture attempts; only before-complete/after/ordinary receipts count as accepted browser checks. Native captures use the synthetic offline app entrypoint, not authenticated production operation.\n\nSee validation.json, receipts.json, targeted-receipt.json and security-scan.json for measured gates. source.patch contains only the eight reviewed incoming paths. No full application source, APK, Web bundles, credentials, browser profile or SDK/cache is included. Backup identity is supplied in DELIVERY.json after commit/push.\n')
# Every HTML reference must exist locally and stay under the package root.
for url in re.findall(r'(?:src|href)="([^"]+)"',(q/'VISUAL-INDEX.html').read_text()):
 assert (q/url).is_file() and (q/url).resolve().is_relative_to(q.resolve())
print('Screenshot manifest:',len(shots),'original PNGs; all comparison references exist')
