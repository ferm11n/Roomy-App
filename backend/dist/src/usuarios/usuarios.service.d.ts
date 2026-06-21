import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from '../auth/dto/register.dto';
export declare class UsuariosService {
    private prisma;
    constructor(prisma: PrismaService);
    findByEmail(email: string): Promise<{
        nombre: string;
        email: string;
        rol: string;
        id: string;
        password_hash: string;
    } | null>;
    findById(id: string): Promise<{
        nombre: string;
        email: string;
        rol: string;
        id: string;
        password_hash: string;
    } | null>;
    create(data: RegisterDto): Promise<{
        nombre: string;
        email: string;
        rol: string;
        id: string;
    }>;
}
