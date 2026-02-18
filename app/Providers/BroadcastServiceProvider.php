<?php

namespace App\Providers;

use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\ServiceProvider;

class BroadcastServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Use web middleware only (no auth middleware required for custom session auth)
        Broadcast::routes(['middleware' => ['web']]);

        require base_path('routes/channels.php');
    }
}
