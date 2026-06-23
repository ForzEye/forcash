<?php

use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\Api\ShiftController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn() => Auth::check() ? redirect('/admin') : redirect('/login'));

// Compatibility alias for Breeze (registration/email verify redirect target)
Route::redirect('/dashboard', '/admin')->name('dashboard');

Route::middleware(['auth'])->group(function () {
    // Inertia pages — port langsung dari Next.js
    Route::get('/admin', fn() => Inertia::render('admin/Index'))->name('admin.dashboard');
    Route::get('/admin/products', fn() => Inertia::render('admin/Products'));
    Route::get('/admin/categories', fn() => Inertia::render('admin/Categories'));
    Route::get('/admin/reports', fn() => Inertia::render('admin/Reports'));
    Route::get('/admin/users', fn() => Inertia::render('admin/Users'));
    Route::get('/admin/settings', fn() => Inertia::render('admin/Settings'));
    Route::get('/admin/shifts', fn() => Inertia::render('admin/Shifts'));
    Route::get('/pos', fn() => Inertia::render('Pos'));
    Route::get('/receipt/{id}', fn($id) => Inertia::render('Receipt', ['id' => $id]));

    // JSON API endpoints (same paths as Next.js untuk minimal port effort)
    Route::prefix('api')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index']);

        Route::get('/products', [ProductController::class, 'index']);
        Route::post('/products', [ProductController::class, 'store']);
        Route::put('/products/{id}', [ProductController::class, 'update']);
        Route::delete('/products/{id}', [ProductController::class, 'destroy']);

        Route::get('/categories', [CategoryController::class, 'index']);
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{id}', [CategoryController::class, 'update']);
        Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

        Route::get('/transactions', [TransactionController::class, 'index']);
        Route::post('/transactions', [TransactionController::class, 'store']);
        Route::get('/transactions/{id}', [TransactionController::class, 'show']);
        Route::patch('/transactions/{id}/status', [TransactionController::class, 'updateStatus']);

        Route::get('/reports', [ReportController::class, 'index']);

        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{id}', [UserController::class, 'update']);
        Route::delete('/users/{id}', [UserController::class, 'destroy']);

        Route::get('/settings', [SettingController::class, 'index']);
        Route::post('/settings', [SettingController::class, 'store']);
        Route::post('/settings/upload', [SettingController::class, 'upload']);

        Route::get('/shifts', [ShiftController::class, 'index']);
        Route::get('/shifts/current', [ShiftController::class, 'current']);
        Route::post('/shifts/clock-in', [ShiftController::class, 'clockIn']);
        Route::post('/shifts/clock-out', [ShiftController::class, 'clockOut']);
    });
});

require __DIR__.'/auth.php';
