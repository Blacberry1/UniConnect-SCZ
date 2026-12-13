//APLICAR PATRON DE DISEÑO REPOSITORY PARA SOLUCION ALTERNA A LA MEMORIA
import { Injectable } from "@nestjs/common";
import { STUDENTS } from "../data/students.data";
import { Student } from "../interfaces/student.interface";

import { StudentsRepository } from "./student.repository.interface";
import { read } from "fs";
import { on } from "events";

@Injectable()
export class MemoryStudentRepository
    implements StudentsRepository {

        private readonly students = STUDENTS;

        async findAll(): Promise<Student[]> {
            return this.students;
        }

        async findById(id:number){
            return this.students.find(
                student => student.id===id,
            )?? null;
        }

        async findByDocument(documento:string){
            return this.students.filter(
                student => student.documento === documento,
            )?? null;
        }

        async findByEnrollment(matricula:string){
            return this.students.find(
                student => student.matricula === matricula,
            )?? null;
        }

        async findActive(){
            return this.students.filter(
                student => student.estado === 'ACTIVO',
            ); 
        }
    }
