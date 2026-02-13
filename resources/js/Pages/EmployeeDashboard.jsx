import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import Header from '../Components/Header';

export default function EmployeeDashboard({ employee, status, unreadNotifications = 0 }) {
    const [showSuccess, setShowSuccess] = useState(status === 'success');

    return (
        <div className="bg-white min-h-screen">
            <div className="bg-[#091538] min-h-screen text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                <Head title="Employee Dashboard" />

                <Header
                    user={employee}
                    role="employee"
                    accountLabel="Employee Account"
                    unreadNotifications={unreadNotifications}
                />

                <main className="w-full mt-20 px-8 py-24">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-24 gap-y-16 place-items-center">
                        <Link
                            href="/employee/human-resources/request"
                            className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                        >
                            <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Human Resources</span>
                        </Link>
                        <Link
                            href="/employee/budget/request"
                            className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                        >
                            <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Budget</span>
                        </Link>
                        <Link
                            href="/employee/supplies/request"
                            className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                        >
                            <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Supplies</span>
                        </Link>
                        <Link
                            href="/employee/accounting/request"
                            className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                        >
                            <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Accounting</span>
                        </Link>
                        <button
                            type="button"
                            className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                        >
                            <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Accounting</span>
                        </button>
                        <Link
                            href="/employee/review-log"
                            className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                        >
                            <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Records</span>
                        </Link>
                        <Link
                            href="/employee/procurement/request"
                            className="w-full max-w-[420px] h-[120px] bg-white rounded-[20px] shadow-2xl flex items-center justify-center relative transition-all hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-blue-200"
                        >
                            <span className="font-black text-[#091538] text-2xl uppercase tracking-tight">Procurement</span>
                        </Link>
                    </div>
                </main>
            </div>
        </div>
    );
}