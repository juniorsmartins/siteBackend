import { z } from "zod";
import { CUSTOMER_RULES } from "../configs/customer-constants-config.ts";
import { MESSAGES_ERROR } from "../errors/messages-error.ts";

export const loginSchemaValidation = z.object({

    email: z.email(MESSAGES_ERROR.CUSTOMER.FIELD_EMAIL_INVALID)
        .trim()
        .toLowerCase(),

    password: z.string()
        .min(CUSTOMER_RULES.PASSWORD.MIN_LENGTH, MESSAGES_ERROR.CUSTOMER.FIELD_PASSWORD_MIN_CARACTERES(CUSTOMER_RULES.PASSWORD.MIN_LENGTH))
        .max(CUSTOMER_RULES.PASSWORD.MAX_LENGTH, MESSAGES_ERROR.CUSTOMER.FIELD_PASSWORD_MAX_CARACTERES(CUSTOMER_RULES.PASSWORD.MAX_LENGTH))
        .trim()
});