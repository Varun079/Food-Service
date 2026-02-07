import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const SimulationDetails = () => {
    const { testCaseId } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await fetch(`http://localhost:8080/api/simulation/${testCaseId}`);
                if (res.ok) {
                    setData(await res.json());
                } else {
                    alert("Test case not found");
                    navigate('/simulation');
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [testCaseId, navigate]);

    if (loading || !data) return <div className="min-h-screen bg-black text-white pt-24 text-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-black text-white pt-24 px-8 font-sans">
            <button
                onClick={() => navigate('/simulation')}
                className="mb-6 text-gray-400 hover:text-white flex items-center gap-2 transition-colors"
            >
                ← Back to Results
            </button>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-8">
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-white">Test Case #{data.testCaseId}</h2>
                        <p className="text-gray-400">{data.ordersCount} Orders Simulated</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-500">Efficiency Improvement</p>
                        <p className={`text-4xl font-bold ${data.improvementPercent > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {data.improvementPercent.toFixed(2)}%
                        </p>
                    </div>
                </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-400 bg-white/5">
                            <th className="p-4 font-bold">Order</th>
                            <th className="p-4 font-bold">Customer</th>
                            <th className="p-4 font-bold">Drink</th>
                            <th className="p-4 font-bold text-right">Priority Score</th>
                            <th className="p-4 font-bold text-right">FIFO Wait</th>
                            <th className="p-4 font-bold text-right">Optimized Wait</th>
                            <th className="p-4 font-bold text-right">Diff</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {data.orders.map((order, idx) => {
                            const diff = order.fifoWaitTime - order.optimizedWaitTime;
                            return (
                                <tr key={order.orderName || idx} className="hover:bg-white/5 transition-colors">
                                    <td className="p-4 text-gray-500 text-sm font-mono">{order.orderName}</td>
                                    <td className="p-4 font-bold text-white">
                                        {order.customerName}
                                        {order.customerName === 'Gold Member' && <span className="ml-2 text-yellow-500">★</span>}
                                    </td>
                                    <td className="p-4 text-gray-300">{order.drinkType}</td>
                                    <td className="p-4 text-right font-mono text-purple-300">{Math.round(order.priorityScore)}</td>
                                    <td className="p-4 text-right text-gray-400 font-mono">
                                        {(order.fifoWaitTime / 60).toFixed(1)}m
                                    </td>
                                    <td className="p-4 text-right text-cyan-300 font-mono">
                                        {(order.optimizedWaitTime / 60).toFixed(1)}m
                                    </td>
                                    <td className={`p-4 text-right font-bold font-mono ${diff > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                        {diff > 0 ? '-' : '+'}{Math.abs(diff / 60).toFixed(1)}m
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SimulationDetails;
