from pathlib import Path
import subprocess, os, time, json, hashlib, shutil
root=Path.cwd();q=root/'qa-evidence/phvr-next-001b';f='E:/Project IT/flutter/bin/flutter.bat'
env=os.environ.copy()
for k in ['PHVR_LIVE_TESTS','PHVR_LIVE_APPROVAL','DART_DEFINES','PHVR_STUDENT_QA_PRESENTATION']:env.pop(k,None)
jobs=[
 ('offline-full',['test','--no-pub','--exclude-tags=live_backend','--concurrency=2','--reporter','expanded']),
 ('targeted-bc',['test','--no-pub','--exclude-tags=live_backend','test/par_001b','test/web_student','--concurrency=2','--reporter','expanded']),
 ('analyzer',['analyze','--no-pub']),
 ('android-ordinary',['build','apk','--debug','--no-pub','-t','lib/main.dart']),
 ('web-ordinary',['build','web','--release','--no-pub','--no-web-resources-cdn','--no-wasm-dry-run','-t','lib/main_web.dart','--output','build/next001b-ordinary']),
 ('android-fixture',['build','apk','--debug','--no-pub','-t','test/par_001b/offline_app.dart']),
 ('web-fixture',['build','web','--release','--no-pub','--no-web-resources-cdn','--no-wasm-dry-run','-t','test/web_student/premium_visual_fixture.dart','--dart-define=PHVR_STUDENT_QA_PRESENTATION=true','--output','build/next001b-fixture'])]
receipts=[]
for name,args in jobs:
 source=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
 start=time.time();print('START '+name,flush=True)
 with (q/'logs'/f'{name}.log').open('w',encoding='utf-8') as log:
  result=subprocess.run([f,*args],stdout=log,stderr=subprocess.STDOUT,env=env)
 entry={'name':name,'command':[f,*args],'source':source,'exit':result.returncode,'seconds':round(time.time()-start,1)}
 if name.startswith('android-') and result.returncode==0:
  artifact=root/'build/app/outputs/flutter-apk/app-debug.apk'
  shutil.copyfile(artifact,root/'.qa-local'/f'{name}.apk')
  entry['artifact_sha256']=hashlib.sha256(artifact.read_bytes()).hexdigest()
 if name.startswith('web-') and result.returncode==0:
  artifact=root/('build/next001b-ordinary' if name=='web-ordinary' else 'build/next001b-fixture')/'main.dart.js'
  entry['main_js_sha256']=hashlib.sha256(artifact.read_bytes()).hexdigest()
 receipts.append(entry);(q/'gate-receipts.json').write_text(json.dumps(receipts,indent=2)+'\n',encoding='utf-8')
 print(json.dumps(entry),flush=True)
 if result.returncode!=0 and name!='analyzer':raise SystemExit(result.returncode)
