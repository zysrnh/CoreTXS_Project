<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Support\Facades\Route;

Route::get('/auth/google/redirect', [AuthController::class, 'googleRedirect']);
Route::get('/auth/google/callback', [AuthController::class, 'googleCallback']);
Route::get('/auth/session', [AuthController::class, 'sessionUser']);

Route::view('/', 'app');
Route::view('/{any}', 'app')->where('any', '^(?!api|auth).*$');
