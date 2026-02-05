import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Header from '../../Components/Header';

export default function AuditLogs() {
    const { admin, logs = [], statistics = {} } = usePage().props;
    const [filter, setFilter] = useState('all'); // all, head, employee

    const filteredLogs = filter === 'all' ? logs : logs.filter(log => log.role === filter);

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Audit Logs" />

            <Header
                user={admin}
                role="admin"
                accountLabel="Admin Account"
            />

            <main className="px-10 py-10">
                {/* Statistics Overview */}
                <section className="bg-white rounded-2xl shadow-2xl border border-white/70 max-w-7xl mx-auto">
                    <div className="px-8 pt-6 pb-3">
                        <h2 className="text-[#091538] font-black uppercase text-sm tracking-widest">Statistics Overview</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-8 pb-8">
                        {[
                            { label: 'Overall Requests', value: statistics.total_requests || 0 },
                            { label: 'Pending Requests', value: statistics.pending_requests || 0 },
                            { label: 'Approved/Completed Requests', value: statistics.completed_requests || 0 },
                        ].map((item) => (
                            <div key={item.label} className="flex items-center gap-6">
                                <div className="w-20 h-20 rounded-full bg-gray-300" />
                                <div>
                                    <p className="text-xs uppercase text-gray-500 font-bold tracking-widest">{item.label}</p>
                                    <p className="text-3xl font-black text-[#091538] mt-2">{item.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Action Cards */}
                <section className="max-w-7xl mx-auto mt-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <Link href="/admin/manage-accounts" className="bg-white rounded-2xl shadow-2xl p-8 flex items-center gap-8 hover:opacity-90 transition-opacity">
                            <div className="w-20 h-20 rounded-full bg-gray-300" />
                            <span className="text-[#091538] font-black uppercase tracking-widest">Manage Accounts</span>
                        </Link>

                        <Link href="/register-head" className="bg-white rounded-2xl shadow-2xl p-8 flex items-center gap-8 hover:opacity-90 transition-opacity">
                            <div className="w-20 h-20 rounded-full bg-gray-300" />
                            <span className="text-[#091538] font-black uppercase tracking-widest">Register Account</span>
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
                        <div className="bg-white rounded-full shadow-xl px-6 py-3 text-center border-2 border-[#091538]">
                            <span className="text-[#091538] font-black uppercase text-xs tracking-widest">Audit Logs</span>
                        </div>
                        <Link href="/admin/pending-requests" className="bg-white rounded-full shadow-xl px-6 py-3 text-center hover:opacity-90 transition-opacity">
                            <span className="text-[#091538] font-black uppercase text-xs tracking-widest">Pending Requests</span>
                        </Link>
                        <Link href="/admin/completed-requests" className="bg-white rounded-full shadow-xl px-6 py-3 text-center hover:opacity-90 transition-opacity">
                            <span className="text-[#091538] font-black uppercase text-xs tracking-widest">Completed Requests</span>
                        </Link>
                        <div className="bg-white rounded-full shadow-xl px-6 py-3 text-center">
                            <span className="text-[#091538] font-black uppercase text-xs tracking-widest">Archives</span>
                        </div>
                    </div>
                </section>

                {/* Audit Logs Table */}
                <section className="bg-white rounded-2xl shadow-2xl max-w-7xl mx-auto mt-12 overflow-hidden">
                    <div className="px-8 pt-6 pb-4 flex justify-between items-center border-b border-gray-200">
                        <h2 className="text-[#091538] font-black uppercase text-sm tracking-widest">Audit Logs</h2>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setFilter('all')}
                                className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all ${
                                    filter === 'all'
                                        ? 'bg-[#091538] text-white'
                                        : 'bg-gray-200 text-[#091538] hover:bg-gray-300'
                                }`}
                            >
                                All
                            </button>
                            <button
                                onClick={() => setFilter('head')}
                                className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all ${
                                    filter === 'head'
                                        ? 'bg-[#091538] text-white'
                                        : 'bg-gray-200 text-[#091538] hover:bg-gray-300'
                                }`}
                            >
                                Heads
                            </button>
                            <button
                                onClick={() => setFilter('employee')}
                                className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all ${
                                    filter === 'employee'
                                        ? 'bg-[#091538] text-white'
                                        : 'bg-gray-200 text-[#091538] hover:bg-gray-300'
                                }`}
                            >
                                Employees
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b-2 border-gray-200 bg-gray-50">
                                    <th className="px-8 py-4 text-left">
                                        <span className="text-[#091538] font-black uppercase text-xs tracking-widest">Role</span>
                                    </th>
                                    <th className="px-8 py-4 text-left">
                                        <span className="text-[#091538] font-black uppercase text-xs tracking-widest">User</span>
                                    </th>
                                    <th className="px-8 py-4 text-left">
                                        <span className="text-[#091538] font-black uppercase text-xs tracking-widest">Date/Time</span>
                                    </th>
                                    <th className="px-8 py-4 text-left">
                                        <span className="text-[#091538] font-black uppercase text-xs tracking-widest">Action</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredLogs.length > 0 ? (
                                    filteredLogs.map((log) => (
                                        <tr key={log.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                                            <td className="px-8 py-4">
                                                <span className="text-[#091538] font-semibold capitalize text-sm">{log.role}</span>
                                            </td>
                                            <td className="px-8 py-4">
                                                <span className="text-[#091538] font-semibold text-sm">{log.user}</span>
                                            </td>
                                            <td className="px-8 py-4">
                                                <span className="text-gray-600 text-sm">{new Date(log.logged_at).toLocaleString()}</span>
                                            </td>
                                            <td className="px-8 py-4">
                                                <span className="text-gray-700 text-sm font-medium">{log.action}</span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="px-8 py-8 text-center">
                                            <span className="text-gray-500 text-sm">No audit logs found</span>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}
