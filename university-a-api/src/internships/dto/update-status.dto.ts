import { IsIn } from 'class-validator';

export class UpdateStatusDto {
  @IsIn(['APROBADA', 'RECHAZADA'])
  estado: 'APROBADA' | 'RECHAZADA';
}