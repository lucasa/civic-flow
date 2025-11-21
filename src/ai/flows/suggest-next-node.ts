'use server';

/**
 * @fileOverview An AI agent that suggests the next logical node to connect to a source node in a graph.
 *
 * - suggestNextNode - A function that suggests a new node and the connection to it.
 * - SuggestNextNodeInput - The input type for the suggestNextNode function.
 * - SuggestNextNodeOutput - The return type for the suggestNextNode function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Based on NodeType in src/lib/types.ts
const NodeTypeEnum = z.enum([
  'problem',
  'rootCause',
  'solution',
  'sideEffect',
  'impediment',
  'actor',
  'resource',
]);

const SuggestNextNodeInputSchema = z.object({
  sourceNode: z.object({
    id: z.string(),
    type: z.string(),
    label: z.string(),
    description: z.string().optional(),
  }).describe("The source node from which to suggest the next connection."),
  existingNodeIds: z.array(z.string()).describe("An array of IDs of existing nodes in the graph to avoid duplication."),
});
export type SuggestNextNodeInput = z.infer<typeof SuggestNextNodeInputSchema>;

const NodeSuggestionSchema = z.object({
  suggestedNode: z.object({
    type: NodeTypeEnum.describe("The type of the suggested node."),
    label: z.string().describe("A descriptive label for the suggested node."),
    description: z.string().describe("A detailed description for the new suggested node."),
  }),
  connectionLabel: z.string().describe('The label for the edge connecting the source node and the new node (e.g., "causes", "mitigates").'),
});

const SuggestNextNodeOutputSchema = z.object({
  suggestions: z.array(NodeSuggestionSchema).describe("An array of suggested new nodes and their connections."),
});


export type SuggestNextNodeOutput = z.infer<typeof SuggestNextNodeOutputSchema>;

export async function suggestNextNode(
  input: SuggestNextNodeInput
): Promise<SuggestNextNodeOutput> {
  return suggestNextNodeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestNextNodePrompt',
  input: { schema: SuggestNextNodeInputSchema },
  output: { schema: SuggestNextNodeOutputSchema },
  prompt: `You are an expert in systems thinking and causal analysis.
Given a source node in a causal graph, your task is to suggest up to 3 logical next nodes to connect to it.

The source node is:
- Type: {{sourceNode.type}}
- Label: "{{sourceNode.label}}"
- Description: "{{sourceNode.description}}"

Based on this source node, suggest relevant new nodes. Each new node should not be a duplicate of any existing nodes.
For each suggestion, also provide the label for the connection (the edge) between the source node and your suggested new node. Use relationships like "causes", "is caused by", "mitigates", "is mitigated by", "blocks", "requires", "enhances", "leads to".

Do not suggest a node with a label that is too similar to the existing node IDs provided: {{#each existingNodeIds}} {{this}}, {{/each}}.

Think about what would be the most insightful next steps in analyzing the system starting from the given source node.
Provide a concise label and a clear description for each new node.`,
});

const suggestNextNodeFlow = ai.defineFlow(
  {
    name: 'suggestNextNodeFlow',
    inputSchema: SuggestNextNodeInputSchema,
    outputSchema: SuggestNextNodeOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
