<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\NotificationController;

Route::middleware('jwt.verify')->group(function () {
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
});

// Internal endpoint called by Task Service (no JWT needed, IP-based trust)
Route::post('/notifications', [NotificationController::class, 'store']);
