import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto): Promise<{
        access_token: string;
        user: {
            id: any;
            nombre: any;
            email: any;
            rol: any;
        };
    }>;
    register(registerDto: RegisterDto): Promise<{
        nombre: string;
        email: string;
        rol: string;
        id: string;
    }>;
}
