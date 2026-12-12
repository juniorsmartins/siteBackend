import { z } from 'zod';
import { MESSAGES_ERROR } from '../errors/messages-error.ts';

export const uploadImageParamsSchema = z.object({
  
  id: z.string()
        .regex(/^[a-f\d]{24}$/i,MESSAGES_ERROR.GENERAL.INVALID_ID)
});

export const fileUploadBodySchema = z.object({

  filename: z.string()
    .min(1)
    .max(200)
    .optional(),
  
  alt: z.string()
    .trim()
    .min(2)
    .max(120)
    .optional(),
  
  legenda: z.string()
    .trim()
    .min(2)
    .max(120)
    .optional()
});