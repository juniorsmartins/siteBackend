import mongoose from "mongoose";
import type { InferSchemaType, Types } from "mongoose";

const customerSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true, lowercase: true, unique: true }, 
        password: { type: String, required: true, trim: true }
    }, 
    { timestamps: true }
);

export type CustomerSchemaType = InferSchemaType<typeof customerSchema>;

export type CustomerOutputLean = CustomerSchemaType & {
    _id: Types.ObjectId;
};

export type CustomerInputData = Pick<CustomerSchemaType, "name" | "email" | "password">;

const Customer = mongoose.model("Customer", customerSchema);
export { Customer };