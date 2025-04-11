import React, { useState } from "react";
import { Container, Card, Button } from "react-bootstrap";

type Edge = { from: number; to: number; weight: number };

const nodes = ["R1", "R2", "R3", "R4", "R5"];
const edges: Edge[] = [
  { from: 0, to: 1, weight: 10 },
  { from: 0, to: 2, weight: 15 },
  { from: 1, to: 2, weight: 5 },
  { from: 1, to: 3, weight: 20 },
  { from: 2, to: 4, weight: 30 },
  { from: 3, to: 4, weight: 10 },
];

function getCircleLayout(n: number, radius = 150, centerX = 200, centerY = 200) {
  const angleStep = (2 * Math.PI) / n;
  return Array(n)
    .fill(0)
    .map((_, i) => ({
      x: centerX + radius * Math.cos(i * angleStep),
      y: centerY + radius * Math.sin(i * angleStep),
    }));
}

function prim(n: number, edges: Edge[]): Edge[] {
  const adjList: Map<number, { to: number; weight: number }[]> = new Map();
  edges.forEach(({ from, to, weight }) => {
    if (!adjList.has(from)) adjList.set(from, []);
    if (!adjList.has(to)) adjList.set(to, []);
    adjList.get(from)!.push({ to, weight });
    adjList.get(to)!.push({ to: from, weight }); // undirected
  });

  const visited = Array(n).fill(false);
  const mst: Edge[] = [];
  const pq: [number, number, number][] = [[0, -1, 0]]; // [weight, from, to]

  while (pq.length && mst.length < n - 1) {
    pq.sort((a, b) => a[0] - b[0]); // simple priority queue
    const [weight, from, to] = pq.shift()!;
    if (visited[to]) continue;
    visited[to] = true;
    if (from !== -1) mst.push({ from, to, weight });

    for (const { to: neighbor, weight: w } of adjList.get(to) || []) {
      if (!visited[neighbor]) {
        pq.push([w, to, neighbor]);
      }
    }
  }

  return mst;
}

export default function RealWorldNetworkExample() {
  const [showMST, setShowMST] = useState(false);
  const layout = getCircleLayout(nodes.length);
  const totalWeight = edges.reduce((sum, e) => sum + e.weight, 0);
  const mstEdges = prim(nodes.length, edges);
  const mstWeight = mstEdges.reduce((sum, e) => sum + e.weight, 0);

  return (
    <Container className="py-4">
      <Card>
        <Card.Body>
          <Card.Title>🌐 Real-World Network Example: Connecting Routers</Card.Title>
          <Card.Text>
            Below is a simplified network of routers. Edges represent physical or logical connections with weights (e.g., latency or cost). Using Prim’s algorithm, we find the cheapest way to keep all routers connected.
          </Card.Text>

          <div style={{ backgroundColor: "#f8f9fa", borderRadius: 8, padding: "1em" }}>
            <svg width="400" height="400">
              {/* Edges */}
              {edges.map((e, i) => {
                const fromPos = layout[e.from];
                const toPos = layout[e.to];
                const isMST = showMST && mstEdges.find(
                  (m) =>
                    (m.from === e.from && m.to === e.to) ||
                    (m.from === e.to && m.to === e.from)
                );

                const midX = (fromPos.x + toPos.x) / 2;
                const midY = (fromPos.y + toPos.y) / 2;

                return (
                  <g key={i}>
                    <line
                      x1={fromPos.x}
                      y1={fromPos.y}
                      x2={toPos.x}
                      y2={toPos.y}
                      stroke={isMST ? "green" : "gray"}
                      strokeWidth={isMST ? 3 : 1.5}
                    />
                    <text x={midX} y={midY - 5} fontSize="12" textAnchor="middle">
                      {e.weight}
                    </text>
                  </g>
                );
              })}

              {/* Nodes */}
              {layout.map((pos, i) => (
                <g key={i}>
                  <circle cx={pos.x} cy={pos.y} r={18} fill="#0d6efd" />
                  <text
                    x={pos.x}
                    y={pos.y + 5}
                    fill="white"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    {nodes[i]}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="mt-3">
            <p><strong>Total network cost:</strong> {totalWeight}</p>
            {showMST && <p><strong>MST cost (optimized):</strong> {mstWeight}</p>}
          </div>

          <Button variant="primary" onClick={() => setShowMST(true)} disabled={showMST}>
            Show MST using Prim's Algorithm
          </Button>
        </Card.Body>
      </Card>
    </Container>
  );
}
