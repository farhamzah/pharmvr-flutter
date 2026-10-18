from pathlib import Path
import subprocess,os,json,socket,sys
r=Path(__file__).resolve().parents[2];q=Path(__file__).resolve().parent
if sys.argv[1]=='web':
 processes={}
 for port in [5367,5366,9276]:
  with socket.socket() as probe:probe.bind(('127.0.0.1',port))
 for name,port,path in [('ordinary',5367,r/'build/next003b-web'),('fixture',5366,r/'build/next005b-fixture')]:
  assert (path/'main.dart.js').is_file()
  with socket.socket() as s:s.bind(('127.0.0.1',port))
  cmd=[sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1','--directory',str(path)]
  with (q/(name+'-server.log')).open('w') as f:p=subprocess.Popen(cmd,stdout=f,stderr=subprocess.STDOUT,creationflags=subprocess.CREATE_NO_WINDOW)
  processes[name]={'pid':p.pid,'command':cmd,'directory':str(path),'port':port}
 with socket.socket() as s:s.bind(('127.0.0.1',9276))
 cmd=['C:/Program Files/Google/Chrome/Application/chrome.exe','--headless=new','--disable-gpu','--disable-renderer-backgrounding','--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--no-default-browser-check','--proxy-server=http://127.0.0.1:9','--proxy-bypass-list=127.0.0.1;localhost','--remote-debugging-port=9276','--remote-debugging-address=127.0.0.1','--user-data-dir='+str(r/'build/next005b-chrome'),'about:blank']
 with (q/'chrome.log').open('w') as f:p=subprocess.Popen(cmd,stdout=f,stderr=subprocess.STDOUT,creationflags=subprocess.CREATE_NO_WINDOW)
 processes['chrome']={'pid':p.pid,'command':cmd};(q/'processes.json').write_text(json.dumps(processes,indent=2))
 print('Created only new task-owned servers and Chrome')
elif sys.argv[1]=='avd':
 sdk=Path('C:/Users/farha/AppData/Local/Android/Sdk');avd=r/'build/next005b-avd-home';avd.mkdir(exist_ok=False)
 env=os.environ.copy();env.update(ANDROID_AVD_HOME=str(avd),ANDROID_HOME=str(sdk),JAVA_HOME='C:/Program Files/Android/Android Studio/jbr',JAVA_TOOL_OPTIONS='-Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=9 -Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=9')
 cmd=[str(sdk/'cmdline-tools/latest/bin/avdmanager.bat'),'create','avd','-n','PHVR_NEXT_005B','-k','system-images;android-35;google_apis_playstore;x86_64','-p',str(avd/'device.avd'),'-d','pixel_7']
 with (q/'emulator-create.log').open('w') as f:p=subprocess.run(cmd,input='no\n',text=True,env=env,stdout=f,stderr=subprocess.STDOUT,timeout=90)
 assert p.returncode==0
 # Task-owned generated AVD only; initialize desired viewport before System UI boots.
 config=avd/'device.avd/config.ini';lines=config.read_text().splitlines();replace={'hw.lcd.width':'390','hw.lcd.height':'844','hw.lcd.density':'160'}
 config.write_text('\n'.join(k+'='+replace[k] if (k:=line.split('=',1)[0]) in replace else line for line in lines)+'\n')
 cmd=[str(sdk/'emulator/emulator.exe'),'-avd','PHVR_NEXT_005B','-port','5580','-no-window','-no-audio','-no-boot-anim','-no-snapshot','-gpu','software','-feature','-Vulkan','-memory','2048','-cores','2']
 with (q/'emulator.log').open('w') as f:p=subprocess.Popen(cmd,env=env,stdout=f,stderr=subprocess.STDOUT,creationflags=subprocess.CREATE_NO_WINDOW)
 (q/'emulator.json').write_text(json.dumps({'pid':p.pid,'command':cmd,'avd_home':str(avd),'serial':'emulator-5580','mode':'task-only synthetic offline smoke; no existing AVD modified'},indent=2));print('New task AVD PID',p.pid)
else:raise SystemExit('Unsupported runtime')
