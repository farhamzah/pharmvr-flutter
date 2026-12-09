#!/usr/bin/env python3
"""
Fix nginx cache config to prevent stale Flutter web app loading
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

    # Show current nginx config for frontend
    print("\n=== CURRENT NGINX FRONTEND CONFIG ===")
    run_cmd(client, "cat /etc/nginx/sites-enabled/pharmvr-frontend 2>/dev/null || cat /etc/nginx/sites-available/pharmvr-frontend 2>/dev/null")

    # Write a new nginx config for the frontend with proper cache-busting for critical files
    new_config = '''server {
    listen 8080;
    server_name pharmvr.cloud www.pharmvr.cloud;

    root /var/www/pharmvr-frontend;
    index index.html;

    # ── Critical Flutter files: NEVER cache (always fresh) ──────────────────
    location ~* ^/(flutter_service_worker\\.js|flutter_bootstrap\\.js|main\\.dart\\.js|index\\.html|manifest\\.json|version\\.json|\\.last_build_id)$ {
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        add_header Pragma "no-cache";
        add_header Expires "0";
        try_files $uri $uri/ /index.html;
    }

    # ── Flutter routing: allow SPA deep links ───────────────────────────────
    location / {
        try_files $uri $uri/ /index.html;
    }

    # ── Cacheable static assets (longer TTL ok for hashed assets) ───────────
    location ~* \\.(?:ico|css|gif|jpe?g|png|woff2?|eot|ttf|otf|svg)$ {
        expires 1M;
        access_log off;
        add_header Cache-Control "public";
    }

    # ── CanvasKit / WASM (can cache longer) ─────────────────────────────────
    location ~* \\.(?:wasm|js\\.symbols)$ {
        expires 6M;
        access_log off;
        add_header Cache-Control "public";
    }

    # SPA 404 fallback
    error_page 404 /index.html;

    listen 443 ssl;
    ssl_certificate /etc/letsencrypt/live/pharmvr.cloud/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/pharmvr.cloud/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
}
'''

    sftp = client.open_sftp()
    with sftp.file('/etc/nginx/sites-available/pharmvr-frontend', 'w') as f:
        f.write(new_config)
    sftp.close()
    print("New nginx config written!")

    # Test nginx config
    run_cmd(client, "nginx -t 2>&1")
    
    # Reload nginx
    run_cmd(client, "nginx -s reload && echo 'Nginx reloaded!'")
    
    # Verify cache headers are working
    print("\n=== TESTING CACHE HEADERS ===")
    run_cmd(client, "curl -s -I https://pharmvr.cloud/main.dart.js 2>/dev/null | grep -i 'cache\\|expires'")
    run_cmd(client, "curl -s -I https://pharmvr.cloud/flutter_service_worker.js 2>/dev/null | grep -i 'cache\\|expires'")
    
    client.close()
    print("\nDone!")

if __name__ == "__main__":
    main()
