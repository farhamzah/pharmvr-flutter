#!/bin/sh
# PharmVR container entrypoint (KodyHost Cloud Autoscale / Cloud Run)
set -e

cd /var/www/html

export PORT="${PORT:-8080}"
export APACHE_MAX_WORKERS="${APACHE_MAX_WORKERS:-16}"

if [ -z "$APP_KEY" ]; then
    echo "[entrypoint] ERROR: APP_KEY is not set. Use the SAME key on every instance." >&2
    exit 1
fi

# Ephemeral dirs (container filesystem is reset on every new instance)
mkdir -p storage/framework/cache/data storage/framework/sessions \
         storage/framework/views storage/logs storage/app/public bootstrap/cache

# Cache config/routes/views/events using the runtime environment variables
php artisan optimize --no-interaction

# One-time dump import (DB_IMPORT_URL) and migrations (RUN_MIGRATIONS=true).
# Does nothing when neither is set. Instances serialize on a MySQL lock.
php artisan deploy:bootstrap --no-interaction

chown -R www-data:www-data storage bootstrap/cache

exec "$@"
