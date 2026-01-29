import React from 'react';
import { Head, useForm } from '@inertiajs/react';

export default function RegisterHead() {
    const { data, setData, post, processing, errors } = useForm({
        first_name: '',
        last_name: '',
        department: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/register-head');
    };

    return (
        <div className="bg-[#091538] min-h-screen flex items-center justify-center p-6" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Head Registration - FAD Portal" />

            <div className="bg-white w-full max-w-lg p-10 rounded-2xl shadow-2xl">
                <h1 className="text-4xl font-black text-[#091538] mb-2 uppercase tracking-tight">Head Account</h1>
                <p className="text-gray-400 font-bold mb-8 text-sm uppercase">Administrative Access Only</p>

                {Object.keys(errors).length > 0 && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 w-full text-center text-sm">
                        {Object.values(errors)[0]}
                    </div>
                )}

                <form onSubmit={submit} className="w-full space-y-4">
                    <input type="text" name="first_name" placeholder="First Name" required
                        className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none" onChange={e => setData('first_name', e.target.value)} />

                    <input type="text" name="last_name" placeholder="Last Name" required
                        className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none" onChange={e => setData('last_name', e.target.value)} />

                    <input type="text" name="department" placeholder="Department (e.g., Finance, Admin)" required
                        className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none" onChange={e => setData('department', e.target.value)} />

                    <input type="email" name="email" placeholder="Official Email" required
                        className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none" onChange={e => setData('email', e.target.value)} />

                    <input type="password" name="password" placeholder="Password" required
                        className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none" onChange={e => setData('password', e.target.value)} />

                    <input type="password" name="password_confirmation" placeholder="Confirm Password" required
                        className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none" onChange={e => setData('password_confirmation', e.target.value)} />

                    <div className="flex flex-col items-center pt-4">
                        <button type="submit" disabled={processing}
                            className="bg-[#091538] text-white font-black px-12 py-3 rounded-xl text-xl hover:opacity-90 transform hover:scale-105 transition-all shadow-lg uppercase">
                            Register Head
                        </button>

                        <p className="mt-6 text-sm font-bold text-gray-500">
                            <a href="/login" className="text-[#091538] hover:underline uppercase">Return to Login</a>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}