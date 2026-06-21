import { ReservasService } from './reservas.service';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { UpdateReservaDto } from './dto/update-reserva.dto';
export declare class ReservasController {
    private readonly reservasService;
    constructor(reservasService: ReservasService);
    create(createReservaDto: CreateReservaDto, req: any): Promise<{
        id: string;
        sala_id: string;
        inicio: Date;
        fin: Date;
        estado: string;
        usuario_id: string;
    }>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        usuario: {
            nombre: string;
            email: string;
        };
        sala: {
            nombre: string;
            id: string;
            capacidad: number;
            descripcion: string | null;
            esta_activa: boolean;
        };
    } & {
        id: string;
        sala_id: string;
        inicio: Date;
        fin: Date;
        estado: string;
        usuario_id: string;
    })[]>;
    findOne(id: string): Promise<{
        usuario: {
            nombre: string;
            email: string;
            rol: string;
            id: string;
            password_hash: string;
        };
        sala: {
            nombre: string;
            id: string;
            capacidad: number;
            descripcion: string | null;
            esta_activa: boolean;
        };
    } & {
        id: string;
        sala_id: string;
        inicio: Date;
        fin: Date;
        estado: string;
        usuario_id: string;
    }>;
    update(id: string, updateReservaDto: UpdateReservaDto, req: any): Promise<{
        id: string;
        sala_id: string;
        inicio: Date;
        fin: Date;
        estado: string;
        usuario_id: string;
    }>;
    remove(id: string, req: any): Promise<{
        id: string;
        sala_id: string;
        inicio: Date;
        fin: Date;
        estado: string;
        usuario_id: string;
    }>;
}
