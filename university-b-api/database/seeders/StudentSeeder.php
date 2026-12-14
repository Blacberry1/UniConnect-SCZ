<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Student;

class StudentSeeder extends Seeder
{
    public function run(): void
    {
        $students = [
            [
                'student_code' => 'UCB10',
                'identity_number' => '4545448SC',
                'first_name' => 'Jose',
                'last_name' => 'Martinez',
                'program' => 'System Engineering',
                'academic_level' => 3,
                'gpa' => 17,
                'academic_status' => 1,
            ],
            [
                'student_code' => 'UCB11',
                'identity_number' => '4545449SC',
                'first_name' => 'Maria',
                'last_name' => 'Lopez',
                'program' => 'Business Administration',
                'academic_level' => 5,
                'gpa' => 18,
                'academic_status' => 1,
            ],
            [
                'student_code' => 'UCB12',
                'identity_number' => '4545450SC',
                'first_name' => 'Luis',
                'last_name' => 'Rojas',
                'program' => 'Industrial Engineering',
                'academic_level' => 4,
                'gpa' => 14,
                'academic_status' => 0,
            ],
            [
                'student_code' => 'UCB13',
                'identity_number' => '4545451SC',
                'first_name' => 'Ana',
                'last_name' => 'Vargas',
                'program' => 'System Engineering',
                'academic_level' => 10,
                'gpa' => 19,
                'academic_status' => 2,
            ],
            [
                'student_code' => 'UCB14',
                'identity_number' => '4545452SC',
                'first_name' => 'Daniel',
                'last_name' => 'Torres',
                'program' => 'Law',
                'academic_level' => 6,
                'gpa' => 16,
                'academic_status' => 1,
            ],
        ];

        foreach ($students as $student) {
            Student::firstOrCreate(
                ['student_code' => $student['student_code']],
                $student
            );
        }
    }
}
