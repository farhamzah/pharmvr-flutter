from pathlib import Path
import subprocess,time,xml.etree.ElementTree as ET,re,json
adb='C:/Users/farha/AppData/Local/Android/Sdk/platform-tools/adb.exe'
out=Path('qa-evidence/phvr-next-001b/android');out.mkdir(parents=True,exist_ok=True)
def a(*args):
 return subprocess.run([adb,'-s','emulator-5574',*map(str,args)],capture_output=True,check=True,timeout=45)
def nodes():
 for _ in range(4):
  a('shell','rm','-f','/sdcard/next001b-window.xml')
  a('shell','uiautomator','dump','/sdcard/next001b-window.xml')
  try:
   return list(ET.fromstring(a('shell','cat','/sdcard/next001b-window.xml').stdout).iter('node'))
  except (subprocess.CalledProcessError,ET.ParseError):time.sleep(2)
 raise RuntimeError('Fresh UI hierarchy unavailable')
def texts():return '\n'.join(n.get('text') or n.get('content-desc') or '' for n in nodes())
def tap(x,y):a('shell','input','tap',x,y);time.sleep(1)
def label(value):
 for _ in range(4):
  for n in nodes():
   if (n.get('text') or n.get('content-desc'))==value:
    x1,y1,x2,y2=map(int,re.findall(r'\d+',n.get('bounds')))
    tap((x1+x2)//2,(y1+y2)//2);return
  time.sleep(2)
 raise RuntimeError('Missing control: '+value)
def cap(name,expected):
 for _ in range(8):
  t=texts()
  if expected in t:break
  time.sleep(2)
 else:raise RuntimeError('Screen not ready: '+name+' expected '+expected)
 (out/(name+'.png')).write_bytes(a('exec-out','screencap','-p').stdout)
 (out/(name+'.ui.txt')).write_text(t,encoding='utf-8')
 print('CAPTURE '+name,flush=True)
def viewport(w,h,scale=1):
 a('shell','wm','size',f'{w}x{h}');a('shell','wm','density','160')
 a('shell','settings','put','system','font_scale',scale);time.sleep(3)
def fresh():
 a('shell','am','force-stop','com.pharmvr.app')
 a('shell','am','start','-n','com.pharmvr.app/.MainActivity');time.sleep(9)
def choose(value):label('QA OFFLINE');label(value);time.sleep(2)
def back():a('shell','input','keyevent','4');time.sleep(2)
if __name__=='__main__':
 import sys
 if sys.argv[1]=='matrix':
  for w,h in [(390,844),(768,1024)]:
   viewport(w,h);fresh();cap(f'home-{w}','Jelajahi dunia farmasi.')
   choose('/education');cap(f'journey-{w}','Perjalanan belajar Anda')
   choose('/assessment/intro/hygiene/pre');cap(f'intro-{w}','Pretest Hygiene')
  viewport(390,844);fresh();choose('Fixture: long');a('shell','settings','put','system','font_scale','2');time.sleep(3)
  cap('home-text200','Jelajahi dunia farmasi.')
  a('shell','input','swipe','250','700','250','260','600');time.sleep(2);cap('home-text200-action','QA OFFLINE')
  viewport(390,844);fresh();choose('/education');choose('Fixture: long');a('shell','settings','put','system','font_scale','2');time.sleep(3);cap('journey-text200','Perjalanan belajar Anda')
  viewport(390,844);fresh();choose('/assessment/intro/hygiene/pre');choose('Fixture: long');a('shell','settings','put','system','font_scale','2');time.sleep(3);cap('intro-text200','Pretest Hygiene')
  viewport(390,844)
