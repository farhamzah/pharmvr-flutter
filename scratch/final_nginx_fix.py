import paramiko

def main():
    host = 'pharmvr.cloud'
    user = 'root'
    password = '%n2G%4bsRpXYww'
    
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(host, username=user, password=password)
    
    configs = [
        '/etc/nginx/sites-enabled/admin-pharmvr', 
        '/etc/nginx/sites-enabled/xr.pharmvr.cloud',
        '/etc/nginx/sites-enabled/pharmvr-frontend'
    ]
    
    headers = [
        '    add_header Cross-Origin-Opener-Policy "same-origin-allow-popups" always;',
        '    add_header Cross-Origin-Embedder-Policy "unsafe-none" always;'
    ]

    for config in configs:
        print(f"Applying official Google OAuth headers to {config}...")
        # Remove old ones
        client.exec_command(f"sed -i '/Cross-Origin-Opener-Policy/d' {config}")
        client.exec_command(f"sed -i '/Cross-Origin-Embedder-Policy/d' {config}")
        
        # Add new ones
        for header in headers:
            client.exec_command(f"sed -i '/server {{/a \\{header}' {config}")

    print("Restarting Nginx...")
    client.exec_command("systemctl restart nginx")
    client.close()
    print("Nginx headers applied successfully!")

if __name__ == "__main__":
    main()
