import type { Request, Response, NextFunction } from 'express';
import type { INewsSearchService } from '../../services/news/news-search-service.ts';
import { searchQueryValidation } from '../../validations/news-validation.ts';

export class NewsSearchController {
    
    private newsSearchService: INewsSearchService;

    constructor(newsSearchService: INewsSearchService) {
        this.newsSearchService = newsSearchService;
    }

    public async searchOffsetBased(request: Request, response: Response, next: NextFunction): Promise<void> {

        try {
            // Filtro montado com campos fixos (editoria, titulo, linhaFina); request.query nunca vai direto ao serviço e repositório.
            // Zod valida request.query na borda. Entrada inválida vira 400.
            const { section, title, subHeadLine, numPage, numLimitItemsPerPage } = searchQueryValidation.parse(request.query);

            const newsPaginated = await this.newsSearchService.searchOffsetBased({
                ...(section !== undefined && { section }),
                ...(title !== undefined && { title }),
                ...(subHeadLine !== undefined && { subHeadLine }),
                numPage,
                numLimitItemsPerPage
            })

            response.status(200).json(newsPaginated);

        } catch (error) {
            // try/catch + next(error) e handler central. Erros não escapam sem tratamento
            next(error);
        }
    }
} 