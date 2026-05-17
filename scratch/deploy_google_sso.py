import paramiko
import os

def main():
    try:
        # VPS Credentials
        host = 'pharmvr.cloud'
        user = 'root'
        password = '%n2G%4bsRpXYww'
        remote_base = '/var/www/pharmvr/backend'
        local_base = 'e:/Flutter/pharmvrpro/backend'

        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        client.connect(host, username=user, password=password)
        
        sftp = client.open_sftp()

        # Files to sync
        files_to_sync = [
            'app/Http/Controllers/Api/V1/Auth/AuthController.php',
            'app/Services/AuthService.php',
            'app/Models/User.php',
            'routes/api.php',
            'database/migrations/2026_05_07_000000_add_google_id_to_users_table.php'
        ]

        for file_path in files_to_sync:
            local_path = os.path.join(local_base, file_path).replace('\\', '/')
            remote_path = os.path.join(remote_base, file_path).replace('\\', '/')
            
            print(f"Uploading {file_path}...")
            # Ensure remote directory exists
            remote_dir = os.path.dirname(remote_path)
            client.exec_command(f"mkdir -p {remote_dir}")
            
            sftp.put(local_path, remote_path)

        # Update .env on VPS
        print("Updating .env on VPS...")
        google_client_id = '6401373574-kgt4mkn38t8803knq2f3kd8l1k0hjcdr.apps.googleusercontent.com'
        google_client_secret = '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'
        
        env_cmds = [
            f"sed -i '/GOOGLE_CLIENT_ID=/d' {remote_base}/.env",
            f"sed -i '/GOOGLE_CLIENT_SECRET=/d' {remote_base}/.env",
            f"echo 'GOOGLE_CLIENT_ID={google_client_id}' >> {remote_base}/.env",
            f"echo 'GOOGLE_CLIENT_SECRET={google_client_secret}' >> {remote_base}/.env"
        ]
        for cmd in env_cmds:
            client.exec_command(cmd)

        # Fix permissions and run migration
        print("Running migrations and clearing cache on VPS...")
        final_cmds = [
            f"chown -R www-data:www-data {remote_base}",
            f"cd {remote_base} && php artisan migrate --force",
            f"cd {remote_base} && php artisan config:clear && php artisan cache:clear"
        ]
        
        for cmd in final_cmds:
            print(f"$ {cmd}")
            stdin, stdout, stderr = client.exec_command(cmd)
            out = stdout.read().decode()
            err = stderr.read().decode()
            if out: print(out)
            if err: print(f"Error: {err}")

        sftp.close()
        client.close()
        print("\nDeployment successful!")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
