import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsNumber,
  IsIn,
  Min,
  Max,
  MaxLength,
} from 'class-validator';

export class CreateStudentDto {

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  matricula: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  documento: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombres: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  apellidos: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  carrera: string;

  @IsInt()
  @Min(1)
  @Max(10)
  semestre: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  promedio: number;

  @IsIn(['ACTIVO', 'INACTIVO', 'GRADUADO'])
  estado: 'ACTIVO' | 'INACTIVO' | 'GRADUADO';
}