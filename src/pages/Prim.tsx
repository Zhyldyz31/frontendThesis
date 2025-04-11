
import React, { useState } from 'react';
import axios from 'axios';

import {
  Button,
  Container,
  Row,
  Col,
  Table,
  Form,
  Alert,
  Card,
  ProgressBar
} from 'react-bootstrap';
import 'bootstrap-icons/font/bootstrap-icons.css';

const API_BASE_URL = 'http://127.0.0.1:8000/';

function generateRandomMatrix(size: number): string[][] {
  const matrix: string[][] = Array(size).fill(null).map(() => Array(size).fill(""));
  for (let i = 0; i < size; i++) {
    for (let j = i + 1; j < size; j++) {
      const weight = Math.floor(Math.random() * 20) + 1;
      matrix[i][j] = weight.toString();
      matrix[j][i] = weight.toString();
    }
  }
  return matrix;
}

function generateNodeLabels(size: number): string[] {
  const labels = Array.from({ length: size }, (_, i) => `R${i + 1}`);
  for (let i = labels.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [labels[i], labels[j]] = [labels[j], labels[i]];
  }
  return labels;
}

function getCircleLayout(n: number, radius = 150, centerX = 200, centerY = 200) {
  const angleStep = (2 * Math.PI) / n;
  return Array(n).fill(0).map((_, i) => ({
    x: centerX + radius * Math.cos(i * angleStep),
    y: centerY + radius * Math.sin(i * angleStep),
  }));
}

