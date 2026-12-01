<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Satu bentuk notifikasi untuk semua kejadian: pesan singkat dan tautan, di lonceng dan email.
 * Lonceng langsung tersimpan; email lewat antrean supaya SMTP lambat/gagal tidak menggagalkan approval.
 */
class Pemberitahuan extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public string $pesan, public string $url, public string $subjek = 'Pemberitahuan JDIH PTGM')
    {
        $this->afterCommit();
    }

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function viaConnections(): array
    {
        return ['database' => 'sync'];
    }

    public function toArray(object $notifiable): array
    {
        return ['pesan' => $this->pesan, 'url' => $this->url];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject($this->subjek)
            ->line($this->pesan)
            ->action('Buka di JDIH', url($this->url));
    }
}
