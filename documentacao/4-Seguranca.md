# Segurança

**Descrição**: resumo de estudos sobre segurança em aplicações web.


## Segurança em APIs

Os principais riscos de segurança listados pela OWASP podem ser agrupados em três categorias: autenticação e autorização, gerenciamento de inventário e gerenciamento de recursos. 

1. **Criptografia, autenticação e autorização**: a criptografia é o meio mais comum de proteger o tráfego de uma API. Trata-se do processo de converter os dados de seu formato original, texto simples, em um texto cifrado, por meio de algoritmo e chave de criptografia. O texto cifrado não pode ser lido sem a chave de descriptografia. A criptografia do tráfego de APIs normalmente utiliza TLS, que também permite ao cliente autenticar o servidor por meio de um certificado digital emitido por uma autoridade certificadora. Em alguns casos, utiliza-se a autenticação mútua TLS (mTLS), em que cliente e servidor se autenticam mutuamente. Por fim, o TLS assegura a integridade dos dados ao verificar se não foram alterados durante a transmissão. Essa tarefa é feita com o uso de códigos de autenticação de mensagens (Message Authentication Codes - MACs). A autenticação verifica a identidade da entidade e a autorização verifica se essa entidade possui permissão de acesso aos recursos solicitados. (livro1: pág 87)

