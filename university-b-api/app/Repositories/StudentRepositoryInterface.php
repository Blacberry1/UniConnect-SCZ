<?php

namespace App\Repositories;

use App\Models\Student;
use Illuminate\Database\Eloquent\Collection;

interface StudentRepositoryInterface
{
    public function findAll(): Collection;

    public function findById(int $id): ?Student;

    public function findByIdentity(string $identity): Collection;

    public function findByCode(string $code): ?Student;

    public function findActive(): Collection;
}
