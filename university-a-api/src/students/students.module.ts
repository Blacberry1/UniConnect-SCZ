import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';
import { StudentEntity } from './entities/student.entity';

import { STUDENTS_REPOSITORY } from './repositories/student.repository.interface';
import { TypeOrmStudentRepository } from './repositories/typeorm-students.repository';
import { MemoryStudentRepository } from './repositories/memory-students.repository';

import {
    StudentsMemoryController,
    MEMORY_STUDENTS_SERVICE,
} from './students-memory.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([StudentEntity]),
    ],

    controllers: [
        StudentsController,
        StudentsMemoryController,
    ],

    providers: [
        StudentsService,

        {
            provide: STUDENTS_REPOSITORY,
            useClass: TypeOrmStudentRepository,
        },

        MemoryStudentRepository,

        {
            provide: MEMORY_STUDENTS_SERVICE,

            useFactory: (repository: MemoryStudentRepository) => {
                return new StudentsService(repository);
            },

            inject: [MemoryStudentRepository],
        },
    ],

    exports: [
        StudentsService,
        STUDENTS_REPOSITORY,
    ],
})
export class StudentsModule {}
