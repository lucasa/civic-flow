# Estudo sobre Modos de Layout Alternativos no CivicFlow

## 1. Introdução

A eficácia de uma ferramenta de mapeamento de sistemas como o CivicFlow depende fundamentalmente da clareza e da organização visual de seus diagramas. Um bom layout pode revelar conexões e insights, enquanto um layout confuso pode obscurecer a análise e dificultar a colaboração.

Atualmente, o CivicFlow oferece duas abordagens principais:

1.  **Posicionamento Livre (Manual):** O usuário tem controle total sobre a posição de cada nó, oferecendo máxima flexibilidade.
2.  **Layout Automático (Hierárquico):** Utiliza a biblioteca Dagre para organizar o grafo em uma estrutura hierárquica (Top-Down ou Left-to-Right), útil para visualizar fluxos e dependências.

Este estudo visa explorar modos de layout alternativos que possam complementar os existentes, focando em melhorar a experiência de criação e, principalmente, a de leitura e interpretação dos mapas cívicos.

## 2. Análise de Layouts Estruturados (Modo Fixo)

Ferramentas de análise causal, como o Ameliorate, frequentemente utilizam layouts fixos ou semi-fixos. Essa abordagem posiciona os nós em "raias" ou colunas predefinidas com base em seu tipo semântico, criando um fluxo de leitura lógico e padronizado.

### Como Funciona?

O layout do Ameliorate organiza o mapa causal em uma estrutura de colunas verticais, onde cada coluna é dedicada a um tipo específico de nó. A disposição segue uma narrativa que flui da esquerda para a direita, partindo das causas fundamentais até as consequências das ações.

No CivicFlow, isso se traduziria em um layout onde os nós são automaticamente posicionados na coluna correspondente ao seu tipo:

| **Causa Raiz** | **Problema** | **Solução** | **Efeito Colateral** | **Impedimento** |
| :--- | :--- | :--- | :--- | :--- |
| (Nós `rootCause`) | (Nós `problem`) | (Nós `solution`) | (Nós `sideEffect`) | (Nós `impediment`) |

-   **Fluxo Lógico:** A leitura do diagrama começa nas **Causas Raiz** à esquerda, que levam aos **Problemas** no centro. Em resposta, as **Soluções** são propostas. As consequências dessas soluções se desdobram à direita, como **Efeitos Colaterais** (positivos ou negativos) e **Impedimentos** que dificultam sua implementação.
-   **Nós Auxiliares:** Nós como `Ator` e `Recurso` não se encaixam diretamente no fluxo causal principal. Eles poderiam ser posicionados em raias horizontais (acima ou abaixo do fluxo) ou posicionados dinamicamente próximos aos nós com os quais se conectam (por exemplo, um `Ator` ao lado da `Solução` pela qual é responsável).
-   **Conexões:** As arestas (conexões) seriam desenhadas entre os nós, cruzando as colunas. Arestas que seguem o fluxo lógico (ex: Causa -> Problema) seriam mais curtas e diretas, enquanto conexões "atípicas" (ex: uma Solução que cria um novo Problema) poderiam gerar linhas mais longas, mas que visualmente destacam um feedback loop ou uma consequência não trivial.

### Vantagens do Modo Fixo

*   **Padronização e Previsibilidade:** Facilita a leitura para qualquer pessoa que entenda o método, pois a posição de um nó já informa sobre sua natureza.
*   **Redução da Carga Cognitiva:** O usuário foca no conteúdo (`o quê`) em vez da forma (`onde`), agilizando o processo de brainstorming e adição de nós.
*   **Consistência Visual:** Garante que todos os diagramas gerados sigam um padrão coeso, ideal para relatórios e apresentações.
*   **Facilita a Análise Comparativa:** Comparar diferentes mapas sobre o mesmo problema se torna mais fácil quando a estrutura é a mesma.

### Desvantagens

*   **Rigidez:** Pode não acomodar bem sistemas muito complexos ou com causalidades não-lineares (ex: loops de feedback).
*   **Espaço Visual:** Pode se tornar visualmente "caro", com muitas colunas e espaçamentos, especialmente se poucos nós de um determinado tipo existirem.
*   **Limitação de Conexões:** Conexões "atípicas" (ex: uma `Solução` que causa um novo `Problema`) podem gerar arestas longas e confusas que cruzam o diagrama.

