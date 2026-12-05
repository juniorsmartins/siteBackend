import type { INewsDeleteRepository } from '../../repositories/news-repository.ts';
import type { Types } from 'mongoose';
import { AppError } from '../../errors/app-error.ts';
import { MESSAGES_ERROR } from '../../errors/messages-error.ts';

export interface INewsDeleteService {
  deleteById(id: Types.ObjectId): Promise<void>;
}

export class NewsDeleteService implements INewsDeleteService {

    private readonly newsRepository: INewsDeleteRepository;

    constructor(newsRepository: INewsDeleteRepository) {
        this.newsRepository = newsRepository;
    }

    public async deleteById(id: Types.ObjectId): Promise<void> {

        const newsDeleted = await this.newsRepository.deleteById(id);
        
        if(!newsDeleted) {
            throw new AppError(MESSAGES_ERROR.NEWS.NOT_FOUND, 404);
        }
    }
}