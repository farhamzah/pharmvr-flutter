"""Task-scoped outgoing source/evidence review; never scans credential stores."""
from pathlib import Path
import re,json,subprocess,hashlib
q=Path(__file__).resolve().parent;r=q.parents[1]
patterns={
'private-key':rb'-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----',
'github-token':rb'\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b',
'jwt':rb'\beyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\b',
'credential-url':rb'https?://[^\s/:]{2,}:[^\s/@]{4,}@',
'aws-key':rb'\bAKIA[A-Z0-9]{16}\b'}
findings=[];reviewed=[]
for p in sorted(q.rglob('*')):
 if not p.is_file() or p.name=='security-scan.json':continue
 assert p.suffix in {'.py','.mjs','.json','.log','.md','.patch','.html','.png','.txt'},p
 b=p.read_bytes();reviewed.append({'path':p.relative_to(r).as_posix(),'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b)})
 if p.suffix=='.png':continue
 for name,pat in patterns.items():
  if re.search(pat,b):findings.append({'path':p.relative_to(r).as_posix(),'category':name})
g=lambda *a:subprocess.check_output(['git',*a],cwd=r).decode().strip()
base='32d045709c1405c101584bba89f14f9d9c771916'
commits=g('rev-list',base+'..HEAD').splitlines();blobs=set()
for c in commits:
 for path in g('diff-tree','--no-commit-id','--name-only','-r','-m',c).splitlines():
  z=subprocess.run(['git','rev-parse',c+':'+path],cwd=r,capture_output=True,text=True)
  if z.returncode:continue
  h=z.stdout.strip()
  if h in blobs:continue
  blobs.add(h);b=subprocess.check_output(['git','cat-file','blob',h],cwd=r)
  for name,pat in patterns.items():
   if re.search(pat,b):findings.append({'commit':c,'path':path,'category':name})
result={'scope':'task evidence + every changed blob in outgoing commits relative to accepted base','commits':commits,'unique_outgoing_blobs':len(blobs),'reviewed_files':reviewed,'findings':findings,'scanned_patterns':list(patterns),'limitations':'Pattern scan supplemented by explicit path/patch/log/image review; not a repository-wide historical audit. No credential stores opened.'}
(q/'security-scan.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
print(len(reviewed),'files;',len(blobs),'outgoing blobs;',len(findings),'findings');assert not findings
