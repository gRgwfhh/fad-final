import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

export default function CreateAdmin() {
    const { props } = usePage();
    const success = props?.flash?.success;

    const { data, setData, post, processing, errors, reset } = useForm({
        firstname: '',
        lastname: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/admin/register', {
            onSuccess: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="bg-[#091538] min-h-screen flex items-center justify-center p-6" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Create Admin Account" />

            <div className="bg-white w-full max-w-lg p-10 rounded-2xl shadow-2xl">
                <h1 className="text-4xl font-black text-[#091538] mb-2 uppercase tracking-tight">Admin Account</h1>
                <p className="text-gray-400 font-bold mb-6 text-sm uppercase">Create a new admin</p>

                {success && (
                    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded mb-4 w-full text-center text-sm">
                        {success}
                    </div>
                )}

                {Object.keys(errors).length > 0 && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 w-full text-center text-sm">
                        {Object.values(errors)[0]}
                    </div>
                )}

                <form onSubmit={submit} className="w-full space-y-4">
                    <input
                        type="text"
                        name="firstname"
                        placeholder="First Name"
                        required
                        className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none"
                        value={data.firstname}
                        onChange={(e) => setData('firstname', e.target.value)}
                    />
                    {errors.firstname && <p className="text-red-500 text-sm mt-1">{errors.firstname}</p>}

                    <input
                        type="text"
                        name="lastname"
                        placeholder="Last Name"
                        required
                        className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none"
                        value={data.lastname}
                        onChange={(e) => setData('lastname', e.target.value)}
                    />
                    {errors.lastname && <p className="text-red-500 text-sm mt-1">{errors.lastname}</p>}

                    <input
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        required
                        className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                    />
                    {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        required
                        className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                    />
                    {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}

                    <input
                        type="password"
                        name="password_confirmation"
                        placeholder="Confirm Password"
                        required
                        className="w-full p-4 rounded-lg bg-[#f1f3f6] outline-none"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                    />
                    {errors.password_confirmation && (
                        <p className="text-red-500 text-sm mt-1">{errors.password_confirmation}</p>
                    )}

                    <div className="flex flex-col items-center pt-4">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-[#091538] text-white font-black px-12 py-3 rounded-xl text-xl hover:opacity-90 transform hover:scale-105 transition-all shadow-lg uppercase"
                        >
                            Create Admin
                        </button>

                        <div className="mt-6 text-sm font-bold text-gray-500 uppercase space-x-4">
                            <Link href="/admin/reset-password" className="text-[#091538] hover:underline">Reset Password</Link>
                            <span>|</span>
                            <Link href="/admin/change-password" className="text-[#091538] hover:underline">Change Password</Link>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
