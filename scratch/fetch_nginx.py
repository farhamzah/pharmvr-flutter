import paramiko
import sys

def main():
    try:
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        client.connect('pharmvr.cloud', username='root', password='%n2G%4bsRpXYww')
        
        # Get all nginx site configs
        cmd = "cat /etc/nginx/sites-enabled/*"
        stdin, stdout, stderr = client.exec_command(cmd)
        content = stdout.read().decode('utf-8', 'ignore')
        
        with open('e:/Flutter/pharmvrpro/scratch/nginx_config.txt', 'w', encoding='utf-8') as f:
            f.write(content)
        
        print("Config saved to scratch/nginx_config.txt")
        client.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
