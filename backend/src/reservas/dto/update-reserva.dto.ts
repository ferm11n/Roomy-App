import { IsEnum, IsOptional } from 'class-validator';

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
}