## 3. Propostas de Modos de Layout Alternativos

Além do modo livre e do hierárquico, podemos introduzir modos que combinem automação com intenção semântica.

### a) Modo Circular / Radial

*   **Conceito:** Posiciona um nó central (geralmente o `Problema` principal) e organiza os demais nós em círculos concêntricos ao seu redor.
*   **Organização:**
    *   **Círculo 1 (Interno):** `Causas Raiz` e `Atores` diretamente ligados ao problema.
    *   **Círculo 2 (Externo):** `Soluções` que mitigam as causas, `Impedimentos` e `Recursos`.
    *   **Círculo 3 (Mais Externo):** `Efeitos Colaterais` resultantes das soluções.
*   **Vantagens:** Excelente para visualizar a centralidade de um problema e como os outros elementos "orbitam" em torno dele. Ajuda a focar a discussão no tema principal.
*   **Desvantagens:** Pode se tornar confuso com muitos nós ou múltiplos problemas centrais. A legibilidade das conexões entre nós periféricos pode ser baixa.

### b) Modo de "Forças" (Force-Directed Layout)

*   **Conceito:** Simula um sistema físico onde os nós se repelem e as arestas agem como molas que os atraem. O layout se estabiliza em um estado de energia mínima.
*   **Organização:** O algoritmo posiciona os nós automaticamente. Grupos de nós densamente conectados (clusters) emergem naturalmente.
*   **Vantagens:**
    *   **Detecção de Clusters:** É a melhor abordagem para identificar visualmente subsistemas ou grupos de preocupações relacionadas sem conhecimento prévio.
    *   **Flexibilidade:** Adapta-se a qualquer estrutura de grafo, incluindo loops de feedback complexos.
    *   **Interatividade:** O usuário pode mover um nó e ver o resto do grafo se reajustar dinamicamente.
*   **Desvantagens:**
    *   **Não Determinístico:** O mesmo grafo pode ter aparências ligeiramente diferentes a cada renderização.
    *   **Perda de Hierarquia:** A noção de "causa" e "efeito" pode se perder, já que não há uma direção implícita (topo-base).

### c) Modo Híbrido: "Clusters Semânticos + Forças"

*   **Conceito:** Uma evolução do layout de forças. Nós do mesmo tipo (`Solução`, `Causa Raiz`, etc.) recebem uma "força de atração" extra entre si, fazendo com que se agrupem.
*   **Organização:** O grafo se organiza dinamicamente, mas nós da mesma cor/tipo tendem a ficar próximos, formando "bairros" semânticos.
*   **Vantagens:** Combina a capacidade do layout de forças de revelar a estrutura orgânica do grafo com a clareza de agrupar elementos semanticamente. O usuário pode rapidamente identificar "a área das soluções" ou "o cluster de impedimentos".
*   **Desvantagens:** Requer uma implementação mais complexa e um ajuste fino das forças de atração/repulsão para obter um resultado visualmente agradável.

## 4. Conclusão e Recomendações

O sistema de layout ideal para o CivicFlow não é uma única solução, mas sim um conjunto de ferramentas que o usuário pode alternar para obter diferentes perspectivas sobre o problema.

**Recomendações de implementação (curto a longo prazo):**

1.  **Aprimorar o Layout Livre:** Manter como padrão, pois é essencial para o ajuste fino e a criação inicial.
2.  **Implementar o Layout de Forças:** Como segunda opção automática, pois é extremamente poderoso para a fase de análise e exploração, ajudando a "descobrir" a estrutura do problema. Bibliotecas como `d3-force` podem ser integradas com o React Flow.
3.  **Desenvolver um Layout Fixo (Raias Semânticas):** Implementá-lo como um "Modo de Apresentação". Seria ideal para quando o usuário termina a fase de brainstorming e deseja gerar uma visualização limpa e padronizada para compartilhar.
4.  **Explorar o Modo Híbrido:** Em uma fase mais madura do projeto, o modo de clusters semânticos com forças pode oferecer o melhor dos dois mundos: exploração dinâmica com clareza semântica.

Ao oferecer múltiplos modos de layout, o CivicFlow capacita o usuário a transitar fluidamente entre as fases de criação, exploração, análise e apresentação, tornando-se uma ferramenta significativamente mais poderosa e versátil.
