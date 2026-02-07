import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const QueueDisplay = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [activeOrders, setActiveOrders] = useState([]);
    const [recentCompleted, setRecentCompleted] = useState([]);
    const [baristas, setBaristas] = useState([]);
    const [orderStats, setOrderStats] = useState([]);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const resPending = await fetch('http://localhost:8080/api/orders/queue');
                const resActive = await fetch('http://localhost:8080/api/orders/active');
                const resCompleted = await fetch('http://localhost:8080/api/orders/completed');
                const resBaristas = await fetch('http://localhost:8080/api/barista');
                const resStats = await fetch('http://localhost:8080/api/analytics/order-statistics');

                if (resPending.ok && resActive.ok && resCompleted.ok) {
                    const pendingData = await resPending.json();
                    const activeData = await resActive.json();
                    const completedData = await resCompleted.json();

                    setOrders(pendingData);
                    setActiveOrders(activeData);
                    setRecentCompleted(completedData);

                    const baristasData = resBaristas.ok ? await resBaristas.json() : [];
                    if (resBaristas.ok) setBaristas(baristasData);
                    if (resStats.ok) {
                        setOrderStats(await resStats.json());
                    } else if (completedData.length > 0) {
                        setOrderStats(computeStatsFromCompleted(completedData, baristasData));
                    }
                }
            } catch (err) {
                console.error("Failed to fetch orders", err);
            }
        };

        fetchOrders();
        const interval = setInterval(fetchOrders, 2000);
        return () => clearInterval(interval);
    }, []);

    // Fallback: compute stats from completed orders when backend API unavailable
    const computeStatsFromCompleted = (completed, baristasList = []) => {
        if (!completed || completed.length === 0) return [];
        const batch = completed.slice(0, 10);
        let totalWaitMs = 0;
        const bCounts = { 1: 0, 2: 0, 3: 0 };
        let complaints = 0;
        const bIds = baristasList.slice(0, 3).map(b => b.id);
        batch.forEach((o) => {
            if (o.createdAt && (o.assignedAt || o.completedAt)) {
                const endTime = o.assignedAt ? new Date(o.assignedAt) : new Date(o.completedAt);
                totalWaitMs += Math.max(0, endTime.getTime() - new Date(o.createdAt).getTime());
            }
            if (o.assignedBarista?.id) {
                const idx = bIds.indexOf(o.assignedBarista.id);
                if (idx === 0) bCounts[1]++;
                else if (idx === 1) bCounts[2]++;
                else if (idx === 2) bCounts[3]++;
            }
            if ((o.skippedCount || 0) > 2) complaints++;
        });
        const avgSec = batch.length ? totalWaitMs / 1000 / batch.length : 0;
        const mins = Math.floor(avgSec / 60);
        const secs = Math.floor(avgSec % 60);
        const avgWaitStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
        return [{ testCaseNumber: 1, avgWaitTime: avgWaitStr, b1: bCounts[1], b2: bCounts[2], b3: bCounts[3], complaints }];
    };

    // Demo Feature: Click to assign to random barista
    const handleDemoAssign = async (orderId) => {
        if (baristas.length === 0) {
            alert("No baristas available!");
            return;
        }
        const randomBarista = baristas[Math.floor(Math.random() * baristas.length)];
        try {
            await fetch(`http://localhost:8080/api/orders/${orderId}/assign/${randomBarista.id}`, {
                method: 'POST'
            });
            // State will update on next poll
        } catch (err) {
            console.error("Failed to assign order", err);
        }
    };

    return (
        <div className="min-h-screen bg-black text-white p-8 font-sans pt-24 overflow-hidden relative">
            {/* Background Texture */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 z-0" />

            {/* Activity Ticker */}
            <div className="absolute top-20 left-0 w-full bg-cyan-900/20 border-y border-cyan-500/30 backdrop-blur-sm overflow-hidden z-10 py-2">
                <div className="flex animate-marquee whitespace-nowrap gap-12 text-cyan-200 text-sm font-mono">
                    {recentCompleted.length > 0 ? recentCompleted.map(order => (
                        <span key={order.id} className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                            ORDER READY: {order.user.name} - {order.drinkType}
                        </span>
                    )) : (
                        <span>Wait times are low! Order now for instant service.</span>
                    )}
                    <span> • </span>
                    {/* Duplicate for seamless loop */}
                    {recentCompleted.length > 0 ? recentCompleted.map(order => (
                        <span key={order.id + '_dup'} className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                            ORDER READY: {order.user.name} - {order.drinkType}
                        </span>
                    )) : null}
                </div>
            </div>

            {/* Header & Navigation */}
            <div className="flex justify-between items-end mb-8 relative z-20">
                <div>
                    <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 tracking-tighter">
                        Live Queue
                    </h1>
                    <p className="text-gray-400 mt-2 font-light">Real-time order tracking & priority status</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => navigate('/simulation')}
                        className="px-6 py-2 bg-purple-600/20 text-purple-400 border border-purple-500/30 rounded-lg hover:bg-purple-600/40 transition-all font-bold text-sm uppercase tracking-wider backdrop-blur-sm"
                    >
                        Simulation Engine
                    </button>
                    <button
                        onClick={() => navigate('/barista')}
                        className="px-6 py-2 bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 rounded-lg hover:bg-cyan-600/40 transition-all font-bold text-sm uppercase tracking-wider backdrop-blur-sm"
                    >
                        Barista Dashboard
                    </button>
                </div>
            </div>

            {/* Barista Station Status */}
            <div className="mb-12 relative z-10">
                <h2 className="text-2xl font-bold mb-6 text-gray-300 flex items-center gap-3 border-b border-gray-800 pb-2">
                    <div className="w-1 h-8 bg-cyan-500 rounded-full"></div>
                    Barista Station Status
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {baristas.map((barista, index) => {
                        // Find active order for this barista
                        const activeOrder = activeOrders.find(o => o.assignedBarista?.id === barista.id);
                        const isBusy = !!activeOrder;

                        return (
                            <div key={barista.id} className={`
                                border rounded-xl p-6 relative overflow-hidden transition-all
                                ${isBusy ? 'bg-gray-900/80 border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.15)]' : 'bg-black/40 border-white/5'}
                            `}>
                                {/* Barista Header */}
                                <div className="flex justify-between items-center mb-4 relative z-10">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg
                                            ${isBusy ? 'bg-cyan-600 text-white' : 'bg-gray-800 text-gray-500'}
                                        `}>
                                            B{index + 1}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-lg text-white">{barista.name}</h3>
                                            <span className={`text-xs uppercase tracking-wider font-bold ${isBusy ? 'text-green-400' : 'text-gray-500'}`}>
                                                {isBusy ? 'PREPARING' : 'IDLE'}
                                            </span>
                                        </div>
                                    </div>
                                    {isBusy && (
                                        <div className="text-right">
                                            <div className="text-xs text-gray-400">Order Timing</div>
                                            <div className="font-mono text-cyan-300 font-bold">
                                                {(() => {
                                                    const prepTimeMinutes = activeOrder.prepTimeMinutes ||
                                                        (activeOrder.drinkType === 'SPECIALTY' || activeOrder.drinkType === 'MOCHA' ? 6 :
                                                            activeOrder.drinkType === 'CAPPUCCINO' || activeOrder.drinkType === 'LATTE' ? 4 :
                                                                activeOrder.drinkType === 'ESPRESSO' || activeOrder.drinkType === 'AMERICANO' ? 2 : 1);
                                                    const totalSeconds = prepTimeMinutes * 60; // Actual minutes in seconds
                                                    const assignedTime = activeOrder.assignedAt ? new Date(activeOrder.assignedAt).getTime() : Date.now();
                                                    const elapsedSeconds = Math.floor((Date.now() - assignedTime) / 1000);
                                                    const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds);
                                                    const minutes = Math.floor(remainingSeconds / 60);
                                                    const seconds = remainingSeconds % 60;
                                                    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
                                                })()}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Active Order Card */}
                                {isBusy ? (
                                    <div className="bg-white/5 rounded-lg p-4 border border-white/10 relative z-10">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h4 className="font-bold text-xl text-white">{activeOrder.drinkType}</h4>
                                                <p className="text-sm text-gray-400"> for {activeOrder.user.name}</p>
                                            </div>
                                            <span className="text-xs bg-cyan-900/50 text-cyan-300 border border-cyan-500/30 px-2 py-1 rounded">
                                                #{activeOrder.id.toString().slice(-4)}
                                            </span>
                                        </div>

                                        <div className="space-y-1 mt-3">
                                            <div className="flex justify-between text-xs text-gray-500">
                                                <span>Ordered: {new Date(activeOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                                            </div>

                                            {/* Synchronized Progress Bar */}
                                            {(() => {
                                                // Get prep time from drinkType or fallback
                                                const prepTimeMinutes = activeOrder.prepTimeMinutes ||
                                                    (activeOrder.drinkType === 'SPECIALTY' || activeOrder.drinkType === 'MOCHA' ? 6 :
                                                        activeOrder.drinkType === 'CAPPUCCINO' || activeOrder.drinkType === 'LATTE' ? 4 :
                                                            activeOrder.drinkType === 'ESPRESSO' || activeOrder.drinkType === 'AMERICANO' ? 2 : 1);

                                                const totalDurationMs = prepTimeMinutes * 60 * 1000; // Actual minutes in milliseconds
                                                const assignedTime = activeOrder.assignedAt ? new Date(activeOrder.assignedAt).getTime() : Date.now();
                                                const now = Date.now();
                                                const elapsedMs = Math.max(0, now - assignedTime);
                                                const initialProgress = Math.min(100, (elapsedMs / totalDurationMs) * 100);
                                                const remainingDurationSec = Math.max(0, (totalDurationMs - elapsedMs) / 1000);

                                                return (
                                                    <div className="w-full bg-gray-800 rounded-full h-1.5 mt-2 overflow-hidden">
                                                        <motion.div
                                                            className="bg-cyan-500 h-full"
                                                            initial={{ width: `${initialProgress}%` }}
                                                            animate={{ width: "100%" }}
                                                            transition={{
                                                                duration: remainingDurationSec,
                                                                ease: "linear"
                                                            }}
                                                        />
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-24 flex items-center justify-center border border-dashed border-gray-800 rounded-lg">
                                        <span className="text-gray-600 text-sm">Ready for next priority order...</span>
                                    </div>
                                )}

                                {/* Background Glow */}
                                {isBusy && <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-cyan-500/5 blur-3xl -z-0" />}
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 relative z-10">
                {/* Pending Queue */}
                <div className="relative">
                    <h2 className="text-2xl font-bold mb-6 text-gray-300 flex items-center gap-3 border-b border-gray-800 pb-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Up Next (Priority Queue)
                    </h2>
                    <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-400 bg-white/5">
                                    <th className="p-4 font-bold">#</th>
                                    <th className="p-4 font-bold">Customer</th>
                                    <th className="p-4 font-bold">Drink</th>
                                    <th className="p-4 font-bold text-right">Wait Time</th>
                                    <th className="p-4 font-bold text-right">Priority</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                <AnimatePresence>
                                    {orders.map((order, index) => (
                                        <motion.tr
                                            key={order.id}
                                            layout
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 20 }}
                                            className={`
                                                group hover:bg-white/5 transition-colors
                                                ${index === 0 ? 'bg-cyan-900/20' : ''}
                                            `}
                                        >
                                            <td className="p-4 font-bold text-gray-500 group-hover:text-white transition-colors">
                                                {index + 1}
                                            </td>
                                            <td className="p-4 font-bold text-white">
                                                {order.user.name}
                                                {index === 0 && <span className="ml-2 text-[10px] bg-cyan-500 text-black px-1.5 py-0.5 rounded font-bold">NEXT</span>}
                                            </td>
                                            <td className="p-4 text-gray-300">
                                                {order.drinkType}
                                                <div className="text-[10px] text-gray-500">Ordered {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                            </td>
                                            <td className="p-4 text-right font-mono font-bold text-cyan-400">
                                                {(() => {
                                                    const waitTimeMs = order.createdAt ? Date.now() - new Date(order.createdAt).getTime() : 0;
                                                    // Convert to seconds
                                                    const totalSeconds = Math.floor(Math.max(0, waitTimeMs) / 1000);
                                                    const mins = Math.floor(totalSeconds / 60);
                                                    const secs = totalSeconds % 60;

                                                    const isLongWait = mins > 8;

                                                    return (
                                                        <span className={`${isLongWait ? 'text-red-400' : 'text-cyan-400'}`}>
                                                            {mins}m {secs}s
                                                        </span>
                                                    );
                                                })()}
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="text-sm font-bold text-white">{Math.round(order.priorityScore || 0)}</div>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </tbody>
                        </table>
                        {orders.length === 0 && <div className="p-8 text-center text-gray-500">Queue is empty.</div>}
                    </div>
                </div>

                {/* Brewing Now (Simplified List since we have Barista Lanes) */}
                <div>
                    <h2 className="text-2xl font-bold mb-6 text-gray-300 flex items-center gap-3 border-b border-gray-800 pb-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Recently Completed
                    </h2>
                    <div className="space-y-3 pr-2 max-h-[50vh] overflow-y-auto custom-scrollbar">
                        {recentCompleted.map((order) => (
                            <motion.div
                                key={order.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="bg-green-900/10 border border-green-500/20 rounded-lg p-3 flex justify-between items-center"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="font-bold text-white">{order.user.name}</p>
                                        <p className="text-sm text-green-400/70">{order.drinkType}</p>
                                    </div>
                                </div>
                                <span className="text-xs text-gray-500">
                                    {order.completedAt ? new Date(order.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                                </span>
                            </motion.div>
                        ))}
                        {recentCompleted.length === 0 && <p className="text-gray-600 text-sm">No completed orders yet.</p>}
                    </div>
                </div>
            </div>

            {/* Statistics Table of Completed Orders */}
            <div className="relative z-10 mt-12 mb-8">
                <h2 className="text-2xl font-bold mb-6 text-gray-300 flex items-center gap-3 border-b border-gray-800 pb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Live Batch Performance (Last 10 Orders)
                </h2>
                <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-400 bg-white/5">
                                <th className="p-4 font-bold">Batch #</th>
                                <th className="p-4 font-bold">Avg Wait Time</th>
                                <th className="p-4 font-bold">B1 (Barista 1)</th>
                                <th className="p-4 font-bold">B2 (Barista 2)</th>
                                <th className="p-4 font-bold">B3 (Barista 3)</th>
                                <th className="p-4 font-bold">Complaints</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {orderStats.map((row) => (
                                <tr key={row.testCaseNumber} className="group hover:bg-white/5 transition-colors">
                                    <td className="p-4 font-bold text-white">{row.testCaseNumber}</td>
                                    <td className="p-4 text-cyan-400 font-mono">{row.avgWaitTime}</td>
                                    <td className="p-4 text-gray-300">{row.b1}</td>
                                    <td className="p-4 text-gray-300">{row.b2}</td>
                                    <td className="p-4 text-gray-300">{row.b3}</td>
                                    <td className="p-4 text-gray-300">{row.complaints}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {orderStats.length === 0 && (
                        <div className="p-8 text-center text-gray-500">
                            No statistics yet. Complete some orders to see data.
                        </div>
                    )}
                </div>
            </div>

            {/* Floating Action Button (FAB) for Placing Orders */}
            <motion.button
                onClick={() => navigate('/menu')}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="fixed bottom-24 right-8 bg-cyan-500 hover:bg-cyan-400 text-black font-bold p-4 rounded-full shadow-[0_0_20px_rgba(6,182,212,0.6)] z-50 flex items-center justify-center group"
                title="Place New Order"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 group-hover:rotate-90 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
            </motion.button>

            {/* Live Statistics Footer */}
            <div className="fixed bottom-0 left-0 w-full bg-black/80 backdrop-blur-lg border-t border-white/10 py-3 px-8 z-40 flex justify-between items-center text-xs md:text-sm">
                <div className="flex gap-8">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        <span className="text-gray-400 uppercase tracking-widest font-bold">Avg Wait Time</span>
                        <span className="text-white font-mono font-bold text-lg">4m 12s</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        <span className="text-gray-400 uppercase tracking-widest font-bold">Active Baristas</span>
                        <span className="text-white font-mono font-bold text-lg">{baristas.length}</span>
                    </div>

                    <div className="flex items-center gap-2 hidden md:flex">
                        <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                        <span className="text-gray-400 uppercase tracking-widest font-bold">Total Served</span>
                        <span className="text-white font-mono font-bold text-lg">1,248</span>
                    </div>
                </div>

                <div className="text-gray-600 font-mono text-xs hidden md:block">
                    SYSTEM ONLINE • LAST SYNC: {new Date().toLocaleTimeString()}
                </div>
            </div>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: rgba(255, 255, 255, 0.05);
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 10px;
                }
                .animate-gradient-x {
                    background-size: 200% 200%;
                    animation: gradient-move 3s ease infinite;
                }
                @keyframes gradient-move {
                    0% { background-position: 0% 50% }
                    50% { background-position: 100% 50% }
                    100% { background-position: 0% 50% }
                }
                 .animate-marquee {
                    animation: marquee 25s linear infinite;
                }
                @keyframes marquee {
                    0% { transform: translateX(100%); }
                    100% { transform: translateX(-100%); }
                }
            `}</style>
        </div>
    );
};

export default QueueDisplay;
