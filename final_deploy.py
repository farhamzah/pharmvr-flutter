#!/usr/bin/env python3
"""
Final VPS Deploy Fix for PharmVR  
"""
import paramiko

VPS_HOST = "pharmvr.cloud"
VPS_USER = "root"
VPS_PASS = "%n2G%4bsRpXYww"

def run_cmd(client, cmd):
    print(f"\n$ {cmd}")
    stdin, stdout, stderr = client.exec_command(cmd, timeout=60)
    out = stdout.read().decode('utf-8', errors='replace').strip()
    err = stderr.read().decode('utf-8', errors='replace').strip()
    if out:
        print(out[:2000])
    if err and 'ERR' not in err:
        print(f"STDERR: {err[:500]}")
    return out, err

def main():
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(VPS_HOST, username=VPS_USER, password=VPS_PASS, timeout=30)
    print("Connected!")

    # 1. Copy ALL files including hidden files from new upload to nginx path
    print("\n=== DEPLOYING NEW BUILD TO NGINX PATH ===")
    run_cmd(client, "rsync -av --delete /var/www/pharmvr/frontend/ /var/www/pharmvr-frontend/")
    
    # 2. Fix permissions
    run_cmd(client, "chown -R www-data:www-data /var/www/pharmvr-frontend/")
    run_cmd(client, "find /var/www/pharmvr-frontend -type f -exec chmod 644 {} \\;")
    run_cmd(client, "find /var/www/pharmvr-frontend -type d -exec chmod 755 {} \\;")

    # 3. Verify build_id matches newest deploy
    run_cmd(client, "cat /var/www/pharmvr-frontend/.last_build_id")
    run_cmd(client, "cat /var/www/pharmvr/frontend/.last_build_id")
    
    # 4. Clear nginx cache
    run_cmd(client, "find /var/cache/nginx -type f -delete 2>/dev/null; echo 'cache cleared'")
    
    # 5. Reload nginx
    run_cmd(client, "nginx -s reload && echo 'Nginx reloaded!'")
    
    # 6. Check recently modified frontend files
    run_cmd(client, "ls -la /var/www/pharmvr-frontend/")
    
    # 7. Test backend API
    run_cmd(client, "curl -s -o /dev/null -w '%{http_code}' https://admin.pharmvr.cloud/api/v1/app/settings")
    run_cmd(client, "curl -s https://admin.pharmvr.cloud/api/v1/app/settings | python3 -c \"import json,sys; d=json.load(sys.stdin); print('SUCCESS:', d.get('success'))\" 2>/dev/null || echo 'API response check failed'")

    # 8. Check backend git status
    run_cmd(client, "cd /var/www/pharmvr/backend && git log --oneline -5")

    client.close()
    print("\n=== DONE! ===")

if __name__ == "__main__":
    main()
