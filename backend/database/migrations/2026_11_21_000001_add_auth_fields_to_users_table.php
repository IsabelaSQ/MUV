<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 20)->default('athlete')->after('password');
            $table->string('credential_number', 100)->nullable()->after('role');
            $table->string('credential_document_path')->nullable()->after('credential_number');
            $table->string('credential_status', 20)->nullable()->after('credential_document_path');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'role',
                'credential_number',
                'credential_document_path',
                'credential_status',
            ]);
        });
    }
};
