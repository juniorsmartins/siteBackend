import { Contact } from '../schemas/contact-schema.ts';
import type { ContactInputData, ContactOutputLean } from '../schemas/contact-schema.ts';

export interface IContactCreateRepository {
    create(contactInput: ContactInputData): Promise<ContactOutputLean>;
}

export const contactRepository = {

    // ---------------------------------------------------------------------
    // CRUD
    // ---------------------------------------------------------------------

    async create(contactInput: ContactInputData): Promise<ContactOutputLean> {
        const contact = await Contact.create(contactInput);
        return contact.toObject();
    }
}