<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\StudentMemoryController;

Route::prefix('students')->group(function () {

    Route::get('/', [StudentController::class, 'findAll']);

    Route::get('/demo/memory', [
        StudentMemoryController::class,
        'findAll'
    ]);

    Route::get('/active', [StudentController::class, 'findActive']);

    Route::get('/identity/{identity}', [
        StudentController::class,
        'findByIdentity'
    ]);

    Route::get('/validate/{code}', [
        StudentController::class,
        'validateEnrollment'
    ]);

    Route::get('/{id}', [
        StudentController::class,
        'findById'
    ])->whereNumber('id');
});