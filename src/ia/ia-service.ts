
export interface IIaService {
    chat(message: string): Promise<{ question: string, answer: string }>;
}

export class IaService implements IIaService {

    public async chat(message: string): Promise<{ question: string, answer: string }> {
        try {

            // Implement your chat logic here
            return { 
                "question": message,
                "answer": "Response from IA service" 
            };

        } catch (error) {
            throw new Error(`Failed to chat: ${error}`);
        }
    }
}