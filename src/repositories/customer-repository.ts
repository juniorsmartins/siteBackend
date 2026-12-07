import { Customer } from "../schemas/customer-schema";
import type { CustomerInputData, CustomerOutputLean, CustomerSchemaType } from "../schemas/customer-schema";

export interface ICustomerCreateRepository {
    create(customerInput: CustomerInputData): Promise<CustomerOutputLean>;
}

export const customerRepository = {

    // ---------------------------------------------------------------------
    // CRUD
    // ---------------------------------------------------------------------

    async create(customerInput: CustomerInputData): Promise<CustomerOutputLean> {
        const customer = await Customer.create(customerInput);
        return customer.toObject();
    }
};