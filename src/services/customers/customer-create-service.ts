import type { ICustomerCreateRepository } from "../../repositories/customer-repository.ts";
import type { CustomerInputData, CustomerOutputLean } from "../../schemas/customer-schema.ts";
import { CUSTOMER_ROLES } from "../../constants/customer-constants.ts";
import { AppError } from "../../errors/app-error.ts";
import { MESSAGES_ERROR } from "../../errors/messages-error.ts";
import { hashedPassword } from "../../utils/general-utils.ts";

export interface ICustomerCreateService {
    create(customerInput: CustomerInputData): Promise<CustomerOutputLean>;
}

export class CustomerCreateService implements ICustomerCreateService {

    private customerCreateRepository: ICustomerCreateRepository;

    constructor(customerCreateRepository: ICustomerCreateRepository) {
        this.customerCreateRepository = customerCreateRepository;
    }

    public async create(customerInput: CustomerInputData): Promise<CustomerOutputLean> {

        await this.checkForDuplicateEmail(customerInput.email);
        customerInput.password = await hashedPassword(customerInput.password);

        const customerToCreate = {
            ...customerInput,
            roles: [CUSTOMER_ROLES.USER]
        };

        const customerCreated = await this.customerCreateRepository.create(customerToCreate);
        return customerCreated;
    }

    private async checkForDuplicateEmail(email: string): Promise<void> {
        const exist = await this.customerCreateRepository.existByEmail({ email });
        if (exist) {
            throw new AppError(MESSAGES_ERROR.CUSTOMER.FIELD_EMAIL_ALREADY_EXISTS, 400);
        }
    }
}

