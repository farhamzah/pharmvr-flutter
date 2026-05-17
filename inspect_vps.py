#!/usr/bin/env python3
"""
VPS Inspection and Fix Script for PharmVR
"""
import paramiko

VPS_HOST = "pharmvr.cloud"
VPS_USER = "root"
VPS_PASS = "%n2G%4bsRpXYww"

def run_command(client, cmd):
    print(f"\n$ {cmd}")
    stdin, stdout, stderr = client.exec_command(cmd, timeout=30)
    out = stdout.read().decode().strip()
    err = stderr.read().decode().strip()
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

    # Check nginx config
    run_command(client, "cat /etc/nginx/sites-enabled/* 2>/dev/null || cat /etc/nginx/conf.d/*.conf 2>/dev/null")

    # Check where the web is actually served from
    run_command(client, "grep -r 'root' /etc/nginx/sites-enabled/ /etc/nginx/conf.d/ 2>/dev/null | grep -v '#'")
    
    # List web directories
    run_command(client, "ls -la /var/www/pharmvr/ 2>/dev/null || ls -la /var/www/ 2>/dev/null")
    
    # Check if nginx is running
    run_command(client, "systemctl status nginx | head -20")

    # Check what's in the html directory
    run_command(client, "ls -la /var/www/html/ 2>/dev/null")
    
    # Check nginx error log
    run_command(client, "tail -20 /var/log/nginx/error.log 2>/dev/null")
    
    client.close()

if __name__ == "__main__":
    main()
