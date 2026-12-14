<?php

namespace App\Http\Controllers;

use App\Services\StudentService;
use App\Http\Resources\StudentResource;
use Illuminate\Http\JsonResponse;

class StudentController extends Controller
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

    public function findActive(): JsonResponse
    {
        return response()->json(
            StudentResource::collection(
                $this->studentService->findActive()
            )->resolve()
        );
    }

    public function findById(int $id): JsonResponse
    {
        return response()->json(
            (new StudentResource(
                $this->studentService->findById($id)
            ))->resolve()
        );
    }

    public function findByIdentity(string $identity): JsonResponse
    {
        return response()->json(
            StudentResource::collection(
                $this->studentService->findByIdentity($identity)
            )->resolve()
        );
    }

    public function validateEnrollment(string $code): JsonResponse
    {
        return response()->json(
            $this->studentService->validateEnrollment($code)
        );
    }
}
