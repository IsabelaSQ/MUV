<?php

use App\Http\Controllers\Api\AdminCredentialController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\HealthController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class)->name('api.health');

Route::middleware('web')->prefix('auth')->name('api.auth.')->group(function () {
    Route::get('/csrf-token', [AuthController::class, 'csrfToken'])->name('csrf-token');
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1')->name('register');
    Route::post('/credential', [AuthController::class, 'resubmitCredential'])->middleware('auth')->name('credential.resubmit');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1')->name('login');
    Route::get('/me', [AuthController::class, 'me'])->middleware('auth')->name('me');
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
});

Route::middleware(['web', 'auth', 'can:access-admin'])->prefix('admin')->name('api.admin.')->group(function () {
    Route::get('/coach-credentials', [AdminCredentialController::class, 'index'])->name('coach-credentials.index');
    Route::get('/coach-credentials/{user}/document', [AdminCredentialController::class, 'document'])->name('coach-credentials.document');
    Route::post('/coach-credentials/{user}/approve', [AdminCredentialController::class, 'approve'])->name('coach-credentials.approve');
    Route::post('/coach-credentials/{user}/reject', [AdminCredentialController::class, 'reject'])->name('coach-credentials.reject');
});
