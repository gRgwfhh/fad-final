import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Header from '../../Components/Header';
import { BarChart2, User } from 'lucide-react';
import ManageDesignationsCard from './ManageDesignations';
import Offices from './Offices';

export default function AdminDashboard() {
    const { admin, statistics = {}, auditLogs = [], pendingRequests = [], completedRequests = [], archivedRequests = [] } = usePage().props;
    const [activeTab, setActiveTab] = useState(null);
    const [activeView, setActiveView] = useState(null); // For modular cards below audit logs
    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleString('en-PH', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit', hour12: true
        });
    };

    // Helper to switch tabs and reset page
    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setActiveView(null); // Only one card/tab active at a time
        setCurrentPage(1);
    };

    // Handler for modular card activation
    const handleActivateView = (view) => {
        setActiveView(view);
        setActiveTab(null); // Only one card/tab active at a time
    };

    // Pagination logic
    const getActiveData = () => {
        if (activeTab === 'audit') return auditLogs;
        if (activeTab === 'pending') return pendingRequests;
        if (activeTab === 'completed') return completedRequests;
        if (activeTab === 'archives') return archivedRequests;
        return [];
    };

    const data = getActiveData();
    const totalPages = Math.ceil(data.length / itemsPerPage);
    const paginatedData = data.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const renderTable = () => {
        if (!activeTab) return null;
        return (
            <div className="flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-white border-b border-gray-200">
                            <tr>
                                {activeTab === 'audit' ? (
                                    <>
                                        <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Role</th>
                                        <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">User</th>
                                        <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Date/Time (PHT)</th>
                                        <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Action</th>
                                    </>
                                ) : (
                                    <>
                                        <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Request ID</th>
                                        <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">User</th>
                                        <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Type</th>
                                        <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Date/Time (PHT)</th>
                                        <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Status</th>
                                    </>
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginatedData.length > 0 ? paginatedData.map((item, idx) => (
                                <tr key={idx} className="hover:bg-blue-50/30 transition-colors group">
                                    {activeTab === 'audit' ? (
                                        <>
                                            <td className="px-8 py-4 text-sm text-[#091538]">{item.role}</td>
                                            <td className="px-8 py-4 text-sm text-[#091538]">{item.user_name}</td>
                                            <td className="px-8 py-4 text-sm text-gray-600">{formatDate(item.created_at)}</td>
                                            <td className="px-8 py-4 text-sm text-gray-600">{item.action}</td>
                                        </>
                                    ) : (
                                        <>
                                            <td className="px-8 py-4 text-sm font-black text-[#091538]">#{item.id}</td>
                                            <td className="px-8 py-4 text-sm text-gray-700 font-bold">{item.first_name} {item.last_name}</td>
                                            <td className="px-8 py-4 text-sm text-gray-600">{item.form_type || 'General'}</td>
                                            <td className="px-8 py-4 text-sm text-gray-600">{formatDate(item.created_at)}</td>
                                            <td className="px-8 py-4">
                                                <span className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                                    item.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 
                                                    item.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                        </>
                                    )}
                                </tr>
                            )) : (
                                <tr><td colSpan="5" className="px-8 py-16 text-center text-gray-400 italic text-sm">No data available in this view.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="bg-white px-8 py-4 flex justify-between items-center border-t border-gray-100 rounded-b-[2rem]">
                        <span className="text-xs font-bold text-gray-500">Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, data.length)} of {data.length} items</span>
                        <div className="flex gap-1">
                            <button 
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                disabled={currentPage === 1}
                                className="px-5 py-2 bg-gray-100 border border-gray-300 rounded-full text-xs font-black disabled:opacity-50"
                            >Previous</button>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                <button
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    className={`px-4 py-2 rounded-full font-black text-xs transition-all ${
                                        currentPage === page
                                            ? 'bg-[#091538] text-white'
                                            : 'bg-gray-100 text-[#091538] hover:bg-gray-200'
                                    }`}
                                >
                                    {page}
                                </button>
                            ))}
                            <button 
                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                disabled={currentPage === totalPages}
                                className="px-5 py-2 bg-gray-100 border border-gray-300 rounded-full text-xs font-black disabled:opacity-50"
                            >Next</button>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Admin Dashboard" />
            <Header user={admin} role="admin" accountLabel="Admin Account" />

            <main className="max-w-[1600px] mx-auto px-8 py-10 space-y-10">
                {/* SECTION 1: TOP GRID */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    {/* LEFT CARD: REQUESTS STATISTICS */}
                    <div className="bg-white rounded-[1.25rem] shadow-xl p-8 border border-white">
                        <h2 className="text-[#091538] font-black uppercase text-sm tracking-widest mb-6">Requests Statistics</h2>
                        <div className="grid grid-cols-2 gap-x-10 gap-y-8">
                            {[
                                { label: 'Overall Requests', value: statistics.total_requests, color: 'text-[#091538]' },
                                { label: 'Pending Requests', value: statistics.pending_requests, color: 'text-[#091538]' },
                                { label: 'Approved Requests', value: statistics.completed_requests, color: 'text-[#091538]' },
                                { label: 'Rejected Requests', value: statistics.rejected_requests, color: 'text-[#091538]' },
                            ].map((stat, i) => (
                                <div key={i} className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center">
                                        <BarChart2 className="w-7 h-7 text-gray-400" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.label}</span>
                                        <span className={`text-3xl font-black ${stat.color}`}>{stat.value || 0}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* RIGHT CARD: ACCOUNT STATISTICS & ACTIONS */}
                    <div className="bg-white rounded-[1.25rem] shadow-xl p-8 border border-white flex flex-col justify-between">
                        <h2 className="text-[#091538] font-black uppercase text-sm tracking-widest mb-6">Account Statistics</h2>
                        <div className="grid grid-cols-2 gap-x-10 gap-y-8 mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center">
                                    <User className="w-7 h-7 text-gray-400" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Heads</span>
                                    <span className="text-2xl font-black text-[#091538]">{statistics.totalHeads || 0}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center">
                                    <User className="w-7 h-7 text-gray-400" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Employees</span>
                                    <span className="text-2xl font-black text-[#091538]">{statistics.totalEmployees || 0}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-8 justify-center py-6">
                            <Link href="/register-head" className="min-w-[260px] px-12 py-4 rounded-full font-black text-[15px] tracking-widest uppercase border-2 border-white bg-[#091538] text-white text-center hover:bg-[#15244d] transition-all focus:outline-none">REGISTER ACCOUNT</Link>
                            <button className="min-w-[260px] px-12 py-4 rounded-full font-black text-[15px] tracking-widest uppercase border-2 border-white bg-[#091538] text-white hover:bg-[#15244d] transition-all focus:outline-none">ACCOUNTS</button>
                            <button
                                className="min-w-[260px] px-12 py-4 rounded-full font-black text-[15px] tracking-widest uppercase border-2 border-white bg-[#091538] text-white hover:bg-[#15244d] transition-all focus:outline-none"
                                onClick={() => handleActivateView('manage_designations')}
                            >
                                MANAGE DESIGNATIONS
                            </button>
                            <button
                                className="min-w-[260px] px-12 py-4 rounded-full font-black text-[15px] tracking-widest uppercase border-2 border-white bg-[#091538] text-white hover:bg-[#15244d] transition-all focus:outline-none"
                                onClick={() => handleActivateView('manage_offices')}
                            >
                                MANAGE OFFICES
                            </button>
                        </div>
                    </div>
                </section>

                {/* SECTION 2: NAVIGATION TABS */}
                <section className="flex flex-wrap justify-center gap-8 py-6">
                    {[
                        { id: 'audit', label: 'AUDIT LOGS' },
                        { id: 'pending', label: 'PENDING REQUESTS' },
                        { id: 'completed', label: 'COMPLETED REQUESTS' },
                        { id: 'archives', label: 'ARCHIVES REQUESTS' }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => handleTabChange(tab.id)}
                            className={`min-w-[260px] px-12 py-4 rounded-full font-black text-[15px] tracking-widest uppercase border-2 border-white transition-all duration-200 text-center focus:outline-none ${
                                activeTab === tab.id
                                    ? 'bg-white text-[#091538] shadow-none'
                                    : 'bg-transparent text-white hover:bg-white/10 shadow-none'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </section>

                {/* SECTION 3: DATA TABLE OR MANAGE DESIGNATIONS CARD */}
                <div className="w-full">
                    {activeView === 'manage_designations' ? (
                        <ManageDesignationsCard admin={admin} onClose={() => setActiveView(null)} />
                    ) : activeView === 'manage_offices' ? (
                        <Offices admin={admin} onClose={() => setActiveView(null)} />
                    ) : (
                        activeTab && (
                            <section className="bg-white rounded-[1.25rem] shadow-2xl overflow-hidden border border-white animate-in fade-in slide-in-from-bottom-10 duration-700 w-full">
                                <div className="bg-white px-10 py-6 flex justify-between items-center border-b border-gray-100">
                                    <h3 className="text-[#091538] font-black uppercase text-[15px] tracking-[0.3em]">
                                        {activeTab.replace('_', ' ')} DATA VIEW
                                    </h3>
                                    <button
                                        onClick={() => setActiveTab(null)}
                                        className="text-gray-400 hover:text-[#091538] px-4 py-2 rounded-full text-[13px] font-black uppercase tracking-widest transition-all"
                                        style={{ background: 'transparent', border: 'none' }}
                                    >Close ✕</button>
                                </div>
                                {renderTable()}
                            </section>
                        )
                    )}
                </div>
            </main>
        </div>
    );
}