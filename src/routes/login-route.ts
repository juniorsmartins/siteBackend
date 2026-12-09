import { Router } from "express";
import { customerRepository } from "../repositories/customer-repository.ts";
import { LoginService } from "../services/login/login-service.ts";
import { LoginController } from "../controllers/login/login-controller.ts";
import { validateSchemaMiddleware } from "../middlewares/validate-schema-middleware.ts";
import { loginSchemaValidation } from "../validation/login-schema-validation.ts";

const loginRouter = Router();

const loginService = new LoginService(customerRepository);
const loginController = new LoginController(loginService);

loginRouter.post("/", validateSchemaMiddleware(loginSchemaValidation), loginController.login.bind(loginController));

export { loginRouter };
