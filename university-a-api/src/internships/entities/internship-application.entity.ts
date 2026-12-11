import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('internship_applications')
@Index('UQ_internship_matricula_activa', ['matricula'], {
  unique: true,
  where: `"estado" IN ('PENDIENTE', 'APROBADA')`,
})
export class InternshipApplication {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 30 })
  matricula: string;

  @Column({ length: 150 })
  empresa: string;

  @Column({ length: 150 })
  area: string;

  @Column({ type: 'int' })
  horas: number;

  @Column({
    type: 'enum',
    enum: ['PRESENCIAL', 'REMOTA', 'HIBRIDA'],
  })
  modalidad: 'PRESENCIAL' | 'REMOTA' | 'HIBRIDA';

  @Column({
    type: 'enum',
    enum: ['PENDIENTE', 'APROBADA', 'RECHAZADA'],
    default: 'PENDIENTE',
  })
  estado: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

  @CreateDateColumn({ type: 'timestamptz' })
  fechaSolicitud: Date;
}