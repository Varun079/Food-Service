import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const DRINK_TYPES = [
    { id: 'COLD_BREW', name: 'Cold Brew', prep: 1, price: 120 },
    { id: 'ESPRESSO', name: 'Espresso', prep: 2, price: 150 },
    { id: 'AMERICANO', name: 'Americano', prep: 2, price: 140 },
    { id: 'CAPPUCCINO', name: 'Cappuccino', prep: 4, price: 180 },
    { id: 'LATTE', name: 'Latte', prep: 4, price: 200 },
    { id: 'MOCHA', name: 'Mocha', prep: 6, price: 250 },
    { id: 'SPECIALTY', name: 'Signature Specialty', prep: 6, price: 250 },
];

const Menu = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const user = JSON.parse(localStorage.getItem('user'));

    const placeOrder = async (drinkType) => {
        if (!user) {
            alert("Please login first!");
            navigate('/login');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`http://localhost:8080/api/orders?userId=${user.userId}&drinkType=${drinkType}`, {
                method: 'POST'
            });

            if (res.ok) {
                navigate('/queue');
            } else {
                alert("Failed to place order.");
            }
        } catch (err) {
            console.error(err);
            alert("Error connecting to server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-black text-white pt-24 px-4 overflow-y-auto">
            {/* Back Button */}
            <button
                onClick={() => navigate(-1)}
                className="absolute top-24 left-8 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                aria-label="Go Back"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>

            <h1 className="text-4xl font-bold text-center mb-12 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                Select Your Fuel
            </h1>

            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
                {DRINK_TYPES.map((drink) => (
                    <div
                        key={drink.id}
                        onClick={() => placeOrder(drink.id)}
                        className="group relative cursor-pointer"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <div className="relative bg-gray-900 border border-white/10 p-8 rounded-2xl hover:-translate-y-2 transition-transform duration-300">
                            <h3 className="text-2xl font-bold mb-2">{drink.name}</h3>
                            <div className="flex justify-between items-end">
                                <div>
                                    <p className="text-gray-400 text-sm">Prep time: {drink.prep}m</p>
                                    <p className="text-xl font-mono text-cyan-300 mt-2">₹{drink.price}</p>
                                </div>
                                <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-cyan-500 group-hover:text-black transition-colors">
                                    +
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {loading && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                    <div className="text-2xl font-bold animate-pulse">Sending Order...</div>
                </div>
            )}
        </div>
    );
};

export default Menu;
