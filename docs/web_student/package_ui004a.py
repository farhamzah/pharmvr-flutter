"""Package portable review evidence. Does not include any runtime build or credentials."""
from pathlib import Path
import hashlib
import html
import json
import zipfile

root = Path(__file__).resolve().parents[2]
docs = root/'docs/web_student'
out = root.parents[1]/'.artifacts/PHVR-UI-004A'
out.mkdir(parents=True, exist_ok=True)
current = docs/'evidence/ui-004a/browser'
gallery = ['<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>PHVR-UI-004A Owner Review</title>',
           '<style>body{font:16px system-ui;color:#12333e;background:#f4f6f3;margin:24px}a{color:#006a70}img{max-width:100%;height:auto;border:1px solid #d3deda}.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}figure{margin:0}section{margin:36px 0}summary{cursor:pointer;padding:12px}h1,h2{line-height:1.3}@media(max-width:700px){.pair{grid-template-columns:1fr}}</style>',
           '<h1>PharmVR Premium Student Web · UI-004A</h1><p>STOP FOR PM / OWNER VISUAL REVIEW</p>',
           '<p><strong>Current screenshots: deterministic local fixtures in actual Chrome, not new Laravel acceptance.</strong> BE-001 hold remains active. No BE-006 access. Historical screenshots are labeled separately.</p><ul>']
for p in sorted(docs.glob('PHVR-UI-004A_*.md')):
    gallery.append(f'<li><a href="docs/web_student/{p.name}">{p.stem}</a></li>')
gallery.append('</ul><p><a href="DELIVERY.json">Source SHA / private backup receipt</a></p><h2>UI-004 → UI-004A comparisons</h2>')
comparisons = [
    ('Dashboard desktop (historical Laravel data differs from current fixture)', 'browser/after-dashboard-1440.png', 'dashboard-1440.png'),
    ('Journey tablet (historical Laravel data differs from current fixture)', 'browser/after-journey-768.png', 'journey-768.png'),
    ('Saved result desktop (deterministic fixture in both versions)', 'fixture-browser/fixture-saved-result-1440.png', 'result-1440.png'),
    ('Saved result mobile (deterministic fixture in both versions)', 'fixture-browser/fixture-saved-result-390.png', 'result-390.png'),
]
for title, old, new in comparisons:
    a=docs/'evidence/ui-004'/old;b=current/new
    assert a.exists() and b.exists(),title
    gallery.append(f'<section><h3>{html.escape(title)}</h3><div class="pair"><figure><figcaption>UI-004 preserved screenshot</figcaption><img loading="lazy" src="docs/web_student/evidence/ui-004/{old}"></figure><figure><figcaption>UI-004A local fixture</figcaption><img loading="lazy" src="docs/web_student/evidence/ui-004a/browser/{new}"></figure></div></section>')
gallery.append('<h2>Current screenshots — all sizes and states</h2>')
for p in sorted(current.glob('*.png')):
    gallery.append(f'<details><summary>{html.escape(p.stem)}</summary><img loading="lazy" src="docs/web_student/evidence/ui-004a/browser/{p.name}"></details>')
gallery.append('<p>320 px / 200% uses Flutter text scaling, not a claim of browser zoom or native screen-reader testing. Screenshots are unmodified captures.</p></html>')
index='\n'.join(gallery)
archive=out/'PHVR-UI-004A_OWNER-REVIEW.zip'
manifest={}
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
    def put(name,data):
        z.writestr(name,data);manifest[name]=hashlib.sha256(data).hexdigest()
    put('index.html',index.encode('utf-8'))
    for p in sorted(docs.rglob('*')):
        if not p.is_file():continue
        relevant=(p.name.startswith(('PHVR-UI-004A_', 'PHVR-UI-004_')) or 'evidence/ui-004a/' in p.as_posix()
                  or 'evidence/ui-004/' in p.as_posix() or p.name in ['qa_ui004a_browser.mjs','audit_ui004a.py','package_ui004a.py'])
        if relevant:put(p.relative_to(root).as_posix(),p.read_bytes())
    source=json.loads((docs/'evidence/ui-004a/final-source-manifest.json').read_text(encoding='utf-8'))
    for name in source:put('source/'+name,(root/name).read_bytes())
    receipt=out/'DELIVERY.json'
    assert receipt.exists(), 'Create verified delivery receipt after push before packaging'
    put('DELIVERY.json',receipt.read_bytes())
    put('SHA256-MANIFEST.json',json.dumps(manifest,indent=2).encode('utf-8'))
digest=hashlib.sha256(archive.read_bytes()).hexdigest()
(out/'PHVR-UI-004A_OWNER-REVIEW.sha256').write_text(digest+'  '+archive.name+'\n',encoding='utf-8')
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    for name,value in manifest.items():assert hashlib.sha256(z.read(name)).hexdigest()==value
print(json.dumps({'archive':str(archive),'sha256':digest,'entries':len(manifest)+1,'current_screenshots':len(list(current.glob('*.png')))},indent=2))
