import paramiko

def main():
    host = 'pharmvr.cloud'
    user = 'root'
    password = '%n2G%4bsRpXYww'
    
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(host, username=user, password=password)
    
    configs = ['/etc/nginx/sites-enabled/admin-pharmvr', '/etc/nginx/sites-enabled/xr.pharmvr.cloud']
    
    for config in configs:
        print(f"Removing COOP from {config}...")
        cmd = f"sed -i '/Cross-Origin-Opener-Policy/d' {config}"
        client.exec_command(cmd)

    print("Restarting Nginx...")
    client.exec_command("systemctl restart nginx")
    client.close()
    print("Nginx cleaned successfully!")

if __name__ == "__main__":
    main()
