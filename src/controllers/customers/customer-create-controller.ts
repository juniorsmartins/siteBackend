import type { Request, Response, NextFunction } from "express";
import type { ICustomerCreateService } from "../../services/customers/customer-create-service.ts";

export class CustomerCreateController {

    private customerCreateService: ICustomerCreateService;

    constructor(customerCreateService: ICustomerCreateService) {
        this.customerCreateService = customerCreateService;
    }

    public async create(request: Request, response: Response, next: NextFunction): Promise<void> {

        try {

            const { name, email, password } = request.body;

            const customerCreated = await this.customerCreateService.create({
                name, email, password
            });

            response.status(201).json(customerCreated);

        } catch (error) {
            next(error);
        }
    }
}