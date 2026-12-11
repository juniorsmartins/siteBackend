import request from 'supertest';
import mongoose from 'mongoose';
import { app } from '../server.ts';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { newsRepository } from '../repositories/news-repository.ts';
import { customerRepository } from '../repositories/customer-repository.ts';
import { connectInMemoryMongoDB, clearInMemoryMongoDB, disconnectInMemoryMongoDB } from './mongodb-in-memory.ts';
import { newsFactory, generateToken } from './factories.ts';
import { MESSAGES_ERROR } from '../errors/messages-error.ts';
import { EDITORIAS, NEWS_RULES, NEWS_RULES_SEARCH } from "../configs/news-constants-config.ts"; 
import { CUSTOMER_ROLES } from "../configs/customer-constants-config.ts";
import { hashedPassword } from '../utils/general-utils.ts';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { NewsInputData, NewsOutputLean } from '../schemas/news-schema.ts';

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

        async function postNewsWithToken(token: string, payload: NewsInputData) {
            return request(app)
                .post(`/api/v1/news/`)
                .set('Authorization', `Bearer ${token}`)
                .send(payload);
        }

        it.each([
            {
                name: CUSTOMER_ROLES.ADMIN,
                role: CUSTOMER_ROLES.ADMIN
            },
            {
                name: CUSTOMER_ROLES.EDITOR,
                role: CUSTOMER_ROLES.EDITOR
            },
            {
                name: CUSTOMER_ROLES.JOURNALIST,
                role: CUSTOMER_ROLES.JOURNALIST
            }
        ])
        ('Deve criar uma notícia com role $name (autorizada).', async ({ role }) => {
            const token = await createValidToken(role);
            const newsInput = newsFactory();

            const response = await postNewsWithToken(token, newsInput);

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

        it('Admin deve lançar erro 400 por dados inválidos - Schema Validation.', async () => {
            const token = await createValidToken(CUSTOMER_ROLES.ADMIN);
            const newsInput = newsFactory({
                chapeu: 'C', titulo: 'T', linhaFina: 'L', conteudo: 'C',
                autor: 'A', imagemUrl: 'I', imagemLegenda: 'L', linkOriginal: 'L'
            });

            const response = await postNewsWithToken(token, newsInput);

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

        it.each([
            { 
                name: '401 por token inválido (assinatura incorreta).', 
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
            const token = await tokenFactory();
            const newsInput = newsFactory();

            const response = await postNewsWithToken(token, newsInput);

            expect(response.status).toBe(expected);
            expect(response.body).toContain(message);
        });

        it('Deve lançar erro 401 quando o token não for fornecido.', async () => {
            const newsInput = newsFactory();
            const response = await request(app)
                .post('/api/v1/news')
                .send(newsInput);

            expect(response.status).toBe(401);
            expect(response.body).toContain(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_MISSING);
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

            expect(response.status).toBe(400);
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

        it('Deve lançar erro 401 por token não fornecido.', async () => {
            const id = new mongoose.Types.ObjectId();
            const newsInput = newsFactory();

            const response = await request(app)
                .put(`/api/v1/news/${id}`)
                .send(newsInput);

            expect(response.status).toBe(401);
            expect(response.body).toContain(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_MISSING);
        });
    });

    describe('Delete', () => {

        async function deleteNewsWithToken(id: string, token: string) {
            return request(app)
                .delete(`/api/v1/news/${id}`)
                .set('Authorization', `Bearer ${token}`);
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
        ('Deve deletar uma notícia com role $name ', async ({ tokenFactory }) => {
            const token = await tokenFactory();
            const newsInput = newsFactory();
            const newsCreated = await newsRepository.create(newsInput);

            const response = await deleteNewsWithToken(String(newsCreated._id), token);

            expect(response.status).toBe(204);
            expect(response.body).toEqual({}); // O corpo da resposta deve ser um objeto vazio após a exclusão bem-sucedida.
            expect(response.text).toBe(''); // O texto da resposta deve estar vazio após a exclusão bem-sucedida.

            const newsDeleted = await newsRepository.findById(newsCreated._id);
            expect(newsDeleted).toBeNull(); // A notícia não deve existir no banco de dados após a exclusão.
        });

        it.each([
            {
                name: '400 por ID inválido.', 
                id: 'invalidId',
                tokenFactory: () => createValidToken(CUSTOMER_ROLES.ADMIN),
                expected: 400,
                assert: (body: any) => {
                    expect(body.issues.properties["id"].errors)
                    .toContain(MESSAGES_ERROR.GENERAL.INVALID_ID);
                }
            },
            {
                name: '404 por ID não encontrado.',
                id: new mongoose.Types.ObjectId().toString(),
                tokenFactory: () => createValidToken(CUSTOMER_ROLES.ADMIN),
                expected: 404,
                assert: (body: any) => {
                    expect(body).toContain(MESSAGES_ERROR.NEWS.NOT_FOUND);
                }
            },
            {
                name: '403 por role user (sem permissão).',
                id: new mongoose.Types.ObjectId().toString(),
                tokenFactory: () => createValidToken(CUSTOMER_ROLES.USER),
                expected: 403,
                assert: (body: any) => {
                    expect(body).toContain(MESSAGES_ERROR.AUTHORIZATION.NOT_AUTHORIZED_ACCESS);
                }
            },
            {
                name: '401 por token inválido (assinatura incorreta)',
                id: new mongoose.Types.ObjectId().toString(),
                tokenFactory: () => createInvalidToken(CUSTOMER_ROLES.ADMIN),
                expected: 401,
                assert: (body: any) => {
                    expect(body).toContain(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_INVALID);
                }
            }
        ])
        ('Deve lançar erro $name ', async ({ id, tokenFactory, expected, assert }) => {
            const token = await tokenFactory();

            const response = await deleteNewsWithToken(id, token);

            expect(response.status).toBe(expected);
            assert(response.body);
        });

        it('Deve lançar erro 401 por token não fornecido.', async () => {
            const newsInput = newsFactory();
            const newsCreated = await newsRepository.create(newsInput);

            const response = await deleteNewsWithToken(String(newsCreated._id), '');

            expect(response.status).toBe(401);
            expect(response.body).toContain(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_MISSING);
        });
    });

    describe('Search', () => {

        async function createNewsMany(overrides: Partial<NewsInputData>[]
        ): Promise<NewsOutputLean[]> {
            return await Promise.all(
                overrides.map((override) =>
                    newsRepository.create(newsFactory(override))
                )
            );
        }

        it.each([
            {
                name: 'por section específica.',
                news: [
                    { editoria: 'geral' as const },
                    { editoria: 'esportes' as const },
                    { editoria: 'economia' as const },
                    { editoria: 'esportes' as const }
                ],
                query: { section: 'esportes' },
                expected: 200,
                newsLength: 2
            },
            {
                name: 'por title específico.',
                news: [
                    { titulo: 'Cuiabá Arsenal vence Crocodiles e sagra-se campeão brasileiro' },
                    { titulo: 'Luladrão morre por infarto do miocárdio' },
                    { titulo: 'Economia brasileira cresce 7% em 2030' },
                    { titulo: 'Luladrão terá missa de sétimo dia na igreja Já Vai Tarde' }
                ],
                query: { title: 'Luladrão morre por infarto do miocárdio' },
                expected: 200,
                newsLength: 1
            },
            {
                name: 'por subHeadLine específico.',
                news: [
                    { linhaFina: 'Linha Fina 1 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' },
                    { linhaFina: 'Linha Fina 2 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' },
                    { linhaFina: 'Linha Fina 3 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' },
                    { linhaFina: 'Linha Fina 4 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' },
                    { linhaFina: 'Linha Fina 5 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' }
                ],
                query: { subHeadLine: 'Linha Fina 1 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' },
                expected: 200,
                newsLength: 1,
            }
        ])
        ('Deve pesquisar $name', async ({ news, query, expected, newsLength }) => {
            await createNewsMany(news);

            const response = await request(app)
                .get('/api/v1/news')
                .query(query);

            expect(response.status).toBe(expected);
            expect(response.body.news).toHaveLength(newsLength);
            expect(response.body.news).toEqual(
                expect.arrayContaining([expect.objectContaining(query)])
            );
            expect(response.headers['content-type']).toMatch(/application\/json/);
        });

        it.each([
            {
                name: 'section, title e subHeadLine.',
                news: [
                    {
                        editoria: 'geral',
                        titulo: 'Notícia da editoria geral sobre diversos assuntos',
                        linhaFina: 'Linha fina geral com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    },
                    {
                        editoria: 'esportes',
                        titulo: 'Cuiabá vence Crocodiles na final do campeonato brasileiro',
                        linhaFina: 'Linha fina esportiva com informações completas do título nacional teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    },
                    {
                        editoria: 'tecnologia',
                        titulo: 'Nova tecnologia revolucionária para pagamentos',
                        linhaFina: 'Linha fina tecnológica 1 com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    },
                    {
                        editoria: 'tecnologia',
                        titulo: 'Avanço em tecnologia para acompanhamento de vestíveis',
                        linhaFina: 'Linha fina tecnológica 2 com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    },
                    {
                        editoria: 'tecnologia',
                        titulo: 'Avanço em tecnologia para acompanhamento de vestíveis',
                        linhaFina: 'Linha fina tecnológica 3 com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    },
                    {
                        editoria: 'política',
                        titulo: 'Nova lei aprovada no senado irá para câmara de deputados',
                        linhaFina: 'Linha fina política com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    }
                ] satisfies Partial<NewsInputData>[],
                query: { 
                    section: 'tecnologia', 
                    title: 'Avanço em tecnologia para acompanhamento de vestíveis', 
                    subHeadLine: 'Linha fina tecnológica 3 com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp' 
                },
                expected: 200,
                totalRecords: 1
            },
            {
                name: 'section e title.',
                news: [
                    {
                        editoria: 'geral',
                        titulo: 'Notícia da editoria geral sobre diversos assuntos',
                        linhaFina: 'Linha fina geral com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    },
                    {
                        editoria: 'tecnologia',
                        titulo: 'Nova tecnologia revolucionária para pagamentos',
                        linhaFina: 'Linha fina tecnológica 1 com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    },
                    {
                        editoria: 'tecnologia',
                        titulo: 'Avanço em tecnologia para acompanhamento de vestíveis',
                        linhaFina: 'Linha fina tecnológica 2 com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    },
                    {
                        editoria: 'tecnologia',
                        titulo: 'Avanço em tecnologia para acompanhamento de vestíveis',
                        linhaFina: 'Linha fina tecnológica 3 com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    }
                ] satisfies Partial<NewsInputData>[],
                query: { 
                    section: 'tecnologia', 
                    title: 'Avanço em tecnologia para acompanhamento de vestíveis'
                },
                expected: 200,
                totalRecords: 2
            },
            {
                name: 'section e subHeadLine.',
                news: [
                    {
                        editoria: 'geral',
                        titulo: 'Notícia da editoria geral sobre diversos assuntos',
                        linhaFina: 'Linha fina tecnológica 3 com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    },
                    {
                        editoria: 'tecnologia',
                        titulo: 'Nova tecnologia revolucionária para pagamentos',
                        linhaFina: 'Linha fina tecnológica 1 com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    },
                    {
                        editoria: 'tecnologia',
                        titulo: 'Avanço em tecnologia para acompanhamento de vestíveis',
                        linhaFina: 'Linha fina tecnológica 2 com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    },
                    {
                        editoria: 'tecnologia',
                        titulo: 'Avanço em tecnologia para acompanhamento de vestíveis',
                        linhaFina: 'Linha fina tecnológica 3 com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                    }
                ] satisfies Partial<NewsInputData>[],
                query: { 
                    section: 'tecnologia', 
                    subHeadLine: 'Linha fina tecnológica 3 com informações completas teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoiappppp'
                },
                expected: 200,
                totalRecords: 1
            }
        ])
        ('Deve combinar filtros: $name', async ({ news, query, expected, totalRecords }) => {
            await createNewsMany(news);

            const response = await request(app)
                .get('/api/v1/news')
                .query(query);

            expect(response.status).toBe(expected);
            expect(response.body.totalRecords).toBe(totalRecords);
            expect(response.body.news[0]).toMatchObject(query);
        })

        it.each([
            {
                name: 'página 2 com limite 4 e encontrar 1 notícia.',
                query: { numPage: 2, numLimitItemsPerPage: 4 },
                expected: 200,
                expectedLength: 1
            },
            {
                name: 'página 1 com limite 2 e encontrar 2 notícias.',
                query: { numPage: 1, numLimitItemsPerPage: 2 },
                expected: 200,
                expectedLength: 2
            },
            {
                name: 'página 1 com limite 10 e encontrar 5 notícias.',
                query: { numPage: 1, numLimitItemsPerPage: 10 },
                expected: 200,
                expectedLength: 5
            }
        ])
        ('Deve pesquisar $name', async ({ query, expected, expectedLength }) => {
            const news = [
                { linhaFina: 'Linha Fina 1 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' },
                { linhaFina: 'Linha Fina 2 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' },
                { linhaFina: 'Linha Fina 3 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' },
                { linhaFina: 'Linha Fina 4 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' },
                { linhaFina: 'Linha Fina 5 teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia' }
            ];
            await createNewsMany(news);

            const response = await request(app)
                .get('/api/v1/news')
                .query(query);
            
            expect(response.status).toBe(expected);
            expect(response.body.news).toHaveLength(expectedLength);
            expect(response.body).toEqual(
                expect.objectContaining({
                    totalRecords: news.length,
                    currentPage: query.numPage,
                    totalPages: Math.ceil(news.length / query.numLimitItemsPerPage),
                    numLimitItemsPerPage: query.numLimitItemsPerPage
                })
            );
            expect(response.headers['content-type']).toMatch(/application\/json/);
        });        

        it.each([
            {
                name: '400 por editoria desconhecida.',
                query: { section: 'unknown' },
                expected: 400,
                field: 'section',
                message: MESSAGES_ERROR.NEWS.FIELD_SECTION_INVALID(EDITORIAS)
            },
            {
                name: '400 por título acima do limite máximo.',
                query: { title: 'a'.repeat(NEWS_RULES.TITLE.MAX_LENGTH + 1) },
                expected: 400,
                field: 'title',
                message: MESSAGES_ERROR.NEWS.FIELD_TITLE_MAX_CARACTERES(NEWS_RULES.TITLE.MAX_LENGTH)
            },
            {
                name: '400 por título abaixo do limite mínimo.',
                query: { title: 'a'.repeat(NEWS_RULES_SEARCH.TITLE.MIN_LENGTH - 1) },
                expected: 400,
                field: 'title',
                message: MESSAGES_ERROR.NEWS.SEARCH.FIELD_TITLE_MIN_LENGTH(NEWS_RULES_SEARCH.TITLE.MIN_LENGTH)
            },
            {
                name: '400 por linha fina acima do limite máximo.',
                query: { subHeadLine: 'a'.repeat(NEWS_RULES.SUBHEADLINE.MAX_LENGTH + 1) },
                expected: 400,
                field: 'subHeadLine',
                message: MESSAGES_ERROR.NEWS.FIELD_SUBHEADLINE_MAX_CARACTERES(NEWS_RULES.SUBHEADLINE.MAX_LENGTH)
            },
            {
                name: '400 por linha fina abaixo do limite mínimo.',
                query: { subHeadLine: 'a'.repeat(NEWS_RULES_SEARCH.SUBHEADLINE.MIN_LENGTH - 1) },
                expected: 400,
                field: 'subHeadLine',
                message: MESSAGES_ERROR.NEWS.SEARCH.FIELD_SUBHEADLINE_MIN_LENGTH(NEWS_RULES_SEARCH.SUBHEADLINE.MIN_LENGTH)
            },
            {
                name: '400 por numPage negativo.',
                query: { numPage: -1 },
                expected: 400,
                field: 'numPage',
                message: MESSAGES_ERROR.PAGINATION.NUM_PAGE_MUST_BE_GREATER_THAN_ZERO
            },
            {
                name: '400 por numPage não inteiro.',
                query: { numPage: 1.5 },
                expected: 400,
                field: 'numPage',
                message: MESSAGES_ERROR.PAGINATION.NUM_PAGE_MUST_BE_INTEGER
            },
            {
                name: '400 por numPage acima do limite máximo.',
                query: { numPage: NEWS_RULES.PAGINATION.NUM_PAGE_MAX + 1 },
                expected: 400,
                field: 'numPage',
                message: MESSAGES_ERROR.PAGINATION.NUM_PAGE_MAX(NEWS_RULES.PAGINATION.NUM_PAGE_MAX)
            },
            {
                name: '400 por numPage abaixo do limite mínimo.',
                query: { numPage: 0 },
                expected: 400,
                field: 'numPage',
                message: MESSAGES_ERROR.PAGINATION.NUM_PAGE_MUST_BE_GREATER_THAN_ZERO
            },
            {
                name: '400 por numLimitItemsPerPage negativo.',
                query: { numLimitItemsPerPage: -1 },
                expected: 400,
                field: 'numLimitItemsPerPage',
                message: MESSAGES_ERROR.PAGINATION.NUM_LIMIT_ITEMS_PER_PAGE_MUST_BE_GREATER_THAN_ZERO
            },
            {
                name: '400 por numLimitItemsPerPage não inteiro.',
                query: { numLimitItemsPerPage: 2.5 },
                expected: 400,
                field: 'numLimitItemsPerPage',
                message: MESSAGES_ERROR.PAGINATION.NUM_LIMIT_ITEMS_PER_PAGE_MUST_BE_INTEGER
            },
            {
                name: '400 por numLimitItemsPerPage acima do limite máximo.',
                query: { numLimitItemsPerPage: NEWS_RULES.PAGINATION.NUM_LIMIT_ITEMS_PER_PAGE_MAX + 1 },
                expected: 400,
                field: 'numLimitItemsPerPage',
                message: MESSAGES_ERROR.PAGINATION.NUM_LIMIT_ITEMS_PER_PAGE_MAX(NEWS_RULES.PAGINATION.NUM_LIMIT_ITEMS_PER_PAGE_MAX)
            },
            {
                name: '400 por numLimitItemsPerPage abaixo do limite mínimo.',
                query: { numLimitItemsPerPage: 0 },
                expected: 400,
                field: 'numLimitItemsPerPage',
                message: MESSAGES_ERROR.PAGINATION.NUM_LIMIT_ITEMS_PER_PAGE_MUST_BE_GREATER_THAN_ZERO
            }
        ])
        ('Deve lançar erro $name', async ({ query, expected, field, message }) => {
            const response = await request(app)
                .get('/api/v1/news')
                .query(query);
            
            expect(response.status).toBe(expected);
            expect(response.body.issues.properties[field].errors)
                .toContain(message);
        });

        it('Deve retornar lista vazia sem correspondência.', async () => {
            const response = await request(app)
                .get('/api/v1/news')
                .query({
                    title: 'Título inexistente que possui para retornar vazio'
                });

            expect(response.status).toBe(200);
            expect(response.body.news).toEqual([]);
            expect(response.body.totalRecords).toBe(0);
            expect(response.body.currentPage).toBe(1);
        });

        it.each([
            {
                name: 'por parte do title e com case-insensitive.',
                query: { title: 'cuiabá arsenal' }
            },
            {
                name: 'por parte do subHeadLine e com case-insensitive.',
                query: { subHeadLine: 'notícia' }
            }
        ])
        ('Deve pesquisar $name', async ({ query }) => {
            await createNewsMany([
                { titulo: 'Cuiabá Arsenal vence campeonato brasileiro' },
                { titulo: 'Outro título de notícia para não corresponder' },
                { linhaFina: 'Linha fina para não corresponder busca parcial teste aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' },
                { linhaFina: 'Outra linha fina de notícia para não corresponder teste aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' }
            ]);

            const response = await request(app)
                .get('/api/v1/news')
                .query(query);

            expect(response.status).toBe(200);
            expect(response.body.totalRecords).toBe(1);
        });
    });
});