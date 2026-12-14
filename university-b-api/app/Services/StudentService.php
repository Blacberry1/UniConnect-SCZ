<?php

namespace App\Services;

use App\Repositories\StudentRepositoryInterface;
use App\Models\Student;
use Illuminate\Database\Eloquent\Collection;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class StudentService
{
    public function __construct(
        private readonly StudentRepositoryInterface $repository
    ) {}

    public function findAll(): Collection
    {
        return $this->repository->findAll();
    }

    public function findById(int $id): Student
    {
        $student = $this->repository->findById($id);

        if (!$student) {
            throw new NotFoundHttpException('Student not found');
        }

        return $student;
    }

    public function findByIdentity(string $identity): Collection
    {
        return $this->repository->findByIdentity($identity);
    }

    public function findActive(): Collection
    {
        return $this->repository->findActive();
    }

    public function validateEnrollment(string $code): array
    {
        $student = $this->repository->findByCode($code);

        if (!$student) {
            throw new NotFoundHttpException('Student code not found');
        }

        return [
            'student_code' => $student->student_code,
            'academic_status' => $student->academic_status,
            'valid' => $student->academic_status === 1,
        ];
    }
}
