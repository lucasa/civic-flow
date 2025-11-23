# CivicFlow

CivicFlow é uma ferramenta de código aberto para mapeamento visual e análise de problemas cívicos complexos. Ele permite que usuários, ativistas, jornalistas e gestores públicos colaborem na construção de diagramas de causa e efeito, identificando problemas, causas raiz, soluções e outros elementos interconectados.

## Objetivo

O principal objetivo do CivicFlow é fornecer uma plataforma intuitiva e poderosa para desvendar a complexidade de desafios sociais, como congestionamento urbano, saúde pública, segurança, entre outros. A ferramenta visa facilitar o pensamento sistêmico e a colaboração, utilizando a inteligência artificial para enriquecer a análise e sugerir novos caminhos de investigação.

## Funcionalidades Principais

- **Editor de Grafos Intuitivo:** Crie e visualize mapas de sistemas complexos com uma interface de arrastar e soltar baseada em [React Flow](https://reactflow.dev/).
- **Nós Semânticos:** Utilize diferentes tipos de nós para representar componentes de um sistema:
  - `Problema`: O desafio central.
  - `Causa Raiz`: Fatores que originam o problema.
  - `Solução`: Ações propostas para mitigar causas ou problemas.
  - `Efeito Colateral`: Consequências inesperadas de uma solução.
  - `Impedimento`: Obstáculos que dificultam a implementação de uma solução.
  - `Ator`: Pessoas ou grupos envolvidos.
  - `Recurso`: Recursos necessários para uma solução.
- **Painel de Detalhes:** Edite informações de cada nó, como tipo, descrição, gravidade e custo, em um painel lateral.
- **Layouts Automáticos:** Organize o grafo de diferentes maneiras para obter novas perspectivas:
  - **Hierárquico:** (Padrão) Topo-Base ou Esquerda-Direita, ideal para ver fluxos de causalidade.
  - **Radial:** Posiciona um nó central e organiza os demais ao redor, útil para focar em um problema principal.
  - **Raias Semânticas:** Agrupa os nós em colunas por tipo, criando um fluxo de leitura lógico.
- **Assistente de IA:**
  - **Geração de Projeto com IA:** Descreva um problema e a IA gera um mapa causal completo como ponto de partida.
  - **Sugestão de Novos Nós:** A IA sugere novos nós (causas, soluções, etc.) para expandir a análise a partir de um ponto selecionado.
  - **Sugestão de Conexões:** Sugere conexões lógicas com nós já existentes no grafo.
  - **Análise de Insights:** Analisa o grafo como um todo e identifica possíveis lacunas ou nós importantes que podem estar faltando.
  - **Histórico de Ações da IA:** Mantém um registro de todas as sugestões da IA que foram aplicadas.
- **Gestão de Projeto:**
  - **Salvar/Importar:** Salve o progresso em um arquivo `.civicflow` (formato JSON) ou diretamente no navegador e importe-o posteriormente.
  - **Desfazer/Refazer:** Navegue pelo histórico de alterações do seu diagrama.
- **Internacionalização (i18n):** Suporte para múltiplos idiomas (Português e Inglês).
- **Tema Escuro/Claro:** Alterne entre os modos de visualização.

## Tecnologias Utilizadas

- **Frontend:**
  - [Next.js](https://nextjs.org/) (com App Router)
  - [React](https://react.dev/)
  - [TypeScript](https://www.typescriptlang.org/)
  - [React Flow](https://reactflow.dev/) para a renderização e interatividade do grafo.
- **Inteligência Artificial:**
  - [Google Genkit](https://firebase.google.com/docs/genkit): Orquestração dos fluxos de IA.
  - [Google Gemini](https://deepmind.google/technologies/gemini/): Modelo de linguagem utilizado para as sugestões e análises.
- **UI e Estilização:**
  - [Tailwind CSS](https://tailwindcss.com/): Utilitários para estilização rápida.
  - [shadcn/ui](https://ui.shadcn.com/): Coleção de componentes de UI reusáveis.
  - [Lucide React](https://lucide.dev/): Biblioteca de ícones.
- **Análise de Grafo (Layout):**
  - [Dagre](https://github.com/dagrejs/dagre): Biblioteca para layout hierárquico de grafos.

## Como Começar

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Execute o ambiente de desenvolvimento:**
   ```bash
   npm run dev
   ```

3. **Abra o navegador:**
   Acesse [http://localhost:9002](http://localhost:9002) para ver a aplicação em funcionamento.
