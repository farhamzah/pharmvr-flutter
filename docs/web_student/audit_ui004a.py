"""Read-only source/evidence audit. Never opens credentials or QA databases."""
from pathlib import Path
import collections
import hashlib
import json
import re
import subprocess

root = Path(__file__).resolve().parents[2]
out = root / 'docs/web_student/evidence/ui-004a'
recovery = root.parents[1] / '.artifacts/PHVR-UI-004A/recovery'

def git(*args):
    return subprocess.check_output(['git', '-C', str(root), *args])

def save(name, data):
    (out / name).write_text(json.dumps(data, indent=2), encoding='utf-8')

def text(path):
    return path.read_text(encoding='utf-8-sig', errors='replace')

def diagnostics(value):
    return collections.Counter(line.strip() for line in value.splitlines()
                               if re.match(r'\s*(info|warning|error) - ', line))

base = text(recovery / 'analyzer-baseline.log')
final = text(out / 'analyzer-final.log')
b, f = diagnostics(base), diagnostics(final)
comparison = {'baseline': sum(b.values()), 'final': sum(f.values()),
              'added': list((f-b).elements()), 'removed': list((b-f).elements()),
              'errors': sum(n for s, n in f.items() if s.startswith('error - '))}
assert comparison['baseline'] and comparison['final'] and not comparison['added']
assert comparison['errors'] == 0
save('analyzer-comparison.json', comparison)
(out / 'analyzer-baseline.log').write_text(base, encoding='utf-8')
results = {}
for name in ['direct-test.log', 'direct-test-no-pub.log', 'test-offline.log',
             'web-tests.log', 'result-tests.log', 'ax-tests.log']:
    passed = [line for line in text(out/name).splitlines() if 'All tests passed!' in line]
    assert passed, name
    results[name] = passed[-1]
save('test-results.json', results)
artifacts = {}
for name in ['build/ui004a-production/main.dart.js', 'build/ui004a-fixture/main.dart.js',
             'build/app/outputs/flutter-apk/app-debug.apk']:
    data = (root / name).read_bytes()
    artifacts[name] = {'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)}
markers = ['QA_ONLY_NO_NETWORK', 'QA Learner', 'SYNTHETIC QA PREVIEW',
           'Fixture forbids network', 'Explicit synthetic QA flag required']
artifacts['production_fixture_markers'] = [m for m in markers if m in text(root/'build/ui004a-production/main.dart.js')]
assert not artifacts['production_fixture_markers']
save('build-artifacts.json', artifacts)

original = root.parent / 'phvr-ui-004-student-web-premium'
manifest = json.loads(text(recovery / 'manifest.json'))
preserved = all(hashlib.sha256((original / item['path']).read_bytes()).hexdigest() == item['sha256']
                for item in manifest['files'])
old_status = (recovery / 'original-status.txt').read_bytes()
now_status = subprocess.check_output(['git', '-C', str(original), 'status', '--short', '--untracked-files=all'])
assert preserved and old_status == now_status
save('original-preservation.json', {'files': len(manifest['files']), 'all_hashes_match': preserved,
                                   'status_identical': old_status == now_status})

changed = [r[3:].decode() for r in git('status', '--porcelain=v1', '-z', '--untracked-files=all').split(b'\0') if r]
allowed = ('lib/web_student/', 'test/web_student/', 'docs/web_student/')
assert all(p.startswith(allowed) for p in changed), 'Unexpected changed path'
patterns = [r'gh[pousr]_[A-Za-z0-9]{30,}', r'github_pat_[A-Za-z0-9_]{25,}',
            r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----', r'Bearer [A-Za-z0-9+/_=.-]{35,}']
findings = []
for name in changed:
    p = root/name
    if p.suffix.lower() not in {'.dart', '.md', '.json', '.mjs', '.py', '.log', '.txt', '.patch', '.html'}:
        continue
    if any(re.search(pattern, text(p)) for pattern in patterns):
        findings.append(name)
assert not findings
save('security-preflight.json', {'changed_paths': changed, 'outside_scope': [], 'secret_pattern_files': findings,
     'backend_databases_opened': False, 'qa_credentials_read': False, 'tokens_created_or_revoked': False,
     'live_flags_cleared': ['PHVR_LIVE_TESTS', 'PHVR_LIVE_APPROVAL', 'DART_DEFINES', 'PHVR_STUDENT_QA_PRESENTATION'],
     'note': 'No backend fingerprint read or row access under hold. Preservation is enforced by zero backend execution, not a new database acceptance.'})
browser = {}
for phase in ['pages', 'menu', 'states', 'recovery', 'supplement']:
    record = json.loads(text(out/'browser'/f'{phase}-evidence.json'))
    assert all(c['pass'] for c in record['checks']) and not record['errors'], phase
    browser[phase] = {'screenshots': len(record['shots']), 'checks': record['checks'],
                      'blocked_startup_asset_attempts': len(record['blocked']),
                      'received_ports': sorted(set(r['port'] for r in record['requests']))}
save('browser-summary.json', browser)
source = {}
for name in changed:
    if name.startswith(('lib/web_student/', 'test/web_student/')):
        source[name] = hashlib.sha256((root/name).read_bytes()).hexdigest()
save('final-source-manifest.json', source)
(out/'source-delta.patch').write_bytes(git('diff', '--binary', 'HEAD', '--', 'lib/web_student', 'test/web_student'))
print(json.dumps({'analyzer': comparison, 'tests': results, 'original_preserved': preserved,
                  'secret_findings': findings, 'screenshots': sum(v['screenshots'] for v in browser.values())}, indent=2))
