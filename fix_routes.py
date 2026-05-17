#!/usr/bin/env python3
"""
Fix api.php routes on VPS - move /app/settings outside auth middleware
"""
import paramiko

VPS_HOST = "pharmvr.cloud"
VPS_USER = "root"
VPS_PASS = "%n2G%4bsRpXYww"

def run_cmd(client, cmd, timeout=60):
    print(f"\n$ {cmd}")
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode('utf-8', errors='replace').strip()
    err = stderr.read().decode('utf-8', errors='replace').strip()
    if out:
        print(out[:3000])
    if err:
        print(f"STDERR: {err[:500]}")
    return out, err

def main():
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(VPS_HOST, username=VPS_USER, password=VPS_PASS, timeout=30)
    print("Connected to VPS!")

    # First, show the current api.php structure
    print("\n=== CURRENT API.PHP (lines 25-55) ===")
    run_cmd(client, "sed -n '25,55p' /var/www/pharmvr/backend/routes/api.php")
    
    # Check if /app/settings is inside auth:sanctum group
    # We need to move it to be BEFORE the auth middleware group
    print("\n=== CHECKING STRUCTURE ===")
    run_cmd(client, "grep -n 'sanctum\\|app/settings' /var/www/pharmvr/backend/routes/api.php")
    
    # Create a Python script to fix the routes file on the VPS
    fix_script = '''
import re

with open('/var/www/pharmvr/backend/routes/api.php', 'r') as f:
    content = f.read()

print("Original app/settings location:")
for i, line in enumerate(content.split("\\n"), 1):
    if "app/settings" in line:
        print(f"Line {i}: {line}")

# Check if already fixed (has public comment nearby)
if "// Public App Routes" in content and "app/settings" in content:
    # Check if app/settings is in the section before auth middleware
    public_section_pos = content.find("// Public App Routes")
    settings_pos = content.find("app/settings")
    sanctum_pos = content.find("auth:sanctum")
    
    if public_section_pos == -1:
        # add public comment and move settings route
        # Find the reset-password route and add settings after it
        old = "    Route::post(\'/auth/reset-password\', [AuthController::class, \'resetPassword\']);\\n"
        new = "    Route::post(\'/auth/reset-password\', [AuthController::class, \'resetPassword\']);\\n    // Public App Routes (Settings, etc)\\n    Route::get(\'/app/settings\', [AppSettingController::class, \'index\']);\\n"
        
        if old in content:
            content = content.replace(old, new)
            print("Added public settings route")
        
        # Remove old settings route from inside auth middleware
        old_in_middleware = "        Route::get(\'/app/settings\', [AppSettingController::class, \'index\']);\\n"
        if old_in_middleware in content:
            content = content.replace(old_in_middleware, "")
            print("Removed settings from middleware group")

with open('/var/www/pharmvr/backend/routes/api.php', 'w') as f:
    f.write(content)

print("Done! New structure:")
for i, line in enumerate(content.split("\\n"), 1):
    if "app/settings" in line or "reset-password" in line:
        print(f"Line {i}: {line}")
'''
    
    # Write and run the fix script
    sftp = client.open_sftp()
    with sftp.file('/tmp/fix_routes.py', 'w') as f:
        f.write(fix_script)
    sftp.close()
    
    print("\n=== RUNNING FIX SCRIPT ===")
    run_cmd(client, "python3 /tmp/fix_routes.py")
    
    # More direct approach - use sed to fix the routes
    print("\n=== CHECKING CURRENT STRUCTURE ===")
    run_cmd(client, "grep -n 'app/settings\\|auth:sanctum\\|reset-password\\|Public App' /var/www/pharmvr/backend/routes/api.php")

    # The real fix: directly edit the file using Python on VPS
    direct_fix = """
with open('/var/www/pharmvr/backend/routes/api.php', 'r') as f:
    lines = f.readlines()

# Find the app/settings line and sanctum middleware start
settings_line = None
sanctum_line = None 
for i, line in enumerate(lines):
    if "app/settings" in line:
        settings_line = i
    if "auth:sanctum" in line:
        sanctum_line = i

print(f"settings at line {settings_line+1}, sanctum at line {sanctum_line+1}")

if settings_line is not None and sanctum_line is not None:
    # Check if settings is inside the sanctum middleware (after sanctum_line)
    if settings_line > sanctum_line:
        print("FIXING: Moving settings route outside auth middleware")
        # Remove the settings line from inside middleware
        settings_content = lines[settings_line]
        # Dedent (was 8 spaces, should be 4)
        fixed_line = "    " + settings_content.lstrip()
        
        # Remove from current position
        lines.pop(settings_line)
        
        # Find the reset-password route to insert after it
        for j, line in enumerate(lines):
            if "reset-password" in line and "auth/reset" in line:
                # Insert comment and route after this line
                lines.insert(j+1, "    // Public App Routes (Settings, etc)\\n")
                lines.insert(j+2, fixed_line)
                print(f"Inserted at line {j+2}")
                break
        
        with open('/var/www/pharmvr/backend/routes/api.php', 'w') as f:
            f.writelines(lines)
        print("File saved!")
    else:
        print("Settings route is already outside auth middleware - OK")
else:
    print(f"Could not find: settings={settings_line}, sanctum={sanctum_line}")
"""

    sftp = client.open_sftp()
    with sftp.file('/tmp/fix_routes2.py', 'w') as f:
        f.write(direct_fix)
    sftp.close()
    
    print("\n=== RUNNING DIRECT FIX ===")
    run_cmd(client, "python3 /tmp/fix_routes2.py")
    
    # Verify the fix
    print("\n=== VERIFYING FIX ===")
    run_cmd(client, "grep -n 'app/settings\\|auth:sanctum\\|reset-password\\|Public App' /var/www/pharmvr/backend/routes/api.php")
    
    # Clear Laravel cache
    print("\n=== CLEARING LARAVEL CACHE ===")
    run_cmd(client, "cd /var/www/pharmvr/backend && php artisan route:clear 2>&1")
    run_cmd(client, "cd /var/www/pharmvr/backend && php artisan cache:clear 2>&1")
    run_cmd(client, "cd /var/www/pharmvr/backend && php artisan config:clear 2>&1")
    
    # Test the endpoint
    print("\n=== TESTING ENDPOINT ===")
    run_cmd(client, "curl -s -w '\\nHTTP_STATUS:%{http_code}' https://admin.pharmvr.cloud/api/v1/app/settings")
    
    client.close()
    print("\n=== DONE! ===")

if __name__ == "__main__":
    main()
