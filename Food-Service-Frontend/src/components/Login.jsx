import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:8080/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('token', data.token); // Store JWT
                localStorage.setItem('user', JSON.stringify(data));
                navigate('/queue');
            } else {
                alert('Login failed');
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-black text-white">
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-xl shadow-2xl w-96 border border-white/20">
                <h2 className="text-3xl font-bold mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                    Welcome Back
                </h2>
                <form onSubmit={handleLogin} className="space-y-4">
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
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-600"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-black text-gray-400">Or continue with</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <a
                            href="http://localhost:8080/oauth2/authorization/google"
                            className="flex items-center justify-center py-2 px-4 border border-gray-600 rounded bg-white/5 hover:bg-white/10 transition-colors"
                        >
                            <span className="text-white font-medium">Google</span>
                        </a>
                        <a
                            href="http://localhost:8080/oauth2/authorization/github"
                            className="flex items-center justify-center py-2 px-4 border border-gray-600 rounded bg-white/5 hover:bg-white/10 transition-colors"
                        >
                            <span className="text-white font-medium">GitHub</span>
                        </a>
                    </div>

                    <button
                        type="submit"
                        className="w-full py-2 px-4 bg-gradient-to-r from-purple-600 to-cyan-600 rounded font-bold hover:from-purple-500 hover:to-cyan-500 transition-all transform hover:scale-105"
                    >
                        Login
                    </button>
                </form>
                <p className="mt-4 text-center text-sm text-gray-400">
                    Don't have an account? <Link to="/signup" className="text-cyan-400 hover:text-cyan-300">Sign Up</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
