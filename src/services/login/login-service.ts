import type { ICustomerReadRepository } from "../../repositories/customer-repository.ts";
import type { CustomerOutputLean } from "../../schemas/customer-schema.ts";
import { AppError } from "../../errors/app-error.ts";
import { MESSAGES_ERROR } from "../../errors/messages-error.ts";
import { compare } from "bcrypt";
import { retrievesSecretAndExpiresIn } from "../../configs/auth-config.ts";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

export interface ILoginService {
    login(email: string, password: string): 
        Promise<{ token: string; user: Omit<CustomerOutputLean, 
            "password" | "createdAt" | "updatedAt" > }>;
}

export class LoginService implements ILoginService {

    private customerReadRepository: ICustomerReadRepository;

    constructor(customerReadRepository: ICustomerReadRepository) {
        this.customerReadRepository = customerReadRepository;
    }

    public async login(email: string, password: string): 
        Promise<{ token: string; user: Omit<CustomerOutputLean, 
            "password" | "createdAt" | "updatedAt" > }> {

        const customer = await this.checkExistenceCustomer(email); 
        await this.comparePassword(password, customer.password);
        const token = await this.generateToken(customer);

        const { password: _, createdAt: _c, updatedAt: _u, ...customerSummary } = customer;

        return { token, user: customerSummary }
    }

    private async checkExistenceCustomer(email: string): Promise<CustomerOutputLean> {
        const customer = await this.customerReadRepository.findByEmail(email);
        if (!customer) {
            throw new AppError(MESSAGES_ERROR.AUTHENTICATION.INVALID_CREDENTIALS, 401); // Não lança 404 not-found para dificultar para o usuário. Assim não sabe se errou email ou senha.
        }
        return customer;
    }

    private async comparePassword(password: string, hashedPassword: string): Promise<void> {
        const isPasswordValid = await compare(password, hashedPassword);
        if (!isPasswordValid) {
            throw new AppError(MESSAGES_ERROR.AUTHENTICATION.INVALID_CREDENTIALS, 401);
        }
    }

    private async generateToken(customer: CustomerOutputLean): Promise<string> {
        const { SECRET, EXPIRES_IN } = retrievesSecretAndExpiresIn();

        const token = jwt.sign({ roles: customer.roles }, SECRET, {
            subject: String(customer._id),
            expiresIn: EXPIRES_IN as SignOptions["expiresIn"]
        });

        return token;
    }
}