<?php

namespace App\Helpers;

use App\Mail\NewRequestNotification;
use App\Mail\SystemNotificationMail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class EmailNotificationHelper
{
    public static function sendHeadRequestNotification(
        int $headId,
        string $employeeName,
        string $requestType,
        string $department,
        int $requestId,
        string $employeeEmail
    ): void {
        if ($headId <= 0) {
            return;
        }

        $head = DB::table('heads')
            ->where('id', $headId)
            ->first();

        if (!$head || empty($head->email)) {
            return;
        }

        try {
            Mail::to($head->email)->queue(new NewRequestNotification(
                headName: trim((string) ($head->first_name ?? 'Head')),
                employeeName: trim($employeeName) !== '' ? trim($employeeName) : 'Employee',
                requestType: trim($requestType) !== '' ? trim($requestType) : 'Request',
                department: trim($department) !== '' ? trim($department) : 'Department',
                requestId: $requestId,
                employeeEmail: trim($employeeEmail) !== '' ? trim($employeeEmail) : 'N/A',
            ));
        } catch (\Throwable $e) {
            Log::warning('Head request notification email send failed', [
                'head_id' => $headId,
                'email' => $head->email,
                'request_type' => $requestType,
                'request_id' => $requestId,
                'error' => $e->getMessage(),
            ]);
        }
    }

    public static function sendToRecipient(string $recipientRole, int $recipientId, string $title, string $messageBody, ?string $actionUrl = null): void
    {
        if ($recipientId <= 0) {
            return;
        }

        $normalizedRole = strtolower(trim($recipientRole));
        $table = match ($normalizedRole) {
            'head' => 'heads',
            'employee' => 'employees',
            'admin' => 'admins',
            default => null,
        };

        if (!$table) {
            return;
        }

        $recipient = DB::table($table)->where('id', $recipientId)->first();
        if (!$recipient || empty($recipient->email)) {
            return;
        }

        $recipientName = self::resolveDisplayName($normalizedRole, $recipient);

        try {
            Mail::to($recipient->email)->queue(new SystemNotificationMail(
                recipientName: $recipientName,
                title: $title,
                messageBody: $messageBody,
                actionUrl: $actionUrl,
            ));
        } catch (\Throwable $e) {
            Log::warning('Notification email send failed', [
                'role' => $normalizedRole,
                'recipient_id' => $recipientId,
                'email' => $recipient->email,
                'title' => $title,
                'error' => $e->getMessage(),
            ]);
        }
    }

    private static function resolveDisplayName(string $role, object $recipient): string
    {
        if ($role === 'admin') {
            $first = trim((string) ($recipient->firstname ?? ''));
            $last = trim((string) ($recipient->lastname ?? ''));
            $full = trim($first . ' ' . $last);
            return $full !== '' ? $full : 'User';
        }

        $first = trim((string) ($recipient->first_name ?? ''));
        $last = trim((string) ($recipient->last_name ?? ''));
        $full = trim($first . ' ' . $last);

        return $full !== '' ? $full : 'User';
    }
}
