'use server';

/**
 * @fileOverview A Genkit flow for generating a complete CivicFlow project (nodes and edges) from a user's text prompt.
 * 
 * - generateProjectFromPrompt - A function that takes a text prompt and returns a full graph structure.
 * - GenerateProjectInput - The input type for the function.
 * - GenerateProjectOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const NodeSchema = z.object({
  id: z.string().describe("A unique identifier for the node (e.g., 'problem-1', 'solution-traffic')."),
  type: z.enum([
    'problem',
    'rootCause',
    'solution',
    'sideEffect',
    'impediment',
    'actor',
    'resource',
  ]).describe("The semantic type of the node."),
  data: z.object({
    label: z.string().describe("A concise, descriptive label for the node."),
    type: z.enum([
      'problem',
      'rootCause',
      'solution',
      'sideEffect',
      'impediment',
      'actor',
      'resource',
    ]),
    description: z.string().optional().describe("A more detailed description of the node."),
  }),
  position: z.object({
    x: z.number().describe("The initial x-coordinate for the node on the canvas."),
    y: z.number().describe("The initial y-coordinate for the node on the canvas."),
  }),
});

const EdgeSchema = z.object({
  id: z.string().describe("A unique identifier for the edge (e.g., 'e-cause-problem')."),
  source: z.string().describe("The ID of the source node for the connection."),
  target: z.string().describe("The ID of the target node for the connection."),
  label: z.string().describe('A label describing the relationship (e.g., "causa", "mitiga", "impede").'),
  type: z.string().default('custom'),
  animated: z.boolean().default(false),
});

export const GenerateProjectInputSchema = z.object({
  prompt: z.string().describe("The user's description of the civic problem or scenario."),
});
export type GenerateProjectInput = z.infer<typeof GenerateProjectInputSchema>;

export const GenerateProjectOutputSchema = z.object({
  nodes: z.array(NodeSchema).describe("An array of nodes that make up the graph."),
  edges: z.array(EdgeSchema).describe("An array of edges that connect the nodes."),
});
export type GenerateProjectOutput = z.infer<typeof GenerateProjectOutputSchema>;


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
