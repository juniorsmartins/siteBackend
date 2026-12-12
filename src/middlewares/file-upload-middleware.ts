import type { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { upload } from '../configs/file-config.ts';
import { FILE_RULES } from '../configs/file-config.ts';
import { AppError } from '../errors/app-error.ts';
import { MESSAGES_ERROR } from '../errors/messages-error.ts';

// cria um manipulador do Multer configurado para aceitar apenas 1 arquivo no campo chamado 'file' do formulário (multipart/form-data).
const uploadSingle = upload.single('file');

// função middleware do Express que intercepta a requisição antes de chegar ao controller.
export function fileUploadMiddleware(request: Request, response: Response, next: NextFunction): void {

    // executa o upload manualmente passando um callback para capturar falhas do próprio Multer.
    uploadSingle(request, response, (error) => {
        
        // if (!error): se o Multer não reportou erro, verifica se request.file existe; se não veio nenhum arquivo, repassa 
        // um erro 400 (FILE_REQUIRED) ao middleware global de erros via next(...). Se veio, chama next() para seguir o fluxo normal.
        if (!error) {
            if (!request.file) {
                return next(new AppError(MESSAGES_ERROR.FILE.UPLOAD.FILE_REQUIRED, 400));
            }

            return next();
        }

        // if (error instanceof multer.MulterError): trata erros nativos do Multer (como tamanho excedido em LIMIT_FILE_SIZE, 
        // retornando 400 com o limite em bytes) e converte qualquer outro código do Multer em erro 400.
        if (error instanceof multer.MulterError) {
            if (error.code === 'LIMIT_FILE_SIZE') {
                return next(new AppError(MESSAGES_ERROR.FILE.UPLOAD.FILE_TOO_LARGE(FILE_RULES.MAX_SIZE_BYTES), 400));
            }

            return next(new AppError(`Erro no upload: ${error.code}`, 400));
        }

        // return next(error): repassa qualquer erro inesperado (que não seja do Multer) adiante para o tratamento centralizado 
        // de erros do Express.
        return next(error);
    });
}