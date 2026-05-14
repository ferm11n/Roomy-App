import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateSalaDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre de la sala es obligatorio' })
  nombre: string;

  @IsInt()
  @Min(1, { message: 'La capacidad mínima es de 1 persona' })
  capacidad: number;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsBoolean()
  @IsOptional()
  esta_activa?: boolean;
}
