<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PasswordChangedAlert extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $userName,
        public string $changedAt,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Password Changed Successfully',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.password_changed_alert',
            with: [
                'userName' => $this->userName,
                'changedAt' => $this->changedAt,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
