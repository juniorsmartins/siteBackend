import type { ICustomerCreateRepository } from "../../repositories/customer-repository";
import type { CustomerInputData, CustomerOutputLean } from "../../schemas/customer-schema";
import { CUSTOMER_ROLES } from "../../configs/customer-constants-config.ts";

export interface ICustomerCreateService {
    create(customerInput: CustomerInputData): Promise<CustomerOutputLean>;
}

export class CustomerCreateService implements ICustomerCreateService {

    private customerCreateRepository: ICustomerCreateRepository;

    constructor(customerCreateRepository: ICustomerCreateRepository) {
        this.customerCreateRepository = customerCreateRepository;
    }

    public async create(customerInput: CustomerInputData): Promise<CustomerOutputLean> {

        const customerToCreate = {
            ...customerInput,
            roles: [CUSTOMER_ROLES.USER]
        };

        const customerCreated = await this.customerCreateRepository.create(customerToCreate);
        return customerCreated;
    }
}