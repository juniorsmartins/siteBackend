import { type NewsInputData } from "../schemas/news-schema.ts";
import { type ContactInputData } from "../schemas/contact-schema.ts";
import { type CustomerInputData } from "../schemas/customer-schema.ts";
import jwt from "jsonwebtoken";
import { retrievesSecretAndExpiresIn } from "../configs/auth-config.ts";
import { CUSTOMER_ROLES } from "../constants/customer-constants.ts";

export function generateToken(id: string, roles: string[] = [CUSTOMER_ROLES.USER]): string {
    const { SECRET } = retrievesSecretAndExpiresIn() || "chave_secreta_para_teste";

    const payload = {
        roles
    };

    const token = jwt.sign(
        payload, 
        SECRET, 
        { 
            subject: id,
            expiresIn: "1h" 
        }
    );
    return token;
}

export function newsFactory(override: Partial<NewsInputData> = {}): NewsInputData {
    return {
        "chapeu": "Chapéu Teste", 
        "titulo": "Título para testar validação mínima e máxima", 
        "linhaFina": "Linha Fina teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia", 
        "conteudo": "Conteúdo teste abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlmndaslhadoia abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm abcdefghijlm", 
        "autor": "Autor teste", 
        "imagemUrl": "URL teste", 
        "imagemLegenda": "Legenda teste",
        "linkOriginal": "Link teste", 
        "destaquePrincipal": false, 
        "destaqueSecundario": false, 
        "editoria": "geral",
        ...override // Sobrescreve os valores padrão com os fornecidos no override
    }
}

export function contactFactory(override: Partial<ContactInputData> = {}): ContactInputData {
    return {
        "name": "Nome do Contato",
        "email": "email@contato.com",
        "reason": "suggestion",
        "message": "Mensagem do contato",
        ...override // Sobrescreve os valores padrão com os fornecidos no override
    }
};

export function customerFactory(override: Partial<CustomerInputData> = {}): CustomerInputData {
    return {
        "name": "Nome do Cliente",
        "email": "email@cliente.com",
        "password": "senha123",
        ...override // Sobrescreve os valores padrão com os fornecidos no override
    }
};