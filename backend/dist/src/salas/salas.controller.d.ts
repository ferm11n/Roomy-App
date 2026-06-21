import { SalasService } from './salas.service';
import { CreateSalaDto } from './dto/create-sala.dto';
import { UpdateSalaDto } from './dto/update-sala.dto';
export declare class SalasController {
    private readonly salasService;
    constructor(salasService: SalasService);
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
