#!/usr/bin/env python3
"""
Ensure nginx config symlinks are correct and verify deployment
"""
import paramiko

VPS_HOST = "pharmvr.cloud"
VPS_USER = "root"
VPS_PASS = "%n2G%4bsRpXYww"

def run_cmd(client, cmd, timeout=30):
    print(f"\n$ {cmd}")
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode('utf-8', errors='replace').strip()
    err = stderr.read().decode('utf-8', errors='replace').strip()
    if out:
        print(out[:3000])
    if err:
        print(f"STDERR: {err[:300]}")
    return out, err

def main():
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(VPS_HOST, username=VPS_USER, password=VPS_PASS, timeout=30)
    print("Connected!")

    # Check symlinks
    print("\n=== NGINX SITES ENABLED ===")
    run_cmd(client, "ls -la /etc/nginx/sites-enabled/")
    
    # Check if pharmvr-frontend is a symlink to correct file 
    run_cmd(client, "readlink /etc/nginx/sites-enabled/pharmvr-frontend 2>/dev/null || echo 'NOT A SYMLINK'")
    
    # Show actual content that nginx loads
    run_cmd(client, "cat /etc/nginx/sites-enabled/pharmvr-frontend | grep -A5 'cache\\|expires\\|no-cache'")
    
    # Force update the symlink target
    print("\n=== COPYING CONFIG TO CORRECT LOCATION ===")
    run_cmd(client, "cat /etc/nginx/sites-available/pharmvr-frontend | head -20")
    
    # Check if the sites-enabled version matches what we wrote
    run_cmd(client, "diff /etc/nginx/sites-enabled/pharmvr-frontend /etc/nginx/sites-available/pharmvr-frontend 2>/dev/null && echo 'FILES ARE IDENTICAL' || echo 'FILES DIFFER'")
    
    # If symlink, the sites-available update should have propagated already
    # If not a symlink, need to copy
    run_cmd(client, "cp /etc/nginx/sites-available/pharmvr-frontend /etc/nginx/sites-enabled/pharmvr-frontend 2>/dev/null || echo 'Could not copy (may be symlink)'")
    
    # Re-read and verify
    print("\n=== VERIFYING NGINX CONFIG ===")
    run_cmd(client, "grep 'no-cache\\|expires' /etc/nginx/sites-enabled/pharmvr-frontend")
    run_cmd(client, "nginx -t 2>&1 && nginx -s reload && echo 'NGINX RELOADED'")
    
    # Final cache header test
    print("\n=== FINAL CACHE HEADER VERIFICATION ===")
    run_cmd(client, "curl -sI https://pharmvr.cloud/main.dart.js 2>/dev/null | grep -i 'cache\\|content-length\\|last-modified'")

    client.close()
    print("\nDone!")

if __name__ == "__main__":
    main()
