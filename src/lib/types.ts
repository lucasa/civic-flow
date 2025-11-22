import type { Node, Edge } from 'reactflow';
import { z } from 'zod';


// Zod schemas from AI flows for type inference
// From suggest-next-node.ts
const NodeSuggestionSchema = z.object({
  suggestedNode: z.object({
    type: z.enum([
      'problem',
      'rootCause',
      'solution',
      'sideEffect',
      'impediment',
      'actor',
      'resource',
    ]),
    label: z.string(),
    description: z.string(),
  }),
  connectionLabel: z.string(),
});
export type NodeSuggestion = z.infer<typeof NodeSuggestionSchema>;

// From suggest-existing-connection.ts
const ConnectionSuggestionSchema = z.object({
  targetNodeId: z.string(),
  connectionLabel: z.string(),
  reason: z.string(),
});
export type ConnectionSuggestion = z.infer<typeof ConnectionSuggestionSchema>;

// From generate-missing-nodes.ts
export const MissingNodeSuggestionSchema = z.object({
  type: z.enum([
    'problem',
    'rootCause',
    'solution',
    'sideEffect',
    'impediment',
    'actor',
    'resource',
  ]).describe('The type of the suggested node (e.g., Problem, Root Cause, Solution).'),
  label: z.string().describe('A descriptive label for the suggested node.'),
  reason: z.string().describe('The reasoning behind why this node might be missing or relevant.'),
});
export type MissingNodeSuggestion = z.infer<typeof MissingNodeSuggestionSchema>;


export type NodeType =
  | 'problem'
  | 'rootCause'
  | 'solution'
  | 'sideEffect'
  | 'impediment'
  | 'actor'
  | 'resource';

export type NodeData = {
  label: string;
  type: NodeType;
  description?: string;
  severity?: 'low' | 'medium' | 'high';
  cost?: number;
  status?: 'idea' | 'in-progress' | 'implemented';
  reason?: string; // For AI suggestions
  onAISuggestNode?: (node: CivicNode, handleType: 'source' | 'target') => void;
  onAIConnectExistingNode?: (node: CivicNode, handleType: 'source' | 'target') => void;
  onAnalyze?: () => void;
  onEditNode?: (node: CivicNode) => void;
};

export type EdgeData = {
    onEdgeDelete?: (id: string) => void;
}

export type CivicNode = Node<NodeData>;
export type CivicEdge = Edge<EdgeData>;


export type AppliedAISuggestion = {
    id: string;
    timestamp: string;
    type: 'node' | 'connection' | 'insight';
    action: 'create';
    reason: string;
    details: NodeSuggestion | ConnectionSuggestion | MissingNodeSuggestion | { [key: string]: any };
}
