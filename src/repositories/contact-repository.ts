import { Contact } from '../schemas/contact-schema.ts';
import type { ContactInputData, ContactOutputLean } from '../schemas/contact-schema.ts';
import type { Types } from 'mongoose';

export interface IContactCreateRepository {
    create(contactInput: ContactInputData): Promise<ContactOutputLean>;
}

export interface IContactReadRepository {
    findById(id: Types.ObjectId): Promise<ContactOutputLean | null>;
}

export const contactRepository = {

    // ---------------------------------------------------------------------
    // CRUD
    // ---------------------------------------------------------------------

    async create(contactInput: ContactInputData): Promise<ContactOutputLean> {
        const contact = await Contact.create(contactInput);
        return contact.toObject() as ContactOutputLean;
    },

    async findById(id: Types.ObjectId): Promise<ContactOutputLean | null> {
        return await Contact.findById(id)
        .maxTimeMS(10000)
        .lean<ContactOutputLean>();
    }
};