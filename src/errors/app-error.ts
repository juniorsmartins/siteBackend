export class AppError extends Error {
    
    public override readonly message: string;
    public readonly statusCode: number;

    constructor(message: string, statusCode: number) {
        super(message);
        this.message = message;
        this.statusCode = statusCode;
    }
}