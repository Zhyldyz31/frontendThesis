
import React, { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const initialData = [
  { name: "A", value: 40 },
  { name: "B", value: 60 },
  { name: "C", value: 80 },
  { name: "D", value: 30 },
  { name: "E", value: 50 },
];

const AnimatedGraph: React.FC = () => {
  const [data, setData] = useState(initialData);

  useEffect(() => {
    const interval = setInterval(() => {
      setData((prevData) =>
        prevData.map((point) => ({
          ...point,
          value: Math.floor(Math.random() * 100) + 10, // Generate random values
        }))
      );
    }, 2000); // Update data every 2 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white p-5">
      <h1 className="text-2xl font-bold mb-4">📈 Animated Graph (Live Updates)</h1>
      <ResponsiveContainer width="90%" height={400}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#444" />
          <XAxis dataKey="name" stroke="#ddd" />
          <YAxis stroke="#ddd" />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke="#4CAF50" strokeWidth={3} dot={{ r: 5 }} animationDuration={500} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AnimatedGraph;