import { hash } from "bcrypt";

export async function hashedPassword(password: string): Promise<string> {
    const hashedPassword = await hash(password, 10);
    return hashedPassword;
}