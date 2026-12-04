
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';

@Entity('students')
export class Student {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 100 })
  nombres!: string;

  @Column({ type: 'varchar', length: 100 })
  apellidos!: string;

  @Column({ type: 'varchar', length: 30 })
  matricula!: string;

  @Column({ type: 'varchar', length: 150 })
  carrera!: string;

  @Column({ type: 'int' })
  semestre!: number;

  @Column({ type: 'double precision' })
  promedio!: number;

  @Column({ type: 'varchar', length: 30 })
  documento!: string;

  @Column({ type: 'varchar', length: 150 })
  email!: string;

  @Column({ type: 'varchar', length: 20 })
  estado!: 'ACTIVO' | 'INACTIVO' | 'GRADUADO' | 'RETIRADO';
}
