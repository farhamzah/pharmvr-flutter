# syntax=docker/dockerfile:1
#
# PharmVR backend (Laravel 12, folder backend/) — image for KodyHost Cloud Autoscale.
# KodyHost builds the Dockerfile at the repository root, so the build context is
# the whole repo; .dockerignore keeps everything except backend/ out.
#
#   docker build -t pharmvr-backend .
#   docker run -p 8080:8080 --env-file backend/.env pharmvr-backend

############################
# 1. PHP dependencies
############################
FROM composer:2 AS vendor
WORKDIR /app

COPY backend/composer.json backend/composer.lock ./
RUN composer install \
        --no-dev \
        --no-scripts \
        --no-autoloader \
        --prefer-dist \
        --no-interaction \
        --no-progress \
        --ignore-platform-reqs

COPY backend/ .
RUN composer dump-autoload --optimize --no-dev --no-scripts

############################
# 2. Frontend assets (Vite + Tailwind for the Blade admin)
############################
FROM node:20-alpine AS assets
WORKDIR /app

COPY backend/package.json backend/package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY backend/vite.config.js ./
COPY backend/resources ./resources
COPY backend/public ./public
# Tailwind scans the vendor pagination views
COPY --from=vendor /app/vendor/laravel/framework/src/Illuminate/Pagination/resources/views ./vendor/laravel/framework/src/Illuminate/Pagination/resources/views
RUN npm run build

############################
# 3. Runtime
############################
FROM php:8.3-apache AS runtime

# Only what the app uses (keeps the build inside KodyHost's 10 minute limit):
# pdo_mysql = database, gd = image resize + dompdf, opcache = speed.
COPY --from=mlocati/php-extension-installer:2 /usr/bin/install-php-extensions /usr/local/bin/
RUN install-php-extensions pdo_mysql gd opcache \
    && a2enmod rewrite headers remoteip \
    && rm -f /etc/apache2/sites-enabled/000-default.conf

COPY backend/docker/php.ini /usr/local/etc/php/conf.d/zz-pharmvr.ini
COPY backend/docker/apache-vhost.conf /etc/apache2/sites-enabled/pharmvr.conf
COPY backend/docker/mpm-prefork.conf /etc/apache2/mods-available/mpm_prefork.conf
COPY backend/docker/entrypoint.sh /usr/local/bin/pharmvr-entrypoint
RUN sed -i 's/^Listen 80$/Listen ${PORT}/' /etc/apache2/ports.conf \
    && sed -i '/Listen 443/d' /etc/apache2/ports.conf \
    && sed -i 's/\r$//' /usr/local/bin/pharmvr-entrypoint \
    && chmod +x /usr/local/bin/pharmvr-entrypoint

WORKDIR /var/www/html

COPY --chown=www-data:www-data backend/ .
COPY --chown=www-data:www-data --from=vendor /app/vendor ./vendor
COPY --chown=www-data:www-data --from=assets /app/public/build ./public/build

RUN rm -rf docker \
    && mkdir -p storage/app/public storage/app/private \
        storage/framework/cache/data storage/framework/sessions storage/framework/views \
        storage/logs bootstrap/cache \
    && rm -f bootstrap/cache/*.php public/storage \
    && php artisan package:discover --ansi \
    && chown -R www-data:www-data storage bootstrap/cache

ENV PORT=8080 \
    APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    APACHE_MAX_WORKERS=16

EXPOSE 8080

ENTRYPOINT ["pharmvr-entrypoint"]
CMD ["apache2-foreground"]
