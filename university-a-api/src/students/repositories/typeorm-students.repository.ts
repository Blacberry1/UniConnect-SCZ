import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { StudentEntity } from '../entities/student.entity';
import { StudentsRepository } from './student.repository.interface';

@Injectable()
export class TypeOrmStudentRepository
implements StudentsRepository{
    constructor(
        @InjectRepository(StudentEntity)
        private readonly repository:
        Repository<StudentEntity>
    ){}
    findAll(){
        return this.repository.find();
    }
    findById(id:number){
        return this.repository.findOneBy({id,});
    }
    findByDocument (documento:string){
        return this.repository.findBy({documento,});
    }
    findByEnrollment(matricula:string){
        return this.repository.findOneBy({matricula,});
    }
    findActive(){
        return this.repository.findBy({estado:'ACTIVO',});
    }
}