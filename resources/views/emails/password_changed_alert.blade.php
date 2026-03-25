<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; border-radius: 8px; }
        .header { background-color: #091538; color: white; padding: 20px; border-radius: 8px 8px 0 0; margin: -20px -20px 20px -20px; }
        .header h1 { margin: 0; font-size: 22px; }
        .details { background-color: white; padding: 16px; border-left: 4px solid #091538; margin: 20px 0; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Password Changed</h1>
        </div>

        <p>Hello <strong>{{ $userName }}</strong>,</p>

        <p>Your account password was changed successfully.</p>

        <div class="details">
            <p><strong>Name:</strong> {{ $userName }}</p>
            <p><strong>Date & Time Changed:</strong> {{ $changedAt }}</p>
        </div>

        <p>If this was not you, please contact your system administrator immediately.</p>

        <div class="footer">
            <p>Thanks,<br>
            <strong>{{ config('app.name') }} System</strong></p>
            <p><strong>Do Not Reply:</strong> This is an automated email. Please do not reply to this message.</p>
        </div>
    </div>
</body>
</html>
