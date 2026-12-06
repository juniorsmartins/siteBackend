import mongoose from 'mongoose';
import type { InferSchemaType, Types } from 'mongoose';
import { CONTACT_REASONS, CONTACT_STATUSES } from '../configs/contact-constants-config.ts';

const contactSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true, lowercase: true },
        reason: { 
            type: String, 
            required: true, 
            enum: {
                values: CONTACT_REASONS,
                message: '{VALUE} não é um motivo de contato válido.'
            }
        },
        message: { type: String, required: true, trim: true },
        senderIpAddress: { type: String, required: true },
        status: { 
            type: String, 
            required: true, 
            enum: {
                values: CONTACT_STATUSES,
                message: '{VALUE} não é um status válido.'
            },
            default: CONTACT_STATUSES[0]
         }
    },
    { timestamps: true } /* Habilita timestamps automáticos para createdAt e updatedAt */
);

export type ContactSchemaType = InferSchemaType<typeof contactSchema>;
export type ContactOutputLean = ContactSchemaType & { _id: Types.ObjectId };
export type ContactInputData = Pick<ContactSchemaType, 'name' | 'email' | 'reason' | 'message'> & 
    Partial<Pick<ContactSchemaType, 'senderIpAddress'>>;

const Contact = mongoose.model("Contact", contactSchema);
export { Contact };