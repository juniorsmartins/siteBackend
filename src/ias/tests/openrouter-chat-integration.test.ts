import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../server.ts';
import { OpenRouterChatService } from '../services/openrouter-chat-service.ts';

describe('IA Integration Tests', () => {

    describe.skip('IA Endpoint', () => {

        it('Deve retornar uma resposta com configuração padrão.', async () => {
            const task = 'Explique DDD em 1 frase';

            const response = await request(app)
                .post('/api/v1/ia')
                .send({ task });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('text');
            expect(response.body.text).toContain('DDD');
            expect(response.body.model).toBe('nvidia/nemotron-3.5-lightning:free');
        }, 60000);

        it('Deve retornar uma resposta com configuração alternativa.', async () => {
            const service = new OpenRouterChatService({
                client: {
                    apiKey: process.env.OPENROUTER_API_KEY!,
                    appTitle: 'IA Test',
                    httpReferer: 'http://localhost/test'
                },
                requestDefaults: {
                    provider: {
                        sort: { by: 'price', partition: 'none' }
                    }
                }
            });

            // override por chamada:
            const result = await service.generate('Explique DDD em 1 frase', {
                temperature: 0.2,
                provider: {
                    sort: { by: 'exacto' }
                }
            });

            expect(result).toHaveProperty('text');
            expect(result.text).toContain('DDD');
            expect(result.model).toBe('nvidia/nemotron-3.5-super-vl:free');
        }, 60000);
    });
});