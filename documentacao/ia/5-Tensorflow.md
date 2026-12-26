# TensorFlow.js

**Tensores**: são estruturas multidimensionais que podem conter dados como números inteiros, de ponto flutuante, booleanos ou outros tipos. Eles são generalizações de matrizes e vetores que suportam operações matemáticas avançadas. Os tensores podem ser criados de formas diferentes, incluindo a partir de arrays, listas ou outras estruturas de dados. Cada tensor possui propriedades como forma (shape), tipo de dado (dtype) e dispositivo (device) onde está alocado. O tensor criado possui dois eixos (dimensões) e armazena os valores fornecidos como uma lista aninhada. Veja características: 

  1. Imutabilidade: os tensores são imutáveis, o que significa que, após criados, seus valores não podem ser alterados. Essa característica os torna seguros para o uso em operações paralelas, comuns em aprendizado profundo. 
  2. Suporte a computação acelerada: podem ser executados em CPUs, GPUs ou TPUs. 
  3. Integração com gradientes: possuem suporte integrado para cálculo automático de gradientes, usado no treinamento de modelos.
  4. Eficiência e escalabilidade: o Tensorflow é otimizado para operações de grande escala, manipulando lotes de dados de maneira eficiente. 

**tf.constant**: criação de tensores.
**tf.matmul**: multiplicação de tensores.
**tf.reshape**: redimensionamento de tensores.
**tf.transpose**: transposição de tensores.
**tf.concat**: concatenação de tensores.
**tf.data**: manipulação de datasets.
**tf.keras**: a API Keras simplifica a criação, treinamento e avaliação de modelos de aprendizado profundo.
  A Keras suporta dois estilos principais de construção de modelos: sequencial e funcional. (Livro1: pág.34)
  - Sequêncial: organiza as camadas da rede neural de maneira linear, onde a saída de uma camada é usada como entrada da próxima. Essa abordagem é adequada para redes neurais feedforward, amplamente usada em classificações e regressão.
  - Funcional: oferece maior flexibilidade, permitindo a criação de arquiteturas complexas. Em vez de construir o modelo como uma sequência linear de camadas, cada camada é tratada como um objeto independente, permitindo conexões personalizadas. 
**tf.keras.preprocessing**: fornece ferramentas para lidar com imagens e texto.

O treinamento de modelos, chamado de backpropagation, é um processo estruturado de três etapas: 

1. Forward pass: nessa fase, os dados de entrada passam pelas camadas da rede neural, gerando uma saída predita. Durante essa operação, cada camada realiza transformações matemáticas nos dados com base nos pesos atuais e funções de ativação.

2. Cálculo do erro: após o forward pass, o modelo calcula o erro comparando a saída predita com os valores reais. Esse erro, ou perda, é uma métrica fundamental que direciona o ajuste dos pesos da rede. 

3. Atualização dos pesos: o backpropagation utiliza o erro calculado para ajustar os pesos da rede neural. Essa etapa é baseada na regra da cadeia da derivada, permitindo que o erro se propague do final da rede para as camadas anteriores. Durante o backpropagation, o TensorFlow calcula automaticamente os gradientes dos pesos em relação à função de perda. 


## Referências

1. []();
2. []();
3. []();
4. []();
5. []();
6. [](); 
7. []();
8. []();
9. []();
10. []();