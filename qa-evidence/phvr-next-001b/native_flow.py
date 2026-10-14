import native_capture as n
import time,json
n.viewport(390,844);n.fresh();n.choose('/education')
# Grounded in the current 390px native Journey screenshot / EditText bounds.
n.tap(180,296);n.a('shell','input','text','zzzz');time.sleep(2)
n.cap('journey-no-match','Tidak ada ruang yang cocok')
n.label('Hapus pencarian');n.cap('journey-search-cleared','Hygiene')
ime=n.a('shell','dumpsys','input_method').stdout.decode('utf-8',errors='replace')
if 'mInputShown=true' in ime or 'isInputViewShown=true' in ime:n.back()
n.label('Hygiene\nSedang berlangsung');n.cap('scene-detail','Lihat hasil pretest')
n.label('Lihat hasil pretest');n.cap('intro-from-journey','Lihat Hasil')
n.label('Lihat Hasil');n.cap('saved-result','100')
n.back();n.cap('result-back-intro','Pretest Hygiene')
n.back();n.cap('return-journey','Perjalanan belajar Anda')
(n.out/'flow-checks.json').write_text(json.dumps({'synthetic':True,'network_adapter':'in-memory GET only; external HTTP blocked','search_clear':True,'native_modal_intro_result_return':True,'assessment_submission':False,'vr_launch':False},indent=2)+'\n',encoding='utf-8')
