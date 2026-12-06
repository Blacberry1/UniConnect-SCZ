import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StudentsController } from './students.controller.js';
import { StudentsService } from './students.service.js';
import { StudentEntity } from './entities/student.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([StudentEntity]),
  ],

  controllers: [StudentsController],

  providers: [StudentsService],
})
export class StudentsModule {}