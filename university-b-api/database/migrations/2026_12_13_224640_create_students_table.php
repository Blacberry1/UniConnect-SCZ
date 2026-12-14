<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->string('studen_code', 30)->unique();
            $table->string('identity_number', 30)->index();
            $table->string('first_name', 100);
            $table->string('last_name', 100);
            $table->string('program', 150);
            $table->unsignedTinyInteger('academic_level');
            $table->decimal('gpa', 4, 2);
            $table->unsignedTinyInteger('academic_status')->default(1);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};
