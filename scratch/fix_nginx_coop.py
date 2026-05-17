import paramiko

def main():
    host = 'pharmvr.cloud'
    user = 'root'
    password = '%n2G%4bsRpXYww'
    
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(host, username=user, password=password)
    
    # Files to check
    configs = ['/etc/nginx/sites-enabled/admin-pharmvr', '/etc/nginx/sites-enabled/xr.pharmvr.cloud']
    
    header_line = '    add_header Cross-Origin-Opener-Policy same-origin-allow-popups;'

    for config in configs:
        print(f"Updating {config}...")
        # Add header after server {
        cmd = f"sed -i '/server {{/a \\{header_line}' {config}"
        client.exec_command(cmd)

    print("Restarting Nginx...")
    client.exec_command("systemctl restart nginx")
    client.close()
    print("Nginx headers updated successfully!")

if __name__ == "__main__":
    main()
