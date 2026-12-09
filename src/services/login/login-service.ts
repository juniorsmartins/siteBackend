import type { ICustomerReadRepository } from "../../repositories/customer-repository.ts";
import type { CustomerOutputLean } from "../../schemas/customer-schema.ts";
import { AppError } from "../../errors/app-error.ts";
import { MESSAGES_ERROR } from "../../errors/messages-error.ts";
import { compare } from "bcrypt";
import { AUTH_CONFIG } from "../../configs/auth-config.ts";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

export interface ILoginService {
    login(email: string, password: string): Promise<{ token: string; user: Omit<CustomerOutputLean, "password"> }>;
}

export class LoginService implements ILoginService {

    private customerReadRepository: ICustomerReadRepository;

    constructor(customerReadRepository: ICustomerReadRepository) {
        this.customerReadRepository = customerReadRepository;
    }

    public async login(email: string, password: string): Promise<{ token: string; user: Omit<CustomerOutputLean, "password"> }> {

        const customer = await this.findByEmail(email);

        const isPasswordValid = await compare(password, customer.password);
        if (!isPasswordValid) {
            throw new AppError(MESSAGES_ERROR.LOGIN.INVALID_CREDENTIALS, 401);
        }

        const { SECRET, EXPIRES_IN } = AUTH_CONFIG.JWT;

        if (!SECRET) throw new AppError("JWT_SECRET não configurado.", 500);
        if (!EXPIRES_IN) throw new AppError("JWT_EXPIRES_IN não configurado.", 500);

        const token = jwt.sign({ role: customer.roles }, SECRET, {
            subject: String(customer._id),
            expiresIn: EXPIRES_IN as SignOptions["expiresIn"]
        });

        const { password: _, ...customerWithoutPassword } = customer;

        return { token, user: customerWithoutPassword }
    }

    private async findByEmail(email: string): Promise<CustomerOutputLean> {
        const customer = await this.customerReadRepository.findByEmail(email);
        if (!customer) {
            throw new AppError(MESSAGES_ERROR.LOGIN.INVALID_CREDENTIALS, 401); // Não lança 404 not-found para dificultar para o usuário. Assim não sabe se errou email ou senha.
        }
        return customer;
    }
}