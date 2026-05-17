import paramiko

def main():
    host = 'pharmvr.cloud'
    user = 'root'
    password = '%n2G%4bsRpXYww'
    
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(host, username=user, password=password)
    
    configs = ['/etc/nginx/sites-enabled/admin-pharmvr', '/etc/nginx/sites-enabled/xr.pharmvr.cloud']
    
    header_line = '    add_header Cross-Origin-Opener-Policy "unsafe-none" always;'

    for config in configs:
        print(f"Force relaxing COOP on {config}...")
        # First remove any existing ones to avoid duplicates
        client.exec_command(f"sed -i '/Cross-Origin-Opener-Policy/d' {config}")
        # Add the new one after server {
        client.exec_command(f"sed -i '/server {{/a \\{header_line}' {config}")

    print("Restarting Nginx...")
    client.exec_command("systemctl restart nginx")
    client.close()
    print("Nginx headers forced successfully!")

if __name__ == "__main__":
    main()
