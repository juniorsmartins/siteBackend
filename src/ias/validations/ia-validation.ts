import { z } from "zod";

export const openrouterChatSchemaValidation = z.object({
    task: z.string()
})

export const langchainAgentSchemaValidation = z.object({
    task: z.string()
});

export const langgraphAgentSchemaValidation = z.object({
    question: z.string().trim().min(5),
    thread_id: z.string().optional(),
    customer_id: z.string().optional()
});

export const threadIdSchemaValidation = z.object({
    thread_id: z.uuid()
});

// ubschemas reutilizáveis com sanitização (.trim())
const historyItemValidation = z.object({
    year: z.number()
        .int("O ano deve ser um número inteiro.")
        .min(1000, "O ano deve ter 4 dígitos (mínimo 1000).")
        .max(9999, "O ano deve ter 4 dígitos (máximo 9999)."),
    event: z.string().trim().min(3, "A descrição do evento histórico é obrigatória."),
}).strict();

const teamMemberValidation = z.object({
    name: z.string().trim().min(2, "O nome do membro da equipe é obrigatório."),
    job_title: z.string().trim().min(2, "O cargo do membro da equipe é obrigatório."),
}).strict();

// 2. Schema principal de criação do About (espelho seguro do aboutSchema do Mongoose)
export const aboutCreateSchemaValidation = z.object({
    slug: z.string()
        .trim()
        .toLowerCase()
        .min(2, "O slug é obrigatório.")
        .regex(/^[a-z0-9-]+$/, "O slug deve conter apenas letras minúsculas, números e hífens."),

    marketing: z.object({
            url: z.url("A URL institucional deve ser válida (ex: https://kortexnews.com.br).").trim(),
            name: z.string().trim().min(2, "O nome do portal é obrigatório."),
            slogan: z.string().trim().min(3, "O slogan é obrigatório."),
            mission: z.string().trim().min(10, "A missão deve ser detalhada."),
        })
        .strict(),

    team: z.array(teamMemberValidation).default([]),
    history: z.array(historyItemValidation).default([]),

    policy: z.object({
            editorial: z.string().trim().min(10, "A política editorial é obrigatória."),
            corrections: z.string().trim().min(10, "A política de correções é obrigatória."),
            privacy: z.string().trim().min(10, "A política de privacidade é obrigatória."),
        })
        .strict(),

    contact: z.object({
            email: z.email("Informe um e-mail de contato válido.").trim().toLowerCase(),
            whatsapp: z.string()
                .trim()
                .regex(/^\+?[1-9]\d{7,14}$/, "Informe um WhatsApp válido com DDI/DDD (apenas números).")
                .optional(),
        })
        .strict(),

    location: z.object({
        address: z.string().trim().min(3).optional(),
        city: z.string().trim().min(2, "A cidade é obrigatória."),
        state: z.string().trim().min(2, "O estado é obrigatório."),
        zip_code: z.string()
            .trim()
            .regex(/^\d{5}-?\d{3}$/, "Informe um CEP válido (ex: 78000-000 ou 78000000).")
            .optional(),
    })
    .strict(),

    business_hours: z.string().trim().min(3, "O horário de funcionamento é obrigatório."),
})
.strict(); // Bloqueia qualquer campo extra não mapeado no schema
