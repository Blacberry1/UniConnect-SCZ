import {
    Injectable,
    NotFoundException,
    BadRequestException
} from '@nestjs/common';

import { student } from './interfaces/student.interface';
import { STUDENTS } from './data/students.data';

@Injectable()
export class StudentsService {

    private readonly students: student[] = STUDENTS;

    findAll(): student[] {
        return this.students;
    }

    FindOne(id: number): student {
        const estudiante = this.students.find(
            (item) => item.id === id
        );

        if (!estudiante) {
            throw new NotFoundException(
                'Estudiante no encontrado'
            );
        }

        return estudiante;
    }

    FindByDocument(documento: string): student[] {
        return this.students.filter(
            (item) => item.documento === documento
        );
    }

    FindByActive(): student[] {
        return this.students.filter(
            (item) => item.estado.trim() === 'ACTIVO'
        );
    }

    validateEnrollment(matricula: string) {
        const estudiante = this.students.find(
            (item) => item.matricula === matricula
        );

        if (!estudiante) {
            throw new NotFoundException(
                'Matricula no encontrada'
            );
        }

        return {
            matricula: estudiante.matricula
        };
    }

    // ACTIVIDAD 01

    // 1. Buscar estudiantes por semestre
    buscarPorSemestre(semestre: number): student[] {

        if (!Number.isInteger(semestre) || semestre < 1) {
            throw new BadRequestException(
                'El semestre debe ser un entero positivo'
            );
        }

        return this.students.filter(
            (item) => item.semestre === semestre
        );
    }

    // 2. Buscar estudiantes por carrera
    buscarPorCarrera(carrera: string): student[] {

        if (carrera.trim() === '') {
            throw new BadRequestException(
                'Debe ingresar una carrera'
            );
        }

        return this.students.filter(
            (item) => item.carrera.toLowerCase()
                .includes(carrera.trim().toLowerCase())
        );
    }

    // 3. Listar estudiantes graduados
    listarGraduados(): student[] {

        return this.students.filter(
            (item) => item.estado === 'GRADUADO'
        );
    }

    // 4. Consultar estudiantes con promedio
    // igual o superior al solicitado
    buscarPorPromedio(promedio: number): student[] {

        if (!Number.isFinite(promedio) ||
            promedio < 0 || promedio > 100) {

            throw new BadRequestException(
                'El promedio debe estar entre 0 y 100'
            );
        }

        return this.students.filter(
            (item) => item.promedio >= promedio
        );
    }

    // 5. Generar estadistica academica
    generarEstadistica() {

        const total = this.students.length;

        const activos = this.students.filter(
            (item) => item.estado.trim() === 'ACTIVO'
        ).length;

        const inactivos = this.students.filter(
            (item) => item.estado.trim() === 'INACTIVO'
        ).length;

        const graduados = this.students.filter(
            (item) => item.estado === 'GRADUADO'
        ).length;

        const retirados = this.students.filter(
            (item) => item.estado.trim() === 'RETIRADO'
        ).length;

        const suma = this.students.reduce(
            (acumulador, item) =>
                acumulador + item.promedio, 0
        );

        const promedio = total > 0 ? suma / total : 0;

        return {
            totalEstudiantes: total,
            estudiantesActivos: activos,
            estudiantesInactivos: inactivos,
            estudiantesGraduados: graduados,
            estudiantesRetirados: retirados,
            promedioGeneral: Number(promedio.toFixed(2))
        };
    }
}