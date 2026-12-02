"""Verify every selected byte and optionally restore into a new directory."""
import argparse, hashlib, json, os
from pathlib import Path, PurePosixPath

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify',action='store_true')
    parser.add_argument('--dest',type=Path)
    args=parser.parse_args()
    if not args.verify and args.dest is None: parser.error('supply --verify and/or --dest')
    backup=Path(__file__).resolve().parent
    inventory=json.loads((backup/'INVENTORY.json').read_text(encoding='utf-8'))
    dest=args.dest.resolve() if args.dest else None
    if dest and os.name=='nt':
        raw=str(dest)
        dest=Path('\\\\?\\UNC\\'+raw[2:] if raw.startswith('\\\\') else '\\\\?\\'+raw)
    if dest: dest.mkdir(exist_ok=False,parents=True)
    pieces={}
    for name, record in inventory['files'].items():
        path=PurePosixPath(name)
        if path.is_absolute() or '..' in path.parts or any(':' in p or '\\' in p for p in path.parts): raise ValueError(name)
        target=dest.joinpath(*path.parts) if dest else None
        if target:
            target.parent.mkdir(parents=True,exist_ok=True)
        digest=hashlib.sha256(); size=0
        handle=target.open('xb') if target else None
        try:
            for identifier in record['parts']:
                if len(identifier)!=64 or set(identifier)-set('0123456789abcdef'): raise ValueError('invalid object hash')
                p=backup/'objects'/identifier
                if not handle and len(record['parts'])==1 and identifier in pieces:
                    if identifier!=record['sha256'] or pieces[identifier]!=record['bytes']: raise ValueError(name)
                    size=pieces[identifier];digest=None;continue
                raw=p.read_bytes()
                if hashlib.sha256(raw).hexdigest()!=identifier: raise ValueError(identifier)
                pieces[identifier]=len(raw);digest.update(raw);size+=len(raw)
                if handle:handle.write(raw)
        finally:
            if handle:handle.close()
        if size!=record['bytes'] or (digest is not None and digest.hexdigest()!=record['sha256']): raise ValueError(name)
    master=inventory['master']
    print(json.dumps({'status':'BACKUP_BYTES_VERIFIED','files':len(inventory['files']),'objects':len(pieces),'master_sheets_recorded':master['sheets'],'master_sha256':master['sha256'],'restored':bool(dest)}))

if __name__=='__main__':main()
