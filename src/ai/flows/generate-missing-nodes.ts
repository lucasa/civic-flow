'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing a graph of nodes and suggesting potentially missing nodes or issues.
 *
 * - generateMissingNodes - A function that takes a graph representation as input and returns suggestions for missing nodes.
 * - GenerateMissingNodesInput - The input type for the generateMissingNodes function.
 * - GenerateMissingNodesOutput - The return type for the generateMissingNodes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define Zod schema for a single node
const NodeSchema = z.object({
  id: z.string(),
  type: z.string(),
  label: z.string(),
  properties: z.record(z.any()).optional(),
});

// Define Zod schema for a connection between nodes
const EdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  label: z.string(),
});

const GenerateMissingNodesInputSchema = z.object({
  nodes: z.array(NodeSchema).describe('An array of nodes representing the current state of the graph.'),
  edges: z.array(EdgeSchema).describe('An array of edges representing the connections between nodes in the graph.'),
});

export type GenerateMissingNodesInput = z.infer<typeof GenerateMissingNodesInputSchema>;

const MissingNodeSuggestionSchema = z.object({
  type: z.string().describe('The type of the suggested node (e.g., Problem, Root Cause, Solution).'),
  label: z.string().describe('A descriptive label for the suggested node.'),
  reason: z.string().describe('The reasoning behind why this node might be missing or relevant.'),
});

const GenerateMissingNodesOutputSchema = z.object({
  suggestions: z.array(MissingNodeSuggestionSchema).describe('An array of suggestions for potentially missing nodes or issues in the graph.'),
});

export type GenerateMissingNodesOutput = z.infer<typeof GenerateMissingNodesOutputSchema>;

export async function generateMissingNodes(input: GenerateMissingNodesInput): Promise<GenerateMissingNodesOutput> {
  return generateMissingNodesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMissingNodesPrompt',
  input: {schema: GenerateMissingNodesInputSchema},
  output: {schema: GenerateMissingNodesOutputSchema},
  prompt: `You are an AI assistant that analyzes a graph of interconnected nodes representing problems, root causes, solutions, and other related elements.

  Your task is to identify potentially missing nodes or issues that could improve the completeness and robustness of the analysis.

  Consider the relationships between existing nodes and suggest additional nodes that could provide further insights or address potential gaps in the graph.

  Here is the graph data:

  Nodes:
  {{#each nodes}}
  - id: {{id}}, type: {{type}}, label: {{label}}
  {{/each}}

  Edges:
  {{#each edges}}
  - source: {{source}}, target: {{target}}, label: {{label}}
  {{/each}}

  Based on this information, suggest at least three potentially missing nodes or issues, explaining your reasoning for each suggestion. Each suggestion should have a type, label and reason.
  Ensure the suggestions are distinct and not redundant. Focus on diverse node types such as problems, root causes, solutions, side effects, impediments, actors, and resources.
  `,config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const generateMissingNodesFlow = ai.defineFlow(
  {
    name: 'generateMissingNodesFlow',
    inputSchema: GenerateMissingNodesInputSchema,
    outputSchema: GenerateMissingNodesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
