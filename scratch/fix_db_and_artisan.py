import paramiko

def main():
    try:
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        client.connect('pharmvr.cloud', username='root', password='%n2G%4bsRpXYww')
        
        # Update DB_PASSWORD in /var/www/pharmvr/backend/.env
        # The correct one seems to be Pharmvr123
        cmd = "sed -i 's/DB_PASSWORD=.*/DB_PASSWORD=Pharmvr123/' /var/www/pharmvr/backend/.env"
        print(f"$ {cmd}")
        stdin, stdout, stderr = client.exec_command(cmd)
        print(stdout.read().decode())
        print(stderr.read().decode())
        
        # Now try artisan commands again
        commands = [
            "cd /var/www/pharmvr/backend && php artisan config:clear && php artisan cache:clear",
            "cd /var/www/pharmvr/backend && php artisan storage:link --force",
            "ls -la /var/www/pharmvr/backend/public/storage"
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
