# Estudo sobre Modos de Layout Alternativos no CivicFlow

## 1. Introdução

A eficácia de uma ferramenta de mapeamento de sistemas como o CivicFlow depende fundamentalmente da clareza e da organização visual de seus diagramas. Um bom layout pode revelar conexões e insights, enquanto um layout confuso pode obscurecer a análise e dificultar a colaboração.

Atualmente, o CivicFlow oferece as seguintes abordagens de layout:

1.  **Posicionamento Livre (Manual):** O usuário tem controle total sobre a posição de cada nó, oferecendo máxima flexibilidade.
2.  **Layout Hierárquico (Dagre):** Utiliza a biblioteca Dagre para organizar o grafo em uma estrutura hierárquica (Top-Down ou Left-to-Right), útil para visualizar fluxos e dependências.
3.  **Layout de Raias Semânticas:** Posiciona os nós em colunas predefinidas com base em seu tipo semântico, criando um fluxo de leitura lógico e padronizado.
4.  **Layout Radial:** Posiciona um nó central (geralmente o `Problema` principal) e organiza os demais em um círculo ao seu redor.

Este estudo visa explorar outros modos de layout que possam complementar os existentes, focando em melhorar a experiência de criação e, principalmente, a de leitura e interpretação dos mapas cívicos.

## 2. Análise do Layout de Raias Semânticas (Modo Fixo)

Ferramentas de análise causal, como o Ameliorate, frequentemente utilizam layouts fixos ou semi-fixos. No CivicFlow, isso se traduz em um layout onde os nós são automaticamente posicionados na coluna correspondente ao seu tipo:

| **Causa Raiz** | **Problema** | **Solução** | **Efeito Colateral** | **Impedimento** | **Ator** | **Recurso** |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| (Nós `rootCause`) | (Nós `problem`) | (Nós `solution`) | (Nós `sideEffect`) | (Nós `impediment`) | (Nós `actor`) | (Nós `resource`)|

-   **Fluxo Lógico:** A leitura do diagrama pode seguir um fluxo causal, por exemplo, das **Causas Raiz** à esquerda, que levam aos **Problemas** e às **Soluções**.
-   **Clareza Semântica:** A posição de um nó informa imediatamente sobre sua natureza, facilitando a leitura rápida.
-   **Conexões:** As arestas (conexões) são desenhadas entre os nós, cruzando as colunas, o que pode destacar visualmente a interação entre diferentes categorias de elementos.

### Vantagens do Modo de Raias

*   **Padronização e Previsibilidade:** Facilita a leitura para qualquer pessoa que entenda o método.
*   **Redução da Carga Cognitiva:** O usuário foca no conteúdo (`o quê`) em vez da forma (`onde`), agilizando o brainstorming.
*   **Consistência Visual:** Garante que os diagramas sigam um padrão coeso, ideal para relatórios.

### Desvantagens

*   **Rigidez:** Pode não acomodar bem sistemas muito complexos ou com muitas conexões "atípicas" (ex: uma Solução que cria um novo Problema), que podem gerar arestas longas e confusas.
*   **Espaço Visual:** Pode se tornar visualmente "caro" se muitos tipos de nós existirem, mas com poucos nós em cada um.

## 3. Análise de Layouts Dinâmicos

Além dos modos estruturados, layouts dinâmicos oferecem uma abordagem exploratória.

### a) Modo Circular / Radial (Implementado)

*   **Conceito:** Posiciona um nó central (geralmente o `Problema` principal) e organiza os demais nós em círculos concêntricos ao seu redor.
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

## 4. Conclusão e Recomendações Futuras

O sistema de layout do CivicFlow já oferece uma boa variedade de perspectivas (manual, hierárquica, semântica e radial). Para evoluir ainda mais a ferramenta, a recomendação é focar na exploração de layouts dinâmicos.

**Próximos Passos Recomendados:**

1.  **Implementar o Layout de Forças:** Como próxima opção automática, pois é extremamente poderoso para a fase de análise e exploração, ajudando a "descobrir" a estrutura do problema. Bibliotecas como `d3-force` podem ser integradas com o React Flow.
2.  **Explorar o Modo Híbrido:** Em uma fase mais madura, o modo de clusters semânticos com forças pode oferecer o melhor dos dois mundos: exploração dinâmica com clareza semântica.

Ao continuar a expandir os modos de layout, o CivicFlow capacita o usuário a transitar fluidamente entre as fases de criação, exploração, análise e apresentação, tornando-se uma ferramenta significativamente mais poderosa e versátil.
