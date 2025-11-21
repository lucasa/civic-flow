import type { Node, Edge } from 'reactflow';
import type { z } from 'zod';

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


export type NodeType =
  | 'problem'
  | 'rootCause'
  | 'solution'
  | 'sideEffect'
  | 'impediment'
  | 'actor'
  | 'resource'
  | 'suggestion';

export type NodeData = {
  label: string;
  type: NodeType;
  description?: string;
  severity?: 'low' | 'medium' | 'high';
  cost?: number;
  status?: 'idea' | 'in-progress' | 'implemented';
  reason?: string; // For AI suggestions
  onAISuggestNode?: (node: CivicNode, handleType: 'source' | 'target') => void; // Callback for AI suggestion
  onAIConnectExistingNode?: (node: CivicNode, handleType: 'source' | 'target') => void;
};

export type EdgeData = {
    onEdgeDelete?: (id: string) => void;
}

export type CivicNode = Node<NodeData>;
export type CivicEdge = Edge<EdgeData>;
