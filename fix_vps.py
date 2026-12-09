#!/usr/bin/env python3
"""
VPS Fix Script for PharmVR - Move files to correct path and fix nginx
"""
import paramiko
import sys

VPS_HOST = "pharmvr.cloud"
VPS_USER = "root"
VPS_PASS = "%n2G%4bsRpXYww"

def run_command(client, cmd):
    print(f"\n$ {cmd}")
    stdin, stdout, stderr = client.exec_command(cmd, timeout=60)
    out = stdout.read().decode('utf-8', errors='replace').strip()
    err = stderr.read().decode('utf-8', errors='replace').strip()
    if out:
        print(out)
    if err:
        print(f"ERR: {err}")
    return out, err

def main():
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(VPS_HOST, username=VPS_USER, password=VPS_PASS, timeout=30)
    print("Connected to VPS!")

    # Check nginx config for the frontend path
    print("\n=== NGINX CONFIG ===")
    run_command(client, "grep -A2 'pharmvr.cloud' /etc/nginx/sites-enabled/* 2>/dev/null | grep root")
    
    # Check what's currently in /var/www/pharmvr-frontend
    print("\n=== FRONTEND DIRS ===")
    run_command(client, "ls -la /var/www/pharmvr-frontend/ 2>/dev/null | head -20")
    run_command(client, "ls -la /var/www/pharmvr/frontend/ 2>/dev/null | head -20")
    
    # Check where nginx serves from for pharmvr.cloud
    print("\n=== NGINX PHARMVR CONFIG ===")
    run_command(client, "cat /etc/nginx/sites-enabled/pharmvr 2>/dev/null || cat /etc/nginx/sites-enabled/pharmvr.cloud 2>/dev/null || grep -l 'pharmvr.cloud' /etc/nginx/sites-enabled/* 2>/dev/null")
    
    # The nginx config shows root /var/www/pharmvr-frontend
    # But we uploaded to /var/www/pharmvr/frontend
    # Let's copy the files to the right place
    print("\n=== COPYING FILES TO CORRECT PATH ===")
    run_command(client, "mkdir -p /var/www/pharmvr-frontend")
    run_command(client, "cp -rf /var/www/pharmvr/frontend/* /var/www/pharmvr-frontend/")
    run_command(client, "chown -R www-data:www-data /var/www/pharmvr-frontend")
    run_command(client, "chmod -R 755 /var/www/pharmvr-frontend")
    
    # Verify the copy
    print("\n=== VERIFY FRONTEND ===")
    run_command(client, "ls -la /var/www/pharmvr-frontend/ | head -20")
    run_command(client, "cat /var/www/pharmvr-frontend/.last_build_id 2>/dev/null || echo 'no build id file'")
    
    # Test nginx config
    print("\n=== NGINX TEST ===")
    run_command(client, "nginx -t 2>&1")
    
    # Reload nginx
    print("\n=== RELOADING NGINX ===")
    run_command(client, "systemctl reload nginx 2>&1 || nginx -s reload 2>&1")

    # Check Laravel logs
    print("\n=== LARAVEL LOGS ===")
    run_command(client, "tail -30 /var/www/pharmvr/backend/storage/logs/laravel.log 2>/dev/null")

    client.close()
    print("\nDone!")

if __name__ == "__main__":
    main()
