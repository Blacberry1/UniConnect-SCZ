import {
  Injectable,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';

import { InternshipApplication } from '../entities/internship-application.entity';
import { CreateInternshipDto } from '../dto/create-internship.dto';
import { InternshipsRepository } from './internship.repository.interface';

@Injectable()
export class TypeOrmInternshipsRepository
  implements InternshipsRepository
{
  constructor(
    @InjectRepository(InternshipApplication)
    private readonly repository:
      Repository<InternshipApplication>,
  ) {}

  async create(
    dto: CreateInternshipDto,
  ): Promise<InternshipApplication> {
    const solicitud = this.repository.create({
      ...dto,
      estado: 'PENDIENTE',
    });

    try {
      return await this.repository.save(solicitud);
    } catch (error) {
      const dbError = error as {
        code?: string;
        driverError?: { code?: string };
      };

      if (
        dbError.code === '23505' ||
        dbError.driverError?.code === '23505'
      ) {
        throw new ConflictException(
          'El estudiante ya tiene una solicitud pendiente o aprobada',
        );
      }

      throw error;
    }
  }

  findAll(): Promise<InternshipApplication[]> {
    return this.repository.find({
      order: { id: 'ASC' },
    });
  }

  findById(
    id: number,
  ): Promise<InternshipApplication | null> {
    return this.repository.findOneBy({ id });
  }

  findByStudent(
    matricula: string,
  ): Promise<InternshipApplication[]> {
    return this.repository.find({
      where: { matricula },
      order: { id: 'ASC' },
    });
  }

  findActiveByStudent(
    matricula: string,
  ): Promise<InternshipApplication | null> {
    return this.repository.findOneBy({
      matricula,
      estado: In(['PENDIENTE', 'APROBADA']),
    });
  }

  async updateStatus(
    id: number,
    estado: 'APROBADA' | 'RECHAZADA',
  ): Promise<InternshipApplication | null> {
    const resultado = await this.repository.update(
      { id, estado: 'PENDIENTE' },
      { estado },
    );

    if (!resultado.affected) {
      return null;
    }

    return this.repository.findOneBy({ id });
  }
}