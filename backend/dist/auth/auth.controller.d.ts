import { AuthService } from './auth.service.js';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(body: unknown): Promise<{
        accessToken: string;
        rol: string;
        email: string;
    }>;
}
