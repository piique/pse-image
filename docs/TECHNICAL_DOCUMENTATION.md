# PSE-Image — Documentação Técnica Completa

> **Disciplina:** Processamento e Análise de Imagens — PUC Minas  
> **Projeto:** Ambiente de Solução de Problemas (PSE) para Processamento de Imagens  
> **Linguagem:** TypeScript (todas as operações implementadas do zero, sem bibliotecas externas de processamento de imagem)

---

## Sumário

1. [Visão Geral do Projeto](#1-visão-geral-do-projeto)
2. [Arquitetura e Tecnologias](#2-arquitetura-e-tecnologias)
3. [Estrutura de Diretórios](#3-estrutura-de-diretórios)
4. [A Classe GrayscaleImage (Núcleo de Dados)](#4-a-classe-grayscaleimage-núcleo-de-dados)
5. [Leitura e Escrita PGM (I/O)](#5-leitura-e-escrita-pgm-io)
6. [Operações Pontuais (Point Operations)](#6-operações-pontuais-point-operations)
7. [Operações Locais — Convolução e Filtros](#7-operações-locais-convolução-e-filtros)
8. [Operações Morfológicas — Erosão e Dilatação](#8-operações-morfológicas-erosão-e-dilatação)
9. [Histograma](#9-histograma)
10. [Diferença entre Imagens](#10-diferença-entre-imagens)
11. [Sistema de Nós e Fluxo de Dados](#11-sistema-de-nós-e-fluxo-de-dados)
12. [Gerenciamento de Estado (Zustand)](#12-gerenciamento-de-estado-zustand)
13. [Testes](#13-testes)
14. [Imagens de Exemplo](#14-imagens-de-exemplo)
15. [Apresentação — Perguntas e Respostas por Tópico](#15-apresentação-perguntas-e-respostas-por-tópico)

---

## 1. Visão Geral do Projeto

O **PSE-Image** é um Ambiente de Solução de Problemas (Problem-Solving Environment) voltado para processamento de imagens em tons de cinza (8 bits, formato PGM). O usuário compõe **pipelines de processamento** de forma visual, conectando blocos (nós) em um grafo direcionado, sem necessidade de programação textual.

**Princípio fundamental:** Todas as operações de processamento de imagem são implementadas do zero em TypeScript puro. Nenhuma biblioteca de processamento de imagem (OpenCV, sharp, etc.) é utilizada.

---

## 2. Arquitetura e Tecnologias

| Camada | Tecnologia | Justificativa |
|---|---|---|
| Frontend / GUI | React 19 + TypeScript | Componentes reativos, tipagem estática, ecossistema rico |
| Editor de nós | React Flow | Biblioteca madura para editores de nós visuais |
| Gerenciamento de estado | Zustand | Leve, simples, store global para imagens processadas |
| Build | Vite | Dev server rápido, configuração simples |
| Runtime / Gerenciador | Bun | Instalação rápida, test runner integrado |
| Testes unitários | Bun Test | Runner nativo do Bun, sem configuração extra |
| Testes de integração | Playwright | Testes end-to-end no navegador real |

**Fluxo de dados:**
Usuário arrasta nós para o canvas → conecta nós com edges → carrega imagem PGM → a imagem flui automaticamente pelos nós pass-through (Display, Histogram, Save) → o usuário ajusta parâmetros em nós de processamento → o resultado propaga para nós downstream.

---

## 3. Estrutura de Diretórios

```
pse-image/
├── public/
│   └── sample-images/           # Imagens PGM de teste
├── scripts/
│   └── generate-samples.ts      # Gerador de imagens de exemplo
├── src/
│   ├── core/                    # Algoritmos puros (sem dependências de UI)
│   │   ├── Image.ts             # Classe GrayscaleImage
│   │   ├── PGMReader.ts         # Parser PGM (P2 e P5)
│   │   ├── PGMWriter.ts         # Escritor PGM
│   │   ├── pointOps.ts          # Operações pontuais
│   │   ├── localOps.ts          # Convolução, máscara, mediana
│   │   ├── morphology.ts        # Erosão e dilatação
│   │   ├── histogram.ts         # Computação de histograma
│   │   ├── imageDiff.ts         # Diferença absoluta entre imagens
│   │   └── *.test.ts            # Testes unitários de cada módulo
│   ├── nodes/                   # Componentes visuais dos nós (React Flow)
│   ├── App.tsx                  # Componente principal (canvas + sidebars + motor)
│   ├── store.ts                 # Store Zustand para imagens
│   ├── main.tsx                 # Ponto de entrada React
│   └── index.css                # Estilos globais (tema escuro)
├── tests/
│   └── integration/
│       └── pipeline.spec.ts     # Testes Playwright E2E
├── PLAN.md                      # Plano de implementação
├── README.md                    # Manual do usuário (PT-BR)
└── README_EN.md                 # Requisitos funcionais (EN)
```

**Separação core/nodes:** A pasta `core/` contém **apenas lógica pura** de processamento de imagens — funções que recebem uma `GrayscaleImage` e retornam outra `GrayscaleImage`. A pasta `nodes/` contém os componentes React que apresentam controles visuais e chamam as funções de `core/`.

---

## 4. A Classe GrayscaleImage (Núcleo de Dados)

**Arquivo:** `src/core/Image.ts`

### 4.1 O que é

A classe `GrayscaleImage` é a **representação fundamental de uma imagem** no projeto. Ela armazena:

- `width: number` — largura em pixels
- `height: number` — altura em pixels
- `data: Uint8Array` — array de bytes com `width * height` elementos, cada um no intervalo [0, 255]

### 4.2 Como funciona internamente

Os pixels são armazenados em uma `Uint8Array` unidimensional com **row-major order** (linhas contíguas). Isso significa que o pixel na posição `(x, y)` está no índice:

```
índice = y * width + x
```

Por exemplo, em uma imagem 3×2:
```
Pixel (0,0) = data[0]    Pixel (1,0) = data[1]    Pixel (2,0) = data[2]
Pixel (0,1) = data[3]    Pixel (1,1) = data[4]    Pixel (2,1) = data[5]
```

### 4.3 Métodos

| Método | Assinatura | Descrição |
|---|---|---|
| Construtor | `new GrayscaleImage(width, height, data)` | Cria a imagem. Lança erro se `data.length !== width * height` |
| `blank` | `GrayscaleImage.blank(width, height)` | Cria imagem toda preta (todos os pixels = 0) |
| `getPixel` | `getPixel(x, y): number` | Retorna o valor do pixel. Lança erro se fora dos limites |
| `setPixel` | `setPixel(x, y, value)` | Define o valor do pixel com **clamping** automático para [0, 255] |
| `clone` | `clone(): GrayscaleImage` | Cria uma cópia profunda e independente |
| `toJSON` | `toJSON()` | Serializa para JSON com dados em Base64 (para exportar/importar fluxo) |
| `fromJSON` | `GrayscaleImage.fromJSON(obj)` | Deserializa de JSON |

### 4.4 Clamping em setPixel

O método `setPixel` aplica automaticamente `Math.max(0, Math.min(255, value))`. Isso garante que:
- Valores acima de 255 são truncados para 255
- Valores abaixo de 0 são truncados para 0
- Isso é essencial para operações como brilho (que pode gerar valores > 255) e convolução com Laplaciano (que pode gerar valores < 0)

### 4.5 Por que Uint8Array?

A `Uint8Array` é um array tipado nativo do JavaScript que:
- Ocupa **1 byte por pixel** (memória eficiente)
- Suporta apenas valores no intervalo [0, 255] (alinhado com imagens 8-bit)
- Permite acesso rápido por índice (O(1))
- É transferível para Canvas via `ImageData`

---

## 5. Leitura e Escrita PGM (I/O)

**Arquivos:** `src/core/PGMReader.ts`, `src/core/PGMWriter.ts`

### 5.1 Formato PGM

O formato PGM (Portable GrayMap) é um formato de imagem em tons de cinza simples, definido pela Netpbm. Existem duas variantes:

#### P2 — ASCII
```
P2
# comentário (opcional)
3 2
255
0 128 255
50 100 150
```
- `P2` — número mágico que identifica o formato ASCII
- `3 2` — largura e altura
- `255` — valor máximo dos pixels (maxval); nosso parser só suporta 255
- Os valores de pixel seguem em texto, separados por espaço/quebra de linha

#### P5 — Binário
```
P5
3 2
255
<bytes brutos: 0, 128, 255, 50, 100, 150>
```
- `P5` — número mágico que identifica o formato binário
- O cabeçalho é ASCII, seguido por um único byte de espaço/newline
- Os dados dos pixels são bytes brutos (1 byte por pixel para maxval ≤ 255)

### 5.2 PGMReader — Como funciona

A função `readPGM(input: string | Uint8Array): GrayscaleImage` aceita tanto texto (P2) quanto bytes (P5):

1. **Converte entrada para bytes**: Se recebe string, converte com `TextEncoder`
2. **Parser de cabeçalho**:
   - `skipWhitespaceAndComments()` — pula espaços, tabs, newlines e linhas de comentário (que começam com `#`)
   - `readToken()` — lê tokens do cabeçalho (magic number, width, height, maxval)
3. **Validação**:
   - Rejeita formatos diferente de P2/P5
   - Rejeita maxval diferente de 255 (só trabalhamos com imagens 8-bit)
4. **Leitura dos pixels**:
   - Para P2: lê cada pixel como token numérico e converte para inteiro
   - Para P5: lê blocos de bytes diretamente do buffer
5. **Retorna**: `new GrayscaleImage(width, height, data)`

**Tratamento de comentários:** O parser ignora linhas que começam com `#` no cabeçalho PGM, permitindo ler arquivos com metadados.

### 5.3 PGMWriter — Como funciona

A função `writePGM(image, format)` aceita `"P2"` ou `"P5"` (default: P5):

- **P2**: Gera texto ASCII com quebras de linha, respeitando limite de 70 caracteres por linha
- **P5**: Gera o cabeçalho ASCII seguido dos bytes brutos de `image.data`

No PSE-Image, o salvamento é sempre em **P5** (binário), por ser mais compacto.

---

## 6. Operações Pontuais (Point Operations)

**Arquivo:** `src/core/pointOps.ts`

Operações pontuais são aquelas em que **cada pixel de saída depende apenas do pixel correspondente na entrada**. Não há influência de vizinhos.

### 6.1 Brilho (Brightness)

```typescript
function brightness(image: GrayscaleImage, delta: number): GrayscaleImage
```

### 6.1.1 Fórmula matemática

Para cada pixel (x, y):
```
saída(x, y) = clamp(entrada(x, y) + delta, 0, 255)
```

Onde:
- `entrada(x, y)` é o valor original do pixel
- `delta` pode ser positivo (clarear) ou negativo (escurecer)
- `clamp(v, min, max) = max(min, min(v, max))` garante que o resultado fique no intervalo [0, 255]

### 6.1.2 Exemplos práticos

| Pixel original | delta | Resultado | Explicação |
|---|---|---|---|
| 100 | +50 | 150 | 100 + 50 = 150 (dentro do intervalo) |
| 200 | +100 | 255 | 200 + 100 = 300, clamped para 255 |
| 30 | -50 | 0 | 30 - 50 = -20, clamped para 0 |
| 128 | 0 | 128 | Sem alteração |

### 6.1.3 Implementação

```typescript
export function brightness(image: GrayscaleImage, delta: number): GrayscaleImage {
  const result = GrayscaleImage.blank(image.width, image.height);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      result.setPixel(x, y, image.getPixel(x, y) + delta);
    }
  }
  return result;
}
```

**Ponto importante:** O `setPixel` já faz o clamping automático para [0, 255]. Isso significa que a expressão `image.getPixel(x, y) + delta` pode resultar em um valor fora do intervalo, mas `setPixel` garante que será truncado. A nova imagem é sempre independente — a original não é modificada.

---

### 6.2 Limiarização (Thresholding)

```typescript
function threshold(image: GrayscaleImage, level: number): GrayscaleImage
```

### 6.2.1 Fórmula matemática

Para cada pixel (x, y):
```
saída(x, y) = 255,  se entrada(x, y) > level
              0,    caso contrário
```

Observação: o pixel **igual** ao limiar resulta em 0 (preto). Apenas valores estritamente maiores que `level` se tornam 255 (branco).

### 6.2.2 Exemplos práticos

| Pixel original | level | Resultado |
|---|---|---|
| 200 | 128 | 255 (acima do limiar) |
| 50 | 128 | 0 (abaixo do limiar) |
| 128 | 128 | 0 (igual, conta como abaixo) |
| 0 | 0 | 0 (igual ao limiar) |
| 1 | 0 | 255 (acima do limiar) |

### 6.2.3 Aplicação prática

A limiarização converte uma imagem em tons de cinza em uma **imagem binária** (preto e branco). É útil para:
- Segmentação de objetos
- Detecção de bordas (como pré-processamento)
- Separação de fundo e objeto

---

### 6.3 Complemento (Image Inversion)

```typescript
function complement(image: GrayscaleImage): GrayscaleImage
```

### 6.3.1 Fórmula matemática

Para cada pixel (x, y):
```
saída(x, y) = 255 - entrada(x, y)
```

### 6.3.2 Exemplos práticos

| Pixel original | Resultado |
|---|---|
| 0 (preto) | 255 (branco) |
| 128 (cinza médio) | 127 |
| 255 (branco) | 0 (preto) |
| 50 | 205 |

### 6.3.3 Propriedades

- **Involução**: Aplicar complemento duas vezes retorna a imagem original: `complement(complement(img)) = img`
- É comutativa com limiarização com level=L: `complement(threshold(img, L))` é equivalente a inverter o resultado do threshold

---

## 7. Operações Locais — Convolução e Filtros

**Arquivo:** `src/core/localOps.ts`

Operações locais são aquelas em que **cada pixel de saída depende de uma vizinhança (janela) em torno do pixel correspondente na entrada**. A operação mais fundamental é a **convolução**.

### 7.1 Convolução

```typescript
function convolve(image: GrayscaleImage, mask: number[][]): GrayscaleImage
```

### 7.1.1 Definição matemática

A convolução de uma imagem `f` por uma máscara `h` (também chamada de kernel) de tamanho `m × n` é definida como:

```
g(x, y) = Σᵢ Σⱼ  f(x + i - cx, y + j - cy) · h(i, j)
```

Onde:
- `g(x, y)` é o pixel de saída na posição (x, y)
- `f(x, y)` é o pixel de entrada
- `h(i, j)` é o peso da máscara na posição (i, j)
- `cx = floor(m/2)`, `cy = floor(n/2)` são as coordenadas do centro da máscara
- A soma varia sobre todos os elementos da máscara

### 7.1.2 Tratamento de borda — Zero-padding

Quando a janela da máscara se estende além dos limites da imagem, os pixels fora são tratados como **0**. Isso significa que:

- Bordas da imagem tendem a escurecer (valores mais baixos)
- É a estratégia mais simples e mais comum em processamento de imagens

**Exemplo:** Para uma máscara 3×3 centrada no pixel (0, 0), os pixels com coordenadas negativas são considerados 0.

### 7.1.3 Passo a passo do algoritmo

Para cada pixel (x, y) da imagem de saída:

1. Inicialize `sum = 0`
2. Para cada posição (i, j) da máscara:
   - Calcule as coordenadas do vizinho: `nx = x + i - cx`, `ny = y + j - cy`
   - Se (nx, ny) estiver dentro dos limites da imagem:
     - `sum += entrada(nx, ny) * máscara(i, j)`
   - Caso contrário (fora dos limites), o valor implícito é 0
3. O resultado é `clamp(sum, 0, 255)`

### 7.1.4 Máscara Identidade (Identity Kernel)

A máscara identidade é:
```
0  0  0
0  1  0
0  0  0
```

Resultado: a imagem de saída é idêntica à entrada, pois apenas o pixel central contribui (peso 1) e todos os vizinhos têm peso 0.

---

### 7.2 Máscara Média (Mean Filter)

O filtro médio (ou média móvel) substitui cada pixel pela média aritmética dos pixels em sua vizinhança.

#### 7.2.1 Máscara Média 3×3

```
1/9  1/9  1/9
1/9  1/9  1/9
1/9  1/9  1/9
```

Todos os pesos são `1/9` (ou seja, `1/N` onde N=9 é o número de elementos). A soma dos pesos é **1**, o que preserva o nível médio de brilho da imagem.

**Efeito:** Suavização (blur) — reduz ruído mas também desfoca bordas.

#### 7.2.2 Máscara Média 5×5

```
1/25  1/25  1/25  1/25  1/25
1/25  1/25  1/25  1/25  1/25
1/25  1/25  1/25  1/25  1/25
1/25  1/25  1/25  1/25  1/25
1/25  1/25  1/25  1/25  1/25
```

Todos os pesos são `1/25`. Janela maior = mais suavização, mas mais desfoque.

**Comparação:** A máscara 5×5 produz um blur mais forte que a 3×3 porque considera uma vizinhança maior, porém perde mais detalhes.

---

### 7.3 Máscara Laplaciana (Laplacian Filter)

O Laplaciano é um **filtro de detecção de bordas** baseado na segunda derivada.

#### 7.3.1 Máscara Laplaciana 4-vizinhos

```
 0   1   0
 1  -4   1
 0   1   0
```

Características:
- A soma dos pesos é **0** (filtro passa-alta)
- O valor central é negativo (-4)
- Os 4 vizinhos diretos (cima, baixo, esquerda, direita) têm peso 1
- Os 4 vizinhos diagonais têm peso 0

#### 7.3.2 Interpretação matemática

O Laplaciano discreto aproxima a **segunda derivada** da intensidade:
```
∇²f(x, y) ≈ f(x-1, y) + f(x+1, y) + f(x, y-1) + f(x, y+1) - 4·f(x, y)
```

- Em regiões **homogêneas** (tons constantes), o Laplaciano é próximo de 0
- Em **bordas** (mudanças abruptas de intensidade), o Laplaciano tem valores altos (positivos ou negativos)

#### 7.3.3 Por que a soma é zero?

Se todos os pixels em uma vizinhança têm o mesmo valor `V`:
```
resultado = V·0 + V·1 + V·0 + V·1 + V·(-4) + V·1 + V·0 + V·1 + V·0
         = V·(0 + 1 + 0 + 1 - 4 + 1 + 0 + 1 + 0)
         = V·0 = 0
```

Isso significa que regiões uniformes produzem 0, e apenas as transições (bordas) geram valores diferentes de zero.

#### 7.3.4 Clamping de valores negativos

O Laplaciano pode gerar valores negativos. Como a imagem é armazenada como `Uint8Array` (intervalo [0, 255]), valores negativos são truncados para 0 pelo `setPixel`. Isso é aceitável porque o que importa na detecção de bordas são as **magnitudes** das respostas, não os sinais.

---

### 7.4 Filtro da Mediana (Median Filter)

```typescript
function median(image: GrayscaleImage, size: number): GrayscaleImage
```

### 7.4.1 Definição matemática

Para cada pixel (x, y):
1. Colete todos os valores de pixel dentro de uma janela `size × size` centrada em (x, y)
2. Ordene os valores em ordem crescente
3. O valor de saída é o **elemento mediano** (o valor central da lista ordenada)

Para uma janela de tamanho `n = size × size`, o índice da mediana é `floor(n / 2)`.

### 7.4.2 Exemplo prático (janela 3×3)

Considere os valores na vizinhança:
```
100  100  100
100  255  100    ← 255 é ruído "salt"
100  100  100
```

Valores ordenados: `[100, 100, 100, 100, 100, 100, 100, 100, 255]`
Mediana: `100` (o 5º elemento)

O pixel central 255 (ruído) foi substituído por 100.

### 7.4.3 Propriedades do filtro mediana

- **Não linear**: Ao contrário da convolução, a mediana não é uma combinação linear dos vizinhos
- **Preserva bordas**: Diferente do filtro médio, a mediana não desborda bordas
- **Remove ruído impulsivo**: Eficaz contra ruído "salt and pepper" (pontos brancos e pretos isolados)
- **Custo computacional**: Mais caro que a convolução porque exige ordenação — O(k log k) por pixel, onde k = size²

### 7.4.4 Por que a mediana é melhor que a média para ruído?

O filtro média **espalha** o ruído pelos vizinhos (o pixel 255 contribui com 255/9 ≈ 28 para cada vizinho), enquanto a mediana o **elimina** completamente porque o ruído é um outlier que não afeta o valor central ordenado.

---

### 7.5 Máscara Customizada (Custom Mask)

O ConvolutionNode permite ao usuário definir uma máscara de tamanho e pesos arbitrários (3×3, 5×5 ou 7×7). O usuário insere os pesos em formato de texto e a função `convolve` é chamada com essa máscara.

**Caso especial — filtro de realce (sharpening):**
```
 0  -1   0
-1   5  -1
 0  -1   0
```
Este kernel é equivalente a `Identidade - Laplaciano`, ou seja, soma a imagem original com as bordas detectadas pelo Laplaciano, resultando em uma imagem com bordas realçadas.

---

## 8. Operações Morfológicas — Erosão e Dilatação

**Arquivo:** `src/core/morphology.ts`

### 8.1 Contexto — Morfologia Matemática

Morfologia matemática é uma teoria para análise e processamento de imagens baseada em **conjuntos, topologia e álgebra**. As operações morfológicas operam sobre a **forma** (morfologia) dos objetos na imagem.

Os dois operadores fundamentais são **erosão** e **dilatação**, que usam um **elemento estruturante** (structuring element) como sonda.

### 8.2 Elemento Estruturante (Structuring Element)

O elemento estruturante (SE) é uma pequena máscara binária que define a "sonda" ou "janela" usada pela operação morfológica. No nosso projeto, o SE é uma matriz `3×3` de zeros e uns:

#### 8.2.1 Cruz (Cross)
```
0  1  0
1  1  1
0  1  0
```
Apenas os 4-vizinhos diretos e o centro. É mais "fino" — afeta menos a forma.

#### 8.2.2 Quadrado (Square)
```
1  1  1
1  1  1
1  1  1
```
Todos os 8-vizinhos. É mais "agressivo" — altera mais a forma.

#### 8.2.3 Losango (Diamond)
```
0  1  0
1  1  1
0  1  0
```
No nosso código, Diamond é idêntico a Cross (ambos são a cruz 4-vizinhos). Na morfologia clássica, o losango verdadeiro teria formato de losango em máscaras maiores.

### 8.3 Erosão (Erosion)

```typescript
function erode(image: GrayscaleImage, se: number[][]): GrayscaleImage
```

### 8.3.1 Definição matemática

Para imagens em tons de cinza, a erosão de `f` pelo elemento estruturante `B` é definida como:

```
(f ⊖ B)(x, y) = min{ f(x + i - cx, y + j - cy) : B(i, j) = 1 }
```

Ou seja: para cada pixel (x, y) da saída, percorremos todas as posições (i, j) do elemento estruturante onde `B(i, j) = 1`, olhamos o pixel correspondente na entrada, e pegamos o **menor valor** entre eles.

### 8.3.2 Algoritmo passo a passo

Para cada pixel (x, y) da imagem de saída:

1. Inicialize `minVal = 255`
2. Para cada posição (i, j) do SE onde `se[j][i] === 1`:
   - Calcule coordenadas: `nx = x + i - cx`, `ny = y + j - cy` (onde `cx`, `cy` são o centro do SE)
   - Se (nx, ny) está dentro dos limites da imagem:
     - `minVal = min(minVal, entrada(nx, ny))`
   - Se está fora dos limites: não contribuímos (implicitamente, a borda é tratada como se o pixel fora estivesse ausente, não como zero)
3. `saída(x, y) = minVal`

### 8.3.3 Exemplo numérico

Imagem 3×3:
```
10  20  30
40  50  60
70  80  90
```

SE = Quadrado 3×3 (todos 1s). Centro em (1,1).

Para o pixel central (1,1):
- Todos os 9 pixels são incluídos
- minVal = min(10, 20, 30, 40, 50, 60, 70, 80, 90) = **10**

Para o pixel (0,0) — canto superior esquerdo:
- Pixels acessíveis: (0,0), (1,0), (0,1), (1,1)
  - (−1,−1) fora → ignorado
  - (0,−1) fora → ignorado
  - (−1,0) fora → ignorado
- minVal = min(10, 20, 40, 50) = **10**

### 8.3.4 Efeitos visuais da erosão

- **Encolhe** regiões claras (objetos brilhantes ficam menores)
- **Expande** regiões escuras (fundo escuro cresce)
- Remove detalhes pequenos e claros
- Separa objetos que estão quase conectados
- Em imagens binárias: elimina ruído "salt" (pontos brancos isolados)

---

### 8.4 Dilatação (Dilation)

```typescript
function dilate(image: GrayscaleImage, se: number[][]): GrayscaleImage
```

### 8.4.1 Definição matemática

Para imagens em tons de cinza, a dilatação de `f` pelo elemento estruturante `B` é definida como:

```
(f ⊕ B)(x, y) = max{ f(x + i - cx, y + j - cy) : B(i, j) = 1 }
```

Ou seja: para cada pixel (x, y) da saída, percorremos todas as posições (i, j) do elemento estruturante onde `B(i, j) = 1`, olhamos o pixel correspondente na entrada, e pegamos o **maior valor** entre eles.

### 8.4.2 Algoritmo passo a passo

Para cada pixel (x, y) da imagem de saída:

1. Inicialize `maxVal = 0`
2. Para cada posição (i, j) do SE onde `se[j][i] === 1`:
   - Calcule coordenadas: `nx = x + i - cx`, `ny = y + j - cy`
   - Se (nx, ny) está dentro dos limites da imagem:
     - `maxVal = max(maxVal, entrada(nx, ny))`
3. `saída(x, y) = maxVal`

### 8.4.3 Exemplo numérico

Mesma imagem 3×3:
```
10  20  30
40  50  60
70  80  90
```

SE = Quadrado 3×3.

Para o pixel central (1,1):
- maxVal = max(10, 20, 30, 40, 50, 60, 70, 80, 90) = **90**

Para o pixel (0,0):
- Pixels acessíveis: (0,0)=10, (1,0)=20, (0,1)=40, (1,1)=50
- maxVal = max(10, 20, 40, 50) = **50**

### 8.4.4 Efeitos visuais da dilatação

- **Expande** regiões claras (objetos brilhantes ficam maiores)
- **Encolhe** regiões escuras (fundo escuro diminui)
- Preenche pequenos buracos em objetos claros
- Conecta regiões claras próximas
- Em imagens binárias: elimina ruído "pepper" (pontos pretos isolados)

---

### 8.5 Dualidade Erosão-Dilatação

Erosão e dilatação são **operações duais**:

```
erosão(f) = complemento(dilatação(complemento(f)))
dilatação(f) = complemento(erosão(complemento(f)))
```

Ou seja:
1. Se você inverter a imagem, dilatar, e inverter de novo, obtém o mesmo resultado que uma erosão direta
2. Se você inverter, erodir, e inverter, obtém o mesmo resultado que uma dilatação direta

### 8.6 Erosão vs Dilatação — Tabela Comparativa

| Aspecto | Erosão | Dilatação |
|---|---|---|
| Operação | Mínimo na vizinhança | Máximo na vizinhança |
| Regiões claras | Encolhem | Expandem |
| Regiões escuras | Expandem | Encolhem |
| Ruído Salt (claro) | Remove | Não remove |
| Ruído Pepper (escuro) | Não remove | Remove |
| Bordas | Ficam mais finas | Ficam mais espessas |
| Buracos pequenos | Ficam maiores | São preenchidos |
| Operador matemático | f ⊖ B | f ⊕ B |

### 8.7 Operações derivadas (menções)

A partir de erosão e dilatação, podemos construir:
- **Abertura (Opening)**: erosão seguida de dilatação — `dilate(erode(f, B), B)` — remove pequenos objetos claros
- **Fechamento (Closing)**: dilatação seguida de erosão — `erode(dilate(f, B), B)` — preenche pequenos buracos
- **Gradiente morfológico**: `dilate(f, B) - erode(f, B)` — detecta bordas

No nosso PSE, o MorphologyNode permite encadear erosão e dilatação em série (conectando dois nós MorphologyNode), possibilitando implementar abertura e fechamento.

---

## 9. Histograma

**Arquivo:** `src/core/histogram.ts`

### 9.1 Definição

O histograma de uma imagem em tons de cinza é um gráfico que mostra a **frequência de ocorrência** de cada nível de intensidade (0 a 255).

### 9.2 Função

```typescript
function computeHistogram(image: GrayscaleImage): number[]
```

Retorna um array de 256 posições, onde `hist[k]` = número de pixels com intensidade `k`.

### 9.3 Algoritmo

```
1. Criar array hist[0..255] inicializado com zeros
2. Para cada pixel (x, y) da imagem:
   - intensidade = imagem.getPixel(x, y)
   - hist[intensidade]++
3. Retornar hist
```

Complexidade: O(W × H) onde W e H são as dimensões da imagem.

### 9.4 Visualização no HistogramNode

O componente `HistogramNode` renderiza o histograma em um canvas HTML5 com:
- **Escala logarítmica no eixo Y**: `barHeight = log10(count) / log10(maxCount) * plotHeight`
  - Necessária porque alguns níveis podem ter frequência muito maior que outros
  - Sem log, barras com poucos pixels ficariam invisíveis
- **Cor das barras**: Cada barra tem a cor correspondente ao nível de cinza que representa (cinza 0 = preto, cinza 255 = branco)
- **Linha média (μ)**: Uma linha vertical rosa marca a intensidade média da imagem:
  ```
  média = Σ(i × hist[i]) / Σ(hist[i])
  ```
  - Se a média está à esquerda, a imagem é predominantemente escura
  - Se está à direita, é predominantemente clara
  - Se está no centro (~128), a imagem está bem distribuída

### 9.5 Interpretação do histograma

| Padrão no histograma | Significado |
|---|---|
| Concentrado à esquerda (baixas intensidades) | Imagem escura |
| Concentrado à direita (altas intensidades) | Imagem clara |
| Dois picos (bimodal) | Imagem com dois grupos distintos (objeto e fundo) |
| Espalhado uniformemente | Bom contraste |
| Concentrado em um intervalo estreito | Baixo contraste |

---

## 10. Diferença entre Imagens

**Arquivo:** `src/core/imageDiff.ts`

### 10.1 Definição matemática

```
diff(a, b)(x, y) = | a(x, y) - b(x, y) |
```

O valor de cada pixel na saída é o **valor absoluto** da diferença entre os pixels correspondentes nas duas imagens de entrada.

### 10.2 Implementação

```typescript
function imageDiff(a: GrayscaleImage, b: GrayscaleImage): GrayscaleImage
```

- Requer que as duas imagens tenham as **mesmas dimensões** (mesma largura e mesma altura)
- Se as dimensões forem diferentes, lança um erro
- Usa `Math.abs()` para garantir que o resultado seja sempre não-negativo

### 10.3 Aplicações

| Caso de uso | Descrição |
|---|---|
| Avaliação de compressão | Comparar imagem original vs comprimida |
| Detecção de mudanças | Comparar duas fotos do mesmo cenário em momentos diferentes |
| Verificação de processamento | Comparar resultado esperado vs obtido |
| Testes | Validar que uma operação foi aplicada corretamente |

### 10.4 Observação sobre o DiffNode

O `DiffNode` é o único nó que requer **duas entradas de imagem** (A e B). A entrada A vem pela conexão padrão (handle `in`), e a entrada B é selecionada por dropdown a partir das imagens disponíveis no store global.

---

## 11. Sistema de Nós e Fluxo de Dados

### 11.1 Tipos de nós

O sistema possui 10 tipos de nós organizados em 4 categorias:

#### Interface
| Nó | Entrada(s) | Saída | Descrição |
|---|---|---|---|
| **PGM Load** | Arquivo PGM | Imagem | Lê um arquivo PGM e carrega no grafo |
| **Display** | Imagem | Imagem (pass-through) | Exibe a imagem em um canvas |
| **PGM Save** | Imagem | Imagem (pass-through) | Salva a imagem como P5 PGM |

#### Operações Pontuais
| Nó | Parâmetro | Descrição |
|---|---|---|
| **Brightness** | delta (-255 a 255) | Ajuste de brilho |
| **Threshold** | level (0 a 255) | Limiarização |
| **Complement** | nenhum | Inversão de cores |

#### Operações Locais
| Nó | Parâmetro | Descrição |
|---|---|---|
| **Convolution** | máscara (predefinida ou custom) | Aplica convolução ou mediana |
| **Morphology** | operação (erode/dilate), SE (Cross/Square/Diamond) | Operação morfológica |

#### Análise
| Nó | Entrada(s) | Saída | Descrição |
|---|---|---|---|
| **Histogram** | Imagem | Imagem (pass-through) | Exibe histograma com escala log |
| **Diff** | A e B (duas imagens) | Imagem | Diferença absoluta pixel a pixel |

### 11.2 Nós Pass-through

Display, Histogram e PGMSave são **pass-through**: quando recebem uma imagem, ela flui automaticamente para todos os nós downstream sem processamento. Isso permite encadear visualização e salvamento sem alterar o fluxo.

### 11.3 Nós de Processamento

Brightness, Threshold, Complement, Convolution e Morphology são **nós de processamento**: eles transformam a imagem de entrada e produzem uma nova imagem de saída. A execução é **reativa** — quando um parâmetro muda (ex.: o slider de brilho é ajustado), o nó recalcula automaticamente via `useEffect`.

### 11.4 Propagação de imagens

O fluxo de imagens funciona assim:

1. **PGM Load** carrega uma imagem e chama `onProcess(image)`
2. O `App.tsx` intercepta essa chamada via `propagateImage()`
3. `propagateImage` segue as edges (conexões) do grafo:
   - Para nós **pass-through**: a imagem flui automaticamente até o próximo nó
   - Para nós de **processamento**: a imagem é armazenada no `data.image` do nó
4. Quando um nó de processamento recebe `data.image`, seu `useEffect` dispara o cálculo e chama `onProcess(result)`
5. O resultado propaga recursivamente

### 11.5 Constraint: uma entrada por nó

Cada nó pode receber apenas **uma conexão de entrada** (exceto Diff, que tem entrada A pela edge e B por dropdown). Se o usuário tenta conectar uma segunda edge, o sistema bloqueia com toast de erro.

---

## 12. Gerenciamento de Estado (Zustand)

**Arquivo:** `src/store.ts`

### 12.1 Store global de imagens

```typescript
type ImageStore = {
  images: Record<string, GrayscaleImage | null>;
  setImage: (nodeId: string, image: GrayscaleImage | null) => void;
  clearAll: () => void;
};
```

- `images`: Mapa de ID de nó para imagem processada. Usado pelo DiffNode para acessar imagens de outros nós.
- `setImage`: Atualiza a imagem de um nó específico
- `clearAll`: Limpa todas as imagens (usado quando o canvas é limpo)

### 12.2 Estado por nó (React Flow)

Cada nó no React Flow armazena em seu `data`:
- `image`: A imagem atualmente disponível naquele nó (recebida de upstream ou processada)
- `params`: Parâmetros atuais (ex.: `delta` para Brightness, `mask` para Convolution)
- `onParamChange`: Callback para atualizar parâmetros
- `onProcess`: Callback para propagar o resultado processado

---

## 13. Testes

### 13.1 Estratégia de testes

O projeto segue uma abordagem **TDD (Test-Driven Development)** em três camadas:

| Camada | Ferramenta | Escopo |
|---|---|---|
| Core (unitários) | Bun Test | Funções puras em `src/core/` |
| Integração | Playwright | Fluxos E2E no navegador |
| UI | Manual | Verificação visual |

### 13.2 Testes unitários (Core)

Total: **70 testes** em 8 arquivos.

| Arquivo | Testes | Descrição |
|---|---|---|
| `Image.test.ts` | 9 | Construtor, getPixel, setPixel, clamping, clone, limites |
| `PGMReader.test.ts` | 9 | P2 com comentários, P5, erros de formato |
| `PGMWriter.test.ts` | (via roundtrip) | Escrita e releitura |
| `pointOps.test.ts` | 15 | Brilho (+/-, clamping), limiarização, complemento |
| `localOps.test.ts` | 13 | Convolução (identidade, média, Laplaciano, bordas), mediana |
| `morphology.test.ts` | 10 | Erosão (cross, square), dilatação (cross, square) |
| `histogram.test.ts` | 6 | Tamanho, distribuição, soma total |
| `imageDiff.test.ts` | 5 | Idênticas, complementares, erro de dimensão |

### 13.3 Exemplos de casos de teste

```typescript
// Brilho: soma positiva
const img = new GrayscaleImage(2, 2, new Uint8Array([10, 20, 30, 40]));
const result = brightness(img, 50);
expect(result.getPixel(0, 0)).toBe(60);  // 10 + 50

// Brilho: clamping para 255
const img = new GrayscaleImage(2, 1, new Uint8Array([200, 250]));
const result = brightness(img, 100);
expect(result.getPixel(0, 0)).toBe(255);  // 300 clamped
expect(result.getPixel(1, 0)).toBe(255);  // 350 clamped

// Erosão: pega o mínimo sob o SE
const img = new GrayscaleImage(3, 3, new Uint8Array([
  10, 20, 30, 40, 50, 60, 70, 80, 90
]));
const result = erode(img, SQUARE_3x3);
expect(result.getPixel(1, 1)).toBe(10);  // mínimo de todos os 9 vizinhos

// Dilatação: pega o máximo sob o SE
const result = dilate(img, SQUARE_3x3);
expect(result.getPixel(1, 1)).toBe(90);  // máximo de todos os 9 vizinhos
```

---

## 14. Imagens de Exemplo

**Arquivo:** `scripts/generate-samples.ts`

O projeto inclui 5 imagens PGM geradas por script:

| Imagem | Tamanho | Descrição | Formato |
|---|---|---|---|
| `gradient_256x256.pgm` | 256×256 | Gradiente horizontal (0 a 255 da esquerda para direita) | P5 |
| `checkerboard_128x128.pgm` | 128×128 | Xadrez 16×16 pixels por célula (240 e 16) | P5 |
| `circle_256x256.pgm` | 256×256 | Esfera sombreada com fundo escuro | P5 |
| `pattern_256x256.pgm` | 256×256 | Padrão de ondas senoidais | P5 |
| `ramps_256x256.pgm` | 256×256 | 8 bandas horizontais de cinza igualmente espaçadas | P5 |

### 14.1 Como são geradas

- **Gradiente**: `pixel(x, y) = round(x / (W-1) * 255)` — intensidade varia linearmente com a coordenada x
- **Xadrez**: `pixel(x, y) = (floor(x/16) + floor(y/16)) % 2 == 0 ? 240 : 16`
- **Círculo**: Calcula distância euclidiana do centro; se dentro do raio: `pixel = round((1 - dist/radius) * 200 + 55)`, senão: `pixel = 30`
- **Padrão**: `pixel(x, y) = clamp(round(diag * 100 + sin(x/8) * 0.3 * 155 + 0.5 * 155), 0, 255)` — combinação de gradiente diagonal com onda senoidal
- **Ramps**: 8 bandas horizontais com níveis `0, 36, 73, 109, 146, 182, 219, 255`

---

## 15. Apresentação — Perguntas e Respostas por Tópico

### 15.1 Sobre o Projeto Geral

**P: O que é um PSE (Problem-Solving Environment)?**
R: É um software que permite ao usuário resolver problemas de forma interativa e visual, sem necessidade de programação textual. No nosso caso, o PSE-Image permite compor pipelines de processamento de imagens conectando blocos visuais (nós) em um grafo direcionado.

**P: Por que vocês escolheram TypeScript/React?**
R: TypeScript oferece tipagem estática que reduz erros e facilita a manutenção. React com React Flow permite criar uma interface visual de nós drag-and-drop naturalmente. O Vite fornece um dev server rápido, e o Bun é um runtime moderno com test runner integrado.

**P: Vocês usaram alguma biblioteca de processamento de imagens?**
R: Não. Todos os algoritmos de processamento de imagens (convolução, limiarização, erosão, dilatação, mediana, histograma, etc.) foram implementados do zero em TypeScript puro. A única dependência externa é o React Flow para o editor visual.

---

### 15.2 Sobre a Classe GrayscaleImage

**P: Como os pixels são armazenados?**
R: Em uma `Uint8Array` unidimensional em row-major order. O pixel (x, y) está no índice `y * width + x`. Uint8Array garante que cada pixel ocupa 1 byte e está no intervalo [0, 255].

**P: O que acontece se eu tentar setar um pixel com valor 300?**
R: O método `setPixel` faz clamping automático: `Math.max(0, Math.min(255, value))`. O valor 300 será truncado para 255. Valores negativos serão truncados para 0.

**P: Por que a classe não usa uma matriz 2D?**
R: Uma `Uint8Array` unidimensional é mais eficiente em memória e mais rápida para iteração. A conversão de coordenadas 2D para 1D é simples (`y * width + x`).

---

### 15.3 Sobre PGM

**P: Qual a diferença entre P2 e P5?**
R: P2 armazena os pixels como texto ASCII (legível por humanos), enquanto P5 armazena como bytes binários (compacto). P5 é mais eficiente para imagens grandes; P2 é mais fácil de inspecionar manualmente.

**P: Como o parser trata comentários?**
R: Linhas que começam com `#` no cabeçalho PGM são ignoradas pelo parser. Isso é padrão do formato Netpbm.

**P: Por que só suportam maxval=255?**
R: Porque nosso sistema trabalha exclusivamente com imagens 8-bit (1 byte por pixel). Um maxval diferente exigiria conversão de escala.

---

### 15.4 Sobre Convolução

**P: O que é convolução?**
R: É uma operação matemática que combina duas funções para produzir uma terceira. No processamento de imagens, a convolução aplica uma máscara (kernel) a cada pixel, calculando uma soma ponderada dos vizinhos. Cada peso da máscara multiplicado pelo pixel correspondente é somado para gerar o pixel de saída.

**P: O que é zero-padding?**
R: É a estratégia de tratar pixels fora dos limites da imagem como se tivessem valor 0. Isso significa que nas bordas da imagem, a convolução vai tender a produzir valores mais escuros (pois multiplica por zero).

**P: Qual a diferença entre convolução e correlação?**
R: Na correlação, a máscara é aplicada diretamente. Na convolução, a máscara é espelhada (rotacionada 180 graus). Para máscaras simétricas (como as médias), o resultado é idêntico. No nosso projeto, implementamos a operação como correlação (que é o uso mais comum em processamento de imagens, mesmo sendo chamada de "convolução").

**P: Por que o Laplaciano detecta bordas?**
R: O Laplaciano aproxima a segunda derivada da intensidade. Em regiões uniformes, a segunda derivada é zero. Em bordas (transições abruptas), a segunda derivada tem valor alto. Por isso, regiões uniformes ficam escuras e bordas ficam claras na saída.

**P: Por que o filtro médio desfoca a imagem?**
R: Porque cada pixel é substituído pela média de seus vizinhos. Isso suaviza variações locais (incluindo ruído), mas também elimina detalhes finos como bordas.

**P: Por que a mediana preserva bordas melhor que a média?**
R: A média é influenciada por todos os valores, incluindo outliers de ruído. A mediana ignora outliers porque só depende do valor central da lista ordenada. Uma borda tem pixels com valores muito diferentes de cada lado, mas a mediana seleciona um desses valores típicos, preservando a transição.

---

### 15.5 Sobre Morfologia

**P: O que é um elemento estruturante?**
R: É uma pequena máscara binária que define a "forma da sonda" usada para examinar a imagem. Elementos estruturantes diferentes produzem resultados diferentes. O SE cruz é mais conservador; o SE quadrado é mais agressivo.

**P: Qual a diferença entre erosão e dilatação?**
R: A erosão pega o **mínimo** dos pixels sob o SE (encolhe regiões claras), enquanto a dilatação pega o **máximo** (expande regiões claras). São operações duais: erodir a imagem é o mesmo que dilatar seu complemento.

**P: Qual é o tratamento de borda na erosão e dilatação?**
R: Pixels fora dos limites da imagem são simplesmente ignorados (não se considera que valem 0 como na convolução). Na erosão, isso significa que bordas são menos afetadas que o interior. Na dilatação, é semelhante.

**P: O que acontece se eu erodir uma imagem com um SE 3×3 quadrado?**
R: Regiões claras encolhem 1 pixel em todas as direções. Pequenos detalhes claros (< 3 pixels) desaparecem completamente. É o equivalente a "raspar" a superfície dos objetos.

**P: Para que serve a dualidade erosão-dilatação?**
R: Ela permite implementar qualquer operação usando apenas uma delas e o complemento. Também é a base de operações compostas como abertura (erosão + dilatação) e fechamento (dilatação + erosão).

**P: Como implementar abertura e fechamento no PSE?**
R: Conecte dois nós MorphologyNode em série. Para abertura: primeiro Erode, depois Dilate (com o mesmo SE). Para fechamento: primeiro Dilate, depois Erode.

---

### 15.6 Sobre Histograma

**P: Por que usar escala logarítmica?**
R: Porque em imagens reais, alguns níveis de intensidade podem ter frequências muito maiores que outros. Sem log, as barras altas dominariam o gráfico e as baixas ficariam invisíveis. Com log, todas as barras são visíveis.

**P: O que significa a linha rosa (μ)?**
R: É a **intensidade média** da imagem, calculada como a média ponderada de todos os níveis de cinza. Indica se a imagem tende a ser escura (μ < 128) ou clara (μ > 128).

**P: Como o histograma ajuda a escolher um limiar?**
R: Se o histograma é bimodal (dois picos), o limiar ideal geralmente está no vale entre os dois picos. Isso separa objeto e fundo de forma ótima.

---

### 15.7 Sobre Diferença de Imagens

**P: Por que usar valor absoluto?**
R: Porque queremos medir a **magnitude** da diferença, não a direção. Se pixel A=100 e B=80, a diferença é |100−80| = 20. Sem o valor absoluto, poderíamos ter −20, que não faria sentido para intensidade luminosa.

**P: Por que as imagens precisam ter o mesmo tamanho?**
R: Porque a operação é pixel a pixel. Se as imagens tivessem tamanhos diferentes, não haveria correspondência entre pixels.

---

### 15.8 Sobre o Sistema de Nós

**P: Por que cada nó só pode ter uma entrada?**
R: Para simplificar o modelo de dados. Cada nó processa uma única imagem de entrada. A exceção é o DiffNode, que recebe a segunda imagem por dropdown, não por conexão. Isso evita ambiguidade sobre qual imagem está sendo processada.

**P: O que são nós pass-through?**
R: São nós que não transformam a imagem — apenas a repassam para o próximo nó na cadeia. Display, Histogram e PGMSave são pass-through: Display exibe a imagem, Histogram plota o gráfico, mas ambos encaminham a imagem original adiante sem modificação.

**P: Como funciona a propagação de imagens?**
R: Quando um nó produz uma imagem (seja por carregamento ou processamento), ela é armazenada no store e propagada para todos os nós downstream. Nós pass-through propagam automaticamente. Nós de processamento armazenam a imagem e, se seus parâmetros estiverem definidos, processam-na imediatamente.

---

### 15.9 Sobre o Fluxo de Execução

**P: Qual a ordem de execução dos nós?**
R: A execução é **orientada a dados** (data-driven). Quando uma imagem entra no sistema (via PGMLoadNode), ela flui automaticamente pelos nós pass-through. Nós de processamento recalculam seus resultados quando recebem uma nova imagem ou quando seus parâmetros mudam (via useEffect do React).

**P: É possível ter ciclos no grafo?**
R: O React Flow permite visualmente criar conexões que poderiam formar ciclos, mas a propagação usa um `Set<string> visited` para evitar loops infinitos. Se um nó já foi visitado na propagação atual, ele não é processado novamente.

---

### 15.10 Sobre Testes

**P: O que é TDD?**
R: Test-Driven Development — escrever os testes antes de implementar a funcionalidade. No nosso projeto, todos os testes da camada `core/` seguem esse princípio: definimos o comportamento esperado via testes e depois implementamos para que passem.

**P: Por que testar a erosão com uma imagem de um único pixel branco?**
R: Para verificar o caso extremo onde a região clara é muito menor que o elemento estruturante. Um único pixel branco em fundo preto deve desaparecer completamente após erosão, porque todos os vizinhos sob o SE são pretos (valor 0), e a erosão pega o mínimo.

**P: O que são testes de integração?**
R: Testes que verificam o sistema funcionando de ponta a ponta, simulando interações do usuário no navegador. Usamos Playwright para carregar a aplicação, clicar em botões, arrastar nós e verificar que as imagens são processadas corretamente.

---

*Documento gerado para apresentação acadêmica — PSE-Image, PUC Minas, Processamento e Análise de Imagens.*