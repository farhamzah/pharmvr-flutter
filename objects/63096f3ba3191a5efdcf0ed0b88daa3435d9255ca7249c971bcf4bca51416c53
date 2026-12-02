<?php

use App\Http\Controllers\Api\V1\BatchTrainingController;
use Illuminate\Support\Facades\Route;

Route::prefix('batch-training')->group(function () {
    Route::get('/', [BatchTrainingController::class, 'index']);
    Route::post('/runs', [BatchTrainingController::class, 'start'])->middleware('throttle:20,1');
    Route::get('/runs/{run}', [BatchTrainingController::class, 'show'])->whereUuid('run');
    Route::post('/runs/{run}/steps/{step}', [BatchTrainingController::class, 'submit'])
        ->whereUuid('run')->middleware('throttle:60,1');
});
