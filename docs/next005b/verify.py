from pathlib import Path
import json,hashlib,subprocess,zipfile,struct,re,collections
r=Path(__file__).resolve().parents[2];q=Path(__file__).resolve().parent
base='ae5ff3f7ef155a86f83fa227481efe7fc0fee848';head='aa045135a472019b2859d7706115158558a66d76'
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
s=json.loads((q/'source.json').read_text());b=diagnostics(r/'qa-evidence/phvr-next-004b/analyzer.log');a=diagnostics(q/'analyzer.log')
v={'source':g('show','-s','--format=%H %T %P',head),'lock_sha256':sha(r/'pubspec.lock'),'analyzer':{'baseline':sum(b.values()),'current':sum(a.values()),'added':list((a-b).elements()),'removed':list((b-a).elements()),'severity':dict(collections.Counter(x[0] for x in a.elements()))}}
allowed=set(s['source_paths']);changed=set(g('diff','--name-only',base,head).splitlines());assert changed==allowed
v['exact_six_path_scope']=True
v['preserved']={path:{'head_equal':g('rev-parse','HEAD',cwd=path)==x['head'],'status_equal':g('status','--porcelain',cwd=path)==x['status']} for path,x in s['preserved'].items()}
assert all(all(x.values()) for x in v['preserved'].values())
auth='test/features/auth/auth_session_lifecycle_test.dart'
old=subprocess.check_output(['git','show',base+':'+auth],cwd=r);new=(r/auth).read_bytes().replace(b'\r\n',b'\n')
assert new.replace(b"expect(find.text('Selamat datang kembali'), findsOneWidget);",b"expect(find.text('Welcome back'), findsOneWidget);")==old
v['logout_all_other_assertions_unchanged']=True
v['protected_paths_unchanged']={p:g('rev-parse',base+':'+p)==g('rev-parse',head+':'+p) for p in ['pubspec.lock','toolchain/phvr_flutter.json','scripts/toolchain/bootstrap_offline.py','scripts/toolchain/test_bootstrap_offline.py','lib/main.dart','lib/main_web.dart','lib/core/router/app_router.dart','lib/core/network/dio_provider.dart','lib/features/auth/presentation/providers/auth_provider.dart','lib/features/learner/application/production_journey_provider.dart','test/flutter_test_config.dart','test/support/live_backend_guard.dart']}
assert all(v['protected_paths_unchanged'].values())
logos={p:sha(r/p) for p in ['assets/images/Pharmvrlogo.png','assets/images/Pharmvrlogo2.png']};v['logos']=logos
markers=[b'QA OFFLINE',b'Offline fixture forbids mutations',b'qa-learner@example.invalid',b'SYNTHETIC QA PREVIEW',b'QA_ONLY_NO_NETWORK']
boot=json.loads((q/'bootstrap.json').read_text());manifests={};v['artifacts']={}
for mode in ['ordinary','fixture']:
 p=r/f'build/next005b-artifacts/android-{mode}.apk'
 with zipfile.ZipFile(p) as z:
  cls={c for n in z.namelist() if n.endswith('.dex') for c in classes(z.read(n))};kernel=z.read('assets/flutter_assets/kernel_blob.bin')
  v['artifacts']['android-'+mode]={'sha256':sha(p),'bytes':p.stat().st_size,'class_count':len(cls),'registrant':'Lio/flutter/plugins/GeneratedPluginRegistrant;' in cls,'native_plugins':{name:'L'+nameclass.replace('.','/')+';' in cls for name,nameclass in boot['native_classes'].items()},'fixture_markers':[m.decode() for m in markers if m in kernel],'logos':{name:hashlib.sha256(z.read('assets/flutter_assets/'+name)).hexdigest()==digest for name,digest in logos.items()}}
  manifests['android-'+mode]=[{'path':n,'sha256':hashlib.sha256(z.read(n)).hexdigest(),'bytes':z.getinfo(n).file_size} for n in sorted(z.namelist()) if not n.endswith('/')]
for mode,directory in [('ordinary',r/'build/next003b-web'),('fixture',r/'build/next005b-fixture')]:
 files=[{'path':p.relative_to(directory).as_posix(),'sha256':sha(p),'bytes':p.stat().st_size} for p in sorted(directory.rglob('*')) if p.is_file()];manifests['web-'+mode]=files;js=(directory/'main.dart.js').read_bytes()
 v['artifacts']['web-'+mode]={'main_js_sha256':sha(directory/'main.dart.js'),'manifest_sha256':hashlib.sha256(json.dumps(files,sort_keys=True).encode()).hexdigest(),'file_count':len(files),'fixture_markers':[m.decode() for m in markers if m in js],'logos':{name:sha(directory/'assets'/name)==digest for name,digest in logos.items()},'bootstrap_sha256':sha(directory/'flutter_bootstrap.js'),'service_worker_versions':re.findall(r'serviceWorkerVersion\s*:\s*["\x27]?([0-9]+)',(directory/'flutter_bootstrap.js').read_text()),'last_build_id_sha256':sha(directory/'.last_build_id')}
assert b'Selamat datang kembali' in (r/'build/next003b-web/main.dart.js').read_bytes()
assert b'Welcome back' not in (r/'build/next003b-web/main.dart.js').read_bytes()
assert not v['artifacts']['android-ordinary']['fixture_markers'] and not v['artifacts']['web-ordinary']['fixture_markers']
assert v['artifacts']['android-fixture']['fixture_markers'] and v['artifacts']['web-fixture']['fixture_markers']
assert all(v['artifacts']['android-ordinary']['native_plugins'].values()) and v['artifacts']['android-ordinary']['registrant']
assert all(all(x['logos'].values()) for x in v['artifacts'].values())
assert sum(a.values())==390 and not v['analyzer']['added']
v['offline_test_summary']=[x for x in (q/'offline-tests.log').read_text(encoding='utf-8').splitlines() if 'All tests passed' in x]
v['classification']='machine-local existing cache; full byte determinism, clean-cache, independent machine, physical Android/Quest/screen-reader NOT TESTED'
save('artifact-manifests.json',manifests);save('validation.json',v)
print(json.dumps({'analyzer':v['analyzer'],'artifacts':v['artifacts'],'source':v['source']},indent=2))
