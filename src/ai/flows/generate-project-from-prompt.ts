'use server';

/**
 * @fileOverview A Genkit flow for generating a complete CivicFlow project (nodes and edges) from a user's text prompt.
 * 
 * - generateProjectFromPrompt - A function that takes a text prompt and returns a full graph structure.
 */

import { ai } from '@/ai/genkit';
import { GenerateProjectInputSchema, GenerateProjectOutputSchema, type GenerateProjectInput, type GenerateProjectOutput } from '@/lib/project-generation';


export async function generateProjectFromPrompt(input: GenerateProjectInput): Promise<GenerateProjectOutput> {
  return generateProjectFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProjectFromPrompt',
  input: { schema: GenerateProjectInputSchema },
  output: { schema: GenerateProjectOutputSchema },
  prompt: `You are an expert in systems thinking and civic problem analysis. Your task is to generate a complete causal map based on a user's prompt.

The user prompt is:
"{{{prompt}}}"

Based on this prompt, create a comprehensive graph with interconnected nodes and edges.

The graph should include:
- A central 'problem' node.
- Several 'rootCause' nodes that lead to the problem.
- Several 'solution' nodes that address the root causes or the main problem.
- Relevant 'actor' nodes (people/organizations involved), 'resource' nodes (things needed for solutions), 'impediment' nodes (obstacles to solutions), and 'sideEffect' nodes (unintended consequences of solutions).
- Generate between 8 and 12 nodes in total.
- Create logical connections (edges) between these nodes with descriptive labels.

Very important: Node IDs must be unique and descriptive strings (e.g., "problem-traffic", "solution-bus-lanes"). Edge IDs must also be unique (e.g., "e-cause-1"). Ensure all 'source' and 'target' fields in the edges correspond to valid node IDs you've created. Distribute the nodes across a 1000x800 canvas by setting their position properties.
`,
});

const generateProjectFlow = ai.defineFlow(
  {
    name: 'generateProjectFlow',
    inputSchema: GenerateProjectInputSchema,
    outputSchema: GenerateProjectOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
