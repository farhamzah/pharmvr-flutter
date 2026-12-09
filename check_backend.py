#!/usr/bin/env python3
"""
Backend Update Script for PharmVR VPS
"""
import paramiko

VPS_HOST = "pharmvr.cloud"
VPS_USER = "root"
VPS_PASS = "%n2G%4bsRpXYww"

def run_cmd(client, cmd, timeout=60):
    print(f"\n$ {cmd}")
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode('utf-8', errors='replace').strip()
    err = stderr.read().decode('utf-8', errors='replace').strip()
    if out:
        print(out[:3000])
    if err and len(err) < 500:
        print(f"STDERR: {err}")
    return out, err

def main():
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(VPS_HOST, username=VPS_USER, password=VPS_PASS, timeout=30)
    print("Connected to VPS!")

    # Check current backend status
    print("\n=== BACKEND GIT STATUS ===")
    run_cmd(client, "cd /var/www/pharmvr/backend && git status")
    run_cmd(client, "cd /var/www/pharmvr/backend && git log --oneline -3")
    
    # Check what the settings route looks like on VPS
    print("\n=== API ROUTES CHECK ===")
    run_cmd(client, "grep -n 'settings\\|app/settings' /var/www/pharmvr/backend/routes/api.php")
    
    # Test settings endpoint directly
    print("\n=== DIRECT API TEST ===")
    run_cmd(client, "curl -s -w '\\nHTTP_STATUS:%{http_code}' https://admin.pharmvr.cloud/api/v1/app/settings")
    
    # Check if there's a local git repo we can pull from
    print("\n=== GIT REMOTE ===")
    run_cmd(client, "cd /var/www/pharmvr/backend && git remote -v 2>/dev/null")
    
    # Check the AppSettingController on VPS
    print("\n=== APP SETTING CONTROLLER ===")
    run_cmd(client, "cat /var/www/pharmvr/backend/app/Http/Controllers/Api/V1/App/AppSettingController.php 2>/dev/null || echo 'FILE NOT FOUND'")
    
    # Check middleware on backend/app/Http
    print("\n=== CHECK MIDDLEWARE ===")
    run_cmd(client, "ls /var/www/pharmvr/backend/app/Http/Middleware/")
    
    # Check the backend api routes on VPS  
    print("\n=== VPS API ROUTES ===")
    run_cmd(client, "grep -n 'settings\\|auth' /var/www/pharmvr/backend/routes/api.php | head -30")
    
    client.close()
    print("\n=== DONE! ===")

if __name__ == "__main__":
    main()
