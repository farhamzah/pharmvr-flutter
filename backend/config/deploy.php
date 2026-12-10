<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Container start-up tasks (php artisan deploy:bootstrap)
    |--------------------------------------------------------------------------
    |
    | DB_IMPORT_URL: HTTPS link to a mysqldump file (.sql or .sql.gz). Imported
    | once, only while the database is still empty. Remove it after the first
    | successful start. Used because the managed database only accepts
    | connections from inside the platform.
    |
    | RUN_MIGRATIONS: run "migrate --force" on start. Instances take a MySQL
    | lock first, so only one of them migrates at a time.
    |
    */

    'import_url' => env('DB_IMPORT_URL'),

    'run_migrations' => filter_var(env('RUN_MIGRATIONS', false), FILTER_VALIDATE_BOOLEAN),

    /*
    | RUN_SEED: on an empty database (no users yet), seed roles and reference
    | content and create the first super admin from ADMIN_EMAIL/ADMIN_PASSWORD.
    | The demo accounts of AdminUserSeeder/UserSeeder are never created.
    */
    'run_seed' => filter_var(env('RUN_SEED', false), FILTER_VALIDATE_BOOLEAN),
    'admin_email' => env('ADMIN_EMAIL'),
    'admin_password' => env('ADMIN_PASSWORD'),
    'admin_name' => env('ADMIN_NAME', 'PharmVR Super Admin'),

];
