import { z } from 'zod';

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