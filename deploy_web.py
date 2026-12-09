#!/usr/bin/env python3
"""
PharmVR Web Deploy Script
Uploads Flutter web build to VPS via SSH/SCP
"""
import subprocess
import os
import sys

VPS_HOST = "pharmvr.cloud"
VPS_USER = "root"
VPS_PASS = "%n2G%4bsRpXYww"
REMOTE_PATH = "/var/www/pharmvr/frontend"
LOCAL_BUILD = r"e:\Flutter\pharmvrpro\build\web"

def run_ssh_command(cmd):
    """Run a command on the VPS via SSH using plink if available."""
    print(f"Running: {cmd}")
    # Use paramiko if available
    try:
        import paramiko
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        client.connect(VPS_HOST, username=VPS_USER, password=VPS_PASS, timeout=30)
        stdin, stdout, stderr = client.exec_command(cmd)
        out = stdout.read().decode()
        err = stderr.read().decode()
        client.close()
        if out:
            print(f"OUT: {out}")
        if err:
            print(f"ERR: {err}")
        return out, err
    except ImportError:
        print("paramiko not installed, trying scp command...")
        return None, None

def upload_via_scp():
    """Upload build files using SCP."""
    # Create a zip of the build output
    import zipfile
    import tempfile
    
    zip_path = os.path.join(tempfile.gettempdir(), "pharmvr_web.zip")
    print(f"Creating zip: {zip_path}")
    
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(LOCAL_BUILD):
            for file in files:
                full_path = os.path.join(root, file)
                arcname = os.path.relpath(full_path, LOCAL_BUILD)
                zf.write(full_path, arcname)
    
    size_mb = os.path.getsize(zip_path) / 1024 / 1024
    print(f"Zip created: {size_mb:.1f} MB")
    
    # Try to upload via SCP
    try:
        import paramiko
        from scp import SCPClient
        
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        client.connect(VPS_HOST, username=VPS_USER, password=VPS_PASS, timeout=30)
        
        print("Connected to VPS, uploading zip...")
        with SCPClient(client.get_transport()) as scp:
            scp.put(zip_path, '/tmp/pharmvr_web.zip')
        
        print("Zip uploaded, extracting...")
        # Extract and deploy
        commands = [
            f"rm -rf {REMOTE_PATH}_backup",
            f"cp -r {REMOTE_PATH} {REMOTE_PATH}_backup",
            f"rm -rf {REMOTE_PATH}/*",
            f"cd /tmp && unzip -o pharmvr_web.zip -d {REMOTE_PATH}",
            f"chown -R www-data:www-data {REMOTE_PATH}",
            "systemctl restart nginx",
        ]
        
        for cmd in commands:
            stdin, stdout, stderr = client.exec_command(cmd)
            out = stdout.read().decode()
            err = stderr.read().decode()
            print(f"CMD: {cmd}")
            if out:
                print(f"  OUT: {out[:200]}")
            if err:
                print(f"  ERR: {err[:200]}")
        
        client.close()
        print("Deployment complete!")
        return True
    except ImportError as e:
        print(f"Required package not available: {e}")
        print("Please install: pip install paramiko scp")
        return False

if __name__ == "__main__":
    print("PharmVR Web Deployment Script")
    print(f"Deploying to: {VPS_USER}@{VPS_HOST}:{REMOTE_PATH}")
    upload_via_scp()
