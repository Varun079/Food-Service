import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const BaristaDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [baristas, setBaristas] = useState([]);
    const [pendingOrders, setPendingOrders] = useState([]);

    const fetchState = async () => {
        try {
            // Fetch Active Orders
            const resOrders = await fetch('http://localhost:8080/api/orders/active');
            const resBaristas = await fetch('http://localhost:8080/api/barista'); // New endpoint
            const resPending = await fetch('http://localhost:8080/api/orders/queue');

            if (resOrders.ok && resBaristas.ok && resPending.ok) {
                setOrders(await resOrders.json());
                setBaristas(await resBaristas.json());
                setPendingOrders(await resPending.json());
            }
        } catch (err) {
            console.error("Fetch error", err);
        }
    };

    useEffect(() => {
        fetchState();
        const interval = setInterval(fetchState, 5000);
        return () => clearInterval(interval);
    }, []);

    const completeOrder = async (orderId, baristaId) => {
        try {
            await fetch(`http://localhost:8080/api/barista/${baristaId}/complete/${orderId}`, {
                method: 'POST'
            });
            fetchState(); // Refresh immediately
        } catch (err) {
            alert("Failed to complete order");
        }
    };

    const assignOrder = async (orderId, baristaId) => {
        try {
            await fetch(`http://localhost:8080/api/orders/${orderId}/assign/${baristaId}`, {
                method: 'POST'
            });
            fetchState();
        } catch (err) {
            alert("Failed to assign order");
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white pt-24 px-8 font-sans">
            <h1 className="text-4xl font-bold mb-8 text-cyan-400 border-b border-gray-700 pb-4">Barista Control Panel</h1>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Barista Slots (Main Area) */}
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {baristas.map((barista) => {
                        const activeOrder = orders.find(o => o.assignedBarista?.id === barista.id);

                        return (
                            <motion.div
                                key={barista.id}
                                layout
                                className={`
                                    relative p-6 rounded-xl border-2 transition-all
                                    ${activeOrder
                                        ? 'bg-gray-800 border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.15)]'
                                        : 'bg-gray-800/50 border-gray-700 border-dashed opacity-75 hover:opacity-100 hover:border-gray-500'
                                    }
                                `}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-xl font-bold text-white">{barista.name}</h3>
                                    <span className={`px-2 py-1 rounded text-xs uppercase font-bold ${activeOrder ? 'bg-green-500/20 text-green-400' : 'bg-gray-600 text-gray-300'}`}>
                                        {activeOrder ? 'Busy' : 'Free'}
                                    </span>
                                </div>

                                <AnimatePresence mode='wait'>
                                    {activeOrder ? (
                                        <motion.div
                                            key="active"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                        >
                                            <div className="mb-4">
                                                <h4 className="text-lg font-bold text-cyan-300">{activeOrder.user.name}</h4>
                                                <p className="text-sm text-gray-300">{activeOrder.drinkType}</p>
                                                <p className="text-xs text-gray-500 mt-1">Started: {new Date(activeOrder.createdAt).toLocaleTimeString()}</p>
                                            </div>

                                            <button
                                                onClick={() => completeOrder(activeOrder.id, barista.id)}
                                                className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-lg transition-colors shadow-lg hover:shadow-green-500/20"
                                            >
                                                Complete Order
                                            </button>
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="empty"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="h-32 flex flex-col items-center justify-center text-gray-500"
                                        >
                                            <p className="text-sm italic">Waiting for assignment...</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Unassigned Queue Sidebar */}
                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 h-fit max-h-[80vh] overflow-y-auto">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <span className="w-3 h-3 bg-cyan-500 rounded-full"></span>
                        Pending Queue ({pendingOrders.length})
                    </h2>

                    <div className="space-y-3">
                        <AnimatePresence>
                            {pendingOrders.map((order) => (
                                <motion.div
                                    key={order.id}
                                    layout
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="p-4 bg-gray-700/50 rounded-lg border border-gray-600 hover:bg-gray-700 transition-colors group"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="font-bold text-white">{order.user.name}</span>
                                        {(() => {
                                            const waitTimeMs = order.createdAt ? Date.now() - new Date(order.createdAt).getTime() : 0;
                                            const waitTimeMinutes = Math.floor(waitTimeMs / 60000);
                                            const displayWaitTime = order.waitTimeMinutes !== undefined ? order.waitTimeMinutes : waitTimeMinutes;
                                            return (
                                                <span className={`text-xs font-mono ${displayWaitTime > 8 ? 'text-red-400' : displayWaitTime > 10 ? 'text-red-600 animate-pulse' : 'text-cyan-400'}`}>
                                                    {displayWaitTime}m wait
                                                    {displayWaitTime > 10 && ' ⚠️'}
                                                </span>
                                            );
                                        })()}
                                    </div>
                                    <p className="text-xs text-gray-400 mb-3">{order.drinkType}</p>

                                    {/* Quick Assign Buttons */}
                                    <div className="grid grid-cols-2 gap-2 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                                        {baristas.filter(b => !orders.some(o => o.assignedBarista?.id === b.id)).slice(0, 2).map(b => (
                                            <button
                                                key={b.id}
                                                onClick={() => assignOrder(order.id, b.id)}
                                                className="bg-cyan-600/20 hover:bg-cyan-600/40 text-cyan-300 text-xs py-1 px-2 rounded border border-cyan-500/30 truncate"
                                                title={`Assign to ${b.name}`}
                                            >
                                                → {b.name}
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        {pendingOrders.length === 0 && <p className="text-gray-500 text-sm text-center py-4">No pending orders.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BaristaDashboard;
