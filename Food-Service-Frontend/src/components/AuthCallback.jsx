import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const AuthCallback = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    useEffect(() => {
        const token = searchParams.get('token');
        const userId = searchParams.get('userId');
        const name = searchParams.get('name');

        if (token && userId && name) {
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify({ userId, name, token }));

            // Small delay to ensure storage is set before redirect
            setTimeout(() => {
                navigate('/queue');
            }, 100);
        } else {
            navigate('/login');
        }
    }, [searchParams, navigate]);

    return (
        <div className="min-h-screen bg-black flex items-center justify-center text-white">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4"></div>
                <p className="text-gray-400">Authenticating...</p>
            </div>
        </div>
    );
};

export default AuthCallback;
