import type { INewsReadRepository } from '../../repositories/news-repository.ts';
import type { NewsOutputLean } from '../../schemas/news-schema.ts';
import type { Types } from 'mongoose';
import { AppError } from '../../errors/app-error.ts';
import { MESSAGES_ERROR } from '../../errors/messages-error.ts';

export interface INewsReadService {
    findById(id: Types.ObjectId): Promise<NewsOutputLean>;
}

export class NewsReadService implements INewsReadService{

    private readonly newsRepository: INewsReadRepository;

    constructor(newsRepository: INewsReadRepository) {
        this.newsRepository = newsRepository;
    }

    public async findById(id: Types.ObjectId): Promise<NewsOutputLean> {
       
        const newsFound = await this.newsRepository.findById(id);
        
        if (!newsFound) {
            throw new AppError(MESSAGES_ERROR.NEWS.NOT_FOUND, 404);
        }

        return newsFound;
    }
}