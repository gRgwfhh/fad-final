import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';

export default function ChangePassword() {
    const [email, setEmail] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('red');
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setErrors({});
        setMessage('');
        setLoading(true);

        const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

        try {
            const res = await fetch('/admin/change-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': token,
                },
                body: JSON.stringify({
                    email,
                    current_password: currentPassword,
                    new_password: newPassword,
                    confirm_password: confirmPassword,
                }),
            });

            if (res.status === 200) {
                const data = await res.json();
                setMessage(data.message || 'Password updated.');
                setMessageType(data.type || 'green');
                setEmail('');
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
                return;
            }

            if (res.status === 422) {
                const data = await res.json();
                if (data.errors) {
                    setErrors(data.errors);
                    setMessage(Object.values(data.errors)[0][0]);
                    setMessageType('red');
                } else if (data.message) {
                    setMessage(data.message);
                    setMessageType('red');
                }
                return;
            }

            setMessage('Unexpected error.');
            setMessageType('red');
        } catch (err) {
            setMessage('Network error.');
            setMessageType('red');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-[#091538] h-screen w-screen flex items-center justify-center relative" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Admin Change Password" />

            <Link href="/admin/create" className="absolute top-8 left-8 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
            </Link>

            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-10">
                <h1 className="text-3xl font-black text-[#091538] mb-6 uppercase tracking-wide">Change Admin Password</h1>

                {message !== '' && (
                    <div className={`mb-4 px-4 py-3 rounded ${messageType === 'green' ? 'bg-green-100 border border-green-400 text-green-700' : 'bg-red-100 border border-red-400 text-red-700'}`}>
                        {message}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Email"
                            required
                            className="w-full p-3 rounded-lg bg-[#f1f3f6] outline-none"
                        />
                        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email[0]}</p>}
                    </div>

                    <div>
                        <input
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            placeholder="Current Password"
                            required
                            className="w-full p-3 rounded-lg bg-[#f1f3f6] outline-none"
                        />
                        {errors.current_password && <p className="text-red-500 text-sm mt-1">{errors.current_password[0]}</p>}
                    </div>

                    <div>
                        <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New Password"
                            required
                            className="w-full p-3 rounded-lg bg-[#f1f3f6] outline-none"
                        />
                        {errors.new_password && <p className="text-red-500 text-sm mt-1">{errors.new_password[0]}</p>}
                    </div>

                    <div>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter Password"
                            required
                            className="w-full p-3 rounded-lg bg-[#f1f3f6] outline-none"
                        />
                        {errors.confirm_password && <p className="text-red-500 text-sm mt-1">{errors.confirm_password[0]}</p>}
                    </div>

                    <div className="flex justify-center pt-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-[#091538] text-white font-black px-10 py-3 rounded-lg text-xl hover:opacity-90 transform hover:scale-105 transition-all shadow-md uppercase disabled:opacity-50"
                        >
                            {loading ? 'Updating...' : 'Change Password'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
