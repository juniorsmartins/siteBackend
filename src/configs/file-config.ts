import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { AppError } from '../errors/app-error.ts';
import { MESSAGES_ERROR } from '../errors/messages-error.ts';

// Configurações relacionadas a arquivos, incluindo regras de tamanho e tipos permitidos.
export const FILE_RULES = Object.freeze({

  // 1KB = 1024 bytes
  // 1MB = 1024 * 1024 
  // 5MB = 1024 * 1024 * 5 
  MAX_SIZE_BYTES: 5 * 1024 * 1024, // Tamanho máximo do arquivo em bytes (5MB)

  // Tipos de arquivos permitidos
  ALLOWED_MIME_TYPES: ['image/jpg', 'image/jpeg', 'image/png', 'image/webp'] as const 
});

export const SAVED_FILES_FOLDER = path.resolve(process.cwd(), "saved-files");
export const SAVED_TEMP_FOLDER = path.resolve(SAVED_FILES_FOLDER, "tmp");
export const SAVED_DEST_FOLDER = path.resolve(SAVED_FILES_FOLDER, "dest");

const storage = multer.diskStorage({
    destination: (_request, _file, callback) => {

        // fs.mkdirSync: método síncrono do módulo nativo fs (File System) do Node.js para criar uma pasta no disco.
        // UPLOADS_FOLDER: Caminho da pasta de destino (ex: tmp/uploads).
        // { recursive: true }: Faz duas coisas essenciais: Cria toda a árvore de subpastas caso algum diretório intermediário não exista; Evita exceção se a pasta já existir (sem essa flag, o Node lançaria um erro EEXIST a partir do segundo upload).
        fs.mkdirSync(SAVED_TEMP_FOLDER, { recursive: true }); 

        // callback: função que informa ao multer onde salvar o arquivo.
        callback(null, SAVED_TEMP_FOLDER);
    },
    filename: (_request, file, callback) => {

        // crypto.randomBytes(10): Usa o módulo nativo crypto do Node.js para gerar 10 bytes criptograficamente aleatórios.
        // .toString('hex'): Converte esses bytes em uma string hexadecimal de 20 caracteres (ex: a3f9c12e84b019d47e21).
        const hash = crypto.randomBytes(10).toString('hex'); // Gera um hash aleatório para o nome do arquivo

        // path.extname(file.originalname): Extrai apenas a extensão do arquivo original enviado pelo cliente (ex: .PNG ou .pdf).
        const extension = path.extname(file.originalname).toLowerCase();

        // path.basename(file.originalname, extension): Extrai apenas o nome base do arquivo sem a extensão (ex: 'foto' a partir de 'foto.png').
        const baseName = path.basename(file.originalname, extension);

        // Montagem final do nome
        // `${hash}-${Date.now()}${extension}`: Combina o hash aleatório, o timestamp atual e a extensão do arquivo para criar um nome de arquivo único, evitando colisões de nomes.
        const fileName = `${baseName}-${hash}-${Date.now()}${extension}`;

        // Retorna o nome final do arquivo para o multer.
        callback(null, fileName);
    }
});

// Esse trecho funciona como um portão de segurança (filtro) que intercepta o upload antes que o arquivo seja salvo no disco, validando se o formato real (mimetype) está na lista branca da aplicação.
const fileFilter: multer.Options['fileFilter'] = (_request, file, callback) => {

    // Validação do Tipo MIME
    // file.mimetype: Contém o tipo de mídia do arquivo enviado no cabeçalho da requisição (ex: 'image/png', 'application/pdf').
    const isAllowed = FILE_RULES.ALLOWED_MIME_TYPES.includes(
      file.mimetype as (typeof FILE_RULES.ALLOWED_MIME_TYPES)[number]
    );

    if (!isAllowed) {
        return callback(new AppError(MESSAGES_ERROR.FILE.UPLOAD.FILE_TYPE_NOT_ALLOWED(FILE_RULES.ALLOWED_MIME_TYPES), 400));
    }

    // Aceitação (callback(null, true)): Informa que não houve erro (null) e autoriza (true) o Multer a prosseguir para as etapas de destination e filename.
    callback(null, true);
};

// Esse trecho instancia e exporta o middleware final do Multer, unindo todas as regras definidas anteriormente com limites rígidos de proteção contra sobrecarga e ataques de negação de serviço (DoS).
// export const upload = multer({ ... }): Cria e exporta a instância configurada do Multer para ser importada e aplicada diretamente nas rotas do Express (ex: upload.single('file')).
export const upload = multer({
  storage, // storage: Conecta a regra de armazenamento em disco (diskStorage) que cria a pasta de destino e gera o nome único com hash + timestamp.
  fileFilter, // fileFilter: Conecta o filtro de validação que bloqueia tipos de arquivo não autorizados antes da gravação.
  limits: { // limits: Define tetos estritos de recursos para cada requisição multipart/form-data
    fileSize: FILE_RULES.MAX_SIZE_BYTES, // Corta imediatamente o stream de upload se o arquivo ultrapassar o tamanho máximo em bytes configurado, lançando um erro LIMIT_FILE_SIZE.
    files: 1, // Permite no máximo 1 arquivo por requisição, bloqueando tentativas de envio múltiplo não previsto.
    fields: 10 // Limita a quantidade máxima de campos de texto comuns (não-arquivo) no formulário a 10, evitando sobrecarga de memória no parsing do req.body.
  }
});
