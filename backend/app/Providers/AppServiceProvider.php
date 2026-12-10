<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\URL;
use App\Models\Permission;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Schema::defaultStringLength(191);

        if (config('app.force_root_url')) {
            $appUrl = rtrim((string) config('app.url'), '/');
            URL::forceRootUrl($appUrl);
            if (str_starts_with($appUrl, 'https://')) {
                URL::forceScheme('https');
            }
        }
        \App\Models\User::observe(\App\Observers\UserObserver::class);

        // RBAC Gates: Dynamic Permission Check
        // Guard against missing DB connection (e.g. during testing bootstrap)
        try {
            if (Schema::hasTable('permissions')) {
                Permission::get()->each(function ($permission) {
                    Gate::define($permission->name, function ($user) use ($permission) {
                        return $user->hasPermission($permission);
                    });
                });
            }
        } catch (\Exception $e) {
            // Silently fail if DB is not available or migration hasn't run
        }

        // Backward compatibility for existing hardcoded roles
        Gate::define('access-admin', function ($user) {
            return in_array($user->role, ['admin', 'super_admin']) || $user->roles->count() > 0;
        });
    }
}
