import request from 'supertest';
import mongoose from 'mongoose';
import { app } from '../server.ts';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { newsRepository } from '../repositories/news-repository.ts';
import { customerRepository } from '../repositories/customer-repository.ts';
import { connectInMemoryMongoDB, clearInMemoryMongoDB, disconnectInMemoryMongoDB } from './mongodb-in-memory.ts';
import { newsFactory, generateToken, customerFactory } from './factories.ts';
import { MESSAGES_ERROR } from '../errors/messages-error.ts';
import { EDITORIAS, NEWS_RULES } from "../configs/news-constants-config.ts"; 
import { CUSTOMER_ROLES } from "../configs/customer-constants-config.ts";
import { hashedPassword } from '../utils/general-utils.ts';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { NewsInputData } from '../schemas/news-schema.ts';

describe('News Integration Tests', () => {

    beforeAll(connectInMemoryMongoDB);
    afterEach(clearInMemoryMongoDB);
    afterAll(disconnectInMemoryMongoDB);

    async function createCustomer(role: string) {
        const normalizedRole =
            CUSTOMER_ROLES[role as keyof typeof CUSTOMER_ROLES] ?? role;

        const uniqueEmail = `test-${randomUUID()}@example.com`;
        const customerCreated = await customerRepository.create(
            {
                name: 'Customer de Teste',
                email: uniqueEmail,
                password: await hashedPassword('password123'),
                roles: [normalizedRole],
            }
        );
        return customerCreated;
    }

    async function createValidToken(role: string) {
        const customerCreated = await createCustomer(role);
        return generateToken(String(customerCreated._id), customerCreated.roles);
    }

    async function createInvalidToken(role: string) {
        const customerCreated = await createCustomer(role);
        const invalidToken = jwt.sign(
            { roles: role },
            'key-secret-errada',
            { subject: String(customerCreated._id), expiresIn: '1h' }
        );
        return invalidToken;
    }

    describe('Create', () => {

        it('Deve criar uma notícia com role ADMIN (autorizada).', async () => {
            const token = await createValidToken(CUSTOMER_ROLES.ADMIN);
            const newsInput = newsFactory();

            const response = await request(app)
                .post('/api/v1/news')
                .set('Authorization', `Bearer ${token}`)
                .send(newsInput);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('_id');
            expect(response.body).toMatchObject({
                chapeu: newsInput.chapeu,
                titulo: newsInput.titulo,
                linhaFina: newsInput.linhaFina,
                conteudo: newsInput.conteudo,
                autor: newsInput.autor,
                imagemUrl: newsInput.imagemUrl,
                imagemLegenda: newsInput.imagemLegenda,
                linkOriginal: newsInput.linkOriginal,
                destaquePrincipal: newsInput.destaquePrincipal,
                destaqueSecundario: newsInput.destaqueSecundario,
                editoria: newsInput.editoria
            });
            expect(response.body).toHaveProperty('createdAt');
            expect(response.body).toHaveProperty('updatedAt');
            expect(response.headers['content-type']).toMatch(/application\/json/);

            const newsInDb = await newsRepository.findById(response.body._id);
            expect(newsInDb).not.toBeNull();
            expect(newsInDb).toMatchObject({
                titulo: newsInput.titulo,
                editoria: newsInput.editoria,
                autor: newsInput.autor
            });
        });

        it('Deve criar notícia com role EDITOR (autorizada).', async () => {
            const token = await createValidToken(CUSTOMER_ROLES.EDITOR);
            const newsInput = newsFactory();

            const response = await request(app)
                .post('/api/v1/news')
                .set('Authorization', `Bearer ${token}`)
                .send(newsInput);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('_id');

            const newsInDb = await newsRepository.findById(response.body._id);
            expect(newsInDb).not.toBeNull();
            expect(newsInDb).toMatchObject({
                titulo: newsInput.titulo,
                editoria: newsInput.editoria,
                autor: newsInput.autor
            });
        });

        it('Deve criar notícia com role JOURNALIST (autorizada).', async () => {
            const token = await createValidToken(CUSTOMER_ROLES.JOURNALIST);
            const newsInput = newsFactory();

            const response = await request(app)
                .post('/api/v1/news')
                .set('Authorization', `Bearer ${token}`)
                .send(newsInput);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('_id');
        });

        it('Admin deve lançar erro 400 por dados inválidos - Schema Validation.', async () => {
            const token = await createValidToken(CUSTOMER_ROLES.ADMIN);
            const newsInput = newsFactory({
                chapeu: 'C', titulo: 'T', linhaFina: 'L', conteudo: 'C',
                autor: 'A', imagemUrl: 'I', imagemLegenda: 'L', linkOriginal: 'L'
            });

            const response = await request(app)
                .post('/api/v1/news')
                .set('Authorization', `Bearer ${token}`)
                .send(newsInput);

            expect(response.status).toBe(400);
            expect(response.body.message).toBe(MESSAGES_ERROR.GENERAL.DATA_VALIDATION_ERRORS);
            
            // asserções orientadas a tabela
            const expectedIssues = [
                { field: 'chapeu', message: MESSAGES_ERROR.NEWS.FIELD_HAT_MIN_CARACTERES(NEWS_RULES.HAT.MIN_LENGTH) },
                { field: 'titulo', message: MESSAGES_ERROR.NEWS.FIELD_TITLE_MIN_CARACTERES(NEWS_RULES.TITLE.MIN_LENGTH) },
                { field: 'linhaFina', message: MESSAGES_ERROR.NEWS.FIELD_SUBHEADLINE_MIN_CARACTERES(NEWS_RULES.SUBHEADLINE.MIN_LENGTH) },
                { field: 'conteudo', message: MESSAGES_ERROR.NEWS.FIELD_CONTENT_MIN_CARACTERES(NEWS_RULES.CONTENT.MIN_LENGTH) },
                { field: 'autor', message: MESSAGES_ERROR.NEWS.FIELD_AUTHOR_MIN_CARACTERES(NEWS_RULES.AUTHOR.MIN_LENGTH) },
                { field: 'imagemUrl', message: MESSAGES_ERROR.NEWS.FIELD_IMAGE_URL_MIN_CARACTERES(NEWS_RULES.IMAGE_URL.MIN_LENGTH) },
                { field: 'imagemLegenda', message: MESSAGES_ERROR.NEWS.FIELD_IMAGE_CAPTION_MIN_CARACTERES(NEWS_RULES.IMAGE_CAPTION.MIN_LENGTH) },
                { field: 'linkOriginal', message: MESSAGES_ERROR.NEWS.FIELD_LINK_ORIGINAL_MIN_CARACTERES(NEWS_RULES.LINK_ORIGINAL.MIN_LENGTH) }
            ];
            for (const { field, message } of expectedIssues) {
                expect(response.body.issues.properties[field].errors).toContain(message);
            }
        });

        it('Deve lançar erro 401 quando o token não for fornecido.', async () => {
            const newsInput = newsFactory();
            const response = await request(app)
                .post('/api/v1/news')
                .send(newsInput);

            expect(response.status).toBe(401);
            expect(response.body).toContain(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_MISSING);
        });

        it('Deve lançar erro 401 quando o token for inválido (assinatura incorreta).', async () => {
            const invalidToken = await createInvalidToken(CUSTOMER_ROLES.ADMIN);
            const newsInput = newsFactory();

            const response = await request(app)
                .post('/api/v1/news')
                .set('Authorization', `Bearer ${invalidToken}`)
                .send(newsInput);

            expect(response.status).toBe(401);
            expect(response.body).toContain(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_INVALID);
        });

        it('Deve lançar erro 403 para role USER (sem permissão).', async () => {
            const token = await createValidToken(CUSTOMER_ROLES.USER);
            const newsInput = newsFactory();

            const response = await request(app)
                .post('/api/v1/news')
                .set('Authorization', `Bearer ${token}`)
                .send(newsInput);

            expect(response.status).toBe(403);
            expect(response.body).toContain(MESSAGES_ERROR.AUTHORIZATION.NOT_AUTHORIZED_ACCESS);
        });
    });

    describe('Read', () => {

        it('Deve buscar uma notícia sem autenticação e autorização.', async () => {
            const newsInput = newsFactory();
            const newsCreated = await newsRepository.create(newsInput);

            const response = await request(app)
                .get(`/api/v1/news/${newsCreated._id}`);

            expect(response.status).toBe(200);
            expect(response.body).toMatchObject({
                _id: String(newsCreated._id),
                chapeu: newsInput.chapeu,
                titulo: newsInput.titulo,
                linhaFina: newsInput.linhaFina,
                conteudo: newsInput.conteudo,
                autor: newsInput.autor,
                imagemUrl: newsInput.imagemUrl,
                imagemLegenda: newsInput.imagemLegenda,
                linkOriginal: newsInput.linkOriginal,
                destaquePrincipal: newsInput.destaquePrincipal,
                destaqueSecundario: newsInput.destaqueSecundario,
                editoria: newsInput.editoria
            });
            expect(response.headers['content-type']).toMatch(/application\/json/);
        });
        
        it('Deve lançar erro 400 por ID inválido.', async () => {
            const response = await request(app)
                .get(`/api/v1/news/${'id-invalido'}`);

            expect(response.status).toBe(400);
            expect(response.body.issues.properties["id"].errors).toContain(MESSAGES_ERROR.GENERAL.INVALID_ID);

        });

        it('Deve lançar erro 404 por ID não encontrado.', async () => {
            const idValidoInexistente = new mongoose.Types.ObjectId();

            const response = await request(app)
                .get(`/api/v1/news/${idValidoInexistente}`);
                
            expect(response.status).toBe(404);
            expect(response.body).toContain(MESSAGES_ERROR.NEWS.NOT_FOUND);
        });
    });

    describe('Update', () => {

        async function putNewsWithToken(id: string, token: string, payload: NewsInputData) {
            return request(app)
                .put(`/api/v1/news/${id}`)
                .set('Authorization', `Bearer ${token}`)
                .send(payload);
        }

        it.each([
            { 
                name: CUSTOMER_ROLES.ADMIN,
                tokenFactory: () => createValidToken(CUSTOMER_ROLES.ADMIN), 
            },
            {
                name: CUSTOMER_ROLES.EDITOR,
                tokenFactory: () => createValidToken(CUSTOMER_ROLES.EDITOR),
            }
        ])
        ('Deve atualizar uma notícia com role $name (autorizada).', async ({ tokenFactory }) => {
            const newsInput = newsFactory();
            const token = await tokenFactory();
            const newsCreated = await newsRepository.create(newsInput);

            const newsUpdate = newsFactory({ 
                chapeu: 'Chapéu Atualizado', 
                titulo: 'Título Atualizado Título Atualizado', 
                linhaFina: 'Linha Fina Atualizada Linha Fina Atualizada Linha Fina Atualizada Linha Fina Atualizada Linha Fina Atualizada', 
                conteudo: 'Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado', 
                autor: 'Autor Atualizado', 
                imagemUrl: 'URL Atualizada', 
                imagemLegenda: 'Legenda Atualizada', 
                linkOriginal: 'Link Atualizado', 
                destaquePrincipal: true, 
                destaqueSecundario: true, 
                editoria: 'esportes' 
            });

            const response = await putNewsWithToken(newsCreated._id.toString(), token, newsUpdate);

            expect(response.status).toBe(200);
            expect(response.body).toMatchObject({
                chapeu: newsUpdate.chapeu,
                titulo: newsUpdate.titulo,
                linhaFina: newsUpdate.linhaFina,
                conteudo: newsUpdate.conteudo,
                autor: newsUpdate.autor,
                imagemUrl: newsUpdate.imagemUrl,
                imagemLegenda: newsUpdate.imagemLegenda,
                linkOriginal: newsUpdate.linkOriginal,
                destaquePrincipal: newsUpdate.destaquePrincipal,
                destaqueSecundario: newsUpdate.destaqueSecundario,
                editoria: newsUpdate.editoria
            });
            expect(response.headers['content-type']).toMatch(/application\/json/);

            const updatedInDb = await newsRepository.findById(newsCreated._id);
            expect(updatedInDb).toMatchObject({
                titulo: newsUpdate.titulo,
                editoria: newsUpdate.editoria,
                autor: newsUpdate.autor
            });
        });

        it('Deve lançar erro 400 por dados inválidos - Schema Validation.', async () => {
            const newsInput = newsFactory();
            const token = await createValidToken(CUSTOMER_ROLES.ADMIN);
            const newsCreated = await newsRepository.create(newsInput);

            const newsUpdate = newsFactory({ 
                chapeu: 'Chapéu atualizado > 20 caracteres.', 
                titulo: 'Título Atualizado > 100 caractres. Título Atualizado Título Atualizado > 100 caractres. Título Atualizado', 
                linhaFina: 'Linha Fina Atualizada > 200 caractres. Linha Fina Atualizada Linha Fina Atualizada > 200 caractres. Linha Fina Atualizada Linha Fina Atualizada Linha Fina Atualizada Linha Fina Atualizada Linha Fina Atualizada', 
                conteudo: 'Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado Conteúdo Atualizado', 
                autor: 'Autor atualizado > 50 caracteres. Autor atualizado > 50 caracteres.', 
                imagemUrl: 'URL', 
                imagemLegenda: 'Legenda atualizada > 80 caracteres. Legenda atualizada > 80 caracteres. Legenda atualizada > 80 caracteres.', 
                linkOriginal: 'L', 
                destaquePrincipal: true, 
                destaqueSecundario: true, 
                editoria: 'entretenimento' 
            });

            const response = await putNewsWithToken(newsCreated._id.toString(), token, newsUpdate);

            expect(response.body.message).toBe(MESSAGES_ERROR.GENERAL.DATA_VALIDATION_ERRORS);
            expect(response.headers['content-type']).toMatch(/application\/json/);
    
            const expectedIssues = [
                ["chapeu", MESSAGES_ERROR.NEWS.FIELD_HAT_MAX_CARACTERES(NEWS_RULES.HAT.MAX_LENGTH)],
                ["titulo", MESSAGES_ERROR.NEWS.FIELD_TITLE_MAX_CARACTERES(NEWS_RULES.TITLE.MAX_LENGTH)],
                ["linhaFina", MESSAGES_ERROR.NEWS.FIELD_SUBHEADLINE_MAX_CARACTERES(NEWS_RULES.SUBHEADLINE.MAX_LENGTH)],
                ["autor", MESSAGES_ERROR.NEWS.FIELD_AUTHOR_MAX_CARACTERES(NEWS_RULES.AUTHOR.MAX_LENGTH)],
                ["imagemUrl", MESSAGES_ERROR.NEWS.FIELD_IMAGE_URL_MIN_CARACTERES(NEWS_RULES.IMAGE_URL.MIN_LENGTH)],
                ["imagemLegenda", MESSAGES_ERROR.NEWS.FIELD_IMAGE_CAPTION_MAX_CARACTERES(NEWS_RULES.IMAGE_CAPTION.MAX_LENGTH)],
                ["linkOriginal", MESSAGES_ERROR.NEWS.FIELD_LINK_ORIGINAL_MIN_CARACTERES(NEWS_RULES.LINK_ORIGINAL.MIN_LENGTH)],
            ] as const;
            for (const [field, msg] of expectedIssues) {
                expect(response.body.issues.properties[field].errors).toContain(msg);
            }
        });

        it.each([
            {
                name: '400 por ID inválido.',
                id: 'invalidId',
                expected: 400,
                assert: (body: any) => {
                    expect(body.issues.properties["id"].errors)
                    .toContain(MESSAGES_ERROR.GENERAL.INVALID_ID);
                }
            },
            {
                name: '404 por ID não encontrado.',
                id: new mongoose.Types.ObjectId().toString(),
                expected: 404,
                assert: (body: any) => {
                    expect(body).toContain(MESSAGES_ERROR.NEWS.NOT_FOUND);
                }
            }
        ])
        ('Deve lançar erro $name ', async ({ id, expected, assert }) => {
            const token = await createValidToken(CUSTOMER_ROLES.ADMIN);
            const newsInput = newsFactory();

            const response = await putNewsWithToken(id, token, newsInput);

            expect(response.status).toBe(expected);
            assert(response.body);
        });

        it('Deve lançar erro 401 quando o token não for fornecido.', async () => {
            const id = new mongoose.Types.ObjectId();
            const newsInput = newsFactory();

            const response = await request(app)
                .put(`/api/v1/news/${id}`)
                .set('Authorization', `Bearer`)
                .send(newsInput);

            expect(response.status).toBe(401);
            expect(response.body).toContain(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_MISSING);
        });

        it.each([
            { 
                name: '401 por token inválido (assinatura incorreta)', 
                tokenFactory: () => createInvalidToken(CUSTOMER_ROLES.ADMIN), 
                message: MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_INVALID,
                expected: 401
            },
            {
                name: '403 por role USER (sem permissão).',
                tokenFactory: () => createValidToken(CUSTOMER_ROLES.USER),
                message: MESSAGES_ERROR.AUTHORIZATION.NOT_AUTHORIZED_ACCESS,
                expected: 403
            }
        ])
        ('Deve lançar erro $name ', async ({ tokenFactory, message, expected }) => {
            const id = new mongoose.Types.ObjectId();
            const token = await tokenFactory();

            const response = await putNewsWithToken(String(id), token, newsFactory());

            expect(response.status).toBe(expected);
            expect(response.body).toContain(message);
        }) 
    });

    describe('DeleteById', () => {

        it('Admin deve deletar uma notícia com sucesso.', async () => {
            const newsInput = newsFactory();
            const newsCreated = await newsRepository.create(newsInput);
            const token = generateToken(newsCreated._id.toString(), [CUSTOMER_ROLES.ADMIN]);

            const response = await request(app)
                .delete(`/api/v1/news/${newsCreated._id}`)
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(204);
            expect(response.body).toEqual({}); // O corpo da resposta deve ser um objeto vazio após a exclusão bem-sucedida.
            expect(response.text).toBe(''); // O texto da resposta deve estar vazio após a exclusão bem-sucedida.

            const newsDeleted = await newsRepository.findById(newsCreated._id);
            expect(newsDeleted).toBeNull(); // A notícia deve não existir mais no banco de dados após a exclusão.
        });

        it('Editor deve deletar uma notícia com sucesso.', async () => {
            const newsInput = newsFactory();
            const newsCreated = await newsRepository.create(newsInput);
            const token = generateToken(newsCreated._id.toString(), [CUSTOMER_ROLES.EDITOR]);

            const response = await request(app)
                .delete(`/api/v1/news/${newsCreated._id}`)
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(204);
            expect(response.body).toEqual({}); // O corpo da resposta deve ser um objeto vazio após a exclusão bem-sucedida.
            expect(response.text).toBe(''); // O texto da resposta deve estar vazio após a exclusão bem-sucedida.

            const newsDeleted = await newsRepository.findById(newsCreated._id);
            expect(newsDeleted).toBeNull(); // A notícia deve não existir mais no banco de dados após a exclusão.
        });

        it('Deve lançar erro 400 por ID inválido.', async () => {
            const idInvalido = 'id-invalido';
            const token = generateToken(idInvalido, [CUSTOMER_ROLES.ADMIN]);

            const response = await request(app)
                .delete(`/api/v1/news/${idInvalido}`)
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(400);
            expect(response.body.issues.properties["id"].errors).toContain(MESSAGES_ERROR.GENERAL.INVALID_ID);
        });

        it('Deve lançar erro 404 por ID não encontrado.', async () => {
            const idValidoInexistente = new mongoose.Types.ObjectId();
            const token = generateToken(idValidoInexistente.toString(), [CUSTOMER_ROLES.ADMIN]);

            const response = await request(app)
                .delete(`/api/v1/news/${idValidoInexistente}`)
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(404);
            expect(response.body).toContain(MESSAGES_ERROR.NEWS.NOT_FOUND);
        });

        it('Deve lançar erro 401 quando o token não for fornecido.', async () => {
            const newsInput = newsFactory();
            const newsCreated = await newsRepository.create(newsInput);

            const response = await request(app)
                .delete(`/api/v1/news/${newsCreated._id}`);

            expect(response.status).toBe(401);
            expect(response.body).toContain(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_MISSING);
        });

        it('User deve lançar erro 403 por tentar deletar sem permissão.', async () => {
            const customerInput = customerFactory();
            const customerResponse = await request(app)
                .post('/api/v1/customers')
                .send(customerInput);

            const newsInput = newsFactory();
            const newsCreated = await newsRepository.create(newsInput);
            
            const tokenSemPermissao = generateToken(customerResponse.body._id, [CUSTOMER_ROLES.USER]);

            const response = await request(app)
                .delete(`/api/v1/news/${newsCreated._id}`)
                .set('Authorization', `Bearer ${tokenSemPermissao}`);

            expect(response.status).toBe(403);
            expect(response.body).toContain(MESSAGES_ERROR.AUTHORIZATION.NOT_AUTHORIZED_ACCESS);
        });
    });

    describe('Search', () => {

        it('Deve pesquisar notícias por editoria com sucesso.', async () => {
            const news1 = newsFactory({ editoria: 'geral' });
            const news2 = newsFactory({ editoria: 'esportes' });
            const news3 = newsFactory({ editoria: 'economia' });
            const news4 = newsFactory({ editoria: 'esportes' });

            await newsRepository.create(news1);
            await newsRepository.create(news2);
            await newsRepository.create(news3);
            await newsRepository.create(news4);

            const response = await request(app)
                .get('/api/v1/news')
                .query({ section: `${news2.editoria}` });

            expect(response.status).toBe(200);
            expect(response.body.news).toHaveLength(2);
            expect(response.body.news).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({ section: news2.editoria })
                ])
            );
            expect(response.headers['content-type']).toMatch(/application\/json/);
        });

        it('Deve lançar erro 400 por pesquisar editoria com valor desconhecido.', async () => {
            const unknownSection = 'unknown';

            const response = await request(app)
                .get('/api/v1/news')
                .query({ section: `${unknownSection}`});
            
            expect(response.status).toBe(400);
            expect(response.body.issues.properties["section"].errors)
                .toContain(MESSAGES_ERROR.NEWS.FIELD_SECTION_INVALID(EDITORIAS));
        });

        it('Deve pesquisar notícias por título com sucesso.', async () => {
            const news1 = newsFactory({ titulo: 'Cuiabá Arsenal vence Crocodiles e sagra-se campeão brasileiro' });
            const news2 = newsFactory({ titulo: 'Luladrão morre por infarto do miocárdio' });
            const news3 = newsFactory({ titulo: 'Economia brasileira cresce 7% em 2030' });
            const news4 = newsFactory({ titulo: 'Luladrão terá missa de sétimo dia na igreja Já Vai Tarde' });

            await newsRepository.create(news1);
            await newsRepository.create(news2);
            await newsRepository.create(news3);
            await newsRepository.create(news4);

            const response = await request(app)
                .get('/api/v1/news')
                .query({ title: `${news2.titulo}` });

            expect(response.status).toBe(200);
            expect(response.body.news).toHaveLength(1);
            expect(response.body.news).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({ title: news2.titulo })
                ])
            );
            expect(response.headers['content-type']).toMatch(/application\/json/);
        });

        it('Deve lançar erro 400 por pesquisar título com valor acima do limite máximo.', async () => {
            const titleAboveMax = 'a'.repeat(NEWS_RULES.TITLE.MAX_LENGTH + 1);

            const response = await request(app)
                .get('/api/v1/news')
                .query({ title: `${titleAboveMax}`});
            
            expect(response.status).toBe(400);
            expect(response.body.issues.properties["title"].errors)
                .toContain(MESSAGES_ERROR.NEWS.FIELD_TITLE_MAX_CARACTERES(NEWS_RULES.TITLE.MAX_LENGTH));
        });

        it('Deve lançar erro 400 por pesquisar título com valor abaixo do limite mínimo.', async () => {
            const titleBelowMin = 'a'.repeat(NEWS_RULES.TITLE.MIN_LENGTH - 1);

            const response = await request(app)
                .get('/api/v1/news')
                .query({ title: `${titleBelowMin}`});
            
            expect(response.status).toBe(400);
            expect(response.body.issues.properties["title"].errors)
                .toContain(MESSAGES_ERROR.NEWS.FIELD_TITLE_MIN_CARACTERES(NEWS_RULES.TITLE.MIN_LENGTH));
        });

        it('Deve pesquisar notícias por linha fina com sucesso.', async () => {
            const news1 = newsFactory({ linhaFina: 'Linha Fina 1 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });
            const news2 = newsFactory({ linhaFina: 'Linha Fina 2 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });
            const news3 = newsFactory({ linhaFina: 'Linha Fina 1 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });
            const news4 = newsFactory({ linhaFina: 'Linha Fina 4 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });
            const news5 = newsFactory({ linhaFina: 'Linha Fina 1 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });

            await newsRepository.create(news1);
            await newsRepository.create(news2);
            await newsRepository.create(news3);
            await newsRepository.create(news4);
            await newsRepository.create(news5);

            const response = await request(app)
                .get('/api/v1/news')
                .query({ subHeadLine: `${news1.linhaFina}` });

            expect(response.status).toBe(200);
            expect(response.body.news).toHaveLength(3);
            expect(response.body.news).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({ subHeadLine: news1.linhaFina })
                ])
            );
            expect(response.headers['content-type']).toMatch(/application\/json/);
        });

        it('Deve lançar erro 400 por pesquisar linha fina com valor acima do limite máximo.', async () => {
            const subheadlineAboveMax = 'a'.repeat(NEWS_RULES.SUBHEADLINE.MAX_LENGTH + 1);

            const response = await request(app)
                .get('/api/v1/news')
                .query({ subHeadLine: `${subheadlineAboveMax}`});
            
            expect(response.status).toBe(400);
            expect(response.body.issues.properties["subHeadLine"].errors)
                .toContain(MESSAGES_ERROR.NEWS.FIELD_SUBHEADLINE_MAX_CARACTERES(NEWS_RULES.SUBHEADLINE.MAX_LENGTH));
        });

        it('Deve lançar erro 400 por pesquisar linha fina com valor abaixo do limite mínimo.', async () => {
            const subheadlineBelowMin = 'a'.repeat(NEWS_RULES.SUBHEADLINE.MIN_LENGTH - 1);

            const response = await request(app)
                .get('/api/v1/news')
                .query({ subHeadLine: `${subheadlineBelowMin}`});
            
            expect(response.status).toBe(400);
            expect(response.body.issues.properties["subHeadLine"].errors)
                .toContain(MESSAGES_ERROR.NEWS.FIELD_SUBHEADLINE_MIN_CARACTERES(NEWS_RULES.SUBHEADLINE.MIN_LENGTH));
        });

        it('Deve pesquisar notícias com paginação e limite de itens com sucesso I.', async () => {
            const news1 = newsFactory({ linhaFina: 'Linha Fina 1 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });
            const news2 = newsFactory({ linhaFina: 'Linha Fina 2 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });
            const news3 = newsFactory({ linhaFina: 'Linha Fina 3 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });
            const news4 = newsFactory({ linhaFina: 'Linha Fina 4 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });
            const news5 = newsFactory({ linhaFina: 'Linha Fina 5 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });

            await newsRepository.create(news1);
            await newsRepository.create(news2);
            await newsRepository.create(news3);
            await newsRepository.create(news4);
            await newsRepository.create(news5);

            const response = await request(app)
                .get('/api/v1/news')
                .query({ numPage: 1, numLimitItemsPerPage: 2 });
            
            expect(response.status).toBe(200);
            expect(response.body.news).toHaveLength(2);
            expect(response.headers['content-type']).toMatch(/application\/json/);
        });

        it('Deve pesquisar notícias com paginação e limite de itens com sucesso II.', async () => {
            const news1 = newsFactory({ linhaFina: 'Linha Fina 1 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });
            const news2 = newsFactory({ linhaFina: 'Linha Fina 2 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });
            const news3 = newsFactory({ linhaFina: 'Linha Fina 3 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });
            const news4 = newsFactory({ linhaFina: 'Linha Fina 4 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });
            const news5 = newsFactory({ linhaFina: 'Linha Fina 5 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' });

            await newsRepository.create(news1);
            await newsRepository.create(news2);
            await newsRepository.create(news3);
            await newsRepository.create(news4);
            await newsRepository.create(news5);

            const response = await request(app)
                .get('/api/v1/news')
                .query({ numPage: 2, numLimitItemsPerPage: 4 });
            
            expect(response.status).toBe(200);
            expect(response.body.news).toHaveLength(1);
            expect(response.headers['content-type']).toMatch(/application\/json/);
        });

        it('Deve lançar erro 400 por numPage negativo.', async () => {

            const response = await request(app)
                .get('/api/v1/news')
                .query({ numPage: -1, numLimitItemsPerPage: 10 });
            
            expect(response.status).toBe(400);
            expect(response.body.issues.properties["numPage"].errors)
                .toContain(MESSAGES_ERROR.PAGINATION.NUM_PAGE_MUST_BE_GREATER_THAN_ZERO);
        });

        it('Deve lançar erro 400 por numPage não inteiro.', async () => {

            const response = await request(app)
                .get('/api/v1/news')
                .query({ numPage: 1.5, numLimitItemsPerPage: 10 });
            
            expect(response.status).toBe(400);
            expect(response.body.issues.properties["numPage"].errors)
                .toContain(MESSAGES_ERROR.PAGINATION.NUM_PAGE_MUST_BE_INTEGER);
        });

        it('Deve lançar erro 400 por numPage acima do limite máximo.', async () => {

            const response = await request(app)
                .get('/api/v1/news')
                .query({ numPage: NEWS_RULES.PAGINATION.NUM_PAGE_MAX + 1, numLimitItemsPerPage: 10 });
            
            expect(response.status).toBe(400);
            expect(response.body.issues.properties["numPage"].errors)
                .toContain(MESSAGES_ERROR.PAGINATION.NUM_PAGE_MAX(NEWS_RULES.PAGINATION.NUM_PAGE_MAX));
        });

        it('Deve lançar erro 400 por numLimitItemsPerPage negativo.', async () => {

            const response = await request(app)
                .get('/api/v1/news')
                .query({ numPage: 1, numLimitItemsPerPage: -4 });
            
            expect(response.status).toBe(400);
            expect(response.body.issues.properties["numLimitItemsPerPage"].errors)
                .toContain(MESSAGES_ERROR.PAGINATION.NUM_LIMIT_ITEMS_PER_PAGE_MUST_BE_GREATER_THAN_ZERO);
        });

        it('Deve lançar erro 400 por numLimitItemsPerPage não inteiro.', async () => {

            const response = await request(app)
                .get('/api/v1/news')
                .query({ numPage: 1, numLimitItemsPerPage: 2.5 });
            
            expect(response.status).toBe(400);
            expect(response.body.issues.properties["numLimitItemsPerPage"].errors)
                .toContain(MESSAGES_ERROR.PAGINATION.NUM_LIMIT_ITEMS_PER_PAGE_MUST_BE_INTEGER);
        });

        it('Deve lançar erro 400 por numLimitItemsPerPage acima do limite máximo.', async () => {

            const response = await request(app)
                .get('/api/v1/news')
                .query({ numPage: 1, numLimitItemsPerPage: NEWS_RULES.PAGINATION.NUM_LIMIT_ITEMS_PER_PAGE_MAX + 1 });
            
            expect(response.status).toBe(400);
            expect(response.body.issues.properties["numLimitItemsPerPage"].errors)
                .toContain(MESSAGES_ERROR.PAGINATION.NUM_LIMIT_ITEMS_PER_PAGE_MAX(NEWS_RULES.PAGINATION.NUM_LIMIT_ITEMS_PER_PAGE_MAX));
        });
    });
});