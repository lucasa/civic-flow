import dagre from 'dagre';
import type { CivicNode } from '@/lib/types';
import { type Edge, Position } from 'reactflow';

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

// Increase spacing between nodes
dagreGraph.setGraph({
  nodesep: 100,
  ranksep: 70,
});


export const getLayoutedElements = (nodes: CivicNode[], edges: Edge[], direction = 'TB') => {
  const isHorizontal = direction === 'LR';
  dagreGraph.setGraph({ rankdir: direction });

  nodes.forEach((node) => {
    const nodeElement = document.getElementById(`react-flow__node-${node.id}`);
    const nodeWidth = node.width || nodeElement?.offsetWidth || 200;
    const nodeHeight = node.height || nodeElement?.offsetHeight || 80;
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    node.targetPosition = isHorizontal ? Position.Left : Position.Top;
    node.sourcePosition = isHorizontal ? Position.Right : Position.Bottom;
    
    const nodeWidth = node.width || 200;
    const nodeHeight = node.height || 80;

    // We are shifting the dagre node position (anchor=center center) to the top left
    // so it matches the React Flow node anchor point (top left).
    node.position = {
      x: nodeWithPosition.x - nodeWidth / 2,
      y: nodeWithPosition.y - nodeHeight / 2,
    };

    return node;
  });

  return { nodes: layoutedNodes, edges };
};
