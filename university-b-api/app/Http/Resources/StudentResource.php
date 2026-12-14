<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StudentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'student_code' => $this->student_code,
            'identity_number' => $this->identity_number,
            'First_name' => $this->first_name,
            'Last_name' => $this->last_name,
            'program' => $this->program,
            'Academic Level' => $this->academic_level,
            'gpa' => $this->gpa,
            'academic_status' => $this->academic_status,
        ];
    }
}
