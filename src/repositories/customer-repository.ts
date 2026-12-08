import { Types } from "mongoose";
import { Customer } from "../schemas/customer-schema.ts";
import type { CustomerData, CustomerOutputLean } from "../schemas/customer-schema.ts";

export interface ICustomerCreateRepository {
    create(customerData: CustomerData): Promise<CustomerOutputLean>;
    existByEmail({ email }: { email: string }): Promise<boolean>;
}

export interface ICustomerReadRepository {
    findById(id: Types.ObjectId): Promise<CustomerOutputLean | null>;
    findByEmail(email: string): Promise<CustomerOutputLean | null>;
}

export const customerRepository = {

    // ---------------------------------------------------------------------
    // CRUD
    // ---------------------------------------------------------------------

    async create(customerData: CustomerData): Promise<CustomerOutputLean> {
        const customer = await Customer.create(customerData);
        return customer.toObject();
    },

    async findById(id: Types.ObjectId): Promise<CustomerOutputLean | null> {
        return await Customer.findById(id)
            .maxTimeMS(10000)
            .lean<CustomerOutputLean>();
    },

    async findByEmail(email: string): Promise<CustomerOutputLean | null> {
        return await Customer.findOne({ email: email })
            .maxTimeMS(10000)
            .lean<CustomerOutputLean>();
    },


    // ---------------------------------------------------------------------
    // VERIFICAÇÕES
    // ---------------------------------------------------------------------

    async existByEmail({ email }: { email: string }): Promise<boolean> {
        const exist = await Customer.exists({ email: email });
        return !!exist; // Retorna true se existir um cliente com o email fornecido, caso contrário false.
    }
};