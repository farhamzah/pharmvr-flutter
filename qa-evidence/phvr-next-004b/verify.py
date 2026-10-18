from pathlib import Path
import json,hashlib,subprocess,zipfile,struct,re,collections
r=Path(__file__).resolve().parents[2];q=Path(__file__).resolve().parent
base='32d045709c1405c101584bba89f14f9d9c771916';head='f7e417105cc8c77455a752210c060b5fcd601d59'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def g(*args,cwd=r):return subprocess.check_output(['git',*args],cwd=cwd,text=True).strip()
def save(name,value):(q/name).write_text(json.dumps(value,indent=2)+'\n')
def classes(b):
 u=lambda p:struct.unpack_from('<I',b,p)[0]
 strings,types,count,offset=u(60),u(68),u(96),u(100);out=[]
 for i in range(count):
  p=u(strings+u(types+u(offset+i*32)*4)*4)
  while b[p]&128:p+=1
  p+=1;out.append(b[p:b.index(b'\0',p)].decode('utf-8',errors='replace'))
 return out
def diagnostics(path):
 out=[]
 for line in path.read_text(encoding='utf-8').splitlines():
  m=re.match(r'^\s*(info|warning|error) - (.+) - (.+?):(\d+):(\d+) - (\S+)\s*$',line)
  if m:out.append((m[1],m[3].replace('\\','/'),m[6],m[2].rstrip('.')))
 return collections.Counter(out)
s=json.loads((q/'source.json').read_text());b=diagnostics(r/'qa-evidence/phvr-next-001b/logs/analyzer.log');a=diagnostics(q/'analyzer.log')
v={'source':g('show','-s','--format=%H %T %P',head),'lock_sha256':sha(r/'pubspec.lock'),'analyzer':{'baseline':sum(b.values()),'current':sum(a.values()),'added':list((a-b).elements()),'removed':list((b-a).elements()),'severity':dict(collections.Counter(x[0] for x in a.elements()))}}
allowed=set(s['b_paths']+s['c_paths']);changed=set(g('diff','--name-only',base,head).splitlines());assert changed==allowed
for ref,paths in [(s['b'].split()[0],s['b_paths']),(s['c'].split()[0],s['c_paths'])]:
 for p in paths:assert g('rev-parse',head+':'+p)==g('rev-parse',ref+':'+p)
v['exact_input_union']=True;v['parents']=g('show','-s','--format=%P',head).split();v['accepted_preserved']={name:{'head_equal':g('rev-parse','HEAD',cwd=r.parent/name)==entry['head'],'status_equal':g('status','--porcelain',cwd=r.parent/name)==entry['status']} for name,entry in s['accepted'].items()};v['canonical_status_equal']=g('status','--porcelain',cwd=r.parents[1])==s['canonical_status']
logos={p:sha(r/p) for p in ['assets/images/Pharmvrlogo.png','assets/images/Pharmvrlogo2.png']};v['logos']=logos
markers=[b'QA OFFLINE',b'Offline fixture forbids mutations',b'qa-learner@example.invalid',b'SYNTHETIC QA PREVIEW',b'QA_ONLY_NO_NETWORK']
boot=json.loads((q/'bootstrap.json').read_text());manifests={};v['artifacts']={}
for mode in ['ordinary','fixture']:
 p=r/f'build/next004b-artifacts/android-{mode}.apk'
 with zipfile.ZipFile(p) as z:
  cls={c for n in z.namelist() if n.endswith('.dex') for c in classes(z.read(n))};kernel=z.read('assets/flutter_assets/kernel_blob.bin')
  v['artifacts']['android-'+mode]={'sha256':sha(p),'bytes':p.stat().st_size,'class_count':len(cls),'registrant':'Lio/flutter/plugins/GeneratedPluginRegistrant;' in cls,'native_plugins':{name:'L'+nameclass.replace('.','/')+';' in cls for name,nameclass in boot['native_classes'].items()},'fixture_markers':[m.decode() for m in markers if m in kernel],'logos':{name:hashlib.sha256(z.read('assets/flutter_assets/'+name)).hexdigest()==digest for name,digest in logos.items()}}
  manifests['android-'+mode]=[{'path':n,'sha256':hashlib.sha256(z.read(n)).hexdigest(),'bytes':z.getinfo(n).file_size} for n in sorted(z.namelist()) if not n.endswith('/')]
for mode,directory in [('ordinary',r/'build/next003b-web'),('fixture',r/'build/next004b-fixture')]:
 files=[{'path':p.relative_to(directory).as_posix(),'sha256':sha(p),'bytes':p.stat().st_size} for p in sorted(directory.rglob('*')) if p.is_file()];manifests['web-'+mode]=files;js=(directory/'main.dart.js').read_bytes()
 v['artifacts']['web-'+mode]={'main_js_sha256':sha(directory/'main.dart.js'),'manifest_sha256':hashlib.sha256(json.dumps(files,sort_keys=True).encode()).hexdigest(),'file_count':len(files),'fixture_markers':[m.decode() for m in markers if m in js],'logos':{name:sha(directory/'assets'/name)==digest for name,digest in logos.items()},'bootstrap_sha256':sha(directory/'flutter_bootstrap.js'),'service_worker_versions':re.findall(r'serviceWorkerVersion\s*:\s*["\x27]?([0-9]+)',(directory/'flutter_bootstrap.js').read_text()),'last_build_id_sha256':sha(directory/'.last_build_id')}
assert not v['artifacts']['android-ordinary']['fixture_markers'] and not v['artifacts']['web-ordinary']['fixture_markers']
assert v['artifacts']['android-fixture']['fixture_markers'] and v['artifacts']['web-fixture']['fixture_markers']
assert all(v['artifacts']['android-ordinary']['native_plugins'].values()) and v['artifacts']['android-ordinary']['registrant']
assert all(all(x['logos'].values()) for x in v['artifacts'].values())
assert sum(a.values())==390 and not v['analyzer']['added']
v['offline_test_summary']=[x for x in (q/'offline-tests.log').read_text(encoding='utf-8').splitlines() if 'All tests passed' in x]
v['classification']='machine-local existing cache; full byte determinism, clean-cache, independent machine, physical Android/Quest/screen-reader NOT TESTED'
save('artifact-manifests.json',manifests);save('validation.json',v)
print(json.dumps({'analyzer':v['analyzer'],'artifacts':v['artifacts'],'source':v['source']},indent=2))
