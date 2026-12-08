import { z } from 'zod';
import { CONTACT_REASONS, CONTACT_RULES } from '../configs/contact-constants-config.ts';
import { MESSAGES_ERROR } from '../errors/messages-error.ts';

export const contactSchemaCreateValidation = z.object({

    name: z.string()
        .min(CONTACT_RULES.NAME.MIN_LENGTH, MESSAGES_ERROR.CONTACT.FIELD_NAME_MIN_CARACTERES(CONTACT_RULES.NAME.MIN_LENGTH))
        .max(CONTACT_RULES.NAME.MAX_LENGTH, MESSAGES_ERROR.CONTACT.FIELD_NAME_MAX_CARACTERES(CONTACT_RULES.NAME.MAX_LENGTH))
        .trim(),

    email: z.email(MESSAGES_ERROR.CONTACT.FIELD_EMAIL_INVALID)
        .trim()
        .toLowerCase(),

    reason: z.enum(CONTACT_REASONS),

    message: z.string()
        .min(CONTACT_RULES.MESSAGE.MIN_LENGTH, MESSAGES_ERROR.CONTACT.FIELD_MESSAGE_MIN_CARACTERES(CONTACT_RULES.MESSAGE.MIN_LENGTH))
        .max(CONTACT_RULES.MESSAGE.MAX_LENGTH, MESSAGES_ERROR.CONTACT.FIELD_MESSAGE_MAX_CARACTERES(CONTACT_RULES.MESSAGE.MAX_LENGTH))
        .trim()
});