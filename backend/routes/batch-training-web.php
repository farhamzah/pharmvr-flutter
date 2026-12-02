<?php

use App\Http\Controllers\BatchTrainingManagementController;
use Illuminate\Support\Facades\Route;

Route::prefix('admin/batch-training')->name('admin.batch-training.')
    ->middleware(['auth', 'admin', 'can:manage-content', 'throttle:admin'])->group(function () {
        Route::get('/', [BatchTrainingManagementController::class, 'catalog'])->name('index');
        Route::post('/cases/{code}', [BatchTrainingManagementController::class, 'publish'])
            ->middleware('throttle:admin-sensitive')->name('publish');
    });

Route::prefix('teaching/batch-training')->name('teaching.batch-training.')
    ->middleware('auth')->group(function () {
        Route::get('/', [BatchTrainingManagementController::class, 'teaching'])->name('index');
        Route::post('/', [BatchTrainingManagementController::class, 'assign'])->middleware('throttle:12,1')->name('assign');
        Route::get('/{run}', [BatchTrainingManagementController::class, 'show'])->whereUuid('run')->name('show');
    });
