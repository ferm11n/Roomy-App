import { CreateSalaDto } from './dto/create-sala.dto';
import { UpdateSalaDto } from './dto/update-sala.dto';
import { PrismaService } from '../prisma/prisma.service';
export declare class SalasService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createSalaDto: CreateSalaDto): Promise<{
        nombre: string;
        id: string;
        capacidad: number;
        descripcion: string | null;
        esta_activa: boolean;
    }>;
    findAll(): Promise<{
        nombre: string;
        id: string;
        capacidad: number;
        descripcion: string | null;
        esta_activa: boolean;
    }[]>;
    findOne(id: string): Promise<{
        nombre: string;
        id: string;
        capacidad: number;
        descripcion: string | null;
        esta_activa: boolean;
    }>;
    update(id: string, updateSalaDto: UpdateSalaDto): Promise<{
        nombre: string;
        id: string;
        capacidad: number;
        descripcion: string | null;
        esta_activa: boolean;
    }>;
    remove(id: string): Promise<{
        nombre: string;
        id: string;
        capacidad: number;
        descripcion: string | null;
        esta_activa: boolean;
    }>;
}
