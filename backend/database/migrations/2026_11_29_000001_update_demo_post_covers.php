<?php

use Database\Seeders\DemoPosts;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Troca as capas repetidas dos artigos de demonstração já gravados no banco
 * por uma foto diferente para cada artigo. Só mexe em capas do Unsplash,
 * nunca em uma imagem enviada pelo próprio treinador.
 */
return new class extends Migration
{
    public function up(): void
    {
        foreach (array_keys(DemoPosts::COVERS) as $title) {
            DB::table('posts')
                ->where('title', $title)
                ->where('cover_url', 'like', 'https://images.unsplash.com/%')
                ->update(['cover_url' => DemoPosts::coverUrl($title)]);
        }
    }

    public function down(): void
    {
        // As capas antigas eram repetidas; não há o que restaurar.
    }
};
