"""Approved metadata-only private-origin verification. Credential stays in memory."""
from pathlib import Path
import subprocess,json,urllib.request,datetime
r=Path(__file__).resolve().parents[2];q=Path(__file__).resolve().parent
def g(*a):return subprocess.check_output(['git',*a],cwd=r,text=True).strip()
origin=g('remote','get-url','origin')
assert origin=='https://farhamzah@github.com/farhamzah/pharmvr-flutter.git'
assert g('branch','--show-current')=='codex/phvr-next-005b-unified-copy'
filled=subprocess.run(['git','credential','fill'],input='protocol=https\nhost=github.com\nusername=farhamzah\n\n',text=True,capture_output=True,cwd=r,check=True)
values=dict(line.split('=',1) for line in filled.stdout.splitlines() if '=' in line)
try:
 req=urllib.request.Request('https://api.github.com/repos/farhamzah/pharmvr-flutter',headers={'Authorization':'Bearer '+values['password'],'Accept':'application/vnd.github+json','User-Agent':'PHVR-NEXT-005B-metadata-only'})
 with urllib.request.urlopen(req,timeout=30) as response:data=json.load(response)
 assert data['private'] is True and data['full_name']=='farhamzah/pharmvr-flutter' and data['id']==1199630005
 result={k:data[k] for k in ['id','full_name','private','visibility','default_branch']}
 result.update(origin=origin,verified_utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),method='authenticated GitHub REST via authorized existing Git helper; no credential persisted')
 (q/'private-origin.json').write_text(json.dumps(result,indent=2)+'\n');print('Verified PRIVATE destination',result['full_name'],result['id'])
except Exception as exc:raise SystemExit('PRIVATE_ORIGIN_BLOCKED: '+type(exc).__name__) from None
finally:values.clear();filled=None
