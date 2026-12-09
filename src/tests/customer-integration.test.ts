import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { connectInMemoryMongoDB, clearInMemoryMongoDB, disconnectInMemoryMongoDB } from './mongodb-in-memory.ts';
import { customerFactory } from './factories.ts';
import request from 'supertest';
import { app } from '../server.ts';
import { customerRepository } from '../repositories/customer-repository.ts';
import { MESSAGES_ERROR } from '../errors/messages-error.ts';
import { CUSTOMER_RULES } from '../configs/customer-constants-config.ts';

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
            expect(customerInDb?.password).not.toBe(customerInput.password);
        });

        it('Deve lançar erro 400 por dados inválidos - Schema Validation.', async () => {
            const customerInput = customerFactory({ 
                name: 'N', email: 'invalid-email', password: '12' 
            });

            const response = await request(app)
                .post('/api/v1/customers')
                .send(customerInput);

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(MESSAGES_ERROR.GENERAL.DATA_VALIDATION_ERRORS);
            expect(response.body.issues.properties["name"].errors)
                .toContain(MESSAGES_ERROR.CUSTOMER.FIELD_NAME_MIN_CARACTERES(CUSTOMER_RULES.NAME.MIN_LENGTH));
            expect(response.body.issues.properties["email"].errors)
                .toContain(MESSAGES_ERROR.CUSTOMER.FIELD_EMAIL_INVALID);
            expect(response.body.issues.properties["password"].errors)
                .toContain(MESSAGES_ERROR.CUSTOMER.FIELD_PASSWORD_MIN_CARACTERES(CUSTOMER_RULES.PASSWORD.MIN_LENGTH));
        });

        it('Deve lançar erro 400 por email duplicado.', async () => {
            const customerInput1 = customerFactory();
            const customerInput2 = customerFactory();

            await request(app)
                .post('/api/v1/customers')
                .send(customerInput1);

            const response = await request(app)
                .post('/api/v1/customers')
                .send(customerInput2);

            expect(response.status).toBe(400);
            expect(response.body).toBe(MESSAGES_ERROR.CUSTOMER.FIELD_EMAIL_ALREADY_EXISTS);
        });
    });
});