import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import Header from '../Components/Header';

export default function EmployeeDashboard({ employee, status }) {
    const [showSuccess, setShowSuccess] = useState(status === 'success');

    return (
        <div className="bg-white min-h-screen">
            <div className="bg-[#091538] min-h-screen text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                <Head title="Employee Dashboard" />

                <Header
                    user={employee}
                    role="employee"
                    accountLabel="Employee Account"
                />

                <main className="max-w-6xl mx-auto mt-20 px-8 py-24">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-24 gap-y-16 place-items-center">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative">
                                <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">TEST</span>
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        </div>
    );
}