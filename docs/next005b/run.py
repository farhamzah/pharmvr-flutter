"""NEXT-005B guard: reuse accepted pin recipe; task-owned receipts only."""
from pathlib import Path
import sys,subprocess,os,json,time,shutil,hashlib
r=Path(__file__).resolve().parents[2];q=Path(__file__).resolve().parent
sys.path.insert(0,str(r/'scripts/toolchain'))
import bootstrap_offline as pin
pin.EVIDENCE=q
flags=['--flutter-sdk','E:/Project IT/flutter','--java-home','C:/Program Files/Android/Android Studio/jbr','--android-sdk','C:/Users/farha/AppData/Local/Android/Sdk','--gradle-cache','C:/Users/farha/.gradle']
if len(sys.argv)>1 and sys.argv[1]=='pinned':
 sys.argv=[sys.argv[0],sys.argv[2],*flags];pin.main()
def extra(name,args):
 env=pin.safe_environment(os.environ,Path(flags[3]),Path(flags[5]),r/'.dart_tool/phvr-offline-gradle')
 cmd=['E:/Project IT/flutter/bin/flutter.bat','--no-version-check',*args]
 start=time.time()
 with (q/(name+'.log')).open('w',encoding='utf-8') as log:p=subprocess.run(cmd,cwd=r,env=env,stdout=log,stderr=subprocess.STDOUT)
 records=json.loads((q/'receipts.json').read_text());records.append({'action':name,'command':cmd,'head':pin.git('rev-parse','HEAD'),'tree':pin.git('rev-parse','HEAD^{tree}'),'exit':p.returncode,'seconds':round(time.time()-start,1),'lock_sha256':pin.sha(r/'pubspec.lock')});(q/'receipts.json').write_text(json.dumps(records,indent=2)+'\n')
 print(name+' exit '+str(p.returncode),flush=True)
 if p.returncode:raise SystemExit(p.returncode)
for action in ['enforce','offline-tests','analyzer','android','web']:
 print('START '+action,flush=True)
 proc=subprocess.run([sys.executable,str(q/'run.py'),'pinned',action],cwd=r)
 if proc.returncode and action!='analyzer':raise SystemExit(proc.returncode)
 if action=='enforce':
  (q/'bootstrap.json').write_text(json.dumps(pin.validate_resolution(r,json.loads((r/'toolchain/phvr_flutter.json').read_text())),indent=2)+'\n')
  with (q/'bootstrap-tests.log').open('w',encoding='utf-8') as log:t=subprocess.run([sys.executable,'scripts/toolchain/test_bootstrap_offline.py'],cwd=r,stdout=log,stderr=subprocess.STDOUT)
  if t.returncode:raise SystemExit(t.returncode)
 if action=='offline-tests':
  extra('web-and-auth-targeted',['test','--no-pub','--exclude-tags=live_backend','--concurrency=2','--reporter','expanded','test/web_student','test/features/auth/auth_session_lifecycle_test.dart'])
 if action=='android':
  out=r/'build/next005b-artifacts';out.mkdir(parents=True,exist_ok=True);shutil.copyfile(r/'build/app/outputs/flutter-apk/app-debug.apk',out/'android-ordinary.apk')
extra('android-fixture',['build','apk','--debug','--no-pub','-t','test/par_001b/offline_app.dart'])
shutil.copyfile(r/'build/app/outputs/flutter-apk/app-debug.apk',r/'build/next005b-artifacts/android-fixture.apk')
extra('web-fixture',['build','web','--release','--no-pub','--no-web-resources-cdn','--no-wasm-dry-run','-t','test/web_student/premium_visual_fixture.dart','--dart-define=PHVR_STUDENT_QA_PRESENTATION=true','--output','build/next005b-fixture'])
