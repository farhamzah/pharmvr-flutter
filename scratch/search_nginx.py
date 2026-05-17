import paramiko

def main():
    host = 'pharmvr.cloud'
    user = 'root'
    password = '%n2G%4bsRpXYww'
    
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(host, username=user, password=password)
    
    print("Searching for pharmvr.cloud in Nginx configs...")
    stdin, stdout, stderr = client.exec_command('grep -r "pharmvr.cloud" /etc/nginx/')
    print(stdout.read().decode())
    
    client.close()

if __name__ == "__main__":
    main()
