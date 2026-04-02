<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\TaskController;

Route::middleware('jwt.verify')->group(function () {
    Route::apiResource('tasks', TaskController::class);
});
