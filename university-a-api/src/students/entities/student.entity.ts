import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Student } from '../interfaces/student.interface.js';

@Entity('students')
export class StudentEntity implements Student {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 30, unique: true })
  matricula: string;

  @Column({ length: 30 })
  documento: string;

  @Column({ length: 100 })
  nombres: string;

  @Column({ length: 100 })
  apellidos: string;

  @Column({ length: 150 })
  carrera: string;

  @Column({ type: 'int' })
  semestre: number;

  @Column({ type: 'real' })
  promedio: number;

  @Column({
    type: 'enum',
    enum: ['ACTIVO', 'INACTIVO', 'GRADUADO'],
    default: 'ACTIVO',
  })
  estado: Student['estado'];
}