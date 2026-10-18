from pathlib import Path
import os,subprocess,json,time,hashlib,shutil,sys
root=Path.cwd();q=root/'qa-evidence/phvr-next-002b';f='E:/Project IT/flutter/bin/flutter.bat'
env=os.environ.copy()
for k in ['PHVR_LIVE_TESTS','PHVR_LIVE_APPROVAL','DART_DEFINES','PHVR_STUDENT_QA_PRESENTATION','PUB_HOSTED_URL','FLUTTER_STORAGE_BASE_URL']:env.pop(k,None)
env.update({'CI':'true','FLUTTER_SUPPRESS_ANALYTICS':'true','DART_SUPPRESS_ANALYTICS':'true','GRADLE_USER_HOME':str(root/'.qa-local/gradle-home'),'JAVA_HOME':'C:/Program Files/Android/Android Studio/jbr','HTTP_PROXY':'http://127.0.0.1:9','HTTPS_PROXY':'http://127.0.0.1:9','NO_PROXY':'localhost,127.0.0.1','PUB_ENVIRONMENT':'phvr_offline_preflight'})
assert not (root/'android/key.properties').exists()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
lock=sha(root/'pubspec.lock')
receipts=json.loads((q/'receipts.json').read_text(encoding='utf-8')) if (q/'receipts.json').exists() else []
def run(name,args):
 start=time.time();print('START '+name,flush=True)
 with (q/'logs'/f'{name}.log').open('w',encoding='utf-8') as log:r=subprocess.run([f,'--no-version-check',*args],env=env,stdout=log,stderr=subprocess.STDOUT)
 entry={'name':name,'command':[f,'--no-version-check',*args],'source':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip(),'exit':r.returncode,'seconds':round(time.time()-start,1),'lock_unchanged':sha(root/'pubspec.lock')==lock}
 if name.startswith('android') and r.returncode==0:
  p=root/'build/app/outputs/flutter-apk/app-debug.apk';entry['artifact_sha256']=sha(p);entry['bytes']=p.stat().st_size;shutil.copyfile(p,root/'.qa-local'/f'{name}.apk')
 if name.startswith('web') and r.returncode==0:
  d=root/'build/next002b-ordinary'; manifest=[{'path':p.relative_to(d).as_posix(),'sha256':sha(p),'bytes':p.stat().st_size} for p in sorted(d.rglob('*')) if p.is_file()]
  (q/f'{name}-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8');entry['main_js_sha256']=sha(d/'main.dart.js');entry['manifest_sha256']=hashlib.sha256(json.dumps(manifest,sort_keys=True).encode()).hexdigest()
 receipts.append(entry);(q/'receipts.json').write_text(json.dumps(receipts,indent=2)+'\n',encoding='utf-8');print(json.dumps(entry),flush=True)
 assert entry['lock_unchanged'],'STOP: lock changed'
 return r.returncode
tests=['test/safety/live_backend_guard_test.dart','test/par_001b/android_presentation_test.dart','test/web_student/student_par001c_test.dart','test/features/assessment/shared_integrity_contract_test.dart','test/features/assessment/saved_result_recovery_test.dart','test/features/auth/auth_session_lifecycle_test.dart','test/features/learner/independent_readiness_test.dart']
if '--complete-native-bootstrap' in sys.argv:
 assert (root/'android/app/src/main/java/io/flutter/plugins/GeneratedPluginRegistrant.java').is_file()
 for n in [3,4]:
  for rel,label in [('build',f'pass{n-1}-build'),('.dart_tool/flutter_build',f'pass{n-1}-flutter-build'),('android/.gradle',f'pass{n-1}-android-gradle')]:
   src=(root/rel).resolve();dst=root/'.qa-local'/label
   assert src.is_relative_to(root.resolve()) and not dst.exists()
   if src.exists():shutil.move(str(src),str(dst))
  if run(f'android-{n}', ['build','apk','--debug','--no-pub','-t','lib/main.dart']):sys.exit(1)
 sys.exit(0)
if run('targeted',['test','--no-pub','--exclude-tags=live_backend','--concurrency=2','--reporter','expanded',*tests]):sys.exit(1)
run('analyzer',['analyze','--no-pub'])
android=['build','apk','--debug','--no-pub','-t','lib/main.dart']
web=['build','web','--release','--no-pub','--no-web-resources-cdn','--no-wasm-dry-run','-t','lib/main_web.dart','--output','build/next002b-ordinary']
for n in [1,2]:
 a=run(f'android-{n}',android)
 w=run(f'web-{n}',web)
 if a or w:break
 if n==1:
  # Move only this fresh task's outputs; preserve pass 1, force new compiler outputs.
  for rel,label in [('build','pass1-build'),('.dart_tool/flutter_build','pass1-flutter-build'),('android/.gradle','pass1-android-gradle')]:
   src=(root/rel).resolve();dst=root/'.qa-local'/label
   assert src.is_relative_to(root.resolve()) and not dst.exists()
   if src.exists():shutil.move(str(src),str(dst))
