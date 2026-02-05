<?php

namespace App\Helpers;

use Illuminate\Support\Facades\DB;

class AuditLogger
{
    /**
     * Log an action to the audit_logs table
     *
     * @param string $role The role of the user (admin, head, employee)
     * @param string $userName The full name of the user
     * @param string $action The action performed (Login, Logout, etc.)
     * @param string|null $email The email of the user
     * @param string|null $details Additional details about the action
     * @return void
     */
    public static function log($role, $userName, $action, $email = null, $details = null)
    {
        DB::table('audit_logs')->insert([
            'role' => $role,
            'user_name' => $userName,
            'email' => $email,
            'action' => $action,
            'details' => $details,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
