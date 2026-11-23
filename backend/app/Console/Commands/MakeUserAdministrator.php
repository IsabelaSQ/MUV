<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class MakeUserAdministrator extends Command
{
    protected $signature = 'muv:make-admin {email : E-mail de uma conta existente}';

    protected $description = 'Promove uma conta existente de atleta para administradora';

    public function handle(): int
    {
        $user = User::query()->where('email', $this->argument('email'))->first();

        if (! $user) {
            $this->error('Não encontrei uma conta com esse e-mail. Crie primeiro uma conta de atleta.');

            return self::FAILURE;
        }

        if ($user->role === 'coach') {
            $this->error('Use uma conta separada de atleta para criar o acesso administrativo.');

            return self::FAILURE;
        }

        $user->forceFill([
            'role' => 'admin',
            'credential_status' => null,
        ])->save();

        $this->components->info('A conta foi promovida para administradora. Saia e entre novamente para abrir o painel.');

        return self::SUCCESS;
    }
}
