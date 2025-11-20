import dagre from 'dagre';
import type { CivicNode } from '@/lib/types';
import { type Edge, Position } from 'reactflow';

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

export const getLayoutedElements = (nodes: CivicNode[], edges: Edge[], options: { direction: 'TB' | 'LR' }) => {
  const { direction } = options;
  const isHorizontal = direction === 'LR';
  
  // Reset graph before layout
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: direction, nodesep: 100, ranksep: 70 });
  g.setDefaultEdgeLabel(() => ({}));

  nodes.forEach((node) => {
    // Force rerender to get actual dimensions
    const nodeElement = document.getElementById(`react-flow__node-${node.id}`);
    const nodeWidth = nodeElement?.offsetWidth || node.width || 200;
    const nodeHeight = nodeElement?.offsetHeight || node.height || 100;
    g.setNode(node.id, { width: nodeWidth, height: nodeHeight });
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
        
        const nodeWidth = node.width || 200;
        const nodeHeight = node.height || 80;

        node.position = {
            x: nodeWithPosition.x - nodeWidth / 2,
            y: nodeWithPosition.y - nodeHeight / 2,
        };
    }
    return node;
  });

  return { nodes: layoutedNodes, edges };
};
