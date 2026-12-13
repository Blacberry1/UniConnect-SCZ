import { 
    Inject,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { STUDENTS_REPOSITORY } from './repositories/student.repository.interface';
import type { StudentsRepository } from './repositories/student.repository.interface';

// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';

// import { StudentEntity } from './entities/student.entity';


@Injectable()
// export class StudentsService { 
//     constructor (
//         @InjectRepository(StudentEntity)
//         private readonly repository:
//         Repository<StudentEntity>
//     ){}
export class StudentsService{
    constructor (
        @Inject(STUDENTS_REPOSITORY)
        private readonly repository:
        StudentsRepository,
    ){}

    FindAll(){
        return this.repository.findAll();
    }
    async FindById(id:number){
        const student = await this.repository.findById(id);
        if (!student){
            throw new NotFoundException('Estudiante no encontrado',);
        }
        return student;
    }
    FindByDocument (documento:string){
        return this.repository.findByDocument(documento,);
    }

    FindActive(){
        return this.repository.findActive();
    }

    async validateEnrollment(matricula:string){
        const student = await this.repository.findByEnrollment(matricula);
        if (!student){
            throw new NotFoundException('Matricula no encontrada,');
        }
        return {
            matricula: student.matricula,
            estado: student.estado,
            valido: student.estado==='ACTIVO',
        };
    }
}





// import { Student } from './interfaces/student.interface';
// import { STUDENTS } from './data/students.data';

// @Injectable()
// export class StudentsService {
//     private readonly students:Student[]= STUDENTS;

//     findAll(): Student[]{ // Retorna todos los estudiantes
//         return this.students;
//     }
//     FindById(Id: number): Student { //Restorna un estudiante por ID
//         const student = this.students.find(
//             (item) => item.id === Id,
//         );
//         if (!student){
//             throw new NotFoundException (
//                 'Estudiante no encontrado',
//             );
//         }
//         return student;
//     }
//     FindByDocument(documento: string): Student[]{ //Busca registros de un estudiante mediante un documento
//         return this.students.filter(
//             (item) => item.documento === documento,
//         );
//     }
//     FindActive(): Student[]{ //Filtra estudiantes activos 
//         return this.students.filter(
//             (item) => item.estado === 'ACTIVO',
//         );
//     }
//     validateEnrollment(matricula: string){//Valida el estado de una matricula
//         const student =  this.students.find(
//             (item) => item.matricula === matricula,
//         );
//         if (!student){
//             throw new NotFoundException (
//                 'Matricula no encontrada'
//             );
//         }
//         return {
//             matricula: student.matricula,
//             estado: student.estado,
//             valido: student.estado==='ACTIVO',
//         };
//     }
// }
//LOS 5 ENDPOINT
// Buscar estudiantes por semestre
// Buscar estudiantes por carrera
// Listar estudiantes Graduados
// Consultar estudiantes con promedio igual o superior al solicitado
// Generar estadistica academica

//Registrar un estudiante
//Actualizar su semestre http/patch
//Actualizar estado academico http/patch
//Consultar estadistica academica
// consultar por carreras,id,estados 