import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Header from '../../Components/Header';

export default function AdminDashboard() {
    const { admin, statistics = {}, auditLogs = [], pendingRequests = [], completedRequests = [], archivedRequests = [] } = usePage().props;
    const [activeTab, setActiveTab] = useState(null);
    
    // Pagination state for all tables
    const [auditPage, setAuditPage] = useState(1);
    const [pendingPage, setPendingPage] = useState(1);
    const [completedPage, setCompletedPage] = useState(1);
    const [archivedPage, setArchivedPage] = useState(1);
    const itemsPerPage = 5;

    /**
     * Formats date to Philippine Standard Time (PST)
     * Backend now sends correct timezone, so just format with en-PH locale
     */
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        
        const date = new Date(dateString);
        
        // Backend sends correct Asia/Manila time, just format with en-PH locale
        return date.toLocaleString('en-PH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    /**
     * Calculates time elapsed from "Now" (System Time) vs "Submitted Date"
     */
    const calculateTimeElapsed = (submittedDate) => {
        if (!submittedDate) return '-';
        
        const now = new Date(); // Current System Time
        const submitted = new Date(submittedDate);
        const diffMs = now - submitted;

        // Prevent negative time if system clock is slightly behind server
        if (diffMs < 0) return 'Just now';

        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffDays > 0) return `${diffDays}d ${diffHours % 24}h`;
        if (diffHours > 0) return `${diffHours}h ${diffMins % 60}m`;
        return `${diffMins}m`;
    };

    // Pagination helper
    const getPaginatedData = (data, page) => {
        const start = (page - 1) * itemsPerPage;
        return data.slice(start, start + itemsPerPage);
    };

    const getTotalPages = (dataLength) => {
        return Math.ceil(dataLength / itemsPerPage);
    };

    const renderTableContent = () => {
        let data = [];
        let currentPage = 1;
        let setCurrentPage = () => {};

        switch(activeTab) {
            case 'audit':
                data = auditLogs;
                currentPage = auditPage;
                setCurrentPage = setAuditPage;
                break;
            case 'pending':
                data = pendingRequests;
                currentPage = pendingPage;
                setCurrentPage = setPendingPage;
                break;
            case 'completed':
                data = completedRequests;
                currentPage = completedPage;
                setCurrentPage = setCompletedPage;
                break;
            case 'archives':
                data = archivedRequests;
                currentPage = archivedPage;
                setCurrentPage = setArchivedPage;
                break;
            default:
                return null;
        }

        const paginatedData = getPaginatedData(data, currentPage);
        const totalPages = getTotalPages(data.length);

        return (
            <div className="flex flex-col">
                {/* Table with scrollbar */}
                <div className="overflow-y-auto max-h-96 border-b border-gray-200">
                    {activeTab === 'audit' && (
                        <table className="w-full">
                            <thead className="sticky top-0 bg-white">
                                <tr className="border-b border-gray-300">
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">ROLE</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">USER</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">DATE/TIME (PHT)</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">ACTION</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedData.length > 0 ? (
                                    paginatedData.map((log, idx) => (
                                        <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm text-gray-700 capitalize">{log.role || '-'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{log.user_name || log.email || '-'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{formatDate(log.created_at)}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{log.action || '-'}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan="4" className="px-6 py-8 text-center text-gray-500">No audit logs found</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}

                    {activeTab === 'pending' && (
                        <table className="w-full">
                            <thead className="sticky top-0 bg-white">
                                <tr className="border-b border-gray-300">
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">REQUEST ID</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">REQUEST NAME</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">FORM TYPE</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">DATE SUBMITTED</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">TIME ELAPSED</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedData.length > 0 ? (
                                    paginatedData.map((req, idx) => (
                                        <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm text-gray-700 font-bold">#{req.id}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{req.title || '-'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{req.form_type || 'General'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{formatDate(req.submitted_at)}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700 font-semibold text-blue-600">{calculateTimeElapsed(req.submitted_at)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No pending requests</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}

                    {activeTab === 'completed' && (
                        <table className="w-full">
                            <thead className="sticky top-0 bg-white">
                                <tr className="border-b border-gray-300">
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">REQUEST ID</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">REQUESTER</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">FORM TYPE</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">SUBMITTED</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">COMPLETED</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedData.length > 0 ? (
                                    paginatedData.map((req, idx) => (
                                        <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm text-gray-700 font-bold">#{req.id}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{req.first_name} {req.last_name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{req.form_type || 'General'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{formatDate(req.submitted_at)}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{formatDate(req.completed_at)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No completed requests</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}

                    {activeTab === 'archives' && (
                        <table className="w-full">
                            <thead className="sticky top-0 bg-white">
                                <tr className="border-b border-gray-300">
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">REQUEST TITLE</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">EMPLOYEE</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">ARCHIVED DATE</th>
                                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500 font-bold tracking-widest">STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedData.length > 0 ? (
                                    paginatedData.map((req, idx) => (
                                        <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm text-gray-700">{req.title || '-'}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{req.first_name} {req.last_name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{formatDate(req.created_at)}</td>
                                            <td className="px-6 py-4 text-sm"><span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-bold capitalize">{req.status}</span></td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan="4" className="px-6 py-8 text-center text-gray-500">No archived requests</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Pagination Controls */}
                <div className="px-8 py-4 flex justify-between items-center bg-gray-50 border-t border-gray-200">
                    <div className="text-sm text-gray-600 font-semibold">
                        Showing {paginatedData.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, data.length)} of {data.length} items
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-400"
                        >
                            Previous
                        </button>
                        <div className="flex items-center gap-1">
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <button
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    className={`px-3 py-2 rounded-lg font-bold transition-all ${
                                        currentPage === page
                                            ? 'bg-[#091538] text-white'
                                            : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
                                    }`}
                                >
                                    {page}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-400"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#091538]" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Head title="Admin Dashboard" />

            <Header
                user={admin}
                role="admin"
                accountLabel="Admin Account"
            />

            <main className="px-10 py-10">
                {/* Statistics Overview */}
                <section className="w-full grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <div className="bg-white rounded-2xl shadow-2xl border border-white/70">
                        <div className="px-8 pt-6 pb-3">
                            <h2 className="text-[#091538] font-black uppercase text-sm tracking-widest">Requests Statistics</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 px-8 pb-8">
                            {[
                                { label: 'Overall Requests', value: statistics.total_requests || 0 },
                                { label: 'Pending Requests', value: statistics.pending_requests || 0 },
                                { label: 'Approved Requests', value: statistics.completed_requests || 0 },
                                { label: 'Rejected Requests', value: statistics.rejected_requests || 0 },
                            ].map((item) => (
                                <div key={item.label} className="flex items-center gap-6">
                                    <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase text-gray-500 font-bold tracking-widest">{item.label}</p>
                                        <p className="text-3xl font-black text-[#091538] mt-2">{item.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-2xl border border-white/70">
                        <div className="px-8 pt-6 pb-3">
                            <h2 className="text-[#091538] font-black uppercase text-sm tracking-widest">Account Statistics</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 px-8 pb-6">
                            {[
                                { label: 'Total Heads', value: statistics.totalHeads || 0 },
                                { label: 'Total Employees', value: statistics.totalEmployees || 0 },
                            ].map((item) => (
                                <div key={item.label} className="flex items-center gap-6">
                                    <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[#091538]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-xs uppercase text-gray-500 font-bold tracking-widest">{item.label}</p>
                                        <p className="text-3xl font-black text-[#091538] mt-2">{item.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="px-8 pb-8">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <Link href="/admin/manage-accounts" className="bg-blue-600 text-white rounded-xl px-5 py-3 text-center font-bold uppercase tracking-widest text-xs hover:bg-blue-700 transition">
                                    Manage Accounts
                                </Link>
                                <Link href="/admin/manage-designations" className="bg-purple-600 text-white rounded-xl px-5 py-3 text-center font-bold uppercase tracking-widest text-xs hover:bg-purple-700 transition">
                                    Manage Designations
                                </Link>
                                <Link href="/admin/manage-offices" className="bg-teal-600 text-white rounded-xl px-5 py-3 text-center font-bold uppercase tracking-widest text-xs hover:bg-teal-700 transition">
                                    Manage Offices
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Action Cards */}
                <section className="w-full mt-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <Link href="/register-head" className="bg-white rounded-2xl shadow-2xl p-8 flex items-center gap-8 hover:bg-gray-50 transition-colors">
                            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center text-green-900 font-bold text-2xl">➕</div>
                            <span className="text-[#091538] font-black uppercase tracking-widest">Register Account</span>
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
                        {['audit', 'pending', 'completed', 'archives'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`rounded-full shadow-xl px-6 py-3 text-center transition-all font-black uppercase text-xs tracking-widest ${
                                    activeTab === tab 
                                    ? 'bg-[#091538] text-white border-2 border-white' 
                                    : 'bg-white text-[#091538] hover:bg-gray-100'
                                }`}
                            >
                                {tab === 'audit' ? 'Audit Logs' : `${tab === 'archives' ? 'Archives' : tab} Requests`}
                            </button>
                        ))}
                    </div>
                </section>

                {/* Table Section */}
                {activeTab && (
                    <section className="bg-white rounded-2xl shadow-2xl w-full mt-12 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-300">
                        <div className="px-8 pt-6 pb-3 flex justify-between items-center border-b border-gray-100">
                            <h2 className="text-[#091538] font-black uppercase text-sm tracking-widest">
                                {activeTab} Data View
                            </h2>
                            <button onClick={() => setActiveTab(null)} className="text-gray-400 hover:text-red-500 text-sm font-bold">Close ✕</button>
                        </div>
                        {renderTableContent()}
                    </section>
                )}
            </main>
        </div>
    );
}