2. **Use HTTPS**: o HTTPS aparece no URL quando um site é protegido por um certificado [SSL/TLS](https://www.digicert.com/what-is-an-ssl-certificate). O Secure Sockets Layer (SSL) é uma tecnologia de segurança padrão para estabelecer uma conexão criptografada entre um servidor e um cliente — normalmente um servidor web (site) e um navegador, ou um servidor de e-mail e um cliente de e-mail (por exemplo, o Outlook). É mais conhecido do que o Transport Layer Security (TLS), a tecnologia sucessora do SSL. O TLS é uma versão atualizada e mais segura do SSL. 

3. **Menor privilégio**: uma entidade deve ter apenas o conjunto de permissões necessárias para executar as ações para as quais está autorizada e nada mais. Permissões podem ser adicionadas conforme necessário e devem ser revogadas quando não forem mais utilizadas. [Mais informações](https://en.wikipedia.org/wiki/Principle_of_least_privilege) 

4. **Negar por padrão**: o nivel de acesso padrão de um usuário a qualquer recurso do sistema deve ser "negado", a menos que tenha recebido uma "permissão" explícita. 

5. **Hash de senha**: senhas devem sempre ser criptografadas para proteger o sistema (bcrypt, argon2).

6. **OAuth**: delegue acesso sem compartilhar senha, com tokens de expiração curta.

7. **API sem estado (stateless)**: evita ataque de 'session fixation' por não ter armazenado tabelas de sessões. Porém, a segurança depende de como você guarda e revoga os tokens.

8. **Métodos seguros**: GET, HEAD e OPTIONS. São seguros por não modificar recursos no servidor. Mantenha assim. 

9. **Não divulgue informações em URLs**: nomes de usuário, senhas, tokens de sessão e chaves de API não devem aparecer na URL, pois podem ser capturados nos logs do servidor web e históricos. Ex: https://api.domain.com/user-management/users/{id}/someAction?apiKey=abcd123456789. Prefira usar cabeçalhos.

10. **Adicione carimbo de data/hora à solicitação**: juntamente com outros parâmetros de solicitação, você pode adicionar um carimbo de data/hora da solicitação como um cabeçalho HTTP personalizado em solicitações de API. O servidor comparará o carimbo de data/hora atual com o carimbo de data/hora da solicitação e só aceitará a solicitação se tiver ocorrido após um período razoável (30 segundos, por exemplo). Isso impedirá ataques de repetição (Replay attack) que não alterem esse registro de data e hora. 

11. **Segredos fora do código e do repositório**: coloque segredos em variáveis de ambiente ou no arquivo .env e avise o .gitignore. 

12. **Rate limiting**: limite as requisições por cliente para barrar força bruta e abuso.

13. **Responda só o necessário**; não responda requisições com o documento inteiro do banco. E não mostre o stack trace nos erros e nas mensagens genéricas.

14. **Sanitização e Validação**: a sanitização garante que os dados estejam em um formato seguro para processamento. Significa remover entradas indesejadas, como caracteres inesperados, ou eliminar espaços em branco no início e no fim da string de entrada. Já a validação buscar garantir que a entrada respeite as restrições e políticas definidas. Por exemplo: espera-se que os dados validados estejam dentro de um intervalo aceitável e que strings sigam o formato correto, como um CEP válido. 

15. **Mitigação de Scraping**: o scraping de dados permite que um programa extraia dados de outro programa. A forma mais comum de scraping é o web scraping, que extrai dados de sites. Outras variações envolvem a extração de dados de APIs, aplicativos de desktop ou bancos de dados. Para proteger seu site dos web crawlers mais conhecidos e "bem-comportados", você pode disponibilizar o arquivo robots.txt na raiz do servidor da API. Vale observar que o robots.txt é um padrão voluntário e nem todos os bots o respeitam. Outro padrão utilizado para proteger endpoins públicos de API consiste em evitar o uso de sequências previsíveis para identificadores de recursos. Se estes foram números inteiros, como o 1 em /api/v1/books/1, scrapers podem capturar todos os recursos apenas incrementando o identificador. Se, em vez de números inteiros, utilizarmos identificadores UUIDv4 no formato, os demais scrapers levariam muito tempo para tentar advinhar. (livro1: pág 89) 


## Ataques

**Path Traversal ou Zip Bomb**: extração de arquivos .zip ou .tar maliciosos vindos de fontes externas não confiáveis (ataques de Path Traversal ou Zip Bomb). Se a sua API não recebe arquivos .zip/.tar enviados por usuários finais para descompactá-los no servidor, o risco prático em produção é praticamente nulo.


## Implementação

**bcrypt**: é uma biblioteca usada para criptografar senhas (gerar hashes seguros) antes de salvá-las no banco de dados e para comparar a senha digitada pelo usuário no login com a senha salva.

**Json Web Token (JWT)**: é um padrão aberto (RFC 7519) que define uma forma compacta e autocontida de transmitir informações com segurança entre partes como um objeto JSON. Essas informações podem ser verificadas e consideradas confiáveis, pois são assinadas digitalmente. Os JWTs podem ser assinados usando uma chave secreta (com o algoritmo HMAC ) ou um par de chaves pública/privada usando RSA ou ECDSA .

```bash
# PASSO 1 - instala bcrypt e tipagem
npm install bcrypt
npm install bcrypt@5.1.1
npm install-scripts approve bcrypt
npm install
# ou 
npm install-scripts approve bcrypt && npm install bcrypt
# tipagem
npm install -D @types/bcrypt
npm install -D @types/bcrypt@5.0.2

# PASSO 2 - instala JWT e tipagem
npm install jsonwebtoken
npm install jsonwebtoken@9.0.3
# tipagem
npm install -D @types/jsonwebtoken
npm install -D @types/jsonwebtoken@9.0.10

# PASSO 3 - estrutura de login
.env # adicionado segredos
auth-config.ts 
messages_error.ts # adicionado mensagens padrão
routes/login-route.ts
routes/index.ts # adicionada rota
login-controller.ts
login-service.ts
login-schema-validation.ts
authenticated-middleware.ts
types/express-type.d.ts # extende o Request do Express para adicionar usuário de autenticação
tests/factories.ts # genereteToken - cria token para usar nos testes.
package.json # adição de "test": "node --env-file=.env ./node_modules/vitest/vitest.mjs run"
authorized-middleware.ts
# Agora precisa ir nas rotas e adicionar quais ROLES precisa ter em cada uma. 
news-route.ts 
customer-route.ts

OBS: altere o script de test no pachage.json para: "test": "node --env-file=.env ./node_modules/vitest/vitest.mjs run"
OBS: O importate foi usar o --env-file=.env para os testes carregarem as variáveis do arquivo .env usadas para gerar o token.
```




## Referências

1. [Livro1: Dominando Estilos de APIs](https://m.media-amazon.com/images/I/71+n66Bbt3L.jpg);
2. [Rest API tutorial](https://restapitutorial.com/);
3. [Restful API tutorial](https://restfulapi.net/);
4. [RFC do Json Web Token - JWT](https://datatracker.ietf.org/doc/html/rfc7519);
5. [Json Web Token - JWT](https://www.jwt.io/);
6. [HMAC](https://en.wikipedia.org/wiki/HMAC);
7. [RSA](https://en.wikipedia.org/wiki/RSA_cryptosystem);
8. [ECDSA](https://en.wikipedia.org/wiki/Elliptic_Curve_Digital_Signature_Algorithm);
9. [RFC do OAuth 2.0](https://datatracker.ietf.org/doc/html/rfc6749);
10. [OAuth 2.0](https://oauth.net/2/);
11. [RFC do OAuth 2.1](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1);
12. [OAuth 2.1](https://oauth.net/2.1/);
13. [OpenID Connect - OIDC](https://openid.net/developers/how-connect-works/);
14. [Certificado TLS gratuito](https://letsencrypt.org/);
15. []();
16. []();


** Rascunho 

** NEWS **
Create - All (ADMIN, EDITOR, JOURNALIST)
Read - All 
Update - All (ADMIN, EDITOR) e Single (JORNALISTA)
Delete - All (ADMIN, EDITOR) e Single (JORNALISTA)
Search - All 

** CUSTOMER **
Create - All
Read - All (ADMIN) e Single (EDITOR, JORNALISTA, USER)
Update - Single 
Delete - All (ADMIN) e Single (EDITOR, JORNALISTA, USER)
Search - All (ADMIN) e Single (EDITOR, JORNALISTA, USER)

** LOGIN ** 
Login - All
Update Role - All (ADMIN) 
Logout - All

** CONTACTS ** 
Create - All
Read - All (ADMIN, EDITOR) 
Update - All (ADMIN, EDITOR)
Delete - All (ADMIN)

