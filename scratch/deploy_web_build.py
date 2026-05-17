import paramiko
import os

def main():
    try:
        host = 'pharmvr.cloud'
        user = 'root'
        password = '%n2G%4bsRpXYww'
        local_zip = 'e:/Flutter/pharmvrpro/build/web.zip'
        remote_zip = '/tmp/web.zip'
        remote_dir = '/var/www/pharmvr-frontend'

        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        client.connect(host, username=user, password=password)
        
        print("Uploading build/web.zip...")
        sftp = client.open_sftp()
        sftp.put(local_zip, remote_zip)
        sftp.close()

        print("Deploying web build on VPS...")
        commands = [
            f"mkdir -p {remote_dir}",
            f"rm -rf {remote_dir}/*",
            f"apt-get install -y unzip", # Ensure unzip is installed
            f"unzip -o {remote_zip} -d {remote_dir}",
            f"chown -R www-data:www-data {remote_dir}",
            f"chmod -R 755 {remote_dir}",
            f"rm {remote_zip}"
        ]

        for cmd in commands:
            print(f"$ {cmd}")
            stdin, stdout, stderr = client.exec_command(cmd)
            out = stdout.read().decode()
            err = stderr.read().decode()
            if out: print(out)
            if err: print(f"Error: {err}")

        client.close()
        print("\nWeb deployment successful!")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
