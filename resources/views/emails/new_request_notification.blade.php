<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9f9f9;
            border-radius: 8px;
        }
        .header {
            background-color: #091538;
            color: white;
            padding: 20px;
            border-radius: 8px 8px 0 0;
            margin: -20px -20px 20px -20px;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
        }
        .details {
            background-color: white;
            padding: 15px;
            border-left: 4px solid #091538;
            margin: 20px 0;
        }
        .details p {
            margin: 8px 0;
        }
        .button {
            display: inline-block;
            padding: 12px 30px;
            background-color: #091538;
            color: white;
            text-decoration: none;
            border-radius: 4px;
            margin: 20px 0;
            font-weight: bold;
        }
        .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            font-size: 12px;
            color: #666;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>New Request Submitted</h1>
        </div>

        <p>Hello <strong>{{ $headName }}</strong>,</p>

        <p>A new <strong>{{ $requestType }}</strong> request has been submitted to you by <strong>{{ $employeeName }}</strong>.</p>

        <div class="details">
            <p><strong>Request Details:</strong></p>
            <p><strong>Request ID:</strong> #{{ $requestId }}</p>
            <p><strong>Type:</strong> {{ $requestType }}</p>
            <p><strong>Department:</strong> {{ $department }}</p>
            <p><strong>Submitted by:</strong> {{ $employeeName }} ({{ $employeeEmail }})</p>
            <p><strong>Submission Date:</strong> {{ now()->format('F d, Y \a\t g:i A') }}</p>
        </div>

        <a href="{{ url('/head/requests') }}" class="button">View Request Details</a>

        <p>Please review and take appropriate action on this request.</p>

        <p>If you have any questions or need additional information, please contact {{ $employeeName }} at {{ $employeeEmail }}.</p>

        <div class="footer">
            <p>Thanks,<br>
            <strong>{{ config('app.name') }} System</strong></p>
            <p><strong>Do Not Reply:</strong> This is an automated email. Please do not reply to this message.</p>
        </div>
    </div>
</body>
</html>
