#!/usr/bin/env python3
"""
Final verification: Check main.dart.js contains the fix
"""
import paramiko

VPS_HOST = "pharmvr.cloud"
VPS_USER = "root"
VPS_PASS = "%n2G%4bsRpXYww"

def run_cmd(client, cmd, timeout=30):
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode('utf-8', errors='replace')
    err = stderr.read().decode('utf-8', errors='replace').strip()
    return out, err

def main():
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(VPS_HOST, username=VPS_USER, password=VPS_PASS, timeout=30)
    print("Connected!")

    # Search for the validateLoginPassword text in main.dart.js
    # The fix adds a new "validateLoginPassword" function
    cmd = "grep -c 'validateLoginPassword\\|Password must be at least 6' /var/www/pharmvr-frontend/main.dart.js 2>/dev/null"
    out, err = run_cmd(client, cmd)
    count = out.strip()
    print(f"\n=== FIX VERIFICATION ===")
    print(f"Occurrences of 'validateLoginPassword' in main.dart.js: {count}")
    
    if int(count) > 0:
        print("✅ FIX IS DEPLOYED: validateLoginPassword exists in main.dart.js")
    else:
        print("❌ FIX NOT DEPLOYED: validateLoginPassword NOT found in main.dart.js")
        print("The service may be serving old cached version, or the build was not uploaded")
    
    # Also check the mobile login button fix
    cmd2 = "grep -c 'LOGIN button always visible on mobile\\|Hamburger for secondary' /var/www/pharmvr-frontend/main.dart.js 2>/dev/null || echo '0'"
    out2, err2 = run_cmd(client, cmd2)
    print(f"\nMobile LOGIN button fix: {out2.strip()} occurrences (Flutter compiles out comments)")
    
    # Check the build_id matches our local build
    cmd3 = "cat /var/www/pharmvr-frontend/.last_build_id"
    out3, err3 = run_cmd(client, cmd3)
    print(f"\nBuild ID in VPS: {out3.strip()}")
    
    # Check main.dart.js file date
    cmd4 = "ls -la /var/www/pharmvr-frontend/main.dart.js"
    out4, err4 = run_cmd(client, cmd4)
    print(f"main.dart.js info: {out4.strip()}")
    
    # Check what Flutter version was used
    cmd5 = "grep -o 'Flutter [0-9.]*' /var/www/pharmvr-frontend/main.dart.js | head -1"
    out5, err5 = run_cmd(client, cmd5)
    print(f"Flutter version: {out5.strip()}")
    
    client.close()

if __name__ == "__main__":
    main()
