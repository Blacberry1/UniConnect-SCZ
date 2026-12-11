import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { CreateInternshipDto } from './dto/create-internship.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

import { INTERNSHIPS_REPOSITORY } from './repositories/internship.repository.interface';
import type { InternshipsRepository } from './repositories/internship.repository.interface';

import { STUDENTS_REPOSITORY } from '../students/repositories/student.repository.interface';
import type { StudentsRepository } from '../students/repositories/student.repository.interface';

@Injectable()
export class InternshipsService {
  constructor(
    @Inject(INTERNSHIPS_REPOSITORY)
    private readonly repository: InternshipsRepository,

    @Inject(STUDENTS_REPOSITORY)
    private readonly studentsRepository: StudentsRepository,
  ) {}

  async create(dto: CreateInternshipDto) {
    // RN01: verificar matricula
    const student =
      await this.studentsRepository.findByEnrollment(
        dto.matricula,
      );

    if (!student) {
      throw new NotFoundException(
        'Matricula no encontrada',
      );
    }

    // RN02: verificar estado academico
    if (student.estado !== 'ACTIVO') {
      throw new BadRequestException(
        'El estudiante debe estar ACTIVO',
      );
    }

    // RN03: verificar semestre
    if (student.semestre < 5) {
      throw new BadRequestException(
        'El estudiante debe cursar quinto semestre o superior',
      );
    }

    // RN04: verificar promedio
    if (student.promedio < 80) {
      throw new BadRequestException(
        'El promedio debe ser igual o superior a 80',
      );
    }

    // RN05: verificar horas
    if (
      !Number.isInteger(dto.horas) ||
      dto.horas < 120 ||
      dto.horas > 480
    ) {
      throw new BadRequestException(
        'La duracion debe ser de 120 a 480 horas',
      );
    }

    // RN06: verificar empresa y area
    if (!dto.empresa.trim() || !dto.area.trim()) {
      throw new BadRequestException(
        'La empresa y el area son obligatorias',
      );
    }

    // RN07: evitar solicitudes duplicadas
    const solicitudExistente =
      await this.repository.findActiveByStudent(
        dto.matricula,
      );

    if (solicitudExistente) {
      throw new ConflictException(
        'El estudiante ya tiene una solicitud pendiente o aprobada',
      );
    }

    return this.repository.create({
      ...dto,
      empresa: dto.empresa.trim(),
      area: dto.area.trim(),
    });
  }

  findAll() {
    return this.repository.findAll();
  }

  async findById(id: number) {
    const solicitud =
      await this.repository.findById(id);

    if (!solicitud) {
      throw new NotFoundException(
        'Solicitud no encontrada',
      );
    }

    return solicitud;
  }

  findByStudent(matricula: string) {
    return this.repository.findByStudent(matricula);
  }

  async updateStatus(
    id: number,
    dto: UpdateStatusDto,
  ) {
    const solicitud = await this.findById(id);

    if (solicitud.estado !== 'PENDIENTE') {
      throw new ConflictException(
        'No se puede modificar una solicitud aprobada o rechazada',
      );
    }

    const actualizada =
      await this.repository.updateStatus(
        id,
        dto.estado,
      );

    if (!actualizada) {
      throw new ConflictException(
        'La solicitud ya no se encuentra pendiente',
      );
    }

    return actualizada;
  }
}