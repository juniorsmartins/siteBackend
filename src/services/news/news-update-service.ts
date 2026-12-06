import type { NewsInputData, NewsOutputLean } from '../../schemas/news-schema.ts';
import type { INewsUpdateRepository } from '../../repositories/news-repository.ts';
import type { Types } from 'mongoose';
import { AppError } from '../../errors/app-error.ts';
import { MESSAGES_ERROR } from '../../errors/messages-error.ts';

export interface INewsUpdateService {
    updateById(id: Types.ObjectId, newsInput: Partial<NewsInputData>): Promise<NewsOutputLean | null>;
}

export class NewsUpdateService implements INewsUpdateService {

    private newsRepository: INewsUpdateRepository;

    constructor(newsRepository: INewsUpdateRepository) {
        this.newsRepository = newsRepository;
    }

    public async updateById(id: Types.ObjectId, newsInput: Partial<NewsInputData>): Promise<NewsOutputLean | null> {

        const newsUpdated = await this.newsRepository.updateById(id, newsInput);

        if(!newsUpdated) {
            throw new AppError(MESSAGES_ERROR.NEWS.NOT_FOUND, 404);
        }

        return newsUpdated;
    }
}