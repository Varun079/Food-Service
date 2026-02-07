import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const SimulationStats = () => {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const runSimulation = async () => {
        setLoading(true);
        try {
            const res = await fetch('http://localhost:8080/api/simulation/run');
            if (res.ok) {
                const data = await res.json();
                setResults(data);
            } else {
                const errorText = await res.text();
                console.error("Simulation failed:", errorText);
                alert("Simulation failed! Server Error:\n" + errorText);
            }
        } catch (err) {
            console.error(err);
            alert("Error running simulation: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    // Calculate aggregated stats
    const avgImprovement = results.length > 0
        ? results.reduce((acc, curr) => acc + curr.improvementPercent, 0) / results.length
        : 0;

    return (
        <div className="min-h-screen bg-black text-white pt-24 px-8 font-sans">
            <div className="flex justify-between items-center mb-8 border-b border-gray-800 pb-4">
                <div>
                    <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                        Simulation Engine
                    </h1>
                    <p className="text-gray-400 mt-2">Test Queue Algorithms across 100 randomized scenarios</p>
                </div>
                <div className="text-right flex gap-4">
                    <button
                        onClick={() => navigate('/')}
                        className="px-6 py-3 rounded-lg font-bold text-white border border-gray-600 hover:bg-gray-800 transition-all"
                    >
                        ← Dashboard
                    </button>
                    <button
                        onClick={runSimulation}
                        disabled={loading}
                        className={`
                            px-8 py-3 rounded-lg font-bold text-black transition-all transform hover:scale-105
                            ${loading ? 'bg-gray-600 cursor-not-allowed' : 'bg-cyan-500 hover:bg-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.4)]'}
                        `}
                    >
                        {loading ? 'Running 100 Tests...' : 'Run New Simulation'}
                    </button>
                </div>
            </div>

            {results.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl">
                        <h3 className="text-gray-500 text-sm uppercase">Total Test Cases</h3>
                        <p className="text-3xl font-bold text-white">{results.length}</p>
                    </div>
                    <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl">
                        <h3 className="text-gray-500 text-sm uppercase">Avg Improvement</h3>
                        <p className={`text-3xl font-bold ${avgImprovement > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {avgImprovement.toFixed(2)}%
                        </p>
                    </div>
                    <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl">
                        <h3 className="text-gray-500 text-sm uppercase">Algorithm</h3>
                        <p className="text-3xl font-bold text-purple-400">Priority vs FIFO</p>
                    </div>
                </div>
            )}

            <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-400 bg-white/5">
                            <th className="p-4 font-bold">Case ID</th>
                            <th className="p-4 font-bold">Orders</th>
                            <th className="p-4 font-bold text-center">B1</th>
                            <th className="p-4 font-bold text-center">B2</th>
                            <th className="p-4 font-bold text-center">B3</th>
                            <th className="p-4 font-bold text-right">FIFO Wait (Avg)</th>
                            <th className="p-4 font-bold text-right">Optimized Wait (Avg)</th>
                            <th className="p-4 font-bold text-right">Improvement</th>
                            <th className="p-4 font-bold text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {results.map((res) => (
                            <tr key={res.testCaseId} className="hover:bg-white/5 transition-colors group">
                                <td className="p-4 font-bold text-gray-500">#{res.testCaseId}</td>
                                <td className="p-4 text-white">{res.ordersCount}</td>
                                <td className="p-4 text-center text-gray-400">{res.barista1Count}</td>
                                <td className="p-4 text-center text-gray-400">{res.barista2Count}</td>
                                <td className="p-4 text-center text-gray-400">{res.barista3Count}</td>
                                <td className="p-4 text-right text-gray-400 font-mono">
                                    {(res.avgFifoWaitTime / 60).toFixed(1)}m
                                </td>
                                <td className="p-4 text-right text-cyan-300 font-mono">
                                    {(res.avgOptimizedWaitTime / 60).toFixed(1)}m
                                </td>
                                <td className="p-4 text-right">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${res.improvementPercent > 0
                                        ? 'bg-green-500/20 text-green-400'
                                        : 'bg-red-500/20 text-red-400'
                                        }`}>
                                        {res.improvementPercent > 0 ? '+' : ''}{res.improvementPercent.toFixed(1)}%
                                    </span>
                                </td>
                                <td className="p-4 text-center">
                                    <button
                                        onClick={() => navigate(`/simulation/${res.testCaseId}`)}
                                        className="text-cyan-500 hover:text-cyan-300 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        VIEW DETAILS →
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {results.length === 0 && !loading && (
                            <tr>
                                <td colSpan="6" className="p-12 text-center text-gray-500">
                                    Click "Run New Simulation" to generate data.
                                </td>
                            </tr>
                        )}
                        {loading && (
                            <tr>
                                <td colSpan="6" className="p-12 text-center text-cyan-500 animate-pulse">
                                    Processing 25,000+ orders across 100 scenarios...
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SimulationStats;
