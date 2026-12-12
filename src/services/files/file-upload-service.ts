import fs from 'node:fs';
import path from 'node:path';
import { SAVED_TEMP_FOLDER, SAVED_DEST_FOLDER } from '../../configs/file-config.ts';
import { AppError } from '../../errors/app-error.ts';

export interface IFileUploadService {
  upload(filename: string): Promise<string>;
}

export class FileUploadService implements IFileUploadService {

    public async upload(filename: string): Promise<string> {

        const tmpPath = path.resolve(SAVED_TEMP_FOLDER, filename);
        const destPath = path.resolve(SAVED_DEST_FOLDER, filename);

        try {
            await fs.promises.access(tmpPath);
        } catch (error) {
            throw new AppError(`Temporary file not found: ${tmpPath}`, 500);
        }

        // Garante que a pasta de destino permanente exista antes de mover o arquivo.
        await fs.promises.mkdir(SAVED_DEST_FOLDER, { recursive: true });
        
        // Move o arquivo da pasta temporária para a pasta de destino permanente.
        await fs.promises.rename(tmpPath, destPath);

        return filename;
    }

    async deleteFile(filename: string, type: 'tmp' | 'dest'): Promise<void> {

        const folderPath = type === 'tmp' ? SAVED_TEMP_FOLDER : SAVED_DEST_FOLDER;
        const filePath = path.resolve(folderPath, filename);

        try {
            await fs.promises.access(filePath); // Verifica se o arquivo existe antes de tentar deletá-lo.
            await fs.promises.unlink(filePath); // Deleta o arquivo. 
            
        } catch (error) {
            throw new AppError(`File not found: ${filePath}`, 500);
        }
    }
}