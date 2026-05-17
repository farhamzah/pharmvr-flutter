import paramiko

def main():
    try:
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        client.connect('pharmvr.cloud', username='root', password='%n2G%4bsRpXYww')
        
        # Copy working .env from /root to /var/www
        # Then update APP_URL and APP_ENV for the new location
        commands = [
            "cp /root/pharmvr-laravel/backend/.env /var/www/pharmvr/backend/.env",
            "sed -i 's/APP_URL=.*/APP_URL=https:\\/\\/admin.pharmvr.cloud/' /var/www/pharmvr/backend/.env",
            "sed -i 's/APP_ENV=.*/APP_ENV=production/' /var/www/pharmvr/backend/.env",
            "sed -i 's/APP_DEBUG=.*/APP_DEBUG=false/' /var/www/pharmvr/backend/.env",
            "chown www-data:www-data /var/www/pharmvr/backend/.env",
            "cd /var/www/pharmvr/backend && php artisan config:clear && php artisan cache:clear",
            "cd /var/www/pharmvr/backend && php artisan storage:link --force"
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
