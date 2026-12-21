import { Controller, Get, Inject } from '@nestjs/common';
import { StudentsService } from './students.service';

export const MEMORY_STUDENTS_SERVICE = Symbol('MEMORY_STUDENTS_SERVICE');

@Controller('students/demo/memory')
export class StudentsMemoryController {

    constructor(
        @Inject(MEMORY_STUDENTS_SERVICE)
        private readonly studentsService: StudentsService,
    ) {}

    @Get()
    findAll() {
        return this.studentsService.FindAll();
    }
}
