/**
 * Extends the Express Request interface to include the authenticated user information.
 * 
 * Esse arquivo usa Declaration Merging (fusão de declarações) do TypeScript para estender a tipagem nativa do Express 
 * globalmente no seu projeto. 
 * 
 * express-type.d.ts (.d.ts): Indica ao compilador do TypeScript que este é um arquivo exclusivo de definição de 
 * tipos (não gera código JavaScript após a compilação).
 * 
 * declare namespace Express e export interface Request: Localiza a interface Request original da biblioteca Express e 
 * funde sua nova definição a ela, sem sobrescrever o que já existe (req.body, req.params, etc.).
 * 
 * user?: { id: string; roles: string[] }: Adiciona a propriedade opcional user ao objeto req. O operador ? indica que o 
 * usuário pode não estar presente (como em rotas públicas antes de passar pelo middleware de autenticação).
 * 
 * Na prática: Permite que você injete os dados do usuário autenticado em um middleware (ex: 
 * req.user = { id: '123', roles: ['admin'] }) e os acesse nos seus Controllers com autocompletar e segurança de tipos, 
 * evitando o erro "Property 'user' does not exist on type 'Request'".
 */
// declare namespace Express {
//     export interface Request {
//         user?: {
//             id: string;
//             roles: string[];
//         }
//     }
// }

export {};

declare module "express-serve-static-core" {
  interface Request {
    user?: {
      id: string;
      roles: string[];
    };
  }
}