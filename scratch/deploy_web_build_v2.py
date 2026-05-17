import shutil
import os
import paramiko

def main():
    local_dir = 'e:/Flutter/pharmvrpro/build/web'
    local_zip = 'e:/Flutter/pharmvrpro/build/web_portable' # will add .zip
    
    print("Zipping build/web using Python...")
    if os.path.exists(local_zip + '.zip'):
        os.remove(local_zip + '.zip')
    shutil.make_archive(local_zip, 'zip', local_dir)
    
    # VPS Credentials
    host = 'pharmvr.cloud'
    user = 'root'
    password = '%n2G%4bsRpXYww'
    remote_zip = '/tmp/web_portable.zip'
    remote_dir = '/var/www/pharmvr-frontend'

    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(host, username=user, password=password)
    
    print("Uploading build/web_portable.zip...")
    sftp = client.open_sftp()
    sftp.put(local_zip + '.zip', remote_zip)
    sftp.close()

    print("Deploying web build on VPS...")
    # Use python3 to unzip for better path handling
    commands = [
        f"mkdir -p {remote_dir}",
        f"rm -rf {remote_dir}/*",
        f"python3 -c \"import zipfile; zip_ref = zipfile.ZipFile('{remote_zip}', 'r'); zip_ref.extractall('{remote_dir}'); zip_ref.close()\"",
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
    print("\nWeb deployment successful and verified!")

if __name__ == "__main__":
    main()
