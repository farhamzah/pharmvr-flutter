from pathlib import Path
import hashlib,json,re,subprocess,urllib.parse,os

root=Path.cwd(); out=root/'qa-evidence/phvr-next-002b'
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def git(*a): return subprocess.check_output(['git',*a],text=True).strip()
def save(n,v): (out/n).write_text(json.dumps(v,indent=2)+'\n',encoding='utf-8')
base='32d045709c1405c101584bba89f14f9d9c771916';tested='3c945cd3451c2035be6b392df7d47091365f8693'
assert git('rev-parse','HEAD')==base
changes=git('diff','--name-only',tested,base).splitlines()
assert all(p.startswith('qa-evidence/phvr-next-001b/') or p in ['PHVR-FLT-INT-004_REPORT.md','PHVR-NEXT-001B_REPORT.md'] for p in changes)
save('source.json',{'head':base,'tree':git('rev-parse','HEAD^{tree}'),'tested':tested,'tested_tree':git('rev-parse',tested+'^{tree}'),'tested_parents':git('show','-s','--format=%P',tested).split(),'branch':git('branch','--show-current'),'evidence_only_paths':changes,'product_tests_lock_unchanged':True})
cfg=json.loads((root/'.dart_tool/package_config.json').read_text(encoding='utf-8'))
lock=(root/'pubspec.lock').read_text(encoding='utf-8')
locked={m.group(1): re.search(r'^    version: "([^"]+)"',m.group(2),re.M).group(1) for m in re.finditer(r'^  ([\w]+):\n(.*?)(?=^  \w+:|^sdks:|\Z)',lock,re.M|re.S)}
packages=[]
for p in cfg['packages']:
 if p['name']=='pharmvrpro':continue
 uri=p['rootUri']; location=Path(urllib.parse.unquote(urllib.parse.urlparse(uri).path).lstrip('/'))
 assert location.is_dir(),p['name']
 ps=location/'pubspec.yaml'; content=ps.read_text(encoding='utf-8'); v=re.search(r'^version:\s*[\x27\x22]?([^\s\x27\x22]+)',content,re.M)
 # Hash source/cache files without build/VCS outputs, never credential files.
 manifest=[]
 for directory,dirs,files in os.walk(location):
  dirs[:]=[d for d in dirs if d not in ['.git','.dart_tool','build','.gradle','.symlinks','node_modules'] and not Path(directory,d).is_symlink()]
  for name in files:
   f=Path(directory,name)
   if f.is_file():manifest.append({'path':f.relative_to(location).as_posix(),'sha256':sha(f)})
 manifest.sort(key=lambda row:row['path'])
 print('Inventory '+p['name']+': '+str(len(manifest))+' files',flush=True)
 packages.append({'name':p['name'],'root':str(location),'effective':v.group(1) if v else 'SDK','locked':locked.get(p['name']),'pubspec_sha256':sha(ps),'files':len(manifest),'content_manifest_sha256':hashlib.sha256(json.dumps(manifest,sort_keys=True).encode()).hexdigest()})
save('packages.json',{'config_sha256':sha(root/'.dart_tool/package_config.json'),'lock_sha256':sha(root/'pubspec.lock'),'provenance':'Copied unchanged effective package_config from accepted NEXT-001B local cache; no pub resolution run','packages':packages,'six_package_comparison':[p for p in packages if p['name'] in ['characters','matcher','material_color_utilities','test','test_api','test_core']]})
sdk=Path('E:/Project IT/flutter');android=Path('C:/Users/farha/AppData/Local/Android/Sdk')
tool={'flutter':json.loads((sdk/'bin/cache/flutter.version.json').read_text()),'flutter_git_head':subprocess.check_output(['git','-C',str(sdk),'rev-parse','HEAD'],text=True).strip(),'jdk_release':Path('C:/Program Files/Android/Android Studio/jbr/release').read_text(),'android_packages':{str(f.relative_to(android)):f.read_text(encoding='utf-8') for pat in ['platforms/*/source.properties','build-tools/*/source.properties','ndk/27.0.12077973/source.properties'] for f in android.glob(pat)},'binaries':{str(p):sha(p) for p in [sdk/'bin/cache/dart-sdk/bin/dart.exe',sdk/'bin/cache/flutter_tools.snapshot',Path('C:/Program Files/Android/Android Studio/jbr/bin/java.exe')]},'gradle_wrapper':(root/'android/gradle/wrapper/gradle-wrapper.properties').read_text(),'gradle_offline_init':(root/'.qa-local/gradle-home/init.d/offline.gradle').read_text(),'cache_policy':'Existing host Pub/SDK cache and Gradle cache/wrapper reused; task-owned Gradle user home. Not hermetic or cross-machine.'}
save('toolchain.json',tool)
save('preservation-before.json',{p:sha(root/p) for p in git('ls-files','lib','test','assets','pubspec.yaml','pubspec.lock','android','web','linux','windows','macos','ios').splitlines() if (root/p).is_file()})
save('test-safety.json',{'live_entrypoints':[str(p) for p in (root/'test').glob('*e2e_test.dart')],'policy':'No live defines/approval; explicit --exclude-tags=live_backend; QA008 global HttpOverrides; no server or credentials','guard_sha256':sha(root/'test/support/live_backend_guard.dart'),'config_sha256':sha(root/'test/flutter_test_config.dart')})
print('Preflight complete:',len(packages),'packages; evidence-only source confirmed')
