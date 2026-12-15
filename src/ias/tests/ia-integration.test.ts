import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { app } from '../../server.ts';

describe('IA Integration Tests', () => {

    describe('IA Endpoint', () => {

        it('Deve retornar uma resposta válida do endpoint IA', async () => {
            const task = 'O que é DDD no desenvolvimento de software? Quero resposta curta.';

            const response = await request(app)
                .post('/api/v1/ia')
                .send({ task });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('text');
            expect(response.body.text).toContain('DDD');
        }, 60000);
    });
});