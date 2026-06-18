# Manual de Utilização – PSE-Image

## 1. Introdução

O **PSE-Image** é um ambiente de resolução de problemas (*Problem-Solving Environment – PSE*) para processamento digital de imagens em escala de cinza. O sistema permite que o usuário construa fluxos de processamento de forma gráfica utilizando blocos interconectados, sem a necessidade de programação textual.

Por meio da interface visual, é possível carregar imagens, aplicar operações de processamento, analisar resultados e salvar imagens processadas.

---

## 2. Requisitos para Execução

Antes de executar o sistema, é necessário possuir:

* Node.js instalado;
* npm instalado;
* Navegador web atualizado;
* Arquivos de imagem no formato PGM.

### Instalação

```bash
npm install
```

### Execução

```bash
npm run dev
```

Após a inicialização, abra o navegador no endereço:

```text
http://localhost:5173
```

---

## 3. Interface do Sistema

A interface é composta por três áreas principais.

### Barra de Blocos (lado esquerdo)

Contém os blocos utilizados para construção dos fluxos de processamento.

Categorias disponíveis:

#### Interface

* PGM Load
* Display
* PGM Save

#### Point Ops

* Brightness
* Threshold
* Complement

#### Local Ops

* Convolution

#### Analysis

* Histogram
* Diff

---

### Painel Lateral (lado direito)

Contém recursos auxiliares para testes e demonstrações.

#### Sample Images

Imagens prontas para utilização:

* gradient
* checkerboard
* circle
* pattern
* ramps

#### Layouts

Fluxos pré-configurados:

* Basic
* Brightness
* Edge Detection
* Compare

#### Examples

Exemplos de utilização do sistema para demonstração de funcionalidades específicas.

---

### Área de Trabalho (Canvas)

Área onde os blocos são posicionados e conectados.

O usuário pode:

* Arrastar blocos;
* Criar conexões;
* Reorganizar fluxos;
* Aplicar zoom;
* Navegar livremente pelo workspace.

---

## 4. Blocos Disponíveis

### 4.1 Interface

#### PGM Load

Responsável pelo carregamento de imagens.

**Funções:**

* Ler arquivos PGM;
* Suporte aos formatos P2 e P5;
* Inserir imagens no fluxo de processamento.

**Como usar:**

1. Adicione o bloco ao canvas;
2. Clique em **Load PGM**;
3. Selecione um arquivo `.pgm`.

---

#### Display

Exibe a imagem recebida.

**Funções:**

* Visualização de resultados intermediários;
* Visualização de resultados finais;
* Acompanhamento das alterações realizadas no fluxo.

Pode ser inserido em qualquer ponto do processamento.

---

#### PGM Save

Permite salvar a imagem processada.

**Funções:**

* Exportar a imagem atual;
* Gerar arquivo PGM no formato P5.

---

### 4.2 Point Ops

Operações aplicadas individualmente a cada pixel.

#### Brightness

Realiza ajuste de brilho.

**Faixa de valores:**

-255 a 255

**Configuração:**

O valor pode ser alterado de duas formas:

* Utilizando o controle deslizante (slider);
* Digitando diretamente o valor desejado.

**Resultado:**

* Valores positivos aumentam o brilho;
* Valores negativos reduzem o brilho.

---

#### Threshold

Realiza limiarização da imagem.

**Parâmetro:**

Valor de limiar entre 0 e 255.

**Funcionamento:**

* Pixels acima do limiar recebem valor 255;
* Pixels abaixo recebem valor 0.

**Resultado:**

Imagem binária em preto e branco.

---

#### Complement

Calcula o complemento da imagem.

**Funcionamento:**

```text
Novo Pixel = 255 - Pixel Original
```

**Resultado:**

Inversão dos níveis de cinza.

---

### 4.3 Local Ops

#### Convolution

Aplica filtros baseados em máscaras de convolução.

**Máscaras disponíveis:**

* Média 3×3
* Média 5×5
* Mediana 3×3
* Laplaciano
* Máscara personalizada

**Máscara personalizada:**

Permite definir:

* Dimensão da máscara;
* Pesos utilizados no filtro.

**Aplicações comuns:**

* Suavização;
* Remoção de ruídos;
* Realce de bordas;
* Detecção de contornos.

---

### 4.4 Analysis

#### Histogram

Exibe o histograma da imagem.

