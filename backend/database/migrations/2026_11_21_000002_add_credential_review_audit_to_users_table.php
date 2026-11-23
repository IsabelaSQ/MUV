<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->text('credential_review_note')->nullable()->after('credential_status');
            $table->timestamp('credential_reviewed_at')->nullable()->after('credential_review_note');
            $table->foreignId('credential_reviewed_by')
                ->nullable()
                ->after('credential_reviewed_at')
                ->constrained('users')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('credential_reviewed_by');
            $table->dropColumn(['credential_review_note', 'credential_reviewed_at']);
        });
    }
};
