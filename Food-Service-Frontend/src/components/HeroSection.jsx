import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const HeroSection = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [pulse, setPulse] = useState({ currentWaitTime: 0, activeBaristas: 0, queueLength: 0 });
    const [greeting, setGreeting] = useState("Good Morning");

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        setUser(storedUser);

        // Time-based greeting
        const hour = new Date().getHours();
        if (hour < 12) setGreeting("Good Morning");
        else if (hour < 18) setGreeting("Good Afternoon");
        else setGreeting("Good Evening");

        // Fetch Pulse
        const fetchPulse = async () => {
            try {
                const res = await fetch('http://localhost:8080/api/analytics/status');
                if (res.ok) {
                    const data = await res.json();
                    setPulse(data);
                }
            } catch (err) {
                console.error("Failed to fetch shop pulse", err);
            }
        };

        fetchPulse();
        const interval = setInterval(fetchPulse, 5000); // Poll every 5s for livelier feel
        return () => clearInterval(interval);
    }, []);

    const handleQuickOrder = () => {
        // Placeholder for quick re-order logic
        // In a real app, this would POST the last order drinkType
        alert("Quick Re-order feature coming soon!");
    };

    return (
        <div className="relative h-[85vh] flex items-center justify-center overflow-hidden font-sans">
            {/* Background Gradient & Effects */}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-900 z-0" />
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 z-0" />

            {/* Animated Glow Orbs */}
            <motion.div
                animate={{ x: [0, 100, 0], y: [0, -50, 0], scale: [1, 1.2, 1] }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl z-0"
            />
            <motion.div
                animate={{ x: [0, -100, 0], y: [0, 50, 0], scale: [1, 1.3, 1] }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl z-0"
            />

            {/* Content */}
            <div className="relative z-10 text-center px-4 w-full max-w-4xl">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="mb-8"
                >
                    <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 mb-2 drop-shadow-2xl">
                        {greeting},
                    </h1>
                    <h2 className="text-4xl md:text-5xl font-light text-white">
                        {user ? user.name.split(' ')[0] : 'Coffee Lover'}
                    </h2>
                </motion.div>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className="text-xl text-gray-400 mb-12 font-light max-w-2xl mx-auto"
                >
                    Fuel your ambition with our premium selection.
                    <br /><span className="text-cyan-400 font-medium">Skip the line logic included.</span>
                </motion.p>

                {/* Live Pulse Badge */}
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="inline-flex items-center gap-6 bg-white/5 backdrop-blur-xl rounded-full px-8 py-4 border border-white/10 mb-16 shadow-[0_0_30px_rgba(0,0,0,0.5)] hover:border-white/20 transition-all cursor-default"
                >
                    <div className="flex items-center gap-3">
                        <span className="relative flex h-4 w-4">
                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${pulse.currentWaitTime > 10 ? 'bg-red-400' : 'bg-green-400'}`}></span>
                            <span className={`relative inline-flex rounded-full h-4 w-4 ${pulse.currentWaitTime > 10 ? 'bg-red-500' : 'bg-green-500'}`}></span>
                        </span>
                        <div className="text-left">
                            <p className="text-gray-400 text-xs uppercase tracking-wider font-bold">Est. Wait</p>
                            <p className="text-white font-bold text-xl leading-none">{pulse.currentWaitTime}<span className="text-sm font-normal text-gray-400">min</span></p>
                        </div>
                    </div>

                    <div className="w-px h-10 bg-white/10"></div>

                    <div className="flex items-center gap-3">
                        <div className="text-left">
                            <p className="text-gray-400 text-xs uppercase tracking-wider font-bold">Baristas</p>
                            <p className="text-white font-bold text-xl leading-none">{pulse.activeBaristas}</p>
                        </div>
                    </div>

                    <div className="w-px h-10 bg-white/10"></div>

                    <div className="flex items-center gap-3">
                        <div className="text-left">
                            <p className="text-gray-400 text-xs uppercase tracking-wider font-bold">In Queue</p>
                            <p className="text-white font-bold text-xl leading-none">{pulse.queueLength || 0}</p>
                        </div>
                    </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="flex flex-col md:flex-row gap-6 justify-center items-center"
                >
                    <button
                        onClick={() => navigate('/menu')}
                        className="group relative px-10 py-5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-lg rounded-2xl transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_40px_rgba(6,182,212,0.6)] transform hover:-translate-y-1 overflow-hidden"
                    >
                        <span className="relative z-10 flex items-center gap-2">
                            Start New Order
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transition-transform group-hover:translate-x-1" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </span>
                    </button>

                    <div className="flex gap-4">
                        <button
                            onClick={() => navigate('/queue')}
                            className="px-8 py-5 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-2xl border border-white/10 hover:border-white/30 backdrop-blur-sm transition-all transform hover:-translate-y-1"
                        >
                            View Queue
                        </button>

                        <button
                            onClick={handleQuickOrder}
                            className="px-6 py-5 bg-gradient-to-br from-purple-600/30 to-blue-600/30 hover:from-purple-600/50 hover:to-blue-600/50 text-purple-200 font-semibold rounded-2xl border border-purple-500/30 backdrop-blur-sm transition-all transform hover:-translate-y-1 flex items-center gap-2"
                            title="Re-order your favorite"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default HeroSection;
