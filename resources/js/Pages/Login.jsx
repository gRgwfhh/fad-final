import React, { useState } from 'react';
import { Link, Head } from '@inertiajs/react';

export default function Login() {
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');

    const submitLogin = async (e) => {
        e.preventDefault();
        setError('');

        const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

        if (!token) {
            setError('CSRF token not found. Please refresh the page and try again.');
            return;
        }

        try {
            const res = await fetch('/custom-login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': token,
                },
                body: JSON.stringify(form),
            });

            const data = await res.json().catch(() => ({}));

            if (res.ok && data.redirect) {
                window.location.href = data.redirect;
                return;
            }

            if (data.errors?.email?.[0]) {
                setError(data.errors.email[0]);
                return;
            }

            setError('Login failed. Please try again.');
        } catch (err) {
            setError('An unexpected error occurred. Please try again later.');
        }
    };

    return (
        <div className="bg-[#091538] h-screen w-screen flex items-center justify-center overflow-hidden relative" 
             style={{ fontFamily: "'Kanit', 'Montserrat', sans-serif" }}>
            <Head title="Finance and Administrative Division Document Request Portal" />

            <div className="w-full h-full flex flex-row">
                
                {/* LEFT PANEL: The Curve Logic from your PHP & Image */}
                <div 
                    className="bg-white w-[55%] h-full flex flex-col items-center justify-center px-12 relative z-10"
                    style={{ 
                        borderBottomRightRadius: '110% 120%', 
                        borderTopRightRadius: '50% 50%' 
                    }}
                >
                    <div className="max-w-4xl text-center">
                        {/* Title: 50px size and 70px line-height from your PHP style */}
                        <h1 className="text-[50px] leading-[70px] font-[900] text-[#091538] uppercase tracking-[-2px]">
                            FINANCE AND ADMINISTRATIVE<br />
                            DIVISION DOCUMENT REQUEST<br />
                            PORTAL
                        </h1>

                        {/* Sign Up Box: Rounded-20px from your PHP style */}
                        <Link 
                            href="/register" 
                            className="inline-block bg-[#091538] text-white text-[20px] font-[900] px-10 py-[10px] rounded-[20px] mt-10 shadow-2xl hover:scale-105 transition-transform uppercase"
                        >
                            Sign Up
                        </Link>
                    </div>
                </div>

                {/* RIGHT PANEL: Form Area */}
                <div className="w-[45%] h-full flex flex-col items-center justify-center px-12 relative">
                    
                    {/* DMW Logo: size w-48 from your PHP */}
                    <div className="mb-10">
                        <img 
                            src="/images/dmw.png" 
                            alt="DMW Logo" 
                            className="w-48 h-48 object-contain drop-shadow-2xl" 
                        />
                    </div>

                    {/* The Square Decorators: From your image reference */}
                    <div className="flex space-x-4 mb-10">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="w-[35px] h-[35px] bg-[#666c7e] opacity-80"></div>
                        ))}
                    </div>

                    <div className="w-full max-w-md border-t border-gray-600 pt-10">
                        <form className="space-y-6" onSubmit={submitLogin}>
                            {/* Inputs: shadow-inner and text-18px from your PHP style */}
                            <input 
                                type="email" 
                                placeholder="Enter Email" 
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                className="w-full p-4 rounded-md text-gray-900 bg-white outline-none placeholder-gray-400 shadow-inner text-[18px] focus:ring-2 focus:ring-blue-500 transition-all" 
                            />

                            <input 
                                type="password" 
                                placeholder="Enter Password" 
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                className="w-full p-4 rounded-md text-gray-900 bg-white outline-none placeholder-gray-400 shadow-inner text-[18px] focus:ring-2 focus:ring-blue-500 transition-all" 
                            />

                            {error && (
                                <div className="text-red-400 text-sm font-bold text-center">
                                    {error}
                                </div>
                            )}

                            <div className="text-right">
                                <Link href="/forgot-password-custom" className="text-gray-400 text-sm hover:text-white transition-colors underline">
                                    Forgot Password?
                                </Link>
                            </div>

                            {/* Login Button: bg-white and text-2xl from your PHP style */}
                            <div className="flex justify-center pt-4">
                                <button 
                                    type="submit" 
                                    className="bg-white text-[#091538] font-black px-20 py-4 rounded-md text-2xl hover:bg-gray-100 transform hover:scale-105 transition-all shadow-xl uppercase"
                                >
                                    Login
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}