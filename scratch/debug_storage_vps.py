import paramiko

def main():
    try:
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        client.connect('pharmvr.cloud', username='root', password='%n2G%4bsRpXYww')
        
        # PHP script to check storage existence and path
        php_code = """<?php
include 'vendor/autoload.php';
$app = include 'bootstrap/app.php';
$app->make('Illuminate\\Contracts\\Console\\Kernel')->bootstrap();
$disk = Illuminate\\Support\\Facades\\Storage::disk('public');
$file = 'settings/1773931060_EXxe7HsyWX.jpg';
echo $disk->exists($file) ? 'EXISTS' : 'NOT FOUND';
echo ' | Path: ' . $disk->path($file);
"""
        # Save to a temporary file on VPS
        sftp = client.open_sftp()
        with sftp.file('/tmp/debug_storage.php', 'w') as f:
            f.write(php_code)
        sftp.close()
        
        cmd = "cd /var/www/pharmvr/backend && php /tmp/debug_storage.php"
        print(f"$ {cmd}")
        stdin, stdout, stderr = client.exec_command(cmd)
        print(stdout.read().decode())
        print(stderr.read().decode())
        
        client.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
