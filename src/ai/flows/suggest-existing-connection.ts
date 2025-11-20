'use server';

/**
 * @fileOverview An AI agent that suggests a connection between a source node and an existing node in a graph.
 *
 * - suggestExistingConnection - A function that suggests a connection to an existing node.
 * - SuggestExistingConnectionInput - The input type for the suggestExistingConnection function.
 * - SuggestExistingConnectionOutput - The return type for the suggestExistingConnection function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const NodeInfoSchema = z.object({
  id: z.string(),
  type: z.string(),
  label: z.string(),
  description: z.string().optional(),
});

const SuggestExistingConnectionInputSchema = z.object({
  sourceNode: NodeInfoSchema.describe("The source node from which to suggest a connection."),
  potentialTargetNodes: z.array(NodeInfoSchema).describe("An array of existing nodes in the graph that could be potential targets for the connection."),
});
export type SuggestExistingConnectionInput = z.infer<typeof SuggestExistingConnectionInputSchema>;

const SuggestExistingConnectionOutputSchema = z.object({
  targetNodeId: z.string().describe("The ID of the suggested target node from the potential targets."),
  connectionLabel: z.string().describe('The label for the edge connecting the source and target nodes (e.g., "causes", "mitigates").'),
  reason: z.string().describe("The reasoning behind why this connection is suggested."),
});
export type SuggestExistingConnectionOutput = z.infer<typeof SuggestExistingConnectionOutputSchema>;

export async function suggestExistingConnection(
  input: SuggestExistingConnectionInput
): Promise<SuggestExistingConnectionOutput> {
  return suggestExistingConnectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestExistingConnectionPrompt',
  input: { schema: SuggestExistingConnectionInputSchema },
  output: { schema: SuggestExistingConnectionOutputSchema },
  prompt: `You are an expert in systems thinking and causal analysis.
Given a source node and a list of potential target nodes in a causal graph, your task is to identify the most logical existing node to connect to the source node.

The source node is:
- ID: {{sourceNode.id}}
- Type: {{sourceNode.type}}
- Label: "{{sourceNode.label}}"
- Description: "{{sourceNode.description}}"

Here are the potential target nodes:
{{#each potentialTargetNodes}}
- ID: {{id}}
- Type: {{type}}
- Label: "{{label}}"
- Description: "{{description}}"
{{/each}}

Analyze the relationships and suggest a connection to one of the target nodes. Provide the ID of the chosen target node, a suitable label for the connection (e.g., "causes", "is caused by", "mitigates", "is mitigated by"), and a brief reason for your suggestion.
If no logical connection can be made to any of the potential targets, you can return an empty response, but prefer making a suggestion.
`,
});

const suggestExistingConnectionFlow = ai.defineFlow(
  {
    name: 'suggestExistingConnectionFlow',
    inputSchema: SuggestExistingConnectionInputSchema,
    outputSchema: SuggestExistingConnectionOutputSchema,
  },
  async (input) => {
    if (input.potentialTargetNodes.length === 0) {
      throw new Error("No potential target nodes provided to suggest a connection.");
    }
    const { output } = await prompt(input);
    return output!;
  }
);
