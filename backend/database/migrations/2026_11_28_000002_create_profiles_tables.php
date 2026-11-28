<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('avatar_url')->nullable()->after('email');
            $table->string('cover_url')->nullable()->after('avatar_url');
            $table->text('bio')->nullable()->after('cover_url');
            $table->string('city', 120)->nullable()->after('bio');
            $table->string('active_mode', 20)->nullable()->after('role');
        });

        Schema::create('athlete_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('modality', 80)->nullable();
            $table->string('level', 40)->nullable();
            $table->string('goal', 120)->nullable();
            $table->string('budget', 40)->nullable();
            $table->string('format', 40)->nullable();
            $table->string('availability', 40)->nullable();
            $table->timestamps();
        });

        Schema::create('coach_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('gender', 20)->nullable();
            $table->string('sport', 80)->nullable();
            $table->string('headline', 160)->nullable();
            $table->text('about')->nullable();
            $table->json('formats')->nullable();
            $table->string('level', 60)->nullable();
            $table->unsignedInteger('price')->default(200);
            $table->string('availability', 40)->nullable();
            $table->string('plan', 20)->default('essencial');
            $table->timestamp('plan_paid_until')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('coach_profiles');
        Schema::dropIfExists('athlete_profiles');
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['avatar_url', 'cover_url', 'bio', 'city', 'active_mode']);
        });
    }
};
