import type { QueryFilter } from 'mongoose';
import type { INewsSearchRepository } from '../../repositories/news-repository.ts';
import type { NewsOutputLean, NewsSchemaType } from '../../schemas/news-schema.ts';
import type { EditoriaType } from '../../types/editoria-type.ts';
import { calculateSkipPage } from '../../utils/general-utils.ts';

export interface INewsSearchService {
    searchOffsetBased(params: { section?: EditoriaType; title?: string; subHeadLine?: string; numPage: number; numLimitItemsPerPage: number }): Promise<any>;
}

export class NewsSearchService implements INewsSearchService {

    private newsRepository: INewsSearchRepository;

    constructor(newsRepository: INewsSearchRepository) {
        this.newsRepository = newsRepository;
    }

    public async searchOffsetBased({ section, title, subHeadLine, numPage, numLimitItemsPerPage }: 
        { section?: EditoriaType; title?: string; subHeadLine?: string; numPage: number; numLimitItemsPerPage: number }): Promise<any> {

        const filters: QueryFilter<NewsSchemaType> = {};

        if (section) {
            filters.editoria = section;
        }

        if (title?.trim()) {
            const titleSearch = escapeRegex(title.trim());

            filters.titulo = {
                $regex: titleSearch,
                $options: 'i'
            };
        }

        if (subHeadLine?.trim()) {
            const subHeadlineSearch = escapeRegex(subHeadLine.trim());

            filters.linhaFina = {
                $regex: subHeadlineSearch,
                $options: 'i'
            };
        }

        // Calcula o número de itens a pular com base na página atual e no limite por página
        const skipPage = calculateSkipPage(numPage, numLimitItemsPerPage);

        const [newsPaginated, totalRecords] = await this.newsRepository.searchOffsetBased({
            filters,
            skipPage,
            numLimitItemsPerPage
        });

        const newsTranslated = (newsPaginated || []).map((news: NewsOutputLean) => ({
            _id: news._id,
            hat: news.chapeu,
            title: news.titulo,
            subHeadLine: news.linhaFina,
            content: news.conteudo,
            author: news.autor,
            imageUrl: news.imagemUrl,
            imageCaption: news.imagemLegenda,
            originalLink: news.linkOriginal,
            section: news.editoria, 
        }));

        const totalPages = Math.ceil((totalRecords || 0) / numLimitItemsPerPage) || 1;

        return {
            news: newsTranslated, 
            totalRecords: totalRecords || 0,
            currentPage: numPage,
            totalPages: totalPages, 
            numLimitItemsPerPage: numLimitItemsPerPage
        };
    };
}

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}