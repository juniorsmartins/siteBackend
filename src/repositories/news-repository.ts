import { News } from '../schemas/news-schema.ts';
import type { NewsOutputLean, NewsInputData, NewsSchemaType } from '../schemas/news-schema.ts';
import type { QueryFilter, Types } from 'mongoose';

export interface INewsDeleteRepository {
    deleteById(id: Types.ObjectId): Promise<NewsOutputLean | null>;
}

export interface INewsReadRepository {
    findById(id: Types.ObjectId): Promise<NewsOutputLean | null>;
}

export interface INewsUpdateRepository {
    updateById(id: Types.ObjectId, newsInput: Partial<NewsInputData>): Promise<NewsOutputLean | null>;
}

export interface INewsCreateRepository {
    create(newsInput: NewsInputData): Promise<NewsOutputLean>;
}

export interface INewsSearchRepository {
    searchOffsetBased(params: { 
        filters: QueryFilter<NewsSchemaType>; 
        skipPage: number; 
        numLimitItemsPerPage: number }
    ): Promise<[NewsOutputLean[], number]>;
}

export const newsRepository = {

    // ---------------------------------------------------------------------
    // CRUD
    // ---------------------------------------------------------------------

    async create(newsInput: NewsInputData): Promise<NewsOutputLean> {
        const noticia = await News.create(newsInput);
        return noticia.toObject() as NewsOutputLean;
    },

    async findById(id: Types.ObjectId): Promise<NewsOutputLean | null> {
        return await News.findById(id)
            .maxTimeMS(10000) // Define um tempo máximo de execução em segundos para a consulta
            .lean<NewsOutputLean>();
    },

    async updateById(id: Types.ObjectId, newsInput: Partial<NewsInputData>): Promise<NewsOutputLean | null> {
        return await News.findByIdAndUpdate(
            id,
            { $set: newsInput },
            { returnDocument: 'after', runValidators: true }
        ).lean<NewsOutputLean>(); 
    },

    async deleteById(id: Types.ObjectId): Promise<NewsOutputLean | null> {
        return await News.findByIdAndDelete(id)
            .maxTimeMS(10000) // Limite de tempo à consulta. Evita uma operação permanecer bloqueada indefinidamente em caso de problema de conectividade ou de banco.
            .lean<NewsOutputLean>();
    },


    // ---------------------------------------------------------------------
    // VERIFICAÇÕES
    // ---------------------------------------------------------------------

    async existePorId(id: Types.ObjectId): Promise<boolean> {
        const resultado = await News.exists({ _id: id });
        return !!resultado;
    },


    // ---------------------------------------------------------------------
    // PESQUISAS E LISTAGENS 
    // ---------------------------------------------------------------------

    async searchOffsetBased({ filters, skipPage, numLimitItemsPerPage }: 
        { filters: QueryFilter<NewsSchemaType>; skipPage: number; numLimitItemsPerPage: number }
    ): Promise<[NewsOutputLean[], number]> {

        return await Promise.all([
            News.find(filters)
                .collation({
                    locale: 'pt',
                    strength: 2
                })
                .sort({ createdAt: -1 })
                .skip(skipPage)
                .limit(numLimitItemsPerPage)
                .maxTimeMS(10000) // Define um tempo máximo de execução de 10 segundos para a consulta
                .lean() as Promise<NewsOutputLean[]>, // Garante que o TS entenda o tipo do resultado (lean)

            News.countDocuments(filters)
        ]);
    },

    // async listarTodas() {
    //     return await News.find()
    //         .sort({ createdAt: -1 })
    //         .lean();
    // },

    // async buscarUltimas(limite = 10) {
    //     return await News.find()
    //         .sort({ createdAt: -1 })
    //         .limit(limite)
    //         .lean();
    // },

    // async buscarPorEditoria(editoria, limite = 10) {
    //     return await News.find({ editoria })
    //         .sort({ createdAt: -1 })
    //         .limit(limite)
    //         .lean();
    // },


    // ---------------------------------------------------------------------
    // VERIFICAÇÃO DE DUPLICIDADE (usada pela automação de importação)
    // ---------------------------------------------------------------------

    // async buscarPorLinkOriginal(linkOriginal) {
    //     if (!linkOriginal) return null;
    //     return await News.findOne({ linkOriginal }).lean();
    // },

    // async buscarPorTitulo(titulo) {
    //     if (!titulo) return null;
    //     return await News.findOne({ titulo }).lean();
    // },

    /**
     * Busca uma notícia duplicada considerando APENAS as chaves reais informadas.
     * Evita o bug de {} vazio (que casaria com qualquer documento).
     */
    // async buscarDuplicata({ linkOriginal, titulo }) {
    //     const condicoes = [];
    //     if (linkOriginal) condicoes.push({ linkOriginal });
    //     if (titulo) condicoes.push({ titulo });

    //     if (condicoes.length === 0) return null;

    //     return await News.findOne({ $or: condicoes })
    //         .select({ _id: 1 })
    //         .lean();
    // },

    // async existePorLinkOriginal(linkOriginal) {
    //     if (!linkOriginal) return false;
    //     const resultado = await News.exists({ linkOriginal }).lean();
    //     return !!resultado;
    // },

    // async existePorId(id) {
    //     const resultado = await News.exists({ _id: id }).lean();
    //     return !!resultado;
    // },


    // ---------------------------------------------------------------------
    // DESTAQUES
    // ---------------------------------------------------------------------

    // async buscarDestaquesPrincipais(limite = 5) {
    //     return await News.find({ destaquePrincipal: true })
    //         .sort({ createdAt: -1 })
    //         .limit(limite)
    //         .lean();
    // },

    // async buscarDestaquesSecundarios(limite = 5) {
    //     return await News.find({ destaqueSecundario: true })
    //         .sort({ createdAt: -1 })
    //         .limit(limite)
    //         .lean();
    // },

    // ---------------------------------------------------------------------
    // EXCLUSÃO E CONTAGEM
    // ---------------------------------------------------------------------

    // async deleteAll() {
    //     return await News.deleteMany({});
    // },

    // async contarTodas() {
    //     return await News.countDocuments();
    // },

    // async contarPorEditoria(editoria) {
    //     return await News.countDocuments({ editoria });
    // }
};