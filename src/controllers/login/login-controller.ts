import type { ILoginService } from "../../services/login/login-service.ts";
import type { Request, Response, NextFunction } from "express";

export class LoginController {

    private loginService: ILoginService;

    constructor(loginService: ILoginService) {
        this.loginService = loginService;
    }

    public async login(request: Request, response: Response, next: NextFunction): Promise<void> {

        try {
            const { email, password } = request.body;

            const result = await this.loginService.login(email, password);

            response.status(200).json({ message: "Login successful", result });

        } catch (error) {
            next(error);
        }
    }
}