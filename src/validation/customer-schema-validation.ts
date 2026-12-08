import { z } from 'zod';
import { CUSTOMER_RULES } from '../configs/customer-constants-config.ts';
import { MESSAGES_ERROR } from '../errors/messages-error.ts';

export const customerSchemaCreateValidation = z.object({

    name: z.string()
            .min(CUSTOMER_RULES.NAME.MIN_LENGTH, MESSAGES_ERROR.CUSTOMER.FIELD_NAME_MIN_CARACTERES(CUSTOMER_RULES.NAME.MIN_LENGTH))
            .max(CUSTOMER_RULES.NAME.MAX_LENGTH, MESSAGES_ERROR.CUSTOMER.FIELD_NAME_MAX_CARACTERES(CUSTOMER_RULES.NAME.MAX_LENGTH))
            .trim(),

        email: z.email(MESSAGES_ERROR.CUSTOMER.FIELD_EMAIL_INVALID)
            .trim()
            .toLowerCase(),

        password: z.string()
            .min(CUSTOMER_RULES.PASSWORD.MIN_LENGTH, MESSAGES_ERROR.CUSTOMER.FIELD_PASSWORD_MIN_CARACTERES(CUSTOMER_RULES.PASSWORD.MIN_LENGTH))
            .max(CUSTOMER_RULES.PASSWORD.MAX_LENGTH, MESSAGES_ERROR.CUSTOMER.FIELD_PASSWORD_MAX_CARACTERES(CUSTOMER_RULES.PASSWORD.MAX_LENGTH))
            .trim()
});