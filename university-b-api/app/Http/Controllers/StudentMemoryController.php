<?php

namespace App\Http\Controllers;

use App\Services\StudentService;
use App\Http\Resources\StudentResource;
use Illuminate\Http\JsonResponse;

class StudentMemoryController extends Controller
{
    public function __construct(
        private readonly StudentService $studentService
    ) {}

    public function findAll(): JsonResponse
    {
        return response()->json(
            StudentResource::collection(
                $this->studentService->findAll()
            )->resolve()
        );
    }
}