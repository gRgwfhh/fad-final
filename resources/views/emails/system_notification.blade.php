<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; border-radius: 8px; }
        .header { background-color: #091538; color: white; padding: 20px; border-radius: 8px 8px 0 0; margin: -20px -20px 20px -20px; }
        .header h1 { margin: 0; font-size: 22px; }
        .body { background-color: white; padding: 16px; border-left: 4px solid #091538; margin: 20px 0; }
        .button { display: inline-block; padding: 12px 24px; background-color: #091538; color: white !important; text-decoration: none; border-radius: 4px; margin: 12px 0; font-weight: bold; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>{{ $title }}</h1>
        </div>

        <p>Hello <strong>{{ $recipientName }}</strong>,</p>

        <div class="body">
            <p>{{ $messageBody }}</p>
        </div>

        @if(!empty($actionUrl))
            <a href="{{ $actionUrl }}" class="button">Open Request Portal</a>
        @endif

        <div class="footer">
            <p>Thanks,<br>
            <strong>{{ config('app.name') }} System</strong></p>
            <p><strong>Do Not Reply:</strong> This is an automated email. Please do not reply to this message.</p>
        </div>
    </div>
</body>
</html>
