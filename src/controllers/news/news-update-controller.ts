import type { Request, Response, NextFunction } from 'express';
import type { INewsUpdateService } from '../../services/news/news-update-service.ts';
import { idParamValidation } from '../../validation/news-schema-validation.ts';

export class NewsUpdateController {

    private newsUpdateService: INewsUpdateService;

    constructor(newsUpdateService: INewsUpdateService) {
        this.newsUpdateService = newsUpdateService;
    }

    public async updateById(request: Request, response: Response, next: NextFunction): Promise<void> {

        try {
            const { id } = idParamValidation.parse(request.params);

            const { chapeu, titulo, linhaFina, conteudo, autor, imagemUrl, imagemLegenda, linkOriginal, 
                editoria, destaquePrincipal, destaqueSecundario } = request.body;

            const updatedNews = await this.newsUpdateService.updateById(id, { 
                chapeu, titulo, linhaFina, conteudo, autor, imagemUrl, imagemLegenda, linkOriginal, 
                editoria, destaquePrincipal, destaqueSecundario });
            
            response.status(200).json(updatedNews);

        } catch (error) {
            next(error);
        }
    }
}