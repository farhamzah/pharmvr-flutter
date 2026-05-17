#!/usr/bin/env python3
"""
Force clear service worker cache on VPS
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
        print(out[:2000])
    if err:
        print(f"STDERR: {err[:300]}")
    return out, err

def main():
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(VPS_HOST, username=VPS_USER, password=VPS_PASS, timeout=30)
    print("Connected!")

    # Check current service worker
    print("\n=== FLUTTER SERVICE WORKER ===")
    run_cmd(client, "cat /var/www/pharmvr-frontend/flutter_service_worker.js")

    # Check what version/build_id is deployed  
    print("\n=== BUILD IDs ===")
    run_cmd(client, "cat /var/www/pharmvr-frontend/.last_build_id")
    run_cmd(client, "cat /var/www/pharmvr-frontend/version.json")
    
    # Add Cache-Control headers to nginx config to prevent caching
    print("\n=== CHECKING NGINX CACHE HEADERS ===")
    run_cmd(client, "grep -n 'cache\\|Cache\\|no-cache\\|expires' /etc/nginx/sites-enabled/* 2>/dev/null | head -20")

    # Update nginx to send no-cache header for flutter service worker and main.dart.js
    print("\n=== VERIFY MAIN.DART.JS IS UPDATED ===")
    run_cmd(client, "ls -la /var/www/pharmvr-frontend/main.dart.js")
    run_cmd(client, "md5sum /var/www/pharmvr-frontend/main.dart.js")
    
    # Check if the flutter_bootstrap.js is the new version  
    run_cmd(client, "head -5 /var/www/pharmvr-frontend/flutter_bootstrap.js")
    run_cmd(client, "head -5 /var/www/pharmvr-frontend/index.html")
    
    # Add no-cache headers for the key files in nginx
    print("\n=== ADDING NO-CACHE HEADERS FOR KEY FILES ===")
    
    # Read the current nginx config
    run_cmd(client, "cat /etc/nginx/sites-enabled/pharmvr")
    
    client.close()
    print("\nDone!")

if __name__ == "__main__":
    main()
