import mongoose from "mongoose";
import type { InferSchemaType, Types } from "mongoose";
import { CUSTOMER_ROLES } from "../configs/customer-constants-config.ts";

const customerSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true, lowercase: true, unique: true }, 
        password: { type: String, required: true, trim: true },
        roles: { 
            type: [{
                type: String,
                enum: Object.values(CUSTOMER_ROLES),
                message: '{VALUE} não é um papel válido.'
            }], 
            required: true, 
            default: [CUSTOMER_ROLES.USER]
        }
    }, 
    { timestamps: true }
);

export type CustomerSchemaType = InferSchemaType<typeof customerSchema>;
export type CustomerInputData = Pick<CustomerSchemaType, "name" | "email" | "password">;
export type CustomerData = Pick<CustomerSchemaType, "name" | "email" | "password" | "roles">;
export type CustomerOutputLean = CustomerSchemaType & { _id: Types.ObjectId;};

const Customer = mongoose.model("Customer", customerSchema);
export { Customer };