import type { ICustomerCreateRepository } from "../../repositories/customer-repository";
import type { CustomerInputData, CustomerOutputLean } from "../../schemas/customer-schema";

export interface ICustomerCreateService {
    create(customerInput: CustomerInputData): Promise<CustomerOutputLean>;
}

export class CustomerCreateService implements ICustomerCreateService {

    private customerCreateRepository: ICustomerCreateRepository;

    constructor(customerCreateRepository: ICustomerCreateRepository) {
        this.customerCreateRepository = customerCreateRepository;
    }

    public async create(customerInput: CustomerInputData): Promise<CustomerOutputLean> {

        const customerCreated = await this.customerCreateRepository.create(customerInput);
        return customerCreated;
    }
}