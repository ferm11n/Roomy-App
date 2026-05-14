import { IsDateString, IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateReservaDto {
  @IsUUID('4', { message: 'El ID de la sala debe ser un UUID válido' })
  @IsNotEmpty({ message: 'La sala es obligatoria' })
  sala_id: string;

  @IsDateString({}, { message: 'La fecha de inicio debe ser una fecha válida ISO8601' })
  @IsNotEmpty({ message: 'La fecha de inicio es obligatoria' })
  inicio: string;

  @IsDateString({}, { message: 'La fecha de fin debe ser una fecha válida ISO8601' })
  @IsNotEmpty({ message: 'La fecha de fin es obligatoria' })
  fin: string;
}
