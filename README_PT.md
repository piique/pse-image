# PSE-Image — Ambiente de Resolução de Problemas para Processamento de Imagens

## Visão Geral

PSE-Image é um Problem-Solving Environment (PSE) para processamento de imagens que permite ao usuário construir fluxos de processamento de forma gráfica, utilizando blocos interconectados, sem programação textual. O usuário pode parametrizar os blocos, processar imagens e avaliar a qualidade dos resultados.

## Requisitos Funcionais

### 1. Blocos de Interface

- **Leitura de arquivo PGM**: Lê arquivos PGM (imagem acromática/escala de cinza, 8 bits/pixel)
- **Exibição de imagem acromática**: Mostra imagens em escala de cinza
- **Gravação de arquivo PGM**: Salva imagens no formato PGM

> Podem ser abertas duas ou mais imagens no workspace simultaneamente. Blocos de exibição e gravação podem ser inseridos em qualquer ponto do fluxo.

### 2. Blocos de Processamento de Imagem

Cada bloco recebe uma imagem como entrada e gera outra imagem como saída. Blocos mínimos obrigatórios:

- **Bloco de processamento pontual**: ex.: ajuste de brilho, limiarização
- **Bloco de processamento local (máscara de convolução)**: Máscara parametrizável (tamanho e pesos definidos pelo usuário)
  - Incluir máscaras conhecidas para seleção: Média, Mediana, Laplaciano

### 3. Blocos Adicionais (escolher três)

- **Plotagem de histograma**: Exibe o histograma de uma imagem
- **Diferença entre imagens**: Calcula a diferença entre duas imagens
- **Operação morfológica**: Erosão, dilatação, etc.
- **Complemento de imagem**: Produz o complemento (inversão) de uma imagem

## Plataforma e Linguagem

PSE-Image pode ser um aplicativo móvel, programa para PC ou aplicação web. A linguagem de implementação é de livre escolha. **Não é permitido o uso de métodos prontos** — todos os algoritmos devem ser implementados do zero.

## Produtos a Serem Entregues

- Código-fonte
- Arquivo executável
- Bases de dados (imagens) utilizadas nos testes
- Vídeo de demonstração (4–5 minutos)
- Manual sucinto de utilização