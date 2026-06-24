import { IsEnum, IsOptional, IsDateString, IsUUID, IsString } from 'class-validator';

export enum EstadoReserva {
  PROGRAMADA = 'PROGRAMADA',
  EN_CURSO = 'EN_CURSO',
  TERMINADA = 'TERMINADA',
  CANCELADA = 'CANCELADA',
}

export class UpdateReservaDto {
  @IsEnum(EstadoReserva, { message: 'Estado inválido' })
  @IsOptional()
  estado?: EstadoReserva;

  @IsDateString({}, { message: 'La fecha de inicio debe ser una fecha válida ISO8601' })
  @IsOptional()
  inicio?: string;

  @IsDateString({}, { message: 'La fecha de fin debe ser una fecha válida ISO8601' })
  @IsOptional()
  fin?: string;

  @IsUUID('4', { message: 'El ID de la sala debe ser un UUID válido' })
  @IsOptional()
  sala_id?: string;

  @IsString({ message: 'El título debe ser un texto' })
  @IsOptional()
  titulo?: string;

  @IsString({ message: 'La descripción debe ser un texto' })
  @IsOptional()
  descripcion?: string;
}


