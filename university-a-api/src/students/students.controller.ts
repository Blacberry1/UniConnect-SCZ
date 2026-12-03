import {
    Controller,
    Get,
    Param,
    ParseIntPipe,
    ParseFloatPipe
} from '@nestjs/common';

import { StudentsService } from './students.service';

@Controller('students')
export class StudentsController {

    constructor(
        private readonly studentsService: StudentsService
    ) {}

    @Get()
    findAll() {
        return this.studentsService.findAll();
    }

    @Get('active')
    findActive() {
        return this.studentsService.FindByActive();
    }

    @Get('document/:documento')
    findByDocument(
        @Param('documento') documento: string
    ) {
        return this.studentsService.FindByDocument(documento);
    }

    @Get('validate/:matricula')
    validateEnrollment(
        @Param('matricula') matricula: string
    ) {
        return this.studentsService.validateEnrollment(matricula);
    }

    // ACTIVIDAD 01

    // 1. Buscar estudiantes por semestre
    @Get('semester/:semestre')
    buscarPorSemestre(
        @Param('semestre', ParseIntPipe) semestre: number
    ) {
        return this.studentsService.buscarPorSemestre(semestre);
    }

    // 2. Buscar estudiantes por carrera
    @Get('career/:carrera')
    buscarPorCarrera(
        @Param('carrera') carrera: string
    ) {
        return this.studentsService.buscarPorCarrera(carrera);
    }

    // 3. Listar estudiantes graduados
    @Get('graduated')
    listarGraduados() {
        return this.studentsService.listarGraduados();
    }

    // 4. Consultar estudiantes con promedio
    // igual o superior al solicitado
    @Get('average/:promedio')
    buscarPorPromedio(
        @Param('promedio', ParseFloatPipe) promedio: number
    ) {
        return this.studentsService.buscarPorPromedio(promedio);
    }

    // 5. Generar estadistica academica
    @Get('statistics')
    generarEstadistica() {
        return this.studentsService.generarEstadistica();
    }

    @Get(':id')
    findOne(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.studentsService.FindOne(id);
    }
}