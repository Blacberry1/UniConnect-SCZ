import { InternshipApplication } from '../entities/internship-application.entity';
import { CreateInternshipDto } from '../dto/create-internship.dto';

export const INTERNSHIPS_REPOSITORY = Symbol(
  'INTERNSHIPS_REPOSITORY',
);

export interface InternshipsRepository {
  create(
    dto: CreateInternshipDto,
  ): Promise<InternshipApplication>;

  findAll(): Promise<InternshipApplication[]>;

  findById(
    id: number,
  ): Promise<InternshipApplication | null>;

  findByStudent(
    matricula: string,
  ): Promise<InternshipApplication[]>;

  findActiveByStudent(
    matricula: string,
  ): Promise<InternshipApplication | null>;

  updateStatus(
    id: number,
    estado: 'APROBADA' | 'RECHAZADA',
  ): Promise<InternshipApplication | null>;
}