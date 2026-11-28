<?php

use App\Http\Controllers\Api\AdminCredentialController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CoachController;
use App\Http\Controllers\Api\CoachingRequestController;
use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PostCommentController;
use App\Http\Controllers\Api\PostController;
use App\Http\Controllers\Api\ProfileController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class)->name('api.health');

// O Mercado Pago chama este endereço sem sessão nem token CSRF.
Route::post('/webhooks/mercadopago', [PaymentController::class, 'webhook'])->name('api.webhooks.mercadopago');

Route::middleware('web')->group(function () {
    Route::get('/media/{media}', [MediaController::class, 'show'])->name('api.media.show');

    Route::prefix('auth')->name('api.auth.')->group(function () {
        Route::get('/csrf-token', [AuthController::class, 'csrfToken'])->name('csrf-token');
        Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1')->name('register');
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1')->name('login');
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:5,1')->name('forgot-password');
        Route::post('/reset-password/check', [AuthController::class, 'checkResetToken'])->middleware('throttle:20,1')->name('reset-password.check');
        Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:10,1')->name('reset-password');
        Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
        Route::get('/me', [AuthController::class, 'me'])->name('me');

        Route::middleware('auth')->group(function () {
            Route::post('/mode', [AuthController::class, 'switchMode'])->name('mode');
            Route::post('/credential', [AuthController::class, 'resubmitCredential'])->name('credential.resubmit');
            Route::post('/password', [AuthController::class, 'changePassword'])->name('password');
        });
    });

    Route::get('/coaches', [CoachController::class, 'index'])->name('api.coaches.index');
    Route::get('/coaches/{coach}', [CoachController::class, 'show'])->name('api.coaches.show');
    Route::get('/posts', [PostController::class, 'index'])->name('api.posts.index');
    Route::get('/posts/{post}', [PostController::class, 'show'])->name('api.posts.show');
    Route::get('/payments/config', [PaymentController::class, 'config'])->name('api.payments.config');

    Route::middleware('auth')->name('api.')->group(function () {
        Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
        Route::post('/profile/photo/{kind}', [ProfileController::class, 'uploadPhoto'])->name('profile.photo.store');
        Route::delete('/profile/photo/{kind}', [ProfileController::class, 'removePhoto'])->name('profile.photo.destroy');

        Route::get('/requests', [CoachingRequestController::class, 'index'])->name('requests.index');
        Route::post('/requests', [CoachingRequestController::class, 'store'])->middleware('throttle:20,1')->name('requests.store');
        Route::get('/requests/{coachingRequest}', [CoachingRequestController::class, 'show'])->name('requests.show');
        Route::post('/requests/{coachingRequest}/messages', [CoachingRequestController::class, 'sendMessage'])->middleware('throttle:60,1')->name('requests.messages');
        Route::post('/requests/{coachingRequest}/open', [CoachingRequestController::class, 'open'])->name('requests.open');
        Route::post('/requests/{coachingRequest}/decline', [CoachingRequestController::class, 'decline'])->name('requests.decline');
        Route::post('/requests/{coachingRequest}/offer', [CoachingRequestController::class, 'offer'])->name('requests.offer');
        Route::post('/requests/{coachingRequest}/cancel', [CoachingRequestController::class, 'cancel'])->name('requests.cancel');
        Route::post('/requests/{coachingRequest}/cancel-renewal', [CoachingRequestController::class, 'cancelRenewal'])->name('requests.cancel-renewal');
        Route::post('/requests/{coachingRequest}/resume-renewal', [CoachingRequestController::class, 'resumeRenewal'])->name('requests.resume-renewal');
        Route::post('/requests/{coachingRequest}/complete', [CoachingRequestController::class, 'complete'])->name('requests.complete');
        Route::post('/requests/{coachingRequest}/review', [CoachingRequestController::class, 'review'])->name('requests.review');
        Route::post('/requests/{coachingRequest}/pay', [PaymentController::class, 'payCoaching'])->middleware('throttle:10,1')->name('requests.pay');

        Route::get('/payments', [PaymentController::class, 'index'])->name('payments.index');
        Route::post('/payments/{payment}/refresh', [PaymentController::class, 'refresh'])->name('payments.refresh');
        Route::get('/coach/finance', [PaymentController::class, 'coachFinance'])->name('coach.finance');
        Route::post('/coach/plan/pay', [PaymentController::class, 'payCoachPlan'])->middleware('throttle:10,1')->name('coach.plan.pay');

        Route::post('/posts', [PostController::class, 'store'])->name('posts.store');
        Route::post('/posts/cover', [PostController::class, 'uploadCover'])->name('posts.cover');
        Route::put('/posts/{post}', [PostController::class, 'update'])->name('posts.update');
        Route::delete('/posts/{post}', [PostController::class, 'destroy'])->name('posts.destroy');
        Route::post('/posts/{post}/react', [PostController::class, 'react'])->name('posts.react');
        Route::post('/posts/{post}/comments', [PostCommentController::class, 'store'])->middleware('throttle:30,1')->name('posts.comments.store');
        Route::put('/comments/{comment}', [PostCommentController::class, 'update'])->name('comments.update');
        Route::delete('/comments/{comment}', [PostCommentController::class, 'destroy'])->name('comments.destroy');
        Route::post('/comments/{comment}/vote', [PostCommentController::class, 'vote'])->name('comments.vote');
    });
});

Route::middleware(['web', 'auth', 'can:access-admin'])->prefix('admin')->name('api.admin.')->group(function () {
    Route::get('/coach-credentials', [AdminCredentialController::class, 'index'])->name('coach-credentials.index');
    Route::get('/coach-credentials/{user}/document', [AdminCredentialController::class, 'document'])->name('coach-credentials.document');
    Route::post('/coach-credentials/{user}/approve', [AdminCredentialController::class, 'approve'])->name('coach-credentials.approve');
    Route::post('/coach-credentials/{user}/reject', [AdminCredentialController::class, 'reject'])->name('coach-credentials.reject');
});
