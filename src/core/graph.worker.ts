import { analyzeGraph, type GraphEdge, type GraphNode, type GraphReport } from "./graph.ts";

interface WorkerScope {
  onmessage: ((event: MessageEvent<{ nodes: GraphNode[]; edges: GraphEdge[] }>) => void) | null;
  postMessage: (data: GraphReport) => void;
}

const scope = self as unknown as WorkerScope;

scope.onmessage = (event) => {
  scope.postMessage(analyzeGraph(event.data.nodes, event.data.edges));
};
