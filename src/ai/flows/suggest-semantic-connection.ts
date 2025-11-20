'use server';

/**
 * @fileOverview An AI agent that suggests semantic connections between nodes in a graph.
 *
 * - suggestSemanticConnection - A function that suggests semantic connections between nodes.
 * - SuggestSemanticConnectionInput - The input type for the suggestSemanticConnection function.
 * - SuggestSemanticConnectionOutput - The return type for the suggestSemanticConnection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestSemanticConnectionInputSchema = z.object({
  sourceNodeDescription: z.string().describe('The description of the source node.'),
  targetNodeDescription: z.string().describe('The description of the target node.'),
});
export type SuggestSemanticConnectionInput = z.infer<
  typeof SuggestSemanticConnectionInputSchema
>;

const SuggestSemanticConnectionOutputSchema = z.object({
  suggestedConnection: z
    .string()
    .describe(
      'The suggested semantic connection between the source and target nodes, such as "causes", "mitigates", or "blocks".'
    ),
  confidence: z.number().describe('The confidence level of the suggested connection (0-1).'),
});
export type SuggestSemanticConnectionOutput = z.infer<
  typeof SuggestSemanticConnectionOutputSchema
>;

export async function suggestSemanticConnection(
  input: SuggestSemanticConnectionInput
): Promise<SuggestSemanticConnectionOutput> {
  return suggestSemanticConnectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestSemanticConnectionPrompt',
  input: {schema: SuggestSemanticConnectionInputSchema},
  output: {schema: SuggestSemanticConnectionOutputSchema},
  prompt: `Given the descriptions of two nodes in a graph, suggest the most appropriate semantic connection between them.

Source Node Description: {{{sourceNodeDescription}}}
Target Node Description: {{{targetNodeDescription}}}

Consider relationships like "causes", "mitigates", "is a side effect of", "blocks", "requires", "enhances", and "is a risk factor for".

Provide the suggested connection and a confidence level (0-1) for your suggestion.
`,
});

const suggestSemanticConnectionFlow = ai.defineFlow(
  {
    name: 'suggestSemanticConnectionFlow',
    inputSchema: SuggestSemanticConnectionInputSchema,
    outputSchema: SuggestSemanticConnectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
