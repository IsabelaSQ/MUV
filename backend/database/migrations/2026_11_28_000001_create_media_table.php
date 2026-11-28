<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Arquivos enviados (fotos de perfil, capas e comprovantes) ficam no banco.
 * A Vercel não tem disco persistente, então guardar o conteúdo aqui mantém
 * os arquivos disponíveis entre execuções sem depender de outro serviço.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('kind', 30);
            $table->string('mime_type', 100);
            $table->string('original_name')->nullable();
            $table->unsignedInteger('size');
            $table->longText('data_base64');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
