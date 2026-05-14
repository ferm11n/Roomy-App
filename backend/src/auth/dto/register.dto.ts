import { IsEmail, IsNotEmpty, IsString, MinLength, IsEnum } from 'class-validator';

export enum RolUsuario {
  RECEPCIONISTA = 'RECEPCIONISTA',
  ADMINISTRADOR = 'ADMINISTRADOR',
}

export class RegisterDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  nombre: string;

  @IsEmail({}, { message: 'El formato del email es inválido' })
  @IsNotEmpty({ message: 'El email es obligatorio' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  password: string;

  @IsEnum(RolUsuario, { message: 'El rol debe ser RECEPCIONISTA o ADMINISTRADOR' })
  @IsNotEmpty({ message: 'El rol es obligatorio' })
  rol: RolUsuario;
}
