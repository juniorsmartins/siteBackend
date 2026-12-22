import type { IContactCreateRepository } from '../../repositories/contact-repository.ts';
import type { ContactInputData, ContactOutputLean } from '../../schemas/contact-schema.ts';

export interface IContactCreateService {
    create(contactInput: ContactInputData): Promise<ContactOutputLean>;
}

export class ContactCreateService implements IContactCreateService {

    private contactRepository: IContactCreateRepository;

    constructor(contactRepository: IContactCreateRepository) {
        this.contactRepository = contactRepository;
    }

    public async create(contactInput: ContactInputData): Promise<ContactOutputLean> {

        const contactCreated = await this.contactRepository.create(contactInput);
        return contactCreated;
    }
}