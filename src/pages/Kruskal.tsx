import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8000/";

interface DisjointSetStep {
    Step: string;
    "Parent Array"?: number[];
    "Rank Array"?: number[];
    "Updated Parent Array"?: number[];
    "Updated Rank Array"?: number[];
}

interface ApiResponse {
    "Sorted Edges"?: [number, number, string][];
    "DisjointSet Steps"?: DisjointSetStep[];
    "Final MST"?: [number, number, string][];
    "MST Complete"?: boolean;
    [key: string]: any; // Capture dynamic step keys like "Step 1: Process Edge (X, Y, Z)"
}

export default function Kruskal() {
    const [size, setSize] = useState(3);
    const [matrix, setMatrix] = useState<string[][]>(Array(size).fill(null).map(() => Array(size).fill("")));
    const [data, setData] = useState<ApiResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [steps, setSteps] = useState<string[][]>([]);
    const [currentStep, setCurrentStep] = useState<number>(0);

    useEffect(() => {
        if (steps.length > 0) {
            const interval = setInterval(() => {
                setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [steps]);

    const handleChange = (row: number, col: number, value: string) => {
        const newMatrix = matrix.map((r, i) => 
            r.map((c, j) => (i === row && j === col ? value : c))
        );
        setMatrix(newMatrix);
    };

    const handleSizeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const newSize = parseInt(event.target.value) || 3;
        setSize(newSize);
        setMatrix(Array(newSize).fill(null).map(() => Array(newSize).fill("")));
    };

    const handleSubmit = async () => {
        try {
            const response = await axios.post<ApiResponse>(`${API_BASE_URL}api/kruskal_post`, { matrix });
            console.log("API Response:", response.data);
    
            setData(response.data);
    
            if (response.data) {
                // Extract Disjoint Set steps and convert to string format
                const disjointSetSteps = response.data["DisjointSet Steps"]?.map((step) => [
                    `Step: ${step.Step}`,
                    `Parent Array: ${JSON.stringify(step["Updated Parent Array"] ?? step["Parent Array"])}`,
                    `Rank Array: ${JSON.stringify(step["Updated Rank Array"] ?? step["Rank Array"])}`,
                ]) ?? [];
    
                // Extract edge-processing steps dynamically and convert to string format
                const edgeSteps = Object.entries(response.data)
                    .filter(([key, value]) => key.startsWith("Step") && typeof value === "object")
                    .map(([key, value]: [string, any]) => [
                        key,
                        `Action: ${value.Action}`,
                    ]);
    
                // Merge and set steps
                setSteps([...disjointSetSteps, ...edgeSteps]);
                setCurrentStep(0);
    
                console.log("Extracted Steps:", [...disjointSetSteps, ...edgeSteps]);
            }
        } catch (error) {
            setError("Failed to process Kruskal algorithm data.");
        }
    };
    
    
    

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold">Kruskal Algorithm Visualization</h1>
            <label className="block my-2">
                Matrix Size: 
                <input type="number" min="2" value={size} onChange={handleSizeChange} className="border p-1 ml-2" />
            </label>
            <table className="border-collapse">
                <tbody>
                    {matrix.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                            {row.map((value, colIndex) => (
                                <td key={colIndex} className="border p-2">
                                    <motion.input
                                        type="text"
                                        value={value}
                                        onChange={(e) => handleChange(rowIndex, colIndex, e.target.value)}
                                        className="w-12 text-center"
                                        animate={{ backgroundColor: steps[currentStep]?.some(([u, v]) => (u  && v ) || (v  && u)) ? "#a3e635" : "#ffffff" }}
                                        transition={{ duration: 0.5 }}
                                    />
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            <button onClick={handleSubmit} className="bg-blue-500 text-white px-4 py-2 rounded mt-4">Run Kruskal</button>
            {error && <p className="text-red-500 mt-2">{error}</p>}
            {data && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }} className="mt-4">
                    <p>{data.message}</p>
                    <h3 className="font-semibold">Steps:</h3>
                    <p className="bg-gray-200 p-2 rounded">{JSON.stringify(steps[currentStep])}</p>
                </motion.div>
            )}
        </div>
    );
}