import { PrismaService } from '../prisma/prisma.service';
export declare class AuditoriaService {
    private prisma;
    constructor(prisma: PrismaService);
    registrar(usuarioId: string, accion: string, reservaId?: string, metadatos?: any): Promise<{
        id: string;
        accion: string;
        timestamp: Date;
        metadatos: import("@prisma/client/runtime/client").JsonValue | null;
        usuario_id: string;
        reserva_id: string | null;
    }>;
    obtenerHistorial(): Promise<({
        usuario: {
            nombre: string;
            email: string;
        };
        reserva: {
            id: string;
            sala_id: string;
            inicio: Date;
            fin: Date;
            estado: string;
            usuario_id: string;
        } | null;
    } & {
        id: string;
        accion: string;
        timestamp: Date;
        metadatos: import("@prisma/client/runtime/client").JsonValue | null;
        usuario_id: string;
        reserva_id: string | null;
    })[]>;
}
