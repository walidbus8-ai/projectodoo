<?php

namespace App\Providers;

use App\Interfaces\OdooServiceInterface;
use App\Services\MockOdooService;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(OdooServiceInterface::class, MockOdooService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
