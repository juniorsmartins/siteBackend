import type { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { upload } from '../configs/file-config.ts';
import { AppError } from '../errors/app-error.ts';

const uploadSingle = upload.single('file');

export function fileUploadMiddleware(request: Request, response: Response, next: NextFunction): void {

    uploadSingle(request, response, (error) => {
        
        if (!error) {
            if (!request.file) {
                return next(new AppError('Arquivo não enviado.', 400));
            }

            return next();
        }

        if (error instanceof multer.MulterError) {
            if (error.code === 'LIMIT_FILE_SIZE') {
                return next(new AppError('Arquivo excede o tamanho máximo permitido.', 400));
            }

            return next(new AppError(`Erro no upload: ${error.code}`, 400));
        }

        return next(error);
    });
}