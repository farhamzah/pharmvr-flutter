from pathlib import Path
import zipfile,struct,json,hashlib
r=Path.cwd();q=r/'qa-evidence/phvr-next-002b'
def dex_classes(b):
 assert b[:4]==b'dex\n'
 def u32(off):return struct.unpack_from('<I',b,off)[0]
 strings=u32(60);types=u32(68);count=u32(96);classes=u32(100)
 result=[]
 for i in range(count):
  cls=u32(classes+i*32);idx=u32(types+cls*4);off=u32(strings+idx*4)
  while b[off]&128:off+=1
  off+=1;end=b.index(b'\0',off);result.append(b[off:end].decode('utf-8',errors='replace'))
 return sorted(result)
artifacts={'next001b':r.parent/'phvr-next-001b-integration/.qa-local/android-ordinary.apk','pass1':r/'.qa-local/android-1.apk','pass2':r/'.qa-local/android-2.apk'}
artifacts.update({'pass3':r/'.qa-local/android-3.apk','pass4':r/'.qa-local/android-4.apk'})
out={};classes={}
markers=[b'QA OFFLINE',b'Offline fixture forbids mutations',b'qa-learner@example.invalid',b'SYNTHETIC QA PREVIEW',b'QA_ONLY_NO_NETWORK',b'Disconnected synthetic journey error']
for name,p in artifacts.items():
 if not p.exists():continue
 with zipfile.ZipFile(p) as z:
  dex={n:dex_classes(z.read(n)) for n in z.namelist() if n.endswith('.dex')}
  all_classes=sorted(c for v in dex.values() for c in v);classes[name]=all_classes
  kernel=z.read('assets/flutter_assets/kernel_blob.bin')
  out[name]={'dex_entries':{k:len(v) for k,v in dex.items()},'total_classes':len(all_classes),'class_inventory_sha256':hashlib.sha256(json.dumps(all_classes).encode()).hexdigest(),'kernel_sha256':hashlib.sha256(kernel).hexdigest(),'contains_own_worktree_path':str(p.parent.parent).replace('\\','/').encode() in kernel,'fixture_markers_present':[m.decode() for m in markers if m in kernel]}
for name in ['pass1','pass2','pass3','pass4']:
 if name in classes:
  out[name]['same_class_inventory_as_next001b']=classes[name]==classes['next001b']
  out[name]['classes_added_vs_next001b']=sorted(set(classes[name])-set(classes['next001b']))
  out[name]['classes_removed_vs_next001b']=sorted(set(classes['next001b'])-set(classes[name]))
out['limitation']='Class inventory equality is not method-code or semantic equivalence. Debug kernel and DEX partition differences do not prove a reproducible release.'
(q/'apk-inspection.json').write_text(json.dumps(out,indent=2)+'\n',encoding='utf-8');print(json.dumps(out,indent=2))
