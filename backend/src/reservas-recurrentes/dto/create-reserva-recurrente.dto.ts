import { IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, Matches, Max, Min } from 'class-validator';

export class CreateReservaRecurrenteDto {
  @IsUUID('4', { message: 'El ID de la sala debe ser un UUID válido' })
  @IsNotEmpty({ message: 'La sala es obligatoria' })
  sala_id: string;

  @IsInt({ message: 'El día de la semana debe ser un número entero' })
  @Min(0, { message: 'El día de la semana debe ser entre 0 (Domingo) y 6 (Sábado)' })
  @Max(6, { message: 'El día de la semana debe ser entre 0 (Domingo) y 6 (Sábado)' })
  dia_semana: number;

  @IsNotEmpty({ message: 'La hora de inicio es obligatoria' })
  @Matches(/^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'La hora de inicio debe tener el formato HH:MM' })
  hora_inicio: string;

  @IsNotEmpty({ message: 'La hora de fin es obligatoria' })
  @Matches(/^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'La hora de fin debe tener el formato HH:MM' })
  hora_fin: string;

  @IsString({ message: 'El título debe ser un texto' })
  @IsNotEmpty({ message: 'El título es obligatorio' })
  titulo: string;

  @IsString({ message: 'La descripción debe ser un texto' })
  @IsOptional()
  descripcion?: string;
}
