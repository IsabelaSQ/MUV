<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * E-mail de redefinição de senha em português, apontando para a página
 * /redefinir-senha do site (que só funciona com o token deste link).
 */
class ResetPasswordNotification extends Notification
{
    public function __construct(#[\SensitiveParameter] public string $token) {}

    /**
     * @return list<string>
     */
    public function via(User $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(User $notifiable): MailMessage
    {
        $url = rtrim((string) config('app.url'), '/').'/redefinir-senha?'.http_build_query([
            'token' => $this->token,
            'email' => $notifiable->getEmailForPasswordReset(),
        ]);
        $minutes = config('auth.passwords.users.expire', 60);

        return (new MailMessage)
            ->subject('Redefina sua senha da MUV')
            ->greeting('Olá, '.$notifiable->firstName().'!')
            ->line('Recebemos um pedido para redefinir a senha da sua conta MUV.')
            ->action('Criar nova senha', $url)
            ->line("Este link expira em {$minutes} minutos e só pode ser usado uma vez.")
            ->line('Se você não pediu a troca, ignore este e-mail. Sua senha atual continua valendo.')
            ->salutation('Equipe MUV · Conexão que Move');
    }
}
