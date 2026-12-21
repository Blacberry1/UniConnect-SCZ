<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Repositories\StudentRepositoryInterface;
use App\Repositories\EloquentStudentRepository;
use App\Repositories\MemoryStudentRepository;
use App\Http\Controllers\StudentMemoryController;
use App\Services\StudentService;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(
            StudentRepositoryInterface::class,
            EloquentStudentRepository::class
        );

        $this->app->when(StudentMemoryController::class)
            ->needs(StudentService::class)
            ->give(fn ($app) => new StudentService(
                $app->make(MemoryStudentRepository::class)
            ));
    }

    public function boot(): void
    {
        //
    }
}