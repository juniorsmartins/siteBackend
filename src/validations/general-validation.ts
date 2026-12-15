import { Types } from 'mongoose';
import { z } from 'zod';
import { MESSAGES_ERROR } from '../errors/messages-error.ts';

export const idParamValidation = z.object({
    id: z.string()
        .trim()
        .refine((value) => Types.ObjectId.isValid(value), { message: MESSAGES_ERROR.GENERAL.INVALID_ID })
        .transform((value) => new Types.ObjectId(value))
});