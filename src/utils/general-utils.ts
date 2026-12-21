import { hash } from "bcrypt";
import { AppError } from "../errors/app-error.ts";

export async function hashedPassword(password: string): Promise<string> {
    const hashedPassword = await hash(password, 10);
    return hashedPassword;
}

export function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function calculateSkipPage(numPage: number, numLimitItemsPerPage: number): number {
    const skipPage = (numPage - 1) * numLimitItemsPerPage;
    return skipPage;
}

/* (totalRecords || 0): Garante que, se totalRecords vier nulo, indefinido (undefined) ou zero, a conta 
*  usará 0 para evitar erros matemáticos (NaN).
*  / numLimitItemsPerPage: Divide o total de registros pela quantidade de itens exibidos por página (ex: 
*  25 registros ÷ 10 itens por página = 2.5)
*  Math.ceil(...): Arredonda o resultado sempre para cima (teto). Se deu 2.5 páginas, você precisa de 3 
*  páginas para acomodar os 5 itens restantes.
*  || 1: Garante que, mesmo quando não houver nenhum registro (totalRecords = 0, resultando em 
*  Math.ceil(0) = 0), o total de páginas seja 1 em vez de 0.
*/
export function calculateTotalPages(totalRecords: number, numLimitItemsPerPage: number): number {
    const totalPages = Math.ceil((totalRecords || 0) / numLimitItemsPerPage) || 1;
    return totalPages;
}

// Helper genérico: rejeita se a promise demorar mais que `timeoutMs` e limpa o timer
export async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {

    let timerId: ReturnType<typeof setTimeout> | undefined;

    const timeoutPromise = new Promise<never>((_, reject) => {
        timerId = setTimeout(() => {
            reject(new AppError(`Timeout de ${timeoutMs}ms em ${label}`, 500));
        }, timeoutMs);
    });

    try {
        return await Promise.race([promise, timeoutPromise]);

    } finally {
        if (timerId) clearTimeout(timerId);
    }
}