import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [showAccount, setShowAccount] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (!user) return null;

    return (
        <nav className="bg-black/50 backdrop-blur-md border-b border-white/10 p-4 fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-8">
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400 cursor-pointer" onClick={() => navigate('/queue')}>
                Bean & Brew
            </h1>

            <div className="flex items-center gap-6">
                <div
                    className="flex items-center gap-3 cursor-pointer group"
                    onClick={() => setShowAccount(!showAccount)}
                >
                    <div className="text-right hidden md:block">
                        <p className="text-white font-bold text-sm group-hover:text-cyan-400 transition-colors">{user.name}</p>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded border border-yellow-500/20">
                            Gold Member
                        </span>
                    </div>
                    <div className="relative">
                        <img
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                            alt="Avatar"
                            className="w-10 h-10 rounded-full border-2 border-white/20 group-hover:border-cyan-400 transition-colors"
                        />
                        <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border border-black"></span>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="bg-red-500/20 hover:bg-red-500/40 text-red-300 px-4 py-2 rounded-lg border border-red-500/50 transition-all font-bold text-sm hidden md:block"
                >
                    Logout
                </button>
            </div>

            {/* Account Modal */}
            {showAccount && (
                <div className="absolute top-20 right-8 bg-gray-900 border border-white/20 p-6 rounded-xl shadow-2xl w-72 backdrop-blur-xl z-[100]">
                    <div className="flex items-center gap-4 mb-6 pb-4 border-b border-white/10">
                        <img
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                            alt="Avatar"
                            className="w-16 h-16 rounded-full border-2 border-cyan-500"
                        />
                        <div>
                            <h3 className="text-lg font-bold text-white">{user.name}</h3>
                            <span className="text-xs bg-yellow-500 text-black px-2 py-0.5 rounded font-bold">GOLD TIER</span>
                        </div>
                    </div>

                    <div className="space-y-3 text-gray-300 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-500">Member ID</span>
                            <span className="font-mono text-white">#{user.userId}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Points</span>
                            <span className="font-bold text-cyan-400">1,250 pts</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Free Drink</span>
                            <span className="font-bold text-green-400">Available</span>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="w-full mt-6 bg-red-600 hover:bg-red-500 text-white py-2 rounded-lg font-bold transition-colors"
                    >
                        Sign Out
                    </button>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
