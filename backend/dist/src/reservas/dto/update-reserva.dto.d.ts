export declare enum EstadoReserva {
    PROGRAMADA = "PROGRAMADA",
    EN_CURSO = "EN_CURSO",
    TERMINADA = "TERMINADA",
    CANCELADA = "CANCELADA"
}
export declare class UpdateReservaDto {
    estado?: EstadoReserva;
}
