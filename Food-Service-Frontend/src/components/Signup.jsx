import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Signup = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:8080/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password }),
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.removeItem('token'); // Don't auto-login
                localStorage.removeItem('user');
                alert('Signup successful! Please login.');
                navigate('/login');
            } else {
                alert('Signup failed');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-black text-white">
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-xl shadow-2xl w-96 border border-white/20">
                <h2 className="text-3xl font-bold mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                    Join Bean & Brew
                </h2>
                <form onSubmit={handleSignup} className="space-y-4">
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Name</label>
                        <input
                            type="text"
                            placeholder="John Doe"
                            className="w-full p-2 rounded bg-black/50 border border-gray-600 focus:border-cyan-400 focus:outline-none text-white"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Email</label>
                        <input
                            type="email"
                            placeholder="user@example.com"
                            className="w-full p-2 rounded bg-black/50 border border-gray-600 focus:border-cyan-400 focus:outline-none text-white"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Password</label>
                        <input
                            type="password"
                            placeholder="••••••"
                            className="w-full p-2 rounded bg-black/50 border border-gray-600 focus:border-cyan-400 focus:outline-none text-white"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-2 px-4 bg-gradient-to-r from-purple-600 to-cyan-600 rounded font-bold hover:from-purple-500 hover:to-cyan-500 transition-all transform hover:scale-105"
                    >
                        Sign Up
                    </button>
                </form>
                <p className="mt-4 text-center text-sm text-gray-400">
                    Already have an account? <Link to="/login" className="text-cyan-400 hover:text-cyan-300">Login</Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;
