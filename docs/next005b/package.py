from pathlib import Path
import json,hashlib,struct,html,re
q=Path(__file__).resolve().parent;r=q.parents[1];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
v=json.loads((q/'validation.json').read_text());rows=[]
for p in sorted(q.rglob('*.png')):
 w,h=struct.unpack('>II',p.read_bytes()[16:24]);rel=p.relative_to(q).as_posix()
 if rel.startswith('before/'):
  mode='HISTORICAL BEFORE; original unauthenticated login';source='e62661222e31f219d7a216d91a24647c883f8756';artifact='e71118e9075c104aa8985461ec760e564f8a949d1efcdb815b8c455d229dc965'
 elif rel.startswith('emulator-boot'):
  mode='DISPOSABLE EMULATOR BOOT; no app installed';source='not application source';artifact='not application artifact'
 elif rel.startswith('android/'):
  mode='ORDINARY unauthenticated native API35' if p.name.startswith('ORDINARY') else 'SYNTHETIC native API35';source='aa045135a472019b2859d7706115158558a66d76';artifact=v['artifacts']['android-ordinary' if p.name.startswith('ORDINARY') else 'android-fixture']['sha256']
 else:
  receipt=json.loads((p.parent/'receipt.json').read_text());mode='SYNTHETIC offline fixture' if receipt['synthetic'] else 'ORDINARY unauthenticated; no login request'
  if receipt['errors']:mode='FAILED capture attempt: '+mode
  source='aa045135a472019b2859d7706115158558a66d76';artifact=v['artifacts']['web-fixture' if receipt['synthetic'] else 'web-ordinary']['main_js_sha256']
 rows.append({'path':rel,'width':w,'height':h,'sha256':sha(p),'source':source,'artifact_sha256':artifact,'mode':mode})
(q/'screenshots.json').write_text(json.dumps(rows,indent=2)+'\n',encoding='utf-8')
parts=['<h1>PHVR-NEXT-005B visual review</h1><p>Derived comparison layout. All original PNGs remain unmodified. Synthetic states are not authenticated backend acceptance.</p>']
for width in [390,1440]:
 parts.append('<h2>Login '+str(width)+'</h2><div class="pair">')
 for label,path in [('BEFORE historical original','before/login-before-'+str(width)+'.png'),('AFTER ordinary candidate','evidence/login/ordinary-login-'+str(width)+'.png')]:parts.append('<figure><figcaption>'+label+'</figcaption><a href="'+path+'"><img src="'+path+'"></a></figure>')
 parts.append('</div>')
parts.append('<h2>Runtime evidence</h2><div class="pair">')
for x in rows:
 if x['path'].startswith('before/') or '/ordinary-login-' in x['path']:continue
 parts.append('<figure><figcaption>'+html.escape(x['mode']+' | '+x['path'])+'</figcaption><a href="'+x['path']+'"><img src="'+x['path']+'"></a></figure>')
parts.append('</div>')
index='<!doctype html><meta charset="utf-8"><title>PharmVR NEXT005B review</title><style>body{font:16px system-ui;margin:24px;color:#123642;background:#f5f7f7}.pair{display:flex;flex-wrap:wrap;gap:20px}figure{margin:0 0 20px;max-width:46%}img{max-width:100%;max-height:900px;object-fit:contain;border:1px solid #abc}figcaption{padding:10px;overflow-wrap:anywhere}</style>'+''.join(parts)
for url in re.findall(r'(?:src|href)="([^"]+)"',index):assert (q/url).is_file(),url
(q/'VISUAL-INDEX.html').write_text(index,encoding='utf-8')
(q/'README.md').write_text('# PHVR-NEXT-005B portable review\n\nStart with PHVR-NEXT-005B_REPORT.md and VISUAL-INDEX.html. DELIVERY.json supplies final evidence checkpoint/private backup. receipts.json and validation.json identify immutable build source, exact commands and artifact hashes. Screenshots are original PNGs; screenshots.json supplies dimensions/source/hash. Before images are historical; candidate screenshots are newly captured. Synthetic states are labelled and never claim authenticated acceptance.\n\nNo SDK, build binary, complete app source, browser profile, env, credentials or learner database is included. source.patch is only the six approved source/test changes. Review-only: no release/main merge/deployment.\n',encoding='utf-8')
print(len(rows),'PNG hashes/dimensions; all visual index links exist')
