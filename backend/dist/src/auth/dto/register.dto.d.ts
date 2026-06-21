export declare enum RolUsuario {
    RECEPCIONISTA = "RECEPCIONISTA",
    ADMINISTRADOR = "ADMINISTRADOR"
}
export declare class RegisterDto {
    nombre: string;
    email: string;
    password: string;
    rol: RolUsuario;
}
