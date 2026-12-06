import {
    Injectable,
    NotFoundException,
    BadRequestException,
    OnModuleInit
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import {
    Repository,
    ILike,
    MoreThanOrEqual
} from 'typeorm';

import { StudentEntity } from './entities/student.entity.js';
import { STUDENTS } from './data/students.data.js';

@Injectable()
export class StudentsService implements OnModuleInit {

    constructor(
        @InjectRepository(StudentEntity)
        private readonly studentsRepository: Repository<StudentEntity>
    ) {}

    // Registrar los estudiantes iniciales si la tabla esta vacia.
    async onModuleInit(): Promise<void> {

        const total = await this.studentsRepository.count();

        if (total === 0) {

            const estudiantes = STUDENTS.map(({ id, ...datos }) =>
                this.studentsRepository.create(datos)
            );

            await this.studentsRepository.save(estudiantes);

            console.log(
                'Estudiantes iniciales registrados en PostgreSQL'
            );
        }
    }

    // Listar todos los estudiantes.
    async findAll(): Promise<StudentEntity[]> {

        return this.studentsRepository.find({
            order: { id: 'ASC' }
        });
    }

    // Buscar estudiante por ID.
    async FindOne(id: number): Promise<StudentEntity> {

        const estudiante = await this.studentsRepository.findOneBy({
            id
        });

        if (!estudiante) {
            throw new NotFoundException(
                'Estudiante no encontrado'
            );
        }

        return estudiante;
    }

    // Buscar estudiantes por documento.
    async FindByDocument(documento: string): Promise<StudentEntity[]> {

        return this.studentsRepository.find({
            where: { documento },
            order: { id: 'ASC' }
        });
    }

    // Listar estudiantes activos.
    async FindByActive(): Promise<StudentEntity[]> {

        return this.studentsRepository.find({
            where: { estado: 'ACTIVO' },
            order: { id: 'ASC' }
        });
    }

    // Validar el estado de una matricula.
async validateEnrollment(matricula: string) {

    const estudiante = await this.studentsRepository.findOneBy({
        matricula
    });

    if (!estudiante) {
        throw new NotFoundException(
            'Matricula no encontrada'
        );
    }

    return {
        matricula: estudiante.matricula,
        estado: estudiante.estado,
        valido: estudiante.estado === 'ACTIVO'
    };
}

    // ACTIVIDAD 01

    // 1. Buscar estudiantes por semestre.
    async buscarPorSemestre(semestre: number): Promise<StudentEntity[]> {

        if (!Number.isInteger(semestre) || semestre < 1) {
            throw new BadRequestException(
                'El semestre debe ser un entero positivo'
            );
        }

        return this.studentsRepository.find({
            where: { semestre },
            order: { id: 'ASC' }
        });
    }

    // 2. Buscar estudiantes por carrera.
    async buscarPorCarrera(carrera: string): Promise<StudentEntity[]> {

        if (carrera.trim() === '') {
            throw new BadRequestException(
                'Debe ingresar una carrera'
            );
        }

        const busqueda = carrera.trim().replace(/[\\%_]/g, '\\$&');

        return this.studentsRepository.find({
            where: {
                carrera: ILike(`%${busqueda}%`)
            },
            order: { id: 'ASC' }
        });
    }

    // 3. Listar estudiantes graduados.
    async listarGraduados(): Promise<StudentEntity[]> {

        return this.studentsRepository.find({
            where: { estado: 'GRADUADO' },
            order: { id: 'ASC' }
        });
    }

    // 4. Consultar estudiantes con promedio
    // igual o superior al solicitado.
    async buscarPorPromedio(promedio: number): Promise<StudentEntity[]> {

        if (!Number.isFinite(promedio) ||
            promedio < 0 || promedio > 100) {

            throw new BadRequestException(
                'El promedio debe estar entre 0 y 100'
            );
        }

        return this.studentsRepository.find({
            where: {
                promedio: MoreThanOrEqual(promedio)
            },
            order: { id: 'ASC' }
        });
    }

    // 5. Generar estadistica academica.
    async generarEstadistica() {

        const estudiantes = await this.studentsRepository.find();

        const total = estudiantes.length;

        const activos = estudiantes.filter(
            (item) => item.estado === 'ACTIVO'
        ).length;

        const inactivos = estudiantes.filter(
            (item) => item.estado === 'INACTIVO'
        ).length;

        const graduados = estudiantes.filter(
            (item) => item.estado === 'GRADUADO'
        ).length;

        const suma = estudiantes.reduce(
            (acumulador, item) =>
                acumulador + item.promedio, 0
        );

        const promedio = total > 0 ? suma / total : 0;

        return {
            totalEstudiantes: total,
            estudiantesActivos: activos,
            estudiantesInactivos: inactivos,
            estudiantesGraduados: graduados,
            promedioGeneral: Number(promedio.toFixed(2))
        };
    }
}