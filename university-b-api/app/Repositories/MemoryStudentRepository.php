<?php

namespace App\Repositories;

use App\Models\Student;
use Illuminate\Database\Eloquent\Collection;

class MemoryStudentRepository implements StudentRepositoryInterface
{
    private Collection $students;

    public function __construct()
    {
        $data = [
            [1, 'UCB10', '4545448SC', 'Jose', 'Martinez', 'System Engineering', 3, 17, 1],
            [2, 'UCB11', '4545449SC', 'Maria', 'Lopez', 'Business Administration', 5, 18, 1],
            [3, 'UCB12', '4545450SC', 'Luis', 'Rojas', 'Industrial Engineering', 4, 14, 0],
            [4, 'UCB13', '4545451SC', 'Ana', 'Vargas', 'System Engineering', 10, 19, 2],
            [5, 'UCB14', '4545452SC', 'Daniel', 'Torres', 'Law', 6, 16, 1],
        ];

        $fields = [
            'id',
            'student_code',
            'identity_number',
            'first_name',
            'last_name',
            'program',
            'academic_level',
            'gpa',
            'academic_status',
        ];

        $this->students = new Collection(
            array_map(function ($row) use ($fields) {
                return (new Student())->forceFill(
                    array_combine($fields, $row)
                );
            }, $data)
        );
    }

    public function findAll(): Collection
    {
        return $this->students;
    }

    public function findById(int $id): ?Student
    {
        return $this->students->first(
            fn ($student) => (int) $student->id === $id
        );
    }

    public function findByIdentity(string $identity): Collection
    {
        return $this->students->filter(
            fn ($student) => $student->identity_number === $identity
        )->values();
    }

    public function findByCode(string $code): ?Student
    {
        return $this->students->first(
            fn ($student) => $student->student_code === $code
        );
    }

    public function findActive(): Collection
    {
        return $this->students->filter(
            fn ($student) => $student->academic_status === 1
        )->values();
    }
}