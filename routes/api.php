<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DosenController;
use App\Http\Controllers\Api\SandboxController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/register-password', [AuthController::class, 'registerPassword']);
Route::get('/students', [AuthController::class, 'students']);

Route::get('/cases', [SandboxController::class, 'cases']);
Route::get('/sandbox/{nim}', [SandboxController::class, 'show']);
Route::put('/sandbox/{nim}', [SandboxController::class, 'sync']);
Route::delete('/sandbox/{nim}', [SandboxController::class, 'clear']);

Route::get('/dosen/overview', [DosenController::class, 'overview']);
Route::post('/dosen/cases', [DosenController::class, 'storeCase']);
Route::patch('/dosen/cases/{id}/toggle', [DosenController::class, 'toggleCase']);
Route::delete('/dosen/cases/{id}', [DosenController::class, 'destroyCase']);
Route::post('/dosen/students', [DosenController::class, 'storeStudent']);
Route::post('/dosen/students/import', [DosenController::class, 'importStudents']);
Route::delete('/dosen/students/{id}', [DosenController::class, 'destroyStudent']);
