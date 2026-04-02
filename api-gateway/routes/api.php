<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\GatewayController;

// Auth Service
Route::any('/auth/{path}', [GatewayController::class, 'proxyAuth'])->where('path', '.*');

// Task Service
Route::any('/tasks/{path?}', [GatewayController::class, 'proxyTasks'])->where('path', '.*');

// Notification Service
Route::any('/notifications/{path?}', [GatewayController::class, 'proxyNotifications'])->where('path', '.*');
