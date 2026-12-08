import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { connectInMemoryMongoDB, clearInMemoryMongoDB, disconnectInMemoryMongoDB } from './mongodb-in-memory.ts';
import { customerFactory } from './factories.ts';
import request from 'supertest';
import { app } from '../server.ts';
import { customerRepository } from '../repositories/customer-repository.ts';

describe('Customer Integration Tests', () => {

    beforeAll(connectInMemoryMongoDB);
    afterEach(clearInMemoryMongoDB);
    afterAll(disconnectInMemoryMongoDB);

    describe('Create', () => {

        it('Deve criar um cliente com sucesso.', async () => {           
            const customerInput = customerFactory();

            const response = await request(app)
                .post('/api/v1/customers')
                .send(customerInput);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('_id');
            expect(response.body).toMatchObject({
                name: customerInput.name,
                email: customerInput.email
            });
            expect(response.body).toHaveProperty('createdAt');
            expect(response.body).toHaveProperty('updatedAt');
            expect(response.headers['content-type']).toMatch(/application\/json/);

            const customerInDb = await customerRepository.findById(response.body._id);
            expect(customerInDb).not.toBeNull();
        });
    });
});