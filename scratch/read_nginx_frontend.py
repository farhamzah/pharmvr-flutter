import paramiko

def main():
    host = 'pharmvr.cloud'
    user = 'root'
    password = '%n2G%4bsRpXYww'
    
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(host, username=user, password=password)
    
    stdin, stdout, stderr = client.exec_command('cat /etc/nginx/sites-enabled/pharmvr-frontend')
    print(stdout.read().decode('utf-8'))
    
    client.close()

if __name__ == "__main__":
    main()
