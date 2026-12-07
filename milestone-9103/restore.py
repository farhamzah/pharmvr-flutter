from pathlib import Path
from zipfile import ZipFile
import hashlib,json,sys
root=Path(__file__).resolve().parent
m=json.loads((root/'INDEX.json').read_text(encoding='utf-8'))
out=Path(sys.argv[1]) if len(sys.argv)>1 else root/m['name']
if out.exists(): raise SystemExit('Destination already exists')
h=hashlib.sha256();total=0
with out.open('xb') as w:
 for part in m['parts']:
  p=root/'objects'/part['sha256']
  data=p.read_bytes()
  if len(data)!=part['bytes'] or hashlib.sha256(data).hexdigest()!=part['sha256']: raise SystemExit('Part mismatch')
  w.write(data);h.update(data);total+=len(data)
if total!=m['bytes'] or h.hexdigest()!=m['sha256']: raise SystemExit('Archive mismatch')
with ZipFile(out) as z:
 if z.testzip(): raise SystemExit('ZIP CRC failed')
print(json.dumps({'status':'RESTORED','file':str(out),'bytes':total,'sha256':h.hexdigest()}))
