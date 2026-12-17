import type { INewsCreateRepository } from '../../repositories/news-repository.ts';
import type { NewsInputData, NewsOutputLean } from '../../schemas/news-schema.ts';

export interface INewsCreateService {
    create(newsInput: NewsInputData): Promise<NewsOutputLean>;
}

export class NewsCreateService implements INewsCreateService {

    private newsRepository: INewsCreateRepository;

    constructor(newsRepository: INewsCreateRepository) {
        this.newsRepository = newsRepository;
    }

    public async create(newsInput: NewsInputData): Promise<NewsOutputLean> {

        const { chapeu, titulo, linhaFina, conteudo, autor, imagemUrl, imagemLegenda, 
            linkOriginal, destaquePrincipal, destaqueSecundario, editoria } = newsInput;

        const newsCreated = await this.newsRepository.create({ 
            chapeu, 
            titulo, 
            linhaFina, 
            conteudo, 
            autor, 
            imagemUrl, 
            ...(imagemLegenda !== undefined && { imagemLegenda }),
            ...(linkOriginal !== undefined && { linkOriginal }),
            ...(destaquePrincipal !== undefined && { destaquePrincipal }),
            ...(destaqueSecundario !== undefined && { destaqueSecundario }),
            editoria 
        });

        return newsCreated;
    }
}