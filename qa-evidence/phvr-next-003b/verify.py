"""Task evidence verification. Reads local artifacts only; no backend transport."""
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import struct
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[2]
Q = Path(__file__).resolve().parent
BASE = "32d045709c1405c101584bba89f14f9d9c771916"


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def git(*args, cwd=ROOT):
    return subprocess.check_output(["git", *args], cwd=cwd, text=True).strip()


def save(name, data):
    (Q / name).write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def diagnostics(path):
    result = []
    for line in path.read_text(encoding="utf-8").splitlines():
        match = re.match(r"^\s*(info|warning|error) - (.+) - (.+?):(\d+):(\d+) - (\S+)\s*$", line)
        if match:
            result.append((match[1], match[3].replace("\\", "/"), match[6], match[2].rstrip(".")))
    return Counter(result)


def dex_classes(data):
    assert data[:4] == b"dex\n"
    u32 = lambda offset: struct.unpack_from("<I", data, offset)[0]
    strings, types, count, classes = u32(60), u32(68), u32(96), u32(100)
    result = []
    for index in range(count):
        cls = u32(classes + index * 32)
        offset = u32(strings + u32(types + cls * 4) * 4)
        while data[offset] & 128:
            offset += 1
        offset += 1
        result.append(data[offset:data.index(b"\0", offset)].decode("utf-8", errors="replace"))
    return result


