import { hash } from "bcrypt";

export async function hashedPassword(password: string): Promise<string> {
    const hashedPassword = await hash(password, 10);
    return hashedPassword;
}

export function calculateSkipPage(numPage: number, numLimitItemsPerPage: number): number {
    const skipPage = (numPage - 1) * numLimitItemsPerPage;
    return skipPage;
}