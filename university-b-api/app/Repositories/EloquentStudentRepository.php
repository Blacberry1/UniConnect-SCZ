<?php

namespace App\Repositories;

use App\Models\Student;
use Illuminate\Database\Eloquent\Collection;

class EloquentStudentRepository implements StudentRepositoryInterface
{
    public function findAll(): Collection
    {
        return Student::orderBy('id')->get();
    }

    public function findById(int $id): ?Student
    {
        return Student::find($id);
    }

    public function findByIdentity(string $identity): Collection
    {
        return Student::where('identity_number', $identity)->get();
    }

    public function findByCode(string $code): ?Student
    {
        return Student::where('student_code', $code)->first();
    }

    public function findActive(): Collection
    {
        return Student::where('academic_status', 1)
            ->orderBy('id')
            ->get();
    }
}
