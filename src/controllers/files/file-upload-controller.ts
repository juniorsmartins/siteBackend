import type { Request, Response, NextFunction } from 'express';
import type { IFileUploadService } from '../../services/files/file-upload-service.ts';

export class FileUploadController {

    private fileUploadService: IFileUploadService;

    constructor(fileUploadService: IFileUploadService) {
        this.fileUploadService = fileUploadService;
    }

    public async upload(request: Request, response: Response, next: NextFunction) {
        try {
            const filename = request.file!.filename;
            const savedFilename = await this.fileUploadService.upload(filename);

            response.status(200).json({ 
                filename: savedFilename,
            });

        } catch (error) {
            next(error);
        }
    }
}