def main():
    source = json.loads((Q / "source.json").read_text())
    baseline = diagnostics(ROOT / "qa-evidence/phvr-next-001b/logs/analyzer.log")
    current = diagnostics(Q / "analyzer.log")
    result = {
        "tested_source": git("show", "-s", "--format=%H %T %P", "HEAD"),
        "lock_sha256": sha(ROOT / "pubspec.lock"),
        "analyzer": {"baseline": sum(baseline.values()), "actual": sum(current.values()),
                     "severity": dict(Counter(row[0] for row in current.elements())),
                     "added": list((current - baseline).elements()), "removed": list((baseline - current).elements()),
                     "comparison": "severity/path/code/message; positions omitted; baseline tested source 3c945cd"},
        "protected_tracked_byte_changes": [name for name, digest in source["tracked_inputs"].items() if sha(ROOT / name) != digest],
        "protected_git_delta": git("diff", BASE, "HEAD", "--name-only", "--", "lib", "test", "assets", "android", "web", "pubspec.yaml"),
        "accepted_worktrees": {},
    }
    for name, before in source["preserved"].items():
        path = ROOT.parent / name
        result["accepted_worktrees"][name] = {
            "head_equal": git("rev-parse", "HEAD", cwd=path) == before["head"],
            "status_equal": git("status", "--porcelain", cwd=path) == before["status"],
        }
    result["canonical_status_equal"] = git("status", "--porcelain", cwd=ROOT.parents[1]) == source["canonical_status"]
    bootstrap = json.loads((Q / "bootstrap.json").read_text())
    registrant = ROOT / "android/app/src/main/java/io/flutter/plugins/GeneratedPluginRegistrant.java"
    result["fresh_registrant_repeat_equal"] = sha(registrant) == bootstrap["registrant_sha256"] == sha(ROOT / "build/next003b-first-preparation/GeneratedPluginRegistrant.java")
    markers = [b"QA OFFLINE", b"Offline fixture forbids mutations", b"qa-learner@example.invalid",
               b"SYNTHETIC QA PREVIEW", b"QA_ONLY_NO_NETWORK", b"Disconnected synthetic journey error"]
    logos = {name: sha(ROOT / name) for name in ["assets/images/Pharmvrlogo.png", "assets/images/Pharmvrlogo2.png"]}
    result["logos"] = logos
    manifests = {}
    apk = ROOT / "build/app/outputs/flutter-apk/app-debug.apk"
    with zipfile.ZipFile(apk) as archive:
        classes = {cls for name in archive.namelist() if name.endswith(".dex") for cls in dex_classes(archive.read(name))}
        kernel = archive.read("assets/flutter_assets/kernel_blob.bin")
        result["android"] = {
            "sha256": sha(apk), "bytes": apk.stat().st_size, "class_count": len(classes),
            "generated_registrant_class_present": "Lio/flutter/plugins/GeneratedPluginRegistrant;" in classes,
            "native_plugin_classes": {name: "L" + cls.replace(".", "/") + ";" in classes for name, cls in bootstrap["native_classes"].items()},
            "fixture_markers": [m.decode() for m in markers if m in kernel],
            "logo_matches": {name: hashlib.sha256(archive.read("assets/flutter_assets/" + name)).hexdigest() == digest for name, digest in logos.items()},
            "contains_absolute_source_path": str(ROOT).replace("\\", "/").encode() in kernel,
        }
        manifests["android"] = [{"path": name, "bytes": archive.getinfo(name).file_size,
                                 "sha256": hashlib.sha256(archive.read(name)).hexdigest()}
                                for name in sorted(archive.namelist()) if not name.endswith("/")]
    signature = subprocess.run([
        "C:/Program Files/Android/Android Studio/jbr/bin/java.exe", "-jar",
        "C:/Users/farha/AppData/Local/Android/Sdk/build-tools/35.0.0/lib/apksigner.jar",
        "verify", "--print-certs", str(apk)], text=True, capture_output=True)
    result["android"]["public_signature_verification"] = {"exit": signature.returncode, "output": signature.stdout}
    assert signature.returncode == 0
    result["web"] = {}
    for mode in ["web", "web-policy-1", "web-policy-2"]:
        directory = ROOT / ("build/next003b-" + mode)
        manifests[mode] = [{"path": p.relative_to(directory).as_posix(), "sha256": sha(p), "bytes": p.stat().st_size}
                           for p in sorted(directory.rglob("*")) if p.is_file()]
        js = (directory / "main.dart.js").read_bytes()
        result["web"][mode] = {
            "file_count": len(manifests[mode]), "main_js_sha256": sha(directory / "main.dart.js"),
            "manifest_sha256": hashlib.sha256(json.dumps(manifests[mode], sort_keys=True).encode()).hexdigest(),
            "fixture_markers": [m.decode() for m in markers if m in js],
            "logo_matches": {name: sha(directory / "assets" / name) == digest for name, digest in logos.items()},
            "bootstrap_sha256": sha(directory / "flutter_bootstrap.js"),
            "service_worker_bytes": (directory / "flutter_service_worker.js").stat().st_size,
            "service_worker_versions": re.findall(r'serviceWorkerVersion\s*:\s*["\x27]?([0-9]+)', (directory / "flutter_bootstrap.js").read_text()),
        }
    historical = json.loads((ROOT / "qa-evidence/phvr-next-001b/web-artifact-manifests.json").read_text())
    previous = {row["path"]: row["sha256"] for row in next(item["files"] for item in historical if item["kind"] == "ordinary")}
    ordinary = {row["path"]: row["sha256"] for row in manifests["web"]}
    result["ordinary_web_vs_next001b_differences"] = [name for name in sorted(previous.keys() | ordinary.keys()) if previous.get(name) != ordinary.get(name)]
    policy1 = {x["path"]: x["sha256"] for x in manifests["web-policy-1"]}
    policy2 = {x["path"]: x["sha256"] for x in manifests["web-policy-2"]}
    result["policy_repeat_differences"] = [name for name in sorted(policy1.keys() | policy2.keys()) if policy1.get(name) != policy2.get(name)]
    sdk = Path("E:/Project IT/flutter")
    result["sdk_binary_hashes"] = {name: sha(sdk / name) for name in ["bin/cache/dart-sdk/bin/dart.exe", "bin/cache/flutter_tools.snapshot"]}
    result["sdk_head"] = git("rev-parse", "HEAD", cwd=sdk)
    result["sdk_tracked_clean"] = not git("status", "--porcelain", "--untracked-files=no", cwd=sdk)
    result["test_summary"] = [line for line in (Q / "offline-tests.log").read_text(encoding="utf-8").splitlines() if "All tests passed" in line]
    result["limits"] = ["Machine-local existing-cache bootstrap; clean-cache and independent machine NOT TESTED",
                        "APK class presence is not device runtime proof; physical phone/Quest NOT TESTED",
                        "Policy experiment is compile-only, not cache migration/update/rollback acceptance",
                        "No API/login/DB/BE-001/BE-006; explicit denial vs Resume UNKNOWN/CONFLICT; no release"]
    save("artifact-manifests.json", manifests)
    save("validation.json", result)
    assert sum(current.values()) == 390 and not result["analyzer"]["added"]
    assert not result["protected_tracked_byte_changes"] and not result["protected_git_delta"]
    assert result["fresh_registrant_repeat_equal"]
    assert result["android"]["generated_registrant_class_present"] and all(result["android"]["native_plugin_classes"].values())
    assert not result["android"]["fixture_markers"] and all(result["android"]["logo_matches"].values())
    assert all(not row["fixture_markers"] and all(row["logo_matches"].values()) for row in result["web"].values())
    assert result["sdk_tracked_clean"]
    lease = json.loads((Q / "LEASE.json").read_text())
    paths = sorted(p for p in lease["paths"] if (ROOT / p).is_file())
    (Q / "changed-paths.txt").write_text("\n".join(paths) + "\n")
    patch = subprocess.check_output(["git", "diff", "--binary", BASE, "HEAD", "--", "pubspec.lock", "toolchain", "scripts/toolchain"], cwd=ROOT)
    (Q / "source.patch").write_bytes(patch)
    patterns = {
        "private_key": r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----",
        "github_token": r"gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}",
        "bearer_value": r"Bearer [A-Za-z0-9_.=\-]{20,}",
        "aws_access_key": r"AKIA[0-9A-Z]{16}",
        "jwt": r"eyJ[A-Za-z0-9_\-]{15,}\.[A-Za-z0-9_\-]{15,}\.[A-Za-z0-9_\-]{15,}",
    }
    findings = []
    scanned = {}
    for name in paths:
        if name == "qa-evidence/phvr-next-003b/security.json":
            continue
        data = (ROOT / name).read_bytes()
        scanned[name] = hashlib.sha256(data).hexdigest()
        for kind, pattern in patterns.items():
            if re.search(pattern, data.decode("utf-8", errors="replace")):
                findings.append({"path": name, "type": kind})
    outgoing = git("rev-list", BASE + "..HEAD").splitlines()
    history_paths = set()
    for commit in outgoing:
        for name in git("diff-tree", "--no-commit-id", "--name-only", "-r", commit).splitlines():
            history_paths.add(name)
            assert name in lease["paths"], "Unleased outgoing history path: " + name
            data = subprocess.check_output(["git", "show", commit + ":" + name], cwd=ROOT).decode("utf-8", errors="replace")
            for kind, pattern in patterns.items():
                if re.search(pattern, data):
                    findings.append({"commit": commit, "path": name, "type": kind})
    save("security.json", {"scope": "Only outgoing task history and declared task files; no credential-store scan",
                           "scanned_sha256": scanned, "outgoing_commits": outgoing,
                           "outgoing_paths": sorted(history_paths), "findings": findings,
                           "manual_review": "No auth headers, account secrets, signing files, builds, cached metadata, DB records or sensitive learner content. Offline test log synthetic invalid-domain identities and REDACTED placeholders only.",
                           "private_destination": "farhamzah/pharmvr-flutter authenticated metadata verified PRIVATE; branch-only backup pending final gate"})
    assert not findings
    print(json.dumps({key: result[key] for key in ["tested_source", "analyzer", "android", "web", "policy_repeat_differences", "test_summary"]}, indent=2))


if __name__ == "__main__":
    main()
