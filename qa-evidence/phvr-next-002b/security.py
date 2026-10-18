from pathlib import Path
import json,re,hashlib,subprocess
root=Path.cwd();q=root/'qa-evidence/phvr-next-002b'
files=[root/'PHVR-NEXT-002B_REPORT.md',*sorted(q.rglob('*'))]
patterns={'private_key':r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----','github_token':r'gh[pousr]_[A-Za-z0-9]{30,}','jwt':r'eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}','secret_key':r'sk-(?:live-|proj-)[A-Za-z0-9_-]{20,}'}
findings=[];inventory=[]
for p in files:
 if not p.is_file() or p.name=='security-preflight.json':continue
 assert p.suffix in ['.md','.json','.py','.log'],str(p)
 data=p.read_bytes();text=data.decode('utf-8')
 for kind,pattern in patterns.items():
  for m in re.finditer(pattern,text):findings.append({'path':p.relative_to(root).as_posix(),'line':text[:m.start()].count('\n')+1,'kind':kind})
 inventory.append({'path':p.relative_to(root).as_posix(),'sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data)})
tracked=[p for p in subprocess.check_output(['git','diff','--name-only','HEAD'],text=True).splitlines() if p!='PHVR-NEXT-002B_REPORT.md' and not p.startswith('qa-evidence/phvr-next-002b/')]
assert not tracked,'Unexpected tracked-source changes: '+repr(tracked)
d={'scope':'Only report/evidence outgoing from accepted remote parent 32d045709c1405c101584bba89f14f9d9c771916; no broad credentials or database scan','files':inventory,'findings':findings,'tracked_source_changes':tracked,'excluded':'Builds, SDK/cache, package descriptors, daemon logs, credentials, signing material; only public compiler/version metadata included','limitations':'Bounded high-confidence text pattern scan plus path/content review; not a release security audit'}
(q/'security-preflight.json').write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'files':len(inventory),'findings':findings,'source_changes':tracked}));raise SystemExit(bool(findings))
