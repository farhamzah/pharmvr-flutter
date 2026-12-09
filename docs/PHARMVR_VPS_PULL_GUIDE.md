# PharmVR VPS Pull Guide

This guide is for pulling the stable local release to the VPS after QA approval.
Do not run these commands until the deploy window is confirmed.

## 1. Backend Laravel

```bash
cd ~/pharmvr-laravel
git pull origin main
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan db:seed --class=EducationModuleSeeder --force
php artisan config:clear
php artisan route:clear
php artisan cache:clear
php artisan view:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache
systemctl restart php8.2-fpm
```

## 2. Flutter Web

```bash
cd ~/pharmvr-flutter
git pull origin main
flutter pub get
flutter build web

# Copy build/web to the configured Nginx web root.
# Example only; adjust if the VPS path differs.
cp -a build/web/. /var/www/pharmvr-frontend/
chown -R www-data:www-data /var/www/pharmvr-frontend
```

## 3. WebXR

```bash
cd ~/pharmvr-webxr
git pull origin main
npm ci
NODE_OPTIONS="--max-old-space-size=1536" npm run build
systemctl restart pharmvr-webxr
```

## 4. Nginx

```bash
nginx -t
systemctl reload nginx
```

## 5. Smoke Test

- Open `https://pharmvr.cloud`.
- Open `https://xr.pharmvr.cloud/lobby` without token; it should show Login Required and not render the scene.
- Login with a QA user.
- Check Dashboard final card / active Production Path card.
- Open Production Path Report.
- Confirm certificate card and Open/Download certificate.
- Open Education Center; it should show 11 PharmVR CPOB non-sterile tablet modules.
- Confirm no legacy `/api/v1/edukasi/5` request appears in browser/network logs.

## Notes

- Do not copy local `.env`, tokens, logs, or `google-services.json` from the workstation.
- `android/app/google-services.json` remains a local Firebase secret and is not required for the normal Laravel Sanctum flow.
- If WebXR has no new commit, pulling it is optional; restart only when the build or env changed.