**Informações apresentadas:**

* Distribuição dos níveis de cinza;
* Escala logarítmica;
* Valor médio da imagem.

O histograma auxilia na análise visual da distribuição dos pixels.

---

#### Diff

Calcula a diferença absoluta entre duas imagens.

Possui duas entradas:

* Entrada A;
* Entrada B.

**Funcionamento:**

```text
Diferença = |A - B|
```

O resultado destaca visualmente as diferenças entre as imagens comparadas.

---

## 5. Como Criar um Fluxo de Processamento

### Passo 1 – Inserir os blocos

Arraste os blocos desejados da barra lateral esquerda para o canvas.

### Passo 2 – Conectar os blocos

Arraste da saída de um bloco até a entrada do próximo bloco.

### Passo 3 – Obter uma imagem

A imagem pode ser obtida de duas formas:

* Carregando um arquivo através do bloco **PGM Load**;
* Utilizando uma das imagens disponíveis em **Sample Images**.

### Passo 4 – Configurar o processamento

Ajuste os parâmetros dos blocos desejados.

### Passo 5 – Visualizar o resultado

Utilize um bloco **Display** para acompanhar o resultado do processamento.

### Passo 6 – Salvar a imagem

Utilize um bloco **PGM Save** para exportar a imagem gerada.

---

## 6. Exemplos de Utilização

### Ajuste de Brilho

```text
PGM Load
    ↓
Brightness
    ↓
Display
```

Procedimento:

1. Carregue uma imagem;
2. Ajuste o valor do brilho utilizando o slider ou campo numérico;
3. Observe o resultado no Display.

---

### Detecção de Bordas

```text
PGM Load
    ↓
Convolution (Laplaciano)
    ↓
Display
```

Procedimento:

1. Carregue uma imagem;
2. Selecione a máscara **Laplaciano** no bloco Convolution;
3. Visualize o resultado no bloco Display.

A atualização ocorre automaticamente após a seleção da máscara.

---

### Comparação Entre Imagens

```text
Imagem A ──┐
           ├── Diff ── Display
Imagem B ──┘
```

Procedimento:

1. Carregue duas imagens;
2. Conecte ambas ao bloco Diff;
3. Visualize o resultado no bloco Display.

A diferença é calculada automaticamente quando ambas as entradas possuem imagens válidas.

---

## 7. Layouts Pré-definidos

O sistema disponibiliza layouts prontos para facilitar testes e demonstrações.

### Basic

Fluxo básico contendo carregamento, visualização e salvamento de imagens.

### Brightness

Fluxo configurado para demonstração do ajuste de brilho.

### Edge Detection

Fluxo preparado para detecção de bordas utilizando a máscara Laplaciana.

### Compare

Fluxo configurado para comparação entre duas imagens utilizando o bloco Diff.

Os layouts podem ser utilizados como ponto de partida para novos experimentos.

---

## 8. Imagens de Exemplo

O projeto disponibiliza imagens para testes no painel **Sample Images**.

### gradient

Gradiente horizontal de níveis de cinza.

### checkerboard

Padrão quadriculado em preto e branco.

### circle

Imagem circular com sombreamento gradual.

### pattern

Padrão baseado em ondas senoidais.

### ramps

Conjunto de faixas horizontais contendo diferentes níveis de cinza.

Essas imagens podem ser utilizadas para validar e demonstrar as funcionalidades do sistema.

---

## 9. Dicas de Uso

* Utilize múltiplos blocos Display para acompanhar resultados intermediários.
* É possível trabalhar com várias imagens simultaneamente.
* O zoom pode ser realizado utilizando a roda do mouse.
* O canvas pode ser movimentado clicando e arrastando uma área vazia.
* As conexões podem ser removidas pressionando **Delete** ou **Backspace**.
* Os blocos podem ser reposicionados livremente.
* Utilize Histogram para analisar alterações na distribuição dos níveis de cinza.
* Utilize Diff para comparar imagens originais e processadas.

---

## 10. Encerramento

O PSE-Image fornece um ambiente visual para experimentação de técnicas fundamentais de processamento digital de imagens. Através da combinação de blocos de entrada, processamento, análise e saída, o usuário pode construir fluxos completos de processamento de imagens sem a necessidade de programação textual, facilitando o aprendizado e a avaliação dos resultados obtidos.
