<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('coaching_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('athlete_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('coach_id')->constrained('users')->cascadeOnDelete();
            $table->string('status', 20)->default('new');
            $table->string('goal', 300)->nullable();
            $table->string('offer_plan', 120)->nullable();
            $table->unsignedInteger('offer_price')->nullable();
            $table->string('offer_format', 40)->nullable();
            $table->string('offer_frequency', 80)->nullable();
            $table->timestamp('paid_until')->nullable();
            $table->boolean('cancel_at_period_end')->default(false);
            $table->string('cancel_reason', 160)->nullable();
            $table->timestamps();

            $table->index(['athlete_id', 'status']);
            $table->index(['coach_id', 'status']);
        });

        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('coaching_request_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sender_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('body');
            $table->timestamps();
        });

        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('coach_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('athlete_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('coaching_request_id')->nullable()->unique()->constrained()->nullOnDelete();
            $table->string('author_name', 120)->nullable();
            $table->unsignedTinyInteger('rating');
            $table->text('comment')->nullable();
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->string('type', 20);
            $table->foreignId('payer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('payee_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('coaching_request_id')->nullable()->constrained()->nullOnDelete();
            $table->string('description', 200);
            $table->unsignedInteger('amount_cents');
            $table->unsignedInteger('platform_fee_cents')->default(0);
            $table->string('status', 20)->default('pending');
            $table->string('provider', 20)->default('mercadopago');
            $table->string('provider_payment_id', 60)->nullable()->index();
            $table->string('provider_status_detail', 80)->nullable();
            $table->string('payment_method', 40)->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
        Schema::dropIfExists('reviews');
        Schema::dropIfExists('messages');
        Schema::dropIfExists('coaching_requests');
    }
};
