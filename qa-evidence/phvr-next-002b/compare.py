from pathlib import Path
import json,re,hashlib,zipfile,collections,subprocess
root=Path.cwd();q=root/'qa-evidence/phvr-next-002b'
def load(p):return json.loads(p.read_text(encoding='utf-8'))
def save(n,d):(q/n).write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def diagnostics(p):
 rows=[]
 for line in p.read_text(encoding='utf-8').splitlines():
  m=re.match(r'^\s*(info|warning|error) - (.+) - (.+?):(\d+):(\d+) - (\S+)\s*$',line)
  if m:rows.append((m[1],m[3].replace('\\','/'),m[6],m[2].rstrip('.')))
 return collections.Counter(rows)
a=diagnostics(root/'qa-evidence/phvr-next-001b/logs/analyzer.log');b=diagnostics(q/'logs/analyzer.log')
save('analyzer-comparison.json',{'baseline_source':'3c945cd3451c2035be6b392df7d47091365f8693 (product identical to 32d0457)','baseline_count':sum(a.values()),'candidate_count':sum(b.values()),'severity':dict(collections.Counter(x[0] for x in b.elements())),'added':list((b-a).elements()),'removed':list((a-b).elements()),'normalization':'severity, slash-normalized relative path, code, message without terminal period; location excluded'})
def delta(a,b):
 a={x['path']:x for x in a};b={x['path']:x for x in b}
 return {'added':sorted(b.keys()-a.keys()),'removed':sorted(a.keys()-b.keys()),'changed':[{'path':k,'before':a[k]['sha256'],'after':b[k]['sha256']} for k in sorted(a.keys()&b.keys()) if a[k]['sha256']!=b[k]['sha256']]}
web1=q/'web-1-manifest.json';web2=q/'web-2-manifest.json'
result={}
if web1.exists():
 old=next(x['files'] for x in load(root/'qa-evidence/phvr-next-001b/web-artifact-manifests.json') if x['kind']=='ordinary')
 result['web_vs_next001b']=delta(old,load(web1))
if web1.exists() and web2.exists():result['web_repeat']=delta(load(web1),load(web2))
def apk_manifest(p):
 with zipfile.ZipFile(p) as z:return [{'path':n,'sha256':hashlib.sha256(z.read(n)).hexdigest()} for n in sorted(z.namelist()) if not n.endswith('/')]
apk1=root/'.qa-local/android-1.apk';apk2=root/'.qa-local/android-2.apk'
if apk1.exists():
 save('android-1-entry-manifest.json',apk_manifest(apk1))
 old=root.parent/'phvr-next-001b-integration/.qa-local/android-ordinary.apk'
 if old.exists():result['android_incomplete_vs_next001b']=delta(apk_manifest(old),apk_manifest(apk1))
if apk1.exists() and apk2.exists():
 save('android-2-entry-manifest.json',apk_manifest(apk2))
 result['android_incomplete_repeat']={'byte_identical':sha(apk1)==sha(apk2),'entries':delta(apk_manifest(apk1),apk_manifest(apk2))}
apk3=root/'.qa-local/android-3.apk';apk4=root/'.qa-local/android-4.apk'
if apk3.exists():
 save('android-3-entry-manifest.json',apk_manifest(apk3))
 old=root.parent/'phvr-next-001b-integration/.qa-local/android-ordinary.apk'
 result['android_complete_vs_next001b']=delta(apk_manifest(old),apk_manifest(apk3))
if apk3.exists() and apk4.exists():
 save('android-4-entry-manifest.json',apk_manifest(apk4))
 result['android_complete_repeat']={'byte_identical':sha(apk3)==sha(apk4),'entries':delta(apk_manifest(apk3),apk_manifest(apk4))}
save('artifact-comparison.json',result)
before=load(q/'preservation-before.json');changed=[p for p,h in before.items() if not (root/p).exists() or sha(root/p)!=h]
save('preservation-after.json',{'tracked_input_count':len(before),'changed':changed,'logo_sha256':{p:sha(root/p) for p in before if p.endswith(('Pharmvrlogo.png','Pharmvrlogo2.png'))}})
print(json.dumps({'analyzer':load(q/'analyzer-comparison.json'),'artifacts':result,'tracked_changed':changed},indent=2))
