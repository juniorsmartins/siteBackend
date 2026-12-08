import { Types } from "mongoose";
import { Customer } from "../schemas/customer-schema.ts";
import type { CustomerInputData, CustomerOutputLean } from "../schemas/customer-schema.ts";

export interface ICustomerCreateRepository {
    create(customerInput: CustomerInputData): Promise<CustomerOutputLean>;
}

export interface ICustomerReadRepository {
    findById(id: Types.ObjectId): Promise<CustomerOutputLean | null>;
}

export const customerRepository = {

    // ---------------------------------------------------------------------
    // CRUD
    // ---------------------------------------------------------------------

    async create(customerInput: CustomerInputData): Promise<CustomerOutputLean> {
        const customer = await Customer.create(customerInput);
        return customer.toObject();
    },

    async findById(id: Types.ObjectId): Promise<CustomerOutputLean | null> {
        return await Customer.findById(id)
            .maxTimeMS(10000)
            .lean<CustomerOutputLean>();
    }
};