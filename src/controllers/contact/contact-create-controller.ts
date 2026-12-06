import type { Request, Response, NextFunction } from "express";
import type { IContactCreateService } from '../../services/contact/contact-create-service.ts';

export class ContactCreateController {

    private contactCreateService: IContactCreateService;

    constructor(contactCreateService: IContactCreateService) {
        this.contactCreateService = contactCreateService;
    }

    public async create(request: Request, response: Response, next: NextFunction): Promise<void> {

        try {
            const { name, email, reason, message } = request.body;
            const senderIpAddress = request.headers['x-forwarded-for'] || request.socket.remoteAddress;

            const contactCreated = await this.contactCreateService.create({
                name,
                email,
                reason,
                message,
                senderIpAddress: senderIpAddress ? String(senderIpAddress) : undefined
            });

            response.status(201).json(contactCreated);

        } catch (error) {
            next(error);
        }
    }
}