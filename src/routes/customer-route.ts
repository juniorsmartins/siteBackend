import { Router } from 'express';
import { customerRepository } from '../repositories/customer-repository';
import { CustomerCreateService } from '../services/customers/customer-create-service';
import { CustomerCreateController } from '../controllers/customers/customer-create-controller';

const customerRouter = Router();

const customerCreateService = new CustomerCreateService(customerRepository);
const customerCreateController = new CustomerCreateController(customerCreateService);

customerRouter.post('/', customerCreateController.create.bind(customerCreateController));

export { customerRouter };