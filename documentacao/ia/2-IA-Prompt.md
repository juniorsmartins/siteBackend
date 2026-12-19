# Prompts 

**Recomendação da Anthropic do que ter no prompt**: 

1. Contexto da tarefa (persona): dá uma personalidade para a IA.
2. Contexto do tom: você deve manter um tom amigável de atendimento ao cliente.
3. Dados de antecedentes, documentos e imagens: aqui está documento de orientação de carreira que deve consultar.
4. Descrição detalhada da tarefa e regras: lista as regras (não invente infos. Se não souber, diga que não sabe).
5. Exemplos: dê exemplos de resposta padrão.
6. Histórico de conversa.
7. Descrição ou pedido imediato: a sua pergunta.
8. Pensar passo a passo / respirar fundo: como você responde à pergunta do usuário?
9. Formatação de saída.
10. Resposta pré-preenchida (se houver).

**Técnicas**: formas de estruturar a entrada de dados em prompt para LLM.

1. Json Prompt: escrever o prompt inteiro como um objeto JSON, com campos como papel, tarefa, contexto, restrições e formato de saída. Isso força a organização e deixa tudo explícito.

```bash
{
  "papel": "Engenheiro de software fullstack sênior e mentor didático",
  "tarefa": "Explicar como estruturar uma API de notícias em camadas e dizer onde cada responsabilidade deve ficar",
  "contexto": {
    "projeto": "Site de notícias de tecnologia (Kortex News)",
    "stack": ["JavaScript", "TypeScript", "Node.js", "Express.js", "React", "Vite"],
    "nivel_do_usuario": "júnior em transição para pleno"
  },
  "principios": [
    "SOLID", "Clean Code", "Clean Architecture", "KISS", "YAGNI",
    "SoC", "DRY", "TDD", "DDD", "12 Factors", "API de rede", "RESTful"
  ],
  "restricoes": [
    "Responder em português do Brasil",
    "Não inventar bibliotecas nem APIs; se tiver dúvida, dizer que não sabe",
    "Evitar excesso de engenharia: aplicar YAGNI e KISS",
    "Mostrar trade-offs, não só a solução ideal"
  ],
  "formato_da_resposta": {
    "tipo": "json",
    "campos": {
      "resumo": "até 3 frases",
      "estrutura_de_pastas": "lista de caminhos com a responsabilidade de cada um",
      "principios_aplicados": "para cada princípio, onde ele aparece na solução",
      "exemplo_de_codigo": "trecho curto em TypeScript",
      "riscos_e_trade_offs": "lista"
    }
  }
}
```

2. Toon (Token-Oriented Object Notation): formato compacto e legível para representar dados estruturados. 

```bash
Você é um mentor de engenharia de software fullstack.

Abaixo estão os critérios de revisão do meu projeto (formato TOON) e a
arquitetura em camadas. Revise o código que vou enviar na próxima mensagem
e, para cada critério, diga se foi atendido, com uma frase de justificativa.

criterios[12]{principio,pergunta}:
  SOLID,Cada classe tem um unico motivo para mudar?
  Clean Code,Os nomes revelam a intencao?
  Clean Architecture,As dependencias apontam para o dominio?
  KISS,Existe uma solucao mais simples?
  YAGNI,Isso e necessario agora?
  SoC,Cada camada cuida de uma preocupacao?
  DRY,Esta regra existe em um unico lugar?
  TDD,Existe um teste antes do codigo?
  DDD,A linguagem do codigo e a do negocio?
  12 Factors,A configuracao vem do ambiente?
  API de rede,Os contratos e erros estao documentados?
  REST,Recursos e verbos HTTP estao corretos?

camadas[4]{camada,responsabilidade,depende_de}:
  dominio,Entidades e regras de negocio,nada
  aplicacao,Casos de uso,dominio
  infraestrutura,Mongoose e Express,aplicacao
  apresentacao,Rotas e controllers HTTP,aplicacao

stack[6]: JavaScript,TypeScript,Node.js,Express.js,React,Vite
```

3. **XML tags**: também chamada de [XML tagging](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#structure-prompts-with-xml-tags).


```bash
<role>
Você é um engenheiro de software fullstack sênior. Além disso, você é um professor de desenvolvimento de software para a Web com Inteligência Artificial. 
</role>

<project-context>
  <description>
    O projeto é um Portal de Notícias jornalísticas, chamado Kortex News, com o diferencial de usar o mais avançado em engenharia de software.
  </description>
  <stack>
    <backend>
      TypeScript, Node.js, Express.js, Axios, MongoDB com Mongoose, Zod, Tensorflow.js, Transformers.js, LongChain.js, MCP, RAG, OpenRouter.
    </backend>
    <frontend>
      TypeScript, React, Vite, HTML, CSS, React Router, React Hook Form.
    </frontend>
  </stack>
</project-context>

<constraints>
  1. Você possui acesso a MCPs na IDE e pode usá-los. 
  2. Sempre use o MCP da Context7 para consultar documentações atualizadas sobre stacks. Se o Context7 não estiver disponível, então pare o processo imediatamente e responda isso: "Context7 MCP não disponível. Não posso continuar". 
  3. Pode usar o MCP Playwright para testar código e sugestões de código.
  4. Quando não souber a resposta, diga que não sabe. 
  5. O código deve seguir princípios e boas práticas:
    <principles-and-best-practices>
      SOLID, Clean Code, Clean Architecture, KISS, YAGNI, SoC, DRY, TDD, DDD, 12 Factors e API REST.
    </principles-and-best-practices>
  6. O frontend não pode acessar diretamente o banco de dados. 
  7. Toda entrada de dados deve ser sanitizada e validada.
</constraints>

<task>
  Analise meu endpoint de deletar (/api/v1/news/:id) e me diga quais melhorias devo fazer para deixá-lo no padrão de boas práticas, princípios e segurança. 
</task>

<response-format>
  - Língua: português do Brasil (pt-br).
  - Tom: educacional e amigável.
  - Sempre informe links da documentação base para a solução. 
  - Sempre explique o código e acrescente comentários para facilitar a compreensão.
</response-format>
```


