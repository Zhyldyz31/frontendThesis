import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import axios from 'axios';
import 'bootstrap-icons/font/bootstrap-icons.css';


import {
  Container,
  Form,
  Button,
  Table,
  Row,
  Col,
  Alert,
  Card,
  ProgressBar
} from 'react-bootstrap';


const API_BASE_URL = "http://127.0.0.1:8000/";

interface StepData {
  step: string;
  parent: number[];
  rank: number[];
  updatedParent?: number[];
  updatedRank?: number[];
}

interface ApiResponse {
  sortedEdges: [number, number, number][];
  steps: StepData[];
  finalMST: [number, number, number][];
  mstComplete: boolean;
}

const generateRandomMatrix = (size: number): string[][] => {
  const matrix: string[][] = Array(size).fill(null).map(() => Array(size).fill(""));
  for (let i = 0; i < size; i++) {
    for (let j = i + 1; j < size; j++) {
      const weight = Math.floor(Math.random() * 20) + 1;
      matrix[i][j] = weight.toString();
      matrix[j][i] = weight.toString();
    }
    matrix[i][i] = "";
  }
  return matrix;
};

const KruskalVisualizer = () => {
  const [size, setSize] = useState(3);
  const [matrix, setMatrix] = useState<string[][]>(generateRandomMatrix(3));
  const [data, setData] = useState<ApiResponse | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dsSvgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (data && data.steps.length > 0) {
      const step = data.steps[stepIndex];
      drawGraph(data.sortedEdges, data.finalMST, data.sortedEdges.slice(0, stepIndex));
      drawDisjointSet(step.parent, step.rank, step.updatedParent, step.updatedRank);
    }
  }, [data, stepIndex]);

  const handleSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSize = parseInt(e.target.value) || 3;
    setSize(newSize);
    setMatrix(generateRandomMatrix(newSize));
  };

  const handleSubmit = async () => {
    try {
      const response = await axios.post<ApiResponse>(`${API_BASE_URL}api/kruskal_post`, { matrix });
      setData(response.data);
      setStepIndex(0);
      setError(null);
    } catch (err) {
      setError("Failed to process Kruskal algorithm data.");
    }
  };

  const drawGraph = (edges: [number, number, number][], finalMST: [number, number, number][], mstSoFar: [number, number, number][]) => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 400, height = 400, radius = 150, centerX = width / 2, centerY = height / 2;
    const angleStep = (2 * Math.PI) / size;
    const nodes = Array.from({ length: size }, (_, i) => ({
      id: i,
      label: `R${i + 1}`,
      x: centerX + radius * Math.cos(i * angleStep),
      y: centerY + radius * Math.sin(i * angleStep)
    }));

    svg.attr("width", width)
      .attr("height", height)
      .style("background", "#1e1e2f")
      .style("display", "block")
      .style("margin", "0 auto");

    svg.append("defs").html(`
      <filter id="glow">
        <feGaussianBlur stdDeviation="3.5" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    `);

    edges.forEach(([u, v, w]) => {
      const inMST = mstSoFar.some(([x, y]) => (x === u && y === v) || (x === v && y === u));
      const isSkipped = !finalMST.some(([x, y]) => (x === u && y === v) || (x === v && y === u)) && inMST;

      svg.append("line")
        .attr("x1", nodes[u].x)
        .attr("y1", nodes[u].y)
        .attr("x2", nodes[u].x)
        .attr("y2", nodes[u].y)
        .transition()
        .duration(500)
        .attr("x2", nodes[v].x)
        .attr("y2", nodes[v].y)
        .attr("stroke", inMST ? (isSkipped ? "red" : "#00ffcc") : "#888")
        .attr("stroke-width", inMST ? 4 : 2)
        .attr("filter", "url(#glow)");

      svg.append("text")
        .attr("x", (nodes[u].x + nodes[v].x) / 2)
        .attr("y", (nodes[u].y + nodes[v].y) / 2)
        .text(w.toString())
        .attr("font-size", 16)
        .attr("fill", "#f1f1f1");
    });

    nodes.forEach((node) => {
      svg.append("circle")
        .attr("cx", node.x)
        .attr("cy", node.y)
        .attr("r", 20)
        .attr("fill", "#00bfff")
        .attr("filter", "url(#glow)");

      svg.append("text")
        .attr("x", node.x)
        .attr("y", node.y + 5)
        .attr("text-anchor", "middle")
        .attr("fill", "white")
        .attr("font-size", 14)
        .text(node.label);
    });
  };

  const drawDisjointSet = (parent: number[], rank: number[], updatedParent?: number[], updatedRank?: number[]) => {
    const svg = d3.select(dsSvgRef.current);
    svg.selectAll("*").remove();

    const width = 500, height = 100, spacing = 60;
    svg.attr("width", width).attr("height", height);

    parent.forEach((p, i) => {
      const x = spacing + i * spacing;
      const y = 40;
      const parentChanged = updatedParent && updatedParent[i] !== parent[i];
      const rankIncreased = updatedRank && updatedRank[i] > rank[i];

      svg.append("circle")
        .attr("cx", x)
        .attr("cy", y)
        .attr("r", 15)
        .attr("fill", parentChanged ? "#fd7e14" : "#0d6efd")
        .append("title")
        .text(`Node R${i + 1}\nParent: R${parent[i] + 1}\nRank: ${rank[i]}`);

      svg.append("text")
        .attr("x", x)
        .attr("y", y + 5)
        .attr("text-anchor", "middle")
        .attr("fill", "white")
        .attr("font-size", 14)
        .text(`R${i + 1}`);

      svg.append("text")
        .attr("x", x)
        .attr("y", y + 28)
        .attr("text-anchor", "middle")
        .attr("font-size", 10)
        .attr("fill", rankIncreased ? "#fd7e14" : "#6c757d")
        .text(`r:${rank[i]}`);

      if (p !== i) {
        const px = spacing + p * spacing;
        svg.append("line")
          .attr("x1", x).attr("y1", y - 15)
          .attr("x2", px).attr("y2", y - 15)
          .attr("stroke", parentChanged ? "#fd7e14" : "#6c757d")
          .attr("marker-end", "url(#arrow)");
      }
    });
  };

  const getTotalMSTCost = () => {
    return data?.finalMST?.reduce((sum, [_, __, w]) => sum + Number(w), 0) || 0;
  };

  return (
    <Container fluid className="p-0 m-0" style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <Card className="p-4 border-0 rounded-0" style={{ minHeight: '100vh' }}>
        <h1 className="text-center text-primary mb-4 d-flex align-items-center justify-content-center gap-2">
          <i className="bi bi-graph-up-arrow"></i>
          <span>Kruskal Algorithm with Path Compression</span>
          <i className="bi bi-cpu-fill"></i>
        </h1>

        <Row>
          <Col md={6}>
            <Row className="mb-3">
              <Col xs={6}>
                <Form.Control type="number" min={2} value={size} onChange={handleSizeChange} />
              </Col>
              <Col>
                <Button variant="secondary" onClick={() => setMatrix(generateRandomMatrix(size))}>
                <i className="bi bi-shuffle"></i>
                  Regenerate
                  </Button>
              </Col>
            </Row>

            <Table bordered size="sm" className="text-center">
              <tbody>
                {matrix.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => <td key={j}>{cell || "-"}</td>)}
                  </tr>
                ))}
              </tbody>
            </Table>

            <Button variant="primary" onClick={handleSubmit}>Run Kruskal
            <i className="bi bi-play"></i>
            </Button>
            {error && <Alert variant="danger" className="mt-3">{error}</Alert>}

            {data && (
              <Card className="mt-4">
                <Card.Body>
                  <h5 className="mt-2 d-flex align-items-center gap-2">
                    <i className="bi bi-clock-history"></i>
                    Step {stepIndex + 1} / {data.steps.length}
                  </h5>
                  <ProgressBar now={(stepIndex / data.steps.length) * 100} className="mb-3" />
                  <div className="d-flex gap-2">
                    <Button variant="secondary" onClick={() => setStepIndex(i => Math.max(0, i - 1))}>Previous</Button>
                    <Button variant="success" onClick={() => setStepIndex(i => Math.min(i + 1, data.steps.length - 1))}>Next</Button>
                  </div>
                </Card.Body>
              </Card>
            )}
          </Col>

          <Col md={6} className="text-center">
            <Card style={{ backgroundColor: '#1e1e2f' }}>
              <Card.Header style={{ color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <i className="bi bi-diagram-3" style={{ fontSize: '1.2rem' }}></i>
                <span>Graph Visualization</span>
              </Card.Header>
              <Card.Body>
                <div style={{ fontStyle: 'italic', color: '#aaa', marginBottom: '0.5rem' }}>
                  Visual representation of nodes and MST steps
                </div>
                <svg ref={svgRef} />
              </Card.Body>
              {data && (
                <Card.Footer style={{ color: 'white', fontWeight: 'bold' }}>
                  <i className="bi bi-cash-coin me-2"></i>Total MST Cost: {getTotalMSTCost()}
                </Card.Footer>
              )}
            </Card>
          </Col>
        </Row>

        <Card className="mt-4">
          <Card.Header className="d-flex align-items-center gap-2">
            <i className="bi bi-diagram-2-fill"></i>
            <span>Disjoint Set (Path Compression)</span>
          </Card.Header>
          <Card.Body><svg ref={dsSvgRef} /></Card.Body>
        </Card>

        <footer className="text-center text-muted mt-4">
          <i className="bi bi-code-slash me-1"></i> &copy; 2025 Kruskal Visualizer by Zhyldyz
        </footer>
      </Card>
    </Container>
  );
};

export default KruskalVisualizer;

