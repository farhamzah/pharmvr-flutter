import paramiko

def main():
    try:
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        client.connect('pharmvr.cloud', username='root', password='%n2G%4bsRpXYww')
        
        commands = [
            "cat /root/pharmvr-laravel/backend/.env | grep APP_ENV",
            "ls -ld /root/pharmvr-laravel/backend/storage/app/public/settings",
            "ls -la /root/pharmvr-laravel/backend/storage/app/public/settings | tail -5",
            "ps aux | grep php-fpm",
            "whoami"
        ]
        
        for cmd in commands:
            print(f"\n$ {cmd}")
            stdin, stdout, stderr = client.exec_command(cmd)
            print(stdout.read().decode())
            print(stderr.read().decode())
            
        client.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
