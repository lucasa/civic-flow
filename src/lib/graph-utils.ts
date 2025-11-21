import dagre from 'dagre';
import type { CivicNode } from '@/lib/types';
import { type Edge, Position } from 'reactflow';

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

const DEFAULT_WIDTH = 250;
const DEFAULT_HEIGHT = 150;

export const getLayoutedElements = (nodes: CivicNode[], edges: Edge[], options: { direction: 'TB' | 'LR' }) => {
  const { direction } = options;
  const isHorizontal = direction === 'LR';
  
  // Reset graph before layout
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: direction, nodesep: 100, ranksep: 70 });
  g.setDefaultEdgeLabel(() => ({}));

  nodes.forEach((node) => {
    // Use default dimensions for layout calculation
    g.setNode(node.id, { width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = g.node(node.id);
    if (nodeWithPosition) {
        node.targetPosition = isHorizontal ? Position.Left : Position.Top;
        node.sourcePosition = isHorizontal ? Position.Right : Position.Bottom;
        
        node.position = {
            x: nodeWithPosition.x - DEFAULT_WIDTH / 2,
            y: nodeWithPosition.y - DEFAULT_HEIGHT / 2,
        };
    }
    return node;
  });

  return { nodes: layoutedNodes, edges };
};
