import React, { useEffect, useState } from "react";
import * as d3 from "d3";

// Define the node structure
interface Node {
  id: number;
  parent: number;
  x: number;
  y: number;
}

// Initial Nodes
const initialNodes: Node[] = [
  { id: 0, parent: 0, x: 100, y: 100 },
  { id: 1, parent: 1, x: 200, y: 100 },
  { id: 2, parent: 2, x: 300, y: 100 },
  { id: 3, parent: 3, x: 400, y: 100 },
  { id: 4, parent: 4, x: 500, y: 100 },
];

const DisjointSetVisualizer: React.FC = () => {
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const svgRef = React.useRef<SVGSVGElement>(null);

  useEffect(() => {
    drawGraph();
  }, [nodes]);

  const find = (i: number): number => {
    if (nodes[i].parent !== i) {
      nodes[i].parent = find(nodes[i].parent); // Path Compression
      setNodes([...nodes]); // Update State
    }
    return nodes[i].parent;
  };

  const union = (u: number, v: number) => {
    const rootU = find(u);
    const rootV = find(v);

    if (rootU !== rootV) {
      nodes[rootV].parent = rootU; // Merge sets
      setNodes([...nodes]); // Update State
    }
  };

  const drawGraph = () => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous rendering

    // Draw edges (parent-child relationships)
    svg
      .selectAll("line")
      .data(nodes.filter((n) => n.id !== n.parent)) // Exclude root nodes
      .enter()
      .append("line")
      .attr("x1", (d) => nodes[d.parent].x)
      .attr("y1", (d) => nodes[d.parent].y)
      .attr("x2", (d) => d.x)
      .attr("y2", (d) => d.y)
      .attr("stroke", "white")
      .attr("stroke-width", 2)
      .attr("marker-end", "url(#arrow)");

    // Draw nodes (circles)
    svg
      .selectAll("circle")
      .data(nodes)
      .enter()
      .append("circle")
      .attr("cx", (d) => d.x)
      .attr("cy", (d) => d.y)
      .attr("r", 20)
      .attr("fill", "blue");

    // Draw labels (node IDs)
    svg
      .selectAll("text")
      .data(nodes)
      .enter()
      .append("text")
      .attr("x", (d) => d.x)
      .attr("y", (d) => d.y + 5)
      .attr("text-anchor", "middle")
      .attr("fill", "white")
      .attr("font-size", "16px")
      .text((d) => d.id);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white">
      <h1 className="text-2xl font-bold mb-4">🛠 Disjoint Set Union-Find Visualization</h1>
      <svg ref={svgRef} width={600} height={400} className="bg-gray-800">
        <defs>
          <marker
            id="arrow"
            markerWidth="10"
            markerHeight="10"
            refX="5"
            refY="5"
            orient="auto-start-reverse"
            markerUnits="strokeWidth"
          >
            <path d="M0,0 L10,5 L0,10" fill="white" />
          </marker>
        </defs>
      </svg>
      <div className="mt-4">
        <button
          onClick={() => union(1, 2)}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg mr-2"
        >
          Union(1,2)
        </button>
        <button
          onClick={() => union(3, 4)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg mr-2"
        >
          Union(3,4)
        </button>
        <button
          onClick={() => union(2, 4)}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg"
        >
          Union(2,4)
        </button>
      </div>
    </div>
  );
};

export default DisjointSetVisualizer;
