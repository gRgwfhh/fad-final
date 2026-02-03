<?php

namespace App\Helpers;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Session;

class OnlineStatusHelper
{
    /**
     * Mark user as online and update last activity
     */
    public static function markOnline($role, $userId)
    {
        $table = match($role) {
            'admin' => 'admins',
            'head' => 'heads',
            'employee' => 'employees',
            default => null,
        };

        if ($table) {
            DB::table($table)->where('id', $userId)->update([
                'is_online' => true,
                'last_activity' => now(),
            ]);
        }
    }

    /**
     * Mark user as offline
     */
    public static function markOffline($role, $userId)
    {
        $table = match($role) {
            'admin' => 'admins',
            'head' => 'heads',
            'employee' => 'employees',
            default => null,
        };

        if ($table) {
            DB::table($table)->where('id', $userId)->update([
                'is_online' => false,
            ]);
        }
    }

    /**
     * Update last activity timestamp
     */
    public static function updateActivity($role, $userId)
    {
        $table = match($role) {
            'admin' => 'admins',
            'head' => 'heads',
            'employee' => 'employees',
            default => null,
        };

        if ($table) {
            DB::table($table)->where('id', $userId)->update([
                'last_activity' => now(),
            ]);
        }
    }

    /**
     * Get online users count for a specific role
     */
    public static function getOnlineCount($role)
    {
        $table = match($role) {
            'admin' => 'admins',
            'head' => 'heads',
            'employee' => 'employees',
            default => null,
        };

        if (!$table) {
            return 0;
        }

        return DB::table($table)->where('is_online', true)->count();
    }

    /**
     * Get offline users count for a specific role
     */
    public static function getOfflineCount($role)
    {
        $table = match($role) {
            'admin' => 'admins',
            'head' => 'heads',
            'employee' => 'employees',
            default => null,
        };

        if (!$table) {
            return 0;
        }

        return DB::table($table)->where('is_online', false)->count();
    }

    /**
     * Get total users count for a specific role
     */
    public static function getTotalCount($role)
    {
        $table = match($role) {
            'admin' => 'admins',
            'head' => 'heads',
            'employee' => 'employees',
            default => null,
        };

        if (!$table) {
            return 0;
        }

        return DB::table($table)->count();
    }
}
