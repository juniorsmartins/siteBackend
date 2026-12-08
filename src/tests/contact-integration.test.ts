import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { connectInMemoryMongoDB, clearInMemoryMongoDB, disconnectInMemoryMongoDB } from './mongodb-in-memory.ts';
import request from 'supertest';
import { app } from '../server.ts';
import { contactRepository } from '../repositories/contact-repository.ts';
import { CONTACT_REASONS, CONTACT_STATUSES, CONTACT_RULES } from '../configs/contact-constants-config.ts';
import { contactFactory } from './factories.ts';

describe('Contact Integration Tests', () => {

    beforeAll(connectInMemoryMongoDB);
    afterEach(clearInMemoryMongoDB);
    afterAll(disconnectInMemoryMongoDB);

    describe('Create', () => {

        it('Deve criar um contato com sucesso.', async () => {
            const contactInput = contactFactory();

            const response = await request(app)
                .post('/api/v1/contacts')
                .send(contactInput);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('_id');
            expect(response.body).toMatchObject({
                name: contactInput.name,
                email: contactInput.email,
                reason: contactInput.reason,
                message: contactInput.message,
                status: CONTACT_STATUSES[0]
            });
            expect(response.body).toHaveProperty('senderIpAddress');
            expect(response.body).toHaveProperty('createdAt');
            expect(response.body).toHaveProperty('updatedAt');
            expect(response.headers['content-type']).toMatch(/application\/json/);

            const contactInDb = await contactRepository.findById(response.body._id);
            expect(contactInDb).not.toBeNull();
        });
    });
});