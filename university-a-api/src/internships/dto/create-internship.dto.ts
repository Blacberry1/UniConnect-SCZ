import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsIn,
  Min,
  Max,
  MaxLength,
  Matches,
} from 'class-validator';

export class CreateInternshipDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  matricula: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, {
    message: 'La empresa no puede estar vacia',
  })
  @MaxLength(150)
  empresa: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, {
    message: 'El area no puede estar vacia',
  })
  @MaxLength(150)
  area: string;

  @IsInt()
  @Min(120)
  @Max(480)
  horas: number;

  @IsIn(['PRESENCIAL', 'REMOTA', 'HIBRIDA'])
  modalidad: 'PRESENCIAL' | 'REMOTA' | 'HIBRIDA';
}