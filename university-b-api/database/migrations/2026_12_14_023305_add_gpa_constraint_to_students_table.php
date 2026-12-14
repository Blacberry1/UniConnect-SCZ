<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement(
            'ALTER TABLE students
             ADD CONSTRAINT chk_students_gpa
             CHECK (gpa >= 0 AND gpa <= 20)'
        );
    }

    public function down(): void
    {
        DB::statement(
            'ALTER TABLE students
             DROP CHECK chk_students_gpa'
        );
    }
};