export default function PrimVisualizer() {
  const [size, setSize] = useState(4);
  const [matrix, setMatrix] = useState<string[][]>(generateRandomMatrix(4));
  const [nodeLabels, setNodeLabels] = useState<string[]>(generateNodeLabels(4));
  const [steps, setSteps] = useState<any[]>([]);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (row: number, col: number, value: string) => {
    const newMatrix = matrix.map((r, i) => r.map((c, j) => (i === row && j === col ? value : c)));
    setMatrix(newMatrix);
  };

  const handleSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSize = parseInt(e.target.value) || 3;
    setSize(newSize);
    setMatrix(generateRandomMatrix(newSize));
    setNodeLabels(generateNodeLabels(newSize));
  };

  const handleSubmit = async () => {
    const edges: { [key: number]: [number, number][] } = {};
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        if (matrix[i][j]) {
          const weight = parseInt(matrix[i][j]);
          if (!edges[i]) edges[i] = [];
          edges[i].push([j, weight]);
        }
      }
    }

    try {
      const response = await axios.post(
        API_BASE_URL + 'api/prim_post',
        { edges, n: size },
        { headers: { 'Content-Type': 'application/json' } }
      );
      setData(response.data);
      setSteps(response.data.steps || []);
      setCurrentStep(0);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Failed to process Prim algorithm data.');
    }
  };

  const handleNextStep = () => {
    if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
  };

  const handlePreviousStep = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const positions = getCircleLayout(size);
  const mstEdges = steps[currentStep]?.mst || [];
  const totalMstCost = data?.mst?.reduce((sum: number, [_, __, w]: number[]) => sum + w, 0) || 0;

  return (
    <Container fluid className="p-0 m-0" style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <Card className="p-4 border-0 rounded-0" style={{ minHeight: '100vh' }}>
        <h1 className="text-center text-success mb-4 d-flex align-items-center justify-content-center gap-2">
          <i className="bi bi-diagram-2"></i>
          <span>Prim's Algorithm Visualizer</span>
          <i className="bi bi-cpu"></i>
        </h1>

        <Row>
          <Col md={6}>
            <Row className="mb-3">
              <Col xs={6}>
                <Form.Label>Matrix Size</Form.Label>
                <Form.Control type="number" min={2} value={size} onChange={handleSizeChange} />
              </Col>
              <Col className="align-self-end">
                <Button variant="secondary" onClick={() => {
                  setMatrix(generateRandomMatrix(size));
                  setNodeLabels(generateNodeLabels(size));
                }}>
                  <i className="bi bi-shuffle"></i> Regenerate
                </Button>
              </Col>
              <Col className="align-self-end">
                <Button onClick={handleSubmit}><i className="bi bi-play"></i> Run Prim</Button>
              </Col>
            </Row>

            <Table bordered responsive>
              <tbody>
                {matrix.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((value, colIndex) => (
                      <td key={colIndex}>
                        <Form.Control
                          type="text"
                          value={value}
                          onChange={(e) => handleChange(rowIndex, colIndex, e.target.value)}
                          disabled={rowIndex === colIndex}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>

            {error && <Alert variant="danger">{error}</Alert>}

            {data && (
              <Card className="mt-4">
                <Card.Body>
                  <h5 className="mt-2 d-flex align-items-center gap-2">
                    <i className="bi bi-clock-history"></i>
                    Step {currentStep + 1} / {steps.length}
                  </h5>
                  <ProgressBar now={(currentStep / steps.length) * 100} className="mb-3" />
                  <div className="d-flex gap-2">
                    <Button variant="outline-primary" onClick={handlePreviousStep} disabled={currentStep <= 0}>
                      <i className="bi bi-arrow-left"></i> Previous
                    </Button>
                    <Button variant="primary" onClick={handleNextStep} disabled={currentStep >= steps.length - 1}>
                      Next <i className="bi bi-arrow-right"></i>
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            )}
          </Col>

          <Col md={6} className="text-center">
            <Card style={{ backgroundColor: '#1e1e2f' }}>
              <Card.Header style={{ color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <i className="bi bi-diagram-3"></i>
                <span>Graph Visualization</span>
              </Card.Header>
              <Card.Body>
                <svg width="400" height="400">
                  {mstEdges.map(([from, to, weight]: [number, number, number], index: number) => {
                    const fromPos = positions[from];
                    const toPos = positions[to];
                    const midX = (fromPos.x + toPos.x) / 2;
                    const midY = (fromPos.y + toPos.y) / 2;
                    return (
                      <g key={index}>
                        <line
                          x1={fromPos.x}
                          y1={fromPos.y}
                          x2={toPos.x}
                          y2={toPos.y}
                          stroke="#00ffcc"
                          strokeWidth={3}
                          filter="url(#glow)"
                        />
                        <text
                          x={midX}
                          y={midY - 5}
                          fontSize="12"
                          fill="#f1f1f1"
                          textAnchor="middle"
                        >
                          {weight}
                        </text>
                      </g>
                    );
                  })}

                  {positions.map((pos, i) => (
                    <g key={i}>
                      <circle cx={pos.x} cy={pos.y} r={18} fill="#00bfff" filter="url(#glow)" />
                      <text x={pos.x} y={pos.y + 4} textAnchor="middle" fill="white" fontWeight="bold">
                        {nodeLabels[i]}
                      </text>
                    </g>
                  ))}
                </svg>
              </Card.Body>
              {data && (
                <Card.Footer style={{ color: 'white', fontWeight: 'bold' }}>
                  <i className="bi bi-cash-coin me-2"></i>Total MST Cost: {totalMstCost}
                </Card.Footer>
              )}
            </Card>
          </Col>
        </Row>
        {data && (
  <Card className="mt-4">
    <Card.Body>
      <h5 className="d-flex align-items-center gap-2 mb-3">
        <i className="bi bi-activity"></i>
        Algorithm Analysis
      </h5>
      <p><strong>Time Complexity:</strong> O(V²)</p>
      <p><strong>Estimated Operations:</strong> {size * size}</p>
      <p className="text-muted" style={{ fontSize: '0.9em' }}>
        (Based on adjacency matrix and simple minimum search. You can optimize this with a min-heap for better performance.)
      </p>
    </Card.Body>
  </Card>
)}


        <footer className="text-center text-muted mt-4">
          <i className="bi bi-code-slash me-1"></i> &copy; 2025 Prim Visualizer by Zhyldyz
        </footer>
      </Card>
    </Container>
  );